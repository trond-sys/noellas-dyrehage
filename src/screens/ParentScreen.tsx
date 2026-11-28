import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../app/store';
import { RoundButton } from '../ui/Buttons';
import { isCompleted, medalProgress, trackSummary } from '../engine/progress';
import { validatePack, BASE_PACK_ID, type ValidationResult } from '../content/validate';
import { BASE_PACK } from '../content/library';
import type { ContentPack } from '../content/types';
import { checkBackup, deleteRecording, makeBackup, putRecording, restoreBackup, savePacks, saveState, type Backup } from '../storage/db';
import { hasRecording, norwegianVoices, playCue, recordingSource, type Cue, type CueKind } from '../audio/audio';
import { RecordingStudio } from './RecordingStudio';
import { openLevelState } from './LevelScreen';
import type { Settings } from '../engine/state';

declare const __APP_VERSION__: string;

type Tab = 'fremdrift' | 'studio' | 'innstillinger' | 'forhandsvisning' | 'lyd' | 'pakker' | 'kopi';

/** Voksendelen. Alt her blir på enheten. */
export function ParentScreen({ onPreview }: { onPreview: () => void }) {
  const { go } = useStore();
  const [tab, setTab] = useState<Tab>('fremdrift');
  const tabs: [Tab, string][] = [
    ['fremdrift', 'Fremdrift'],
    ['studio', 'Spill inn'],
    ['innstillinger', 'Innstillinger'],
    ['forhandsvisning', 'Forhåndsvis'],
    ['lyd', 'Alle lyder'],
    ['pakker', 'Innhold'],
    ['kopi', 'Sikkerhetskopi'],
  ];
  return (
    <div className="screen parent-screen">
      <header className="task-top">
        <RoundButton icon="hjem" label="Tilbake til kartet" onClick={() => go({ name: 'map' })} />
        <h1 className="level-title">For voksne</h1>
        <span />
      </header>
      <nav className="parent-tabs" role="tablist" aria-label="Voksendelen">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="parent-body" role="tabpanel">
        {tab === 'fremdrift' && <Progress />}
        {tab === 'innstillinger' && <SettingsPanel />}
        {tab === 'forhandsvisning' && <Preview onPreview={onPreview} />}
        {tab === 'studio' && <RecordingStudio />}
        {tab === 'lyd' && <Recordings />}
        {tab === 'pakker' && <Packs />}
        {tab === 'kopi' && <BackupPanel />}
      </div>
    </div>
  );
}

