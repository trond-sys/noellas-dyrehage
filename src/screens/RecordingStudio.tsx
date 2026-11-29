import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../app/store';
import { bundledUrl, playCue, recordingSource, stopAll, type Cue, type CueKind } from '../audio/audio';
import { deleteRecording, listRecordings, putRecording } from '../storage/db';
import { GlyphText } from '../writing/Glyph';
import { canWrite } from '../writing/glyphs';
import { WordPicture } from '../art/pictures';
import { hasPicture } from '../art/wordPictureList';
import { Icon } from '../ui/icons';

/**
 * Innspillingsstudio for nettbrett: én lyd om gangen, store knapper.
 * Spill inn → hør → behold eller ta på nytt. Egne opptak går foran de innebygde filene.
 */
const GROUPS: { kind: CueKind; label: string; hint: string }[] = [
  { kind: 'bokstavlyd', label: 'Bokstavlyder', hint: 'Bare lyden, uten vokal etter. «Sss», ikke «ess».' },
  { kind: 'ord', label: 'Ord', hint: 'Si ordet én gang, i vanlig tempo.' },
  { kind: 'setning', label: 'Setninger', hint: 'Les setningen rolig og tydelig.' },
  { kind: 'tall', label: 'Tall', hint: 'Si tallet.' },
  { kind: 'instruksjon', label: 'Instruksjoner', hint: 'Les vennlig, som til barnet.' },
  { kind: 'tekst', label: 'Replikker og tekster', hint: 'Les med figurens stemme. Ha det litt gøy.' },
];

type Phase = 'idle' | 'recording' | 'review' | 'saving';

/** Kjører appen fra utviklingsserveren på PC-en, kan opptak sendes rett inn i src/lyd/ og bli med i neste bygg. */
const DEV_INBOX = import.meta.env.DEV;

async function sendToApp(id: string, blob: Blob): Promise<boolean> {
  try {
    const r = await fetch(`/__lyd/${id}`, { method: 'POST', headers: { 'content-type': blob.type || 'audio/webm' }, body: blob });
    return r.ok;
  } catch {
    return false;
  }
}

async function listInApp(): Promise<Set<string>> {
  try {
    const r = await fetch('/__lyd/liste');
    return new Set<string>(r.ok ? await r.json() : []);
  } catch {
    return new Set();
  }
}

function pickMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
}

