import { useState } from 'react';
import { useStore } from '../app/store';
import { PillButton, RoundButton } from '../ui/Buttons';
import { Icon } from '../ui/icons';
import { GlyphText } from '../writing/Glyph';
import { WritingPad, StrokesView } from '../writing/WritingPad';
import { ALPHABET, DIGITS, GLYPHS } from '../writing/glyphs';
import { SnakeTrail } from '../tasks/WritingTasks';
import { LutherArt, SnakeArt } from '../art/characters';
import { WordPicture } from '../art/pictures';
import { hasPicture } from '../art/wordPictureList';
import { ObjectArt } from '../art/objects';
import { C } from '../art/palette';
import { chime, hasRecording, playCue, sayText } from '../audio/audio';
import { now, type Stroke } from '../engine/state';
import { CreateTask } from '../tasks/WritingTasks';
import { OFFLINE_MISSIONS } from '../content/ekstraTekster';

/** Oppdrag uten skjerm. Valgfrie, og ingenting låses av dem. */
const OFFLINE = OFFLINE_MISSIONS;

type View = 'hub' | 'alphabet' | 'numbers' | 'book' | 'offline' | 'sign';

export function FreeplayScreen({ initial }: { initial?: string }) {
  const { go } = useStore();
  const [view, setView] = useState<View>(initial ? 'alphabet' : 'hub');
  const [char, setChar] = useState<string | null>(initial ?? null);

  const back = () => {
    if (char) setChar(null);
    else if (view !== 'hub') setView('hub');
    else go({ name: 'map' });
  };

  return (
    <div className="screen freeplay-screen">
      <header className="task-top">
        <RoundButton icon={view === 'hub' ? 'hjem' : 'tilbake'} label={view === 'hub' ? 'Til kartet' : 'Tilbake'} onClick={back} />
        <h1 className="level-title">
          {view === 'hub' ? 'Frilek' : view === 'alphabet' ? 'Alfabetverkstedet' : view === 'numbers' ? 'Tallhylla' : view === 'book' ? 'Den lille boka' : view === 'sign' ? 'Skiltverkstedet' : 'Oppdrag uten skjerm'}
        </h1>
        <span />
      </header>
      {view === 'hub' && (
        <div className="hub">
          <HubTile label="Alfabetveggen" onClick={() => setView('alphabet')} art={<GlyphText text="Aa" height={90} label="" />} />
          <HubTile label="Tallhylla" onClick={() => setView('numbers')} art={<GlyphText text="123" height={80} label="" />} />
          <HubTile label="Parken" onClick={() => go({ name: 'park' })} art={<Icon name="tre" size={84} color={C.greenDark} />} />
          <HubTile label="Den lille boka" onClick={() => setView('book')} art={<Icon name="bok" size={84} color={C.rust} />} />
          <HubTile label="Lag et skilt" onClick={() => setView('sign')} art={<Icon name="blyant" size={84} color={C.blue} />} />
          <HubTile label="Oppdrag uten skjerm" onClick={() => setView('offline')} art={<Icon name="papir" size={84} color={C.woodDark} />} />
        </div>
      )}
      {view === 'alphabet' && (char ? <LetterWorkshop char={char} /> : <AlphabetWall onPick={setChar} />)}
      {view === 'numbers' && (char ? <LetterWorkshop char={char} /> : <NumberShelf onPick={setChar} />)}
      {view === 'book' && <Book />}
      {view === 'offline' && <OfflineMissions />}
      {view === 'sign' && <FreeSign onDone={() => setView('hub')} />}
    </div>
  );
}

function HubTile({ label, art, onClick }: { label: string; art: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="hub-tile" aria-label={label} onClick={onClick}>
      <span className="hub-art">{art}</span>
      <span className="hub-label">{label}</span>
    </button>
  );
}

function AlphabetWall({ onPick }: { onPick: (c: string) => void }) {
  const { state } = useStore();
  return (
    <div className="alphabet-wall" role="group" aria-label="Alle 29 bokstavene">
      {ALPHABET.map((l) => (
        <button key={l} type="button" className={`wall-letter ${state.exploredLetters.includes(l) ? 'is-explored' : ''}`} aria-label={`Bokstaven ${l.toLocaleUpperCase('nb-NO')}`} onClick={() => onPick(l)}>
          <GlyphText text={`${l.toLocaleUpperCase('nb-NO')}${l}`} height="64%" label="" weight={10} />
        </button>
      ))}
    </div>
  );
}