function Progress() {
  const { lib, state } = useStore();
  const tracks = (['språk', 'tall'] as const).map((t) => ({ t, s: trackSummary(lib, state, t) }));
  return (
    <div className="panel-stack">
      <p className="lead">
        Språk og tall har hver sin låsekjede. «Selvstendig» betyr riktig på første forsøk uten hint, demonstrasjon eller lydhint. Øving med hjelp teller for å komme videre, men ikke som medaljebevis.
      </p>
      <div className="progress-cards">
        {tracks.map(({ t, s }) => (
          <section key={t} className="pcard">
            <h2>{t === 'språk' ? 'Språk og skriving' : 'Tall og mengde'}</h2>
            <dl>
              <dt>Nivåer fullført</dt>
              <dd>
                {s.completed} av {s.levels}
              </dd>
              <dt>Av dem med hjelp første gang</dt>
              <dd>{s.completedWithHelp}</dd>
              <dt>Oppgaver gjort</dt>
              <dd>{s.tasksDone}</dd>
              <dt>Selvstendige førstesvar</dt>
              <dd>
                {s.independentFirst} av {s.scored} vurderte
              </dd>
              <dt>Øving med støtte</dt>
              <dd>{s.withSupport}</dd>
            </dl>
          </section>
        ))}
      </div>
      <section className="pcard">
        <h2>Nivåer</h2>
        <table className="ptable">
          <thead>
            <tr>
              <th scope="col">Nivå</th>
              <th scope="col">Område</th>
              <th scope="col">Spor</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {lib.levels.map((l) => {
              const c = state.completedLevels[l.id];
              return (
                <tr key={l.id}>
                  <td>
                    <strong>{l.id}</strong> {l.title}
                  </td>
                  <td>{lib.areaById.get(l.areaId)?.title}</td>
                  <td>{l.track}</td>
                  <td>{c ? `Fullført${c.firstWithHelp ? ' med hjelp' : ''}${c.times > 1 ? `, ${c.times} ganger` : ''}` : '–'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <section className="pcard">
        <h2>Medaljer</h2>
        <ul className="plist">
          {lib.medals.map((m) => {
            const p = medalProgress(lib, state, m.id);
            return (
              <li key={m.id}>
                <strong>{m.title}</strong> ({m.eligibleSkills.join(', ')}): {state.rewards.medals[m.id] ? 'vunnet' : `${p.stimuli} ulike eksempler fra ${p.levels} nivåer (trenger 3 fra minst 2)`}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function SettingsPanel() {
  const { state, update } = useStore();
  const s = state.settings;
  const set = (patch: Partial<Settings>) => update((st) => ({ ...st, settings: { ...st.settings, ...patch } }), true);
  const [voices, setVoices] = useState(norwegianVoices());
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return;
    const on = () => setVoices(norwegianVoices());
    speechSynthesis.addEventListener?.('voiceschanged', on);
    return () => speechSynthesis.removeEventListener?.('voiceschanged', on);
  }, []);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted);
  }, []);
  return (
    <div className="panel-stack">
      <section className="pcard form">
        <h2>Lyd</h2>
        <label className="check">
          <input type="checkbox" checked={s.sound} onChange={(e) => set({ sound: e.target.checked })} /> Lyd på
        </label>
        <label className="check">
          <input type="checkbox" checked={s.speech} onChange={(e) => set({ speech: e.target.checked })} /> Opplesning av instruksjoner med norsk talesyntese
        </label>
        <label>
          Stemme
          <select value={s.voiceURI ?? ''} onChange={(e) => set({ voiceURI: e.target.value || undefined })} disabled={!voices.length}>
            <option value="">{voices.length ? 'Velg automatisk' : 'Fant ingen norsk stemme på enheten'}</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </label>
        {!voices.length && <p className="note">Uten norsk stemme leses ingen instruksjoner opp. Bokstavlyder og ord kan spilles inn under «Lyd og opptak». På Android: Innstillinger → Generell styring → Tekst til tale → Googles tekst-til-tale → Installer stemmedata → Norsk.</p>}
      </section>
      <section className="pcard form">
        <h2>Bevegelse</h2>
        <label>
          Redusert bevegelse
          <select value={s.reducedMotion} onChange={(e) => set({ reducedMotion: e.target.value as Settings['reducedMotion'] })}>
            <option value="system">Følg enheten</option>
            <option value="on">Alltid redusert</option>
            <option value="off">Full bevegelse</option>
          </select>
        </label>
      </section>
      <section className="pcard form">
        <h2>Navneoppgaver</h2>
        <label>
          Barnets navn
          <input type="text" value={s.childName} maxLength={12} onChange={(e) => set({ childName: e.target.value.replace(/[^A-Za-zÆØÅæøå ]/g, '') })} />
        </label>
        <label>
          Andre navn i oppgaven
          <input type="text" value={s.nameDistractors[0] ?? ''} maxLength={12} onChange={(e) => set({ nameDistractors: [e.target.value.replace(/[^A-Za-zÆØÅæøå ]/g, ''), s.nameDistractors[1] ?? ''] })} />
        </label>
        <label>
          <span className="sr-only">Tredje navn</span>
          <input type="text" value={s.nameDistractors[1] ?? ''} maxLength={12} onChange={(e) => set({ nameDistractors: [s.nameDistractors[0] ?? '', e.target.value.replace(/[^A-Za-zÆØÅæøå ]/g, '')] })} />
        </label>
        <p className="note">Navnene brukes i «Post til Noella» og blir bare på denne enheten.</p>
      </section>
      <section className="pcard">
        <h2>Lagring</h2>
        <p>
          Alt lagres lokalt i nettleseren på denne enheten. {persisted ? 'Nettleseren har lovet å ikke slette dataene ved plassmangel.' : 'Be nettleseren beholde dataene, så de ikke ryddes bort ved plassmangel.'}
        </p>
        {!persisted && (
          <button type="button" className="pbtn" onClick={() => void navigator.storage?.persist?.().then(setPersisted)}>
            Be om varig lagring
          </button>
        )}
        <p className="note">Versjon {__APP_VERSION__}. Ta sikkerhetskopi før du sletter nettleserdata.</p>
      </section>
    </div>
  );
}

function Preview({ onPreview }: { onPreview: () => void }) {
  const { lib, state, update } = useStore();
  const [area, setArea] = useState(lib.areas[0].id);
  return (
    <div className="panel-stack">
      <p className="lead">Se gjennom et område uten at noe lagres. Fremdrift, premier og låser påvirkes ikke.</p>
      <div className="seg-text" role="radiogroup" aria-label="Område">
        {lib.areas.map((a) => (
          <button key={a.id} type="button" role="radio" aria-checked={area === a.id} className={area === a.id ? 'on' : ''} onClick={() => setArea(a.id)}>
            {a.title}
          </button>
        ))}
      </div>
      <section className="pcard">
        <p>{lib.areaById.get(area)?.story}</p>
        <ul className="plist">
          {lib.areaById.get(area)?.levelIds.map((id) => {
            const l = lib.levelById.get(id)!;
            return (
              <li key={id} className="preview-row">
                <span>
                  <strong>{l.id}</strong> {l.title}. <em>{l.goal}</em> ({l.tasks.map((t) => t.type).join(', ')}) {isCompleted(state, id) ? '· fullført' : ''}
                </span>
                <button
                  type="button"
                  className="pbtn"
                  onClick={() => {
                    update((s) => openLevelState(lib, s, id, true));
                    onPreview();
                  }}
                >
                  Forhåndsvis
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Recordings() {
  const { cues, refreshRecordings, recordingsVersion } = useStore();
  const [filter, setFilter] = useState<CueKind>('bokstavlyd');
  const list = useMemo(() => [...cues.values()].filter((c) => c.kind === filter).sort((a, b) => a.id.localeCompare(b.id, 'nb')), [cues, filter]);
  void recordingsVersion;
  const missingPhonemes = [...cues.values()].filter((c) => c.kind === 'bokstavlyd' && !hasRecording(c.id));
  const groups = [
    ['bokstavlyd', 'Bokstavlyder'],
    ['ord', 'Ord'],
    ['setning', 'Setninger'],
    ['instruksjon', 'Instruksjoner'],
    ['tall', 'Tall'],
    ['tekst', 'Replikker og tekster'],
  ] as const;
  return (
    <div className="panel-stack">
      <p className="lead">
        Appen spiller først eget opptak, så innebygd lydfil (laget med en god norsk stemme), og til slutt enhetens talesyntese. Bokstavlyder spilles bare fra opptak eller godkjente filer, aldri talesyntese. Mangler lyden, får barnet en merket variant der en voksen sier den.
      </p>
      <p className="lead">
        <strong>{missingPhonemes.length}</strong> bokstavlyder mangler opptak{missingPhonemes.length ? `: ${missingPhonemes.map((c) => c.id).join(', ')}` : ''}.
      </p>
      <div className="seg-text" role="radiogroup" aria-label="Type lyd">
        {groups.map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={filter === id} className={filter === id ? 'on' : ''} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>
      <ul className="rec-list">
        {list.map((c) => (
          <RecordingRow key={c.id} cue={c} onChange={refreshRecordings} />
        ))}
      </ul>
    </div>
  );
}

function RecordingRow({ cue, onChange }: { cue: Cue; onChange: () => Promise<void> }) {
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const chunks = useRef<Blob[]>([]);
  const source = recordingSource(cue.id);
  const has = Boolean(source);
  const status = source === 'opptak' ? 'Opptak' : source === 'innebygd' ? 'Innebygd' : cue.ttsAllowed ? 'Talesyntese' : 'Mangler';

  const start = async () => {
    setErr(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((m) => MediaRecorder.isTypeSupported?.(m)) ?? '';
      const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => chunks.current.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: r.mimeType || 'audio/webm' });
        await putRecording({ cueId: cue.id, blob, mime: blob.type, createdAt: new Date().toISOString(), source: 'opptak' });
        await onChange();
        setRec(null);
      };
      r.start();
      setRec(r);
    } catch {
      setErr('Fikk ikke tilgang til mikrofonen. Sjekk tillatelsen i nettleseren, eller importer en lydfil.');
    }
  };

  return (
    <li className={`rec-row status-${has ? 'ok' : status === 'Mangler' ? 'missing' : 'tts'}`}>
      <div className="rec-info">
        <code>{cue.id}</code>
        <span className="rec-say">«{cue.text}»</span>
        <span className="rec-status">{status}</span>
        <span className="rec-guide">{cue.guidance}</span>
        {err && <span className="rec-err">{err}</span>}
      </div>
      <div className="rec-actions">
        {rec ? (
          <button type="button" className="pbtn danger" onClick={() => rec.stop()}>
            Stopp
          </button>
        ) : (
          <button type="button" className="pbtn" onClick={start}>
            Spill inn
          </button>
        )}
        <label className="pbtn file">
          Importer
          <input
            type="file"
            accept="audio/*"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (!f.type.startsWith('audio/')) {
                setErr('Filen er ikke en lydfil.');
                return;
              }
              await putRecording({ cueId: cue.id, blob: f, mime: f.type, createdAt: new Date().toISOString(), source: 'fil' });
              await onChange();
              e.target.value = '';
            }}
          />
        </label>
        <button type="button" className="pbtn" onClick={() => void playCue(cue)} disabled={!has && !cue.ttsAllowed}>
          Spill av
        </button>
        {source === 'opptak' && (
          <button
            type="button"
            className="pbtn ghost"
            onClick={async () => {
              await deleteRecording(cue.id);
              await onChange();
            }}
          >
            Slett opptak
          </button>
        )}
      </div>
    </li>
  );
}

function Packs() {
  const { packs, reloadPacks, packErrors, lib } = useStore();
  const [candidate, setCandidate] = useState<{ pack: ContentPack; result: ValidationResult; name: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const consider = (raw: unknown, name: string) => {
    setMsg(null);
    const pack = raw as ContentPack;
    const previous = packs.find((p) => p.packId === pack?.packId);
    if (pack?.packId === BASE_PACK_ID) {
      setCandidate({ pack, name, result: { ok: false, errors: ['Grunnpakken følger med appen og kan ikke byttes her.'], warnings: [], summary: { areas: 0, levels: 0, tasks: 0, extraTasks: 0, media: 0 } } });
      return;
    }
    const result = validatePack(raw, { activePacks: [BASE_PACK, ...packs.filter((p) => p.packId !== pack?.packId), ...(previous ? [previous] : [])], previousVersion: previous });
    setCandidate({ pack, result, name });
  };

  const readFile = async (f: File) => {
    try {
      consider(JSON.parse(await f.text()), f.name);
    } catch {
      setCandidate({ pack: {} as ContentPack, name: f.name, result: { ok: false, errors: ['Filen kunne ikke leses som JSON. Sjekk at det er en innholdspakke.'], warnings: [], summary: { areas: 0, levels: 0, tasks: 0, extraTasks: 0, media: 0 } } });
    }
  };

  const loadExample = async (file: string) => {
    try {
      const res = await fetch(`./eksempelpakker/${file}`);
      consider(await res.json(), file);
    } catch {
      setMsg('Fant ikke eksempelpakken.');
    }
  };

  const activate = async () => {
    if (!candidate?.result.ok) return;
    const next = [...packs.filter((p) => p.packId !== candidate.pack.packId), candidate.pack];
    await savePacks(next);
    reloadPacks(next);
    setMsg(`«${candidate.pack.title}» er aktivert.`);
    setCandidate(null);
  };

  const remove = async (id: string) => {
    const next = packs.filter((p) => p.packId !== id);
    await savePacks(next);
    reloadPacks(next);
    setMsg('Pakken er tatt bort. Fremdrift og premier er beholdt.');
  };

  return (
    <div className="panel-stack">
      <p className="lead">Nye oppgaver og nivåer kommer som innholdspakker (JSON). Pakken sjekkes før den tas i bruk. En pakke med feil endrer ingenting.</p>
      <section className="pcard">
        <h2>Aktivt innhold</h2>
        <ul className="plist">
          {lib.packs.map((p) => (
            <li key={p.packId} className="preview-row">
              <span>
                <strong>{p.title}</strong> {p.contentVersion} <code>{p.packId}</code>
              </span>
              {p.packId !== BASE_PACK_ID && (
                <button type="button" className="pbtn ghost" onClick={() => void remove(p.packId)}>
                  Ta bort
                </button>
              )}
            </li>
          ))}
        </ul>
        {packErrors.map((e) => (
          <p key={e} className="rec-err">
            {e}
          </p>
        ))}
      </section>
      <section className="pcard">
        <h2>Importer en pakke</h2>
        <div className="row-wrap">
          <label className="pbtn file">
            Velg fil
            <input type="file" accept="application/json,.json" onChange={(e) => e.target.files?.[0] && void readFile(e.target.files[0])} />
          </label>
          <button type="button" className="pbtn ghost" onClick={() => void loadExample('ekstra-lydjakt.json')}>
            Prøv eksempelpakken
          </button>
          <button type="button" className="pbtn ghost" onClick={() => void loadExample('ugyldig-pakke.json')}>
            Prøv en pakke med feil
          </button>
        </div>
        {msg && <p className="ok-msg">{msg}</p>}
        {candidate && (
          <div className={`pack-preview ${candidate.result.ok ? 'ok' : 'bad'}`}>
            <h3>{candidate.pack.title ?? candidate.name}</h3>
            <p>
              {candidate.pack.packId && <code>{candidate.pack.packId}</code>} {candidate.pack.contentVersion} · {candidate.result.summary.levels} nivåer, {candidate.result.summary.tasks} oppgaver i nivåer,{' '}
              {candidate.result.summary.extraTasks} ekstra varianter, {candidate.result.summary.media} lydfiler
            </p>
            {candidate.pack.levels?.map((l) => (
              <p key={l.id} className="note">
                Nytt nivå {l.id}: {l.title} ({l.tasks?.length ?? 0} oppgaver), krever {(l.requiresCompleted ?? []).join(', ') || 'ingenting'}
              </p>
            ))}
            {candidate.pack.extraTasks?.map((x) => (
              <p key={x.task?.id} className="note">
                Ny variant til {x.levelId}: «{x.task?.prompt}» ({x.task?.type})
              </p>
            ))}
            {candidate.result.errors.length > 0 && (
              <>
                <p>
                  <strong>Pakken kan ikke brukes:</strong>
                </p>
                <ul className="errors">
                  {candidate.result.errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </>
            )}
            {candidate.result.warnings.map((w) => (
              <p key={w} className="note">
                {w}
              </p>
            ))}
            <div className="row-wrap">
              <button type="button" className="pbtn" disabled={!candidate.result.ok} onClick={() => void activate()}>
                Aktiver
              </button>
              <button type="button" className="pbtn ghost" onClick={() => setCandidate(null)}>
                Avbryt
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function BackupPanel() {
  const { state, replaceState, reloadPacks, refreshRecordings } = useStore();
  const [pending, setPending] = useState<Backup | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const download = async () => {
    const b = await makeBackup(state);
    const blob = new Blob([JSON.stringify(b)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dyrehagen-sikkerhetskopi-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setMsg(`Sikkerhetskopien er laget med ${Object.keys(state.completedLevels).length} fullførte nivåer, ${state.creations.length} skilt og sider og ${b.recordings.length} opptak.`);
  };

  return (
    <div className="panel-stack">
      <p className="lead">Sikkerhetskopien er én fil med fremdrift, premier, tegninger, skilt, park, pakker og egne opptak. Den lagres der du velger, og sendes ikke noe sted.</p>
      <section className="pcard">
        <h2>Lag sikkerhetskopi</h2>
        <button type="button" className="pbtn" onClick={() => void download()}>
          Last ned sikkerhetskopi
        </button>
        {msg && <p className="ok-msg">{msg}</p>}
      </section>
      <section className="pcard">
        <h2>Gjenopprett</h2>
        <p className="note">Gjenoppretting erstatter alt som er lagret på enheten nå.</p>
        <label className="pbtn file">
          Velg sikkerhetskopi
          <input
            type="file"
            accept="application/json,.json"
            onChange={async (e) => {
              setErr(null);
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                const r = checkBackup(JSON.parse(await f.text()));
                if (r.ok) setPending(r.backup);
                else setErr(r.error);
              } catch {
                setErr('Filen kunne ikke leses. Velg en sikkerhetskopi fra denne appen.');
              }
              e.target.value = '';
            }}
          />
        </label>
        {err && <p className="rec-err">{err}</p>}
        {pending && (
          <div className="pack-preview ok">
            <p>
              Sikkerhetskopi fra {new Date(pending.createdAt).toLocaleString('nb-NO')}: {Object.keys(pending.state.completedLevels ?? {}).length} fullførte nivåer, {pending.recordings?.length ?? 0} opptak, {pending.packs?.length ?? 0} ekstra pakker.
            </p>
            <div className="row-wrap">
              <button
                type="button"
                className="pbtn danger"
                onClick={async () => {
                  const s = await restoreBackup(pending);
                  replaceState(s);
                  await saveState(s, true);
                  reloadPacks(pending.packs ?? []);
                  await refreshRecordings();
                  setPending(null);
                  setMsg('Sikkerhetskopien er gjenopprettet.');
                }}
              >
                Erstatt og gjenopprett
              </button>
              <button type="button" className="pbtn ghost" onClick={() => setPending(null)}>
                Avbryt
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
