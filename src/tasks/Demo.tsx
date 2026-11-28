import { useEffect, useState } from 'react';
import type { Task } from '../content/types';
import { GlyphText } from '../writing/Glyph';
import { ObjectArt, objectKind } from '../art/objects';
import { WordPicture, ActionScene } from '../art/pictures';
import { caseAnswer, correctOption } from '../content/keys';
import { C } from '../art/palette';
import { useStore } from '../app/store';
import { playCue } from '../audio/audio';

/**
 * Demonstrasjon med et annet eksempel enn selve oppgaven, så barnet ser
 * hvordan man gjør det uten å få svaret servert.
 */
const DEMO_LETTERS = ['s', 'm', 'l', 'a', 'i', 'o', 'u', 'e'];
const DEMO_WORDS = ['sol', 'mus', 'is', 'lam', 'sel', 'bil'];

function otherThan<T>(list: T[], avoid: (T | undefined)[]): T {
  return list.find((x) => !avoid.includes(x)) ?? list[0];
}

export function Demo({ task }: { task: Task }) {
  const { cues } = useStore();
  const p = task.params;
  const answer = correctOption(task);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => s + 1), 700);
    return () => clearInterval(t);
  }, []);

  switch (task.type) {
    case 'sound':
    case 'vis':
    case 'gap':
    case 'first': {
      if (task.type === 'first' || task.type === 'gap') {
        const w = otherThan(DEMO_WORDS, [p.word]);
        return (
          <div className="demo-card">
            <WordPicture word={w} size={110} />
            <button type="button" className="demo-play" onClick={() => void playCue(cues.get(`ord-${w}`))} aria-label={`Hør eksempelordet ${w}`}>
              <GlyphText text={w} height={70} label="" />
            </button>
            <span className="demo-arrow" aria-hidden="true">→</span>
            <span className={`demo-pop ${step > 1 ? 'on' : ''}`}>
              <GlyphText text={task.type === 'first' ? w[0] : w[w.length - 1]} height={84} color={C.coral} label={`Eksempel: ${task.type === 'first' ? 'første' : 'siste'} bokstav i ${w}`} />
            </span>
          </div>
        );
      }
      const l = otherThan(DEMO_LETTERS, [String(answer), ...(p.options ?? []).map(String)]);
      return (
        <div className="demo-card">
          <button type="button" className="demo-play" onClick={() => void playCue(cues.get(`lyd-${l}`))} aria-label={`Hør eksempellyden for ${l}`}>
            <GlyphText text={l} height={90} label="" />
          </button>
          <span className="demo-arrow" aria-hidden="true">=</span>
          <span className={`demo-pop ${step > 1 ? 'on' : ''}`}>
            <GlyphText text={l} height={90} color={C.coral} label={`Eksempel: ${l} hører sammen med ${l}`} />
          </span>
        </div>
      );
    }
    case 'case': {
      const l = otherThan(['B', 'D', 'R', 'T', 'L'], [p.model, caseAnswer(p.model ?? '')]);
      return (
        <div className="demo-card">
          <GlyphText text={l} height={100} label={`Eksempel: stor ${l}`} />
          <span className="demo-arrow" aria-hidden="true">↔</span>
          <span className={`demo-pop ${step > 1 ? 'on' : ''}`}>
            <GlyphText text={l.toLocaleLowerCase('nb-NO')} height={100} color={C.coral} label={`og liten ${l.toLocaleLowerCase('nb-NO')}`} />
          </span>
        </div>
      );
    }
    case 'blend':
    case 'assemble': {
      const w = otherThan(DEMO_WORDS, [p.word, ...(p.options ?? []).map(String)]);
      const shown = Math.min(w.length, step);
      return (
        <div className="demo-card">
          <div className="demo-blend" aria-label={`Eksempel: ${w.split('').join(' ')} blir ${w}`} role="img">
            {[...w].map((ch, i) => (
              <GlyphText key={i} text={ch} height={80} color={i < shown ? C.coral : C.line} label="" />
            ))}
          </div>
          <span className="demo-arrow" aria-hidden="true">→</span>
          <span className={`demo-pop ${step > w.length ? 'on' : ''}`}>
            <WordPicture word={w} size={100} />
          </span>
        </div>
      );
    }
    case 'sentence': {
      return (
        <div className="demo-card">
          <div className="note-paper small">
            <GlyphText text="Se en sol." height={60} label="Eksempel: Se en sol." />
          </div>
          <span className="demo-arrow" aria-hidden="true">→</span>
          <span className={`demo-pop ${step > 1 ? 'on' : ''}`}>
            <ActionScene id="look_sol" size={140} />
          </span>
        </div>
      );
    }
    case 'order': {
      const a = (p.answer as number[]) ?? [];
      const start = a[0] > 3 ? 1 : 5;
      return (
        <div className="demo-card">
          {[start, start + 1, start + 2].map((n, i) => (
            <span key={n} className={`demo-tile ${step > i ? 'on' : ''}`}>
              <GlyphText text={String(n)} height={70} label="" />
            </span>
          ))}
          <span className="sr-only">Eksempel: {start}, {start + 1}, {start + 2}. Minst først.</span>
        </div>
      );
    }
    case 'trace':
    case 'copy':
    case 'freewrite':
      return (
        <div className="demo-card">
          <GlyphText text={p.target ?? ''} height={150} color={C.coral} label={`Slik skrives ${p.target}`} className="demo-draw" />
        </div>
      );
    default: {
      // Tall: tell et annet antall høyt, én om gangen.
      const n = typeof answer === 'number' ? (answer === 2 ? 3 : 2) : 2;
      const kind = objectKind(p.object);
      return (
        <div className="demo-card">
          <div className="demo-count" role="img" aria-label={`Eksempel: vi teller ${n} ting, én om gangen`}>
            {Array.from({ length: n }, (_, i) => (
              <span key={i} className={`demo-item ${step > i ? 'on' : ''}`}>
                <ObjectArt kind={kind} size={64} />
                <GlyphText text={String(i + 1)} height={36} color={step > i ? C.coral : 'transparent'} label="" />
              </span>
            ))}
          </div>
        </div>
      );
    }
  }
}