function NumberShelf({ onPick }: { onPick: (c: string) => void }) {
  return (
    <div className="number-shelf" role="group" aria-label="Tallene 0 til 9">
      {DIGITS.map((d) => (
        <button key={d} type="button" className="shelf-number" aria-label={`Tallet ${d}`} onClick={() => onPick(d)}>
          <GlyphText text={d} height="58%" label="" weight={11} />
          <span className="shelf-dots" aria-hidden="true">
            {Array.from({ length: Number(d) }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        </button>
      ))}
    </div>
  );
}

/** En bokstav eller et tall: se formen, hør lyden og skriv. Når S blir tegnet, våkner slangen. */
function LetterWorkshop({ char }: { char: string }) {
  const { lib, update, cues, reducedMotion, state } = useStore();
  const isDigit = /\d/.test(char);
  const entry = lib.alphabet.find((a) => a.letter === char);
  const [form, setForm] = useState<'upper' | 'lower'>(isDigit ? 'upper' : 'upper');
  const target = isDigit ? char : form === 'upper' ? char.toLocaleUpperCase('nb-NO') : char;
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [guide, setGuide] = useState<'trace-wide' | 'trace-narrow' | 'ghost' | 'blank'>('trace-wide');
  const [snake, setSnake] = useState(0);
  const [showSoundNote, setShowSoundNote] = useState(false);
  const isS = target === 'S' || target === 's';

  const explored = () => {
    if (!isDigit && !state.exploredLetters.includes(char)) update((s) => ({ ...s, exploredLetters: [...s.exploredLetters, char] }));
  };

  const playSound = async () => {
    explored();
    if (!entry) {
      void sayText(char);
      return;
    }
    if (entry.isolatedCueId && hasRecording(entry.isolatedCueId)) {
      await playCue(cues.get(entry.isolatedCueId));
      return;
    }
    // Bokstavlyden spilles bare fra opptak. Uten opptak bruker vi hele eksempelordet.
    setShowSoundNote(Boolean(entry.isolatedCueId));
    await playCue(cues.get(entry.exampleCueId), entry.example);
  };

  return (
    <div className="workshop">
      <div className="workshop-side">
        <div className="workshop-letter">
          <GlyphText text={isDigit ? char : `${char.toLocaleUpperCase('nb-NO')}${char}`} height={130} color={C.blue} label={isDigit ? `Tallet ${char}` : `Stor og liten ${char}`} />
        </div>
        {entry && (
          <button type="button" className="workshop-example" onClick={playSound} aria-label={`Hør ${entry.isolatedCueId ? 'lyden' : 'ordet'}: ${entry.example}`}>
            {hasPicture(entry.example) ? <WordPicture word={entry.example} size={90} label="" /> : <Icon name="høyttaler" size={50} />}
            <GlyphText text={entry.example} height={52} label="" />
          </button>
        )}
        {isDigit && (
          <div className="workshop-count" aria-label={`${char} ting`} role="img">
            {Array.from({ length: Number(char) }, (_, i) => (
              <ObjectArt key={i} kind="kongle" size={34} />
            ))}
          </div>
        )}
        {showSoundNote && <p className="adult-how small">Opptak av lyden mangler. Ordet ble spilt i stedet. Lyden kan spilles inn i voksendelen.</p>}
        {entry?.fullWordOnly && <p className="adult-how small">Denne bokstaven øves i hele ord.</p>}
      </div>
      <div className="workshop-write">
        {!isDigit && (
          <div className="seg" role="radiogroup" aria-label="Stor eller liten">
            <button type="button" role="radio" aria-checked={form === 'upper'} className={form === 'upper' ? 'on' : ''} onClick={() => { setForm('upper'); setStrokes([]); setSnake(0); }}>
              <GlyphText text={char.toLocaleUpperCase('nb-NO')} height={40} label="Stor" />
            </button>
            <button type="button" role="radio" aria-checked={form === 'lower'} className={form === 'lower' ? 'on' : ''} onClick={() => { setForm('lower'); setStrokes([]); setSnake(0); }}>
              <GlyphText text={char} height={40} label="Liten" />
            </button>
          </div>
        )}
        <div className="seg" role="radiogroup" aria-label="Skrivestøtte">
          {(
            [
              ['trace-wide', 'Bred bane'],
              ['trace-narrow', 'Smal bane'],
              ['ghost', 'Modell'],
              ['blank', 'Fritt'],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" role="radio" aria-checked={guide === k} className={guide === k ? 'on' : ''} onClick={() => setGuide(k)} aria-label={label}>
              <span className={`guide-swatch g-${k}`} aria-hidden="true" />
            </button>
          ))}
        </div>
        <WritingPad
          target={target}
          mode={guide}
          strokes={strokes}
          onChange={(s) => {
            setStrokes(s);
            explored();
          }}
          label={`Skriv ${target}`}
          overlay={snake > 0 && isS ? <SnakeTrail key={snake} d={GLYPHS[target].strokes[0]} reducedMotion={reducedMotion} /> : null}
        />
        <div className="writing-actions">
          <RoundButton icon="lukk" label="Visk ut" tone="ink" size="m" onClick={() => { setStrokes([]); setSnake(0); }} disabled={!strokes.length} />
          <PillButton
            tone="green"
            disabled={!strokes.length}
            onClick={() => {
              chime('riktig');
              if (isS) setSnake((n) => n + 1);
              update((s) => ({ ...s, writing: [...s.writing, { id: `fri-${Date.now()}`, taskId: 'frilek', levelId: 'frilek', target, strokes, aspect: 1, createdAt: now() }].slice(-300) }));
            }}
          >
            Ferdig
          </PillButton>
        </div>
        {snake > 0 && isS && reducedMotion && (
          <div className="snake-awake" aria-hidden="true">
            <SnakeArt awake size={120} />
          </div>
        )}
      </div>
    </div>
  );
}

function Book() {
  const { state } = useStore();
  const pages = state.bookPageIds.map((id) => state.creations.find((c) => c.id === id)).filter(Boolean) as typeof state.creations;
  const [i, setI] = useState(0);
  if (!pages.length) {
    return (
      <div className="book-empty">
        <Icon name="bok" size={120} color={C.rust} />
        <p>Boka fylles når du lager sider i parken.</p>
      </div>
    );
  }
  const page = pages[Math.min(i, pages.length - 1)];
  return (
    <div className="book">
      <RoundButton icon="tilbake" label="Forrige side" tone="ink" disabled={i === 0} onClick={() => setI(i - 1)} />
      <article className={`book-page-view ${page.kind === 'bokforside' ? 'is-cover' : ''}`} aria-label={`Side ${i + 1} av ${pages.length}`}>
        {page.word && <GlyphText text={page.word} height={80} label={page.word} />}
        <StrokesView strokes={page.strokes} aspect={page.aspect} width="100%" label="Tegning" />
      </article>
      <RoundButton icon="pil" label="Neste side" tone="ink" disabled={i >= pages.length - 1} onClick={() => setI(i + 1)} />
    </div>
  );
}

function OfflineMissions() {
  const { state, update } = useStore();
  return (
    <div className="offline">
      {OFFLINE.map((m) => {
        const done = state.offlineMissionsDone.includes(m.id);
        return (
          <article key={m.id} className={`offline-card ${done ? 'is-done' : ''}`}>
            <div className="offline-art" aria-hidden="true">
              {m.art === 'snake' ? <SnakeArt awake size={130} /> : m.art === 'luther' ? <LutherArt size={120} /> : m.art === 'mus' ? <WordPicture word="mus" size={110} label="" /> : <ObjectArt kind="kloss" size={100} />}
            </div>
            <p>{m.text}</p>
            <div className="offline-actions">
              <RoundButton icon="høyttaler" label="Les oppdraget" tone="ink" size="m" onClick={() => void sayText(m.text)} />
              <PillButton
                tone={done ? 'cream' : 'green'}
                aria-label={done ? 'Gjort' : 'Marker som gjort'}
                onClick={() => update((s) => ({ ...s, offlineMissionsDone: done ? s.offlineMissionsDone.filter((x) => x !== m.id) : [...s.offlineMissionsDone, m.id] }))}
              >
                <Icon name="hake" size={30} />
              </PillButton>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Fritt skilt til parken, med samme verktøy som i oppdragene. */
function FreeSign({ onDone }: { onDone: () => void }) {
  const { update, lib } = useStore();
  const [saved, setSaved] = useState<unknown>(undefined);
  const level = lib.levelById.get('S3')!;
  return (
    <div className="free-sign">
      <CreateTask
        task={{ id: 'frilek-skilt', type: 'create', skill: 'skape', prompt: 'Lag et skilt', assessment: 'completion_only', params: { artifact: 'skilt', wordSuggestions: ['sol', 'mus', 'is'] } }}
        level={level}
        help={0}
        solved={false}
        respond={() => undefined}
        useAnswerAudio={() => undefined}
        markAdult={() => undefined}
        reducedMotion
        saved={saved}
        save={setSaved}
        complete={(out) => {
          update((s) => ({ ...s, creations: [...s.creations, { id: `fritt-${Date.now()}`, kind: 'fritt', word: out?.word ?? '', strokes: out?.strokes ?? [], aspect: out?.aspect ?? 0.58, createdAt: now() }] }));
          onDone();
        }}
      />
    </div>
  );
}