export function RecordingStudio() {
  const { cues, refreshRecordings, recordingsVersion } = useStore();
  const [kind, setKind] = useState<CueKind>('bokstavlyd');
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [review, setReview] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [ownCount, setOwnCount] = useState<Record<string, number>>({});
  const [inApp, setInApp] = useState<Set<string>>(new Set());
  const [notice, setNotice] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<number | null>(null);

  const list = useMemo(() => [...cues.values()].filter((c) => c.kind === kind).sort((a, b) => a.id.localeCompare(b.id, 'nb')), [cues, kind]);
  const cue: Cue | undefined = list[Math.min(index, list.length - 1)];
  const source = cue ? recordingSource(cue.id) : undefined;
  void recordingsVersion;

  // Hvor mange egne opptak per gruppe.
  useEffect(() => {
    void listRecordings().then((recs) => {
      const ids = new Set(recs.map((r) => r.cueId));
      const counts: Record<string, number> = {};
      for (const g of GROUPS) counts[g.kind] = [...cues.values()].filter((c) => c.kind === g.kind && ids.has(c.id)).length;
      setOwnCount(counts);
    });
  }, [cues, recordingsVersion]);

  useEffect(() => {
    setIndex(0);
    discard();
  }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (DEV_INBOX) void listInApp().then(setInApp);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(
    () => () => {
      stopAll();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  function discard() {
    if (review) URL.revokeObjectURL(review.url);
    setReview(null);
    setPhase('idle');
    setSeconds(0);
  }

  async function startRecording() {
    setError(null);
    stopAll();
    try {
      if (!streamRef.current) {
        streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
      }
      const mime = pickMime();
      const rec = new MediaRecorder(streamRef.current, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunks.current, { type: rec.mimeType || mime || 'audio/webm' });
        if (timer.current) clearInterval(timer.current);
        if (blob.size < 500) {
          setError('Det ble ikke tatt opp noe. Prøv igjen, og snakk litt nærmere.');
          setPhase('idle');
          return;
        }
        const url = URL.createObjectURL(blob);
        setReview({ blob, url });
        setPhase('review');
        const a = new Audio(url);
        void a.play().catch(() => undefined);
      };
      recRef.current = rec;
      rec.start();
      setSeconds(0);
      timer.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
      setPhase('recording');
    } catch {
      setError(location.protocol === 'http:' && location.hostname !== 'localhost' ? 'Mikrofonen krever en sikker side (https). Åpne appen på https, eller legg adressen inn under «Insecure origins treated as secure» i chrome://flags på nettbrettet.' : 'Fikk ikke tilgang til mikrofonen. Sjekk at appen har lov til å bruke den.');
      setPhase('idle');
    }
  }

  function stopRecording() {
    recRef.current?.stop();
  }

  async function keep() {
    if (!cue || !review) return;
    setPhase('saving');
    await putRecording({ cueId: cue.id, blob: review.blob, mime: review.blob.type, createdAt: new Date().toISOString(), source: 'opptak' });
    await refreshRecordings();
    if (DEV_INBOX && (await sendToApp(cue.id, review.blob))) {
      setInApp((s) => new Set(s).add(cue.id));
      setNotice('Lagret på enheten og i appen (src/lyd).');
    } else {
      setNotice('Lagret på enheten.');
    }
    discard();
    if (index < list.length - 1) setIndex(index + 1);
  }

  /** Sender alle egne opptak på denne enheten til appen (bare mot utviklingsserveren). */
  async function sendAllToApp() {
    const recs = await listRecordings();
    let n = 0;
    for (const r of recs) if (await sendToApp(r.cueId, r.blob)) n++;
    setInApp(await listInApp());
    setNotice(`${n} av ${recs.length} opptak lagt i appen.`);
  }

  async function removeOwn() {
    if (!cue) return;
    await deleteRecording(cue.id);
    await refreshRecordings();
    discard();
  }

  const letter = cue?.kind === 'bokstavlyd' ? cue.id.slice(4).split('-')[0] : '';
  const context = cue?.kind === 'bokstavlyd' ? /-i-(.+)$/.exec(cue.id)?.[1] : undefined;
  const group = GROUPS.find((g) => g.kind === kind)!;

  if (!cue) return <p className="lead">Ingen lyder i denne gruppen.</p>;

  return (
    <div className="studio">
      <div className="studio-groups" role="tablist" aria-label="Hva vil du spille inn?">
        {GROUPS.map((g) => {
          const n = [...cues.values()].filter((c) => c.kind === g.kind).length;
          return (
            <button key={g.kind} type="button" role="tab" aria-selected={kind === g.kind} className={`studio-group ${kind === g.kind ? 'on' : ''}`} onClick={() => setKind(g.kind)}>
              <span>{g.label}</span>
              <small>
                {ownCount[g.kind] ?? 0} av {n} egne
              </small>
            </button>
          );
        })}
      </div>

      <div className="studio-card">
        <div className="studio-nav">
          <button type="button" className="pbtn ghost" onClick={() => { discard(); setIndex(Math.max(0, index - 1)); }} disabled={index === 0 || phase === 'recording'} aria-label="Forrige">
            <Icon name="tilbake" size={26} /> Forrige
          </button>
          <span className="studio-count">
            {index + 1} av {list.length}
          </span>
          <button type="button" className="pbtn ghost" onClick={() => { discard(); setIndex(Math.min(list.length - 1, index + 1)); }} disabled={index >= list.length - 1 || phase === 'recording'} aria-label="Neste">
            Neste <Icon name="pil" size={26} />
          </button>
        </div>

        <div className="studio-text">
          {cue.kind === 'bokstavlyd' && letter && canWrite(letter) && (
            <div className="studio-letter">
              <GlyphText text={`${letter.toLocaleUpperCase('nb-NO')}${letter}`} height={120} label={`Bokstaven ${letter}`} />
              <div className="studio-say">
                si «{cue.text}»{context ? ` som i «${context}»` : ''}
              </div>
            </div>
          )}
          {cue.kind === 'ord' && (
            <div className="studio-word">
              {hasPicture(cue.text) && <WordPicture word={cue.text} size={110} label="" />}
              {canWrite(cue.text) ? <GlyphText text={cue.text} height={90} label={cue.text} /> : <p className="studio-big">{cue.text}</p>}
            </div>
          )}
          {cue.kind !== 'bokstavlyd' && cue.kind !== 'ord' && <p className={`studio-big ${cue.text.length > 60 ? 'long' : ''}`}>{cue.text}</p>}
          <p className="studio-hint">{cue.guidance || group.hint}</p>
          <p className={`studio-status s-${source ?? 'none'}`}>
            {source === 'opptak' ? 'Ditt opptak er i bruk' : source === 'innebygd' ? 'Innebygd stemme er i bruk' : cue.ttsAllowed ? 'Ingen fil, talesyntese brukes' : 'Mangler. En voksen sier lyden i spillet.'}
            {DEV_INBOX && inApp.has(cue.id) ? ' · ligger i appen' : ''}
          </p>
        </div>

        {error && <p className="rec-err">{error}</p>}
        {notice && (
          <p className="ok-msg" role="status">
            {notice}
          </p>
        )}

        <div className="studio-actions">
          {phase === 'idle' && (
            <>
              <button type="button" className="studio-rec" onClick={startRecording} aria-label="Start opptak">
                <span className="dot" /> Spill inn
              </button>
              {(source || cue.ttsAllowed) && (
                <button type="button" className="pbtn ghost big" onClick={() => void playCue(cue)} aria-label="Hør den som er i bruk nå">
                  <Icon name="høyttaler" size={28} /> Hør
                </button>
              )}
              {source === 'opptak' && (
                <button type="button" className="pbtn ghost big" onClick={() => void removeOwn()} aria-label="Slett mitt opptak">
                  <Icon name="lukk" size={24} /> Slett mitt{bundledUrl(cue.id) ? ', bruk innebygd' : ''}
                </button>
              )}
            </>
          )}
          {phase === 'recording' && (
            <button type="button" className="studio-rec is-live" onClick={stopRecording} aria-label="Stopp opptaket">
              <span className="dot" /> Stopp ({seconds}s)
            </button>
          )}
          {phase === 'review' && review && (
            <>
              <button type="button" className="pbtn ghost big" onClick={() => void new Audio(review.url).play()} aria-label="Hør opptaket igjen">
                <Icon name="høyttaler" size={28} /> Hør igjen
              </button>
              <button type="button" className="pbtn big" onClick={() => void keep()} aria-label="Behold og gå videre">
                <Icon name="hake" size={28} /> Behold
              </button>
              <button type="button" className="pbtn ghost big" onClick={startRecording} aria-label="Ta opp på nytt">
                <Icon name="igjen" size={26} /> På nytt
              </button>
            </>
          )}
          {phase === 'saving' && <span className="studio-count">Lagrer …</span>}
        </div>
      </div>
      {DEV_INBOX ? (
        <div className="row-wrap">
          <button type="button" className="pbtn ghost" onClick={() => void sendAllToApp()}>
            Legg alle egne opptak på denne enheten i appen
          </button>
          <p className="note">Appen kjører fra PC-en, så hvert opptak du beholder legges også rett i <code>src/lyd/</code> og blir med i neste bygg.</p>
        </div>
      ) : (
        <p className="note">
          Opptakene lagres på denne enheten og går foran de innebygde filene. Ta sikkerhetskopi under «Sikkerhetskopi», så kan de bakes inn i appen med <code>scripts/opptak-fra-kopi.mjs</code>.
        </p>
      )}
    </div>
  );
}
