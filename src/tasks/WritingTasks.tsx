import { useEffect, useRef, useState } from 'react';
import type { TaskProps } from './types';
import { WritingPad, fieldBox } from '../writing/WritingPad';
import { GlyphText } from '../writing/Glyph';
import { GLYPHS, ALPHABET } from '../writing/glyphs';
import type { Stroke } from '../engine/state';
import { PillButton, RoundButton } from '../ui/Buttons';
import { Icon } from '../ui/icons';
import { WordPicture } from '../art/pictures';
import { hasPicture } from '../art/wordPictureList';
import { C } from '../art/palette';
import { chime } from '../audio/audio';
import { assetUrl } from '../art/assets';

/**
 * Slangen våkner og kryper langs S-en før den vrikker av gårde.
 * Kroppen er et grønt stykke som glir langs skrivebanen.
 */
export function SnakeTrail({ d, reducedMotion }: { d: string; reducedMotion: boolean }) {
  const ref = useRef<SVGPathElement>(null);
  const [len, setLen] = useState(0);
  useEffect(() => {
    try {
      setLen(ref.current?.getTotalLength() ?? 0);
    } catch {
      setLen(0);
    }
  }, [d]);
  const body = len * 0.42;
  const painted = assetUrl('slange');
  if (reducedMotion) {
    return (
      <g className="snake-still" aria-hidden="true">
        <path d={d} fill="none" stroke={C.green} strokeWidth="9" strokeLinecap="round" opacity="0.9" />
      </g>
    );
  }
  return (
    <g className="snake-trail" aria-hidden="true">
      <path ref={ref} d={d} fill="none" stroke="none" />
      {len > 0 && painted && (
        <g className="snake-head painted">
          <image href={painted} x="-44" y="-16" width="60" height="32" preserveAspectRatio="xMidYMid meet" />
          <animateMotion dur="2.1s" fill="freeze" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear" path={d} />
        </g>
      )}
      {len > 0 && !painted && (
        <>
          <path d={d} fill="none" stroke={C.line} strokeWidth="13" strokeLinecap="round" strokeDasharray={`${body} ${len * 2}`} style={{ ['--len' as string]: `${len}px`, ['--body' as string]: `${body}px` }} className="snake-body" />
          <path d={d} fill="none" stroke={C.green} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${body} ${len * 2}`} style={{ ['--len' as string]: `${len}px`, ['--body' as string]: `${body}px` }} className="snake-body" />
          <g className="snake-head">
            <ellipse cx="0" cy="0" rx="9" ry="7" fill={C.green} stroke={C.line} strokeWidth="2.5" />
            <circle cx="2" cy="-4" r="3" fill={C.white} stroke={C.line} strokeWidth="1.2" />
            <circle cx="3" cy="-4" r="1.4" fill={C.black} />
            <path d="M9,1 l5,2 m-5,-2 l5,-1" stroke={C.coral} strokeWidth="1.4" strokeLinecap="round" />
            <animateMotion dur="2.1s" fill="freeze" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear" path={d} />
          </g>
        </>
      )}
    </g>
  );
}

function Toolbar({ strokes, onUndo, onClear }: { strokes: Stroke[]; onUndo: () => void; onClear: () => void }) {
  return (
    <div className="pad-tools">
      <RoundButton icon="angre" label="Angre siste strek" tone="ink" size="m" onClick={onUndo} disabled={!strokes.length} />
      <RoundButton icon="lukk" label="Visk ut alt" tone="ink" size="m" onClick={onClear} disabled={!strokes.length} />
    </div>
  );
}

function useStrokes(saved: unknown, save: (d: unknown) => void) {
  const [strokes, setStrokes] = useState<Stroke[]>((saved as { strokes?: Stroke[] })?.strokes ?? []);
  const set = (s: Stroke[]) => {
    setStrokes(s);
    save({ strokes: s });
  };
  return [strokes, set] as const;
}

export function TraceTask({ task, complete, solved, saved, save, reducedMotion }: TaskProps) {
  const p = task.params;
  const target = p.target!;
  const [strokes, setStrokes] = useStrokes(saved, save);
  const [snake, setSnake] = useState(false);
  const isS = target === 'S' || target === 's';
  const box = fieldBox(target, 'trace-wide');
  const finish = () => {
    chime('riktig');
    if (isS) {
      setSnake(true);
      setTimeout(() => complete({ strokes, aspect: box.h / box.w }), reducedMotion ? 900 : 2600);
    } else complete({ strokes, aspect: box.h / box.w });
  };
  return (
    <div className="task-body writing-task">
      <WritingPad
        target={target}
        mode={p.guide === 'narrow' ? 'trace-narrow' : 'trace-wide'}
        strokes={strokes}
        onChange={setStrokes}
        label={`Skrivefelt. Tegn ${target} langs sporet, fra den røde prikken.`}
        overlay={snake && isS ? <SnakeTrail d={GLYPHS[target].strokes[0]} reducedMotion={reducedMotion} /> : null}
      />
      <div className="writing-actions">
        <Toolbar strokes={strokes} onUndo={() => setStrokes(strokes.slice(0, -1))} onClear={() => setStrokes([])} />
        <PillButton tone="green" onClick={finish} disabled={!strokes.length || solved || snake}>
          Ferdig
        </PillButton>
      </div>
    </div>
  );
}

export function CopyTask({ task, complete, solved, saved, save }: TaskProps) {
  const target = task.params.target!;
  const [strokes, setStrokes] = useStrokes(saved, save);
  const box = fieldBox(target, 'blank');
  return (
    <div className="task-body writing-task copy-layout">
      <div className="model-card writing-model">
        <GlyphText text={target} height={170} color={C.blue} label={`Modell: ${target}`} weight={9} />
      </div>
      <WritingPad target={target} mode="blank" strokes={strokes} onChange={setStrokes} label={`Skrivefelt. Skriv ${target} ved siden av modellen.`} />
      <div className="writing-actions">
        <Toolbar strokes={strokes} onUndo={() => setStrokes(strokes.slice(0, -1))} onClear={() => setStrokes([])} />
        <PillButton
          tone="green"
          onClick={() => {
            chime('riktig');
            complete({ strokes, aspect: box.h / box.w });
          }}
          disabled={!strokes.length || solved}
        >
          Ferdig
        </PillButton>
      </div>
    </div>
  );
}

export function FreewriteTask({ task, complete, solved, saved, save }: TaskProps) {
  const target = task.params.target!;
  const [strokes, setStrokes] = useStrokes(saved, save);
  const [ghost, setGhost] = useState(false);
  const box = fieldBox(target, 'blank');
  useEffect(() => {
    if (!ghost) return;
    const t = setTimeout(() => setGhost(false), 4000);
    return () => clearTimeout(t);
  }, [ghost]);
  return (
    <div className="task-body writing-task">
      <WritingPad target={target} mode={ghost ? 'ghost' : 'blank'} strokes={strokes} onChange={setStrokes} label="Skrivefelt for fri skriving" />
      <div className="writing-actions">
        <Toolbar strokes={strokes} onUndo={() => setStrokes(strokes.slice(0, -1))} onClear={() => setStrokes([])} />
        <PillButton tone="cream" onClick={() => setGhost(true)} aria-label="Vis eksempel en liten stund">
          <Icon name="øye" size={28} /> Eksempel
        </PillButton>
        <PillButton
          tone="green"
          onClick={() => {
            chime('riktig');
            complete({ strokes, aspect: box.h / box.w });
          }}
          disabled={solved}
        >
          Ferdig
        </PillButton>
      </div>
    </div>
  );
}

const PAINT = [C.coral, C.blue, C.green, C.mustard, C.line];

/** Lage et skilt eller en side: tegne, skrive selv eller legge bokstavbrikker. */
export function CreateTask({ task, complete, solved, saved, save }: TaskProps) {
  const p = task.params;
  const st = saved as { strokes?: Stroke[]; word?: string; color?: string } | undefined;
  const [strokes, setStrokesRaw] = useState<Stroke[]>(st?.strokes ?? []);
  const [word, setWordRaw] = useState(st?.word ?? '');
  const [color, setColor] = useState(st?.color ?? C.coral);
  const [letters, setLetters] = useState(false);
  const aspect = 0.58;
  const persist = (s: Stroke[], w: string, c = color) => save({ strokes: s, word: w, color: c });
  const setStrokes = (s: Stroke[]) => {
    setStrokesRaw(s);
    persist(s, word);
  };
  const setWord = (w: string) => {
    setWordRaw(w);
    persist(strokes, w);
  };
  const isBook = p.artifact === 'bokforside' || p.artifact === 'bokside';
  return (
    <div className="task-body create-task">
      <div className="suggestions" role="group" aria-label="Forslag til ord">
        {(p.wordSuggestions ?? []).map((w) => (
          <button key={w} type="button" className={`suggestion ${word === w ? 'is-picked' : ''}`} aria-label={`Bruk ordet ${w}`} aria-pressed={word === w} onClick={() => setWord(word === w ? '' : w)}>
            {hasPicture(w) && <WordPicture word={w} size={54} label="" />}
            <GlyphText text={w} height={46} label="" weight={10} />
          </button>
        ))}
        <button type="button" className={`suggestion ${letters ? 'is-picked' : ''}`} aria-label="Legg bokstaver selv" aria-pressed={letters} onClick={() => setLetters(!letters)}>
          <GlyphText text="abc" height={42} label="" weight={10} />
        </button>
      </div>
      <div className={`artifact ${isBook ? 'book-page' : 'wood-sign'}`}>
        <div className="artifact-word" aria-live="polite">
          {word ? <GlyphText text={word} height={70} label={`Ordet på skiltet: ${word}`} weight={10} /> : <span className="artifact-empty" aria-hidden="true" />}
        </div>
        <WritingPad target="" mode="draw" drawAspect={aspect} strokes={strokes} onChange={setStrokes} color={color} label="Tegne- og skrivefelt" />
      </div>
      {letters && (
        <div className="letter-strip" role="group" aria-label="Bokstavbrikker">
          {ALPHABET.map((l) => (
            <button key={l} type="button" className="letter-key" aria-label={`Legg til ${l}`} onClick={() => word.length < 10 && setWord(word + l)}>
              <GlyphText text={l} height={36} label="" weight={11} />
            </button>
          ))}
          <button type="button" className="letter-key back" aria-label="Ta bort siste bokstav" onClick={() => setWord(word.slice(0, -1))}>
            <Icon name="angre" size={26} />
          </button>
        </div>
      )}
      <div className="writing-actions">
        <div className="paints" role="radiogroup" aria-label="Farge">
          {PAINT.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={`Farge ${c === C.coral ? 'korall' : c === C.blue ? 'blå' : c === C.green ? 'grønn' : c === C.mustard ? 'gul' : 'brun'}`}
              className={`paint ${color === c ? 'is-on' : ''}`}
              style={{ background: c }}
              onClick={() => {
                setColor(c);
                persist(strokes, word, c);
              }}
            />
          ))}
        </div>
        <Toolbar strokes={strokes} onUndo={() => setStrokes(strokes.slice(0, -1))} onClear={() => setStrokes([])} />
        <PillButton
          tone="green"
          onClick={() => {
            chime('riktig');
            complete({ strokes, aspect, word });
          }}
          disabled={solved || (!strokes.length && !word)}
        >
          Ferdig
        </PillButton>
      </div>
    </div>
  );
}
