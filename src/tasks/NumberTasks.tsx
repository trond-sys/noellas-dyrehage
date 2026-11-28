import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { TaskProps } from './types';
import { ChoiceGrid } from './common';
import { Tile } from './drag';
import { GlyphText } from '../writing/Glyph';
import { Container, ObjectArt, OBJECT_WORDS, objectKind, type ObjectKind } from '../art/objects';
import { MinaArt, BongoArt, UllaArt, LutherArt } from '../art/characters';
import { hashString, makeRng } from '../engine/rng';
import { chime, playCue } from '../audio/audio';
import { useStore } from '../app/store';
import { PillButton } from '../ui/Buttons';
import { Icon } from '../ui/icons';
import { C } from '../art/palette';

const digit = (v: string | number) => <GlyphText text={String(v)} height="66%" label="" weight={10} />;
const numLabel = (v: string | number) => `Tallet ${v}`;

/** Spredte, ikke-overlappende plasser. Samme oppgave gir samme oppsett ved gjenopptak. */
export function scatter(n: number, seedText: string, cols = 5, rows = 3): { x: number; y: number; r: number }[] {
  const rng = makeRng(hashString(seedText));
  const c = Math.max(cols, Math.ceil(Math.sqrt(n * 1.6)));
  const r = Math.max(rows, Math.ceil(n / c) + 1);
  const cells = rng.shuffle(Array.from({ length: c * r }, (_, i) => i)).slice(0, n);
  return cells.map((cell) => ({
    x: ((cell % c) + 0.5 + (rng.next() - 0.5) * 0.45) / c,
    y: (Math.floor(cell / c) + 0.5 + (rng.next() - 0.5) * 0.4) / r,
    r: (rng.next() - 0.5) * 30,
  }));
}

function plural(kind: ObjectKind, n: number) {
  return OBJECT_WORDS[kind][n === 1 ? 0 : 1];
}

/** Én ting som kan trykkes på. */
function Thing({ kind, onTap, label, done, size = 64, children, className = '' }: { kind: ObjectKind; onTap?: () => void; label: string; done?: boolean; size?: number; children?: ReactNode; className?: string }) {
  return (
    <button type="button" className={`thing ${done ? 'is-done' : ''} ${className}`} aria-label={label} onClick={onTap} disabled={!onTap}>
      <ObjectArt kind={kind} size={size} />
      {children}
    </button>
  );
}

/** Tallkort, med valgfri knapp for å høre tallet (teller som hjelp). */
function NumberCard({ n, onHear }: { n: number; onHear?: () => void }) {
  return (
    <div className="number-card">
      <GlyphText text={String(n)} height={110} label={`Tallkort: ${n}`} weight={11} />
      {onHear && (
        <button type="button" className="hint-audio small" aria-label="Hør tallet (teller som hjelp)" title="Hør tallet" onClick={onHear}>
          <Icon name="høyttaler" size={24} />
        </button>
      )}
    </div>
  );
}

// ---------------- Telle ----------------

export function CountTask({ task, help, respond, solved, save, saved }: TaskProps) {
  const p = task.params;
  const kind = objectKind(p.object);
  const n = p.count ?? 0;
  const spots = useMemo(() => scatter(n, task.id + n), [task.id, n]);
  const [counted, setCounted] = useState<number[]>((saved as { counted?: number[] })?.counted ?? []);
  useEffect(() => {
    if (help >= 3 && counted.length < n) {
      const all = Array.from({ length: n }, (_, i) => i);
      setCounted(all);
    }
  }, [help]); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = (i: number) => {
    if (counted.includes(i)) return;
    const next = [...counted, i];
    setCounted(next);
    save({ counted: next });
    chime('tapp');
  };
  const isMail = kind === 'brev' && n === 0;
  return (
    <div className="task-body number-task">
      <div className="count-stage">
        {isMail ? (
          <div className="empty-mailbox" role="img" aria-label="En tom postkasse">
            <Container kind="postkasse" width={220} />
          </div>
        ) : (
          <div className="scatter-field" role="group" aria-label={`Ting som skal telles. Trykk på hver ting én gang.`}>
            {spots.map((s, i) =>
              counted.includes(i) ? null : (
                <span key={i} className="scatter-spot" style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, transform: `translate(-50%,-50%) rotate(${s.r}deg)` }}>
                  <Thing kind={kind} size={84} label={`${OBJECT_WORDS[kind][0]}, ikke telt`} onTap={() => tap(i)} />
                </span>
              ),
            )}
          </div>
        )}
        <div className="counted-row" aria-live="polite" aria-label={`Telt: ${counted.length}`}>
          {counted.map((i, k) => (
            <span key={i} className="counted-item">
              <ObjectArt kind={kind} size={58} />
              <span className="counted-number">
                <GlyphText text={String(k + 1)} height={30} label="" weight={12} />
              </span>
            </span>
          ))}
        </div>
      </div>
      <ChoiceGrid options={p.options!} correct={n} render={digit} describe={numLabel} onPick={(ok) => respond(ok)} help={help} solved={solved} hideOne size="m" />
    </div>
  );
}

// ---------------- Dele ut ----------------

const RECEIVERS = [MinaArt, BongoArt, UllaArt, LutherArt];

export function GiveTask({ task, help, respond, solved, save, saved, useAnswerAudio }: TaskProps) {
  const p = task.params;
  const kind = objectKind(p.object);
  const targets = p.targets ?? [1];
  const available = p.available ?? 5;
  const { cues } = useStore();
  const st = saved as { where?: (number | null)[]; active?: number } | undefined;
  const [where, setWhere] = useState<(number | null)[]>(st?.where ?? Array(available).fill(null));
  const [active, setActive] = useState(st?.active ?? 0);
  const spots = useMemo(() => scatter(available, task.id + 'give', 7, 2), [task.id, available]);
  const multi = targets.length > 1;
  const containerKind = multi ? 'skål' : kind === 'frø' ? 'potte' : kind === 'kjeks' ? 'skål' : 'kurv';

  const persist = (w: (number | null)[], a = active) => {
    setWhere(w);
    save({ where: w, active: a });
  };
  const counts = targets.map((_, t) => where.filter((x) => x === t).length);

  const check = () => {
    const ok = counts.every((c, i) => c === targets[i]);
    chime(ok ? 'riktig' : 'prøv');
    respond(ok);
  };

  return (
    <div className="task-body number-task">
      {p.numberDisplay === 'card' && (
        <NumberCard
          n={targets[0]}
          onHear={() => {
            useAnswerAudio();
            void playCue(cues.get(`tall-${targets[0]}`));
          }}
        />
      )}
      <div className={`receivers n-${targets.length}`} role="group" aria-label={multi ? 'Skåler. Trykk på en skål for å velge den.' : 'Beholder'}>
        {targets.map((t, i) => {
          const Who = RECEIVERS[i % RECEIVERS.length];
          return (
            <button
              key={i}
              type="button"
              data-drop={`r-${i}`}
              className={`receiver ${multi && active === i ? 'is-active' : ''}`}
              aria-label={`${multi ? `Skål ${i + 1}` : 'Beholderen'}: ${counts[i]} ${plural(kind, counts[i])}${multi && active === i ? ', valgt' : ''}`}
              onClick={() => {
                setActive(i);
                save({ where, active: i });
              }}
            >
              {multi && (
                <span className="receiver-animal" aria-hidden="true">
                  <Who size={84} />
                </span>
              )}
              <Container kind={containerKind} width={multi ? 190 : 300}>
                <div className="receiver-items">
                  {where.map((w, k) =>
                    w === i ? (
                      <span
                        key={k}
                        role="button"
                        tabIndex={0}
                        className="placed"
                        aria-label={`Ta ut ${OBJECT_WORDS[kind][0]}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (solved) return;
                          persist(where.map((x, j) => (j === k ? null : x)));
                        }}
                      >
                        <ObjectArt kind={kind} size={multi ? 50 : 52} />
                      </span>
                    ) : null,
                  )}
                  {help >= 1 &&
                    Array.from({ length: Math.max(0, t - counts[i]) }, (_, k) => <span key={`h${k}`} className={`slot-hint ${help >= 3 ? 'is-guided' : ''}`} aria-hidden="true" />)}
                </div>
              </Container>
            </button>
          );
        })}
      </div>
      <div className="pile" role="group" aria-label={`${where.filter((w) => w === null).length} ${plural(kind, 2)} å dele ut`}>
        {spots.map((s, k) =>
          where[k] === null ? (
            <span key={k} className="pile-spot" style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}>
              <Tile
                id={`g${k}`}
                selected={false}
                label={`${OBJECT_WORDS[kind][0]}. Trykk for å legge ${multi ? 'i valgt skål' : 'i beholderen'}`}
                disabled={solved}
                onTap={() => persist(where.map((x, j) => (j === k ? active : x)))}
                onDrop={(d) => {
                  const r = Number(d.replace('r-', ''));
                  if (!Number.isNaN(r)) persist(where.map((x, j) => (j === k ? r : x)));
                }}
                className="thing-tile"
              >
                <ObjectArt kind={kind} size={72} />
              </Tile>
            </span>
          ) : null,
        )}
      </div>
      <div className="done-row">
        <PillButton tone="green" onClick={check} disabled={solved}>
          Ferdig
        </PillButton>
      </div>
    </div>
  );
}

// ---------------- Sammenligne ----------------

export function CompareTask({ task, help, respond, solved }: TaskProps) {
  const p = task.params;
  const kind = objectKind(p.object);
  const groups = p.groups ?? [3, 4];
  const correct = p.relation === 'equal' ? 'like' : p.relation === 'most' ? (groups[0] > groups[1] ? 'a' : 'b') : groups[0] < groups[1] ? 'a' : 'b';
  // Den minste gruppen spres mer, så areal ikke avslører svaret.
  const layouts = groups.map((count, i) => scatter(count, `${task.id}-${i}`, groups[i] <= groups[1 - i] ? 5 : 4, groups[i] <= groups[1 - i] ? 3 : 2));
  const [wrong, setWrong] = useState<string[]>([]);
  const lined = help >= 1;
  const pick = (v: string) => {
    if (solved || wrong.includes(v)) return;
    const ok = v === correct;
    chime(ok ? 'riktig' : 'prøv');
    if (!ok) setWrong((w) => [...w, v]);
    respond(ok);
  };
  const cls = (v: string) => `${wrong.includes(v) ? 'is-wrong' : ''} ${help >= 3 && v === correct && !solved ? 'is-guided' : ''} ${solved && v === correct ? 'is-right' : ''}`;
  return (
    <div className="task-body number-task">
      <div className="trays">
        {groups.map((_n, gi) => {
          const v = gi === 0 ? 'a' : 'b';
          return (
            <button key={gi} type="button" className={`tray ${cls(v)}`} aria-label={`Brettet ${gi === 0 ? 'til venstre' : 'til høyre'}`} disabled={solved || wrong.includes(v)} onClick={() => pick(v)}>
              <Container kind="brett" width="100%" />
              <span className={`tray-items ${lined ? 'is-lined' : ''}`}>
                {layouts[gi].map((s, i) => (
                  <span
                    key={i}
                    className="tray-spot"
                    style={lined ? undefined : { left: `${s.x * 100}%`, top: `${s.y * 100}%`, transform: `translate(-50%,-50%) rotate(${s.r}deg)` }}
                  >
                    <ObjectArt kind={kind} size={lined ? 46 : 60} />
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className={`choice equal-choice ${cls('like')}`} aria-label="Like mange" disabled={solved || wrong.includes('like')} onClick={() => pick('like')}>
        <svg viewBox="0 0 80 60" width="64%" aria-hidden="true">
          <path d="M14,22 H66 M14,40 H66" stroke={C.line} strokeWidth="8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

// ---------------- Rekkefølge ----------------

export function OrderTask({ task, help, respond, solved, save, saved, level }: TaskProps) {
  const p = task.params;
  const answer = (p.answer as number[]) ?? [];
  const tiles = (p.tiles ?? []).map(Number);
  const [slots, setSlots] = useState<(number | null)[]>((saved as { slots?: (number | null)[] })?.slots ?? Array(answer.length).fill(null));
  const [selected, setSelected] = useState<number | null>(null);
  const [shake, setShake] = useState(false);
  const tickets = level.areaId === 'park';

  useEffect(() => {
    if (help >= 1 && slots[0] === null) {
      const i = tiles.findIndex((t, k) => t === answer[0] && !slots.includes(k));
      if (i >= 0) place(i, 0);
    }
  }, [help]); // eslint-disable-line react-hooks/exhaustive-deps

  function place(tileIndex: number, slot: number) {
    if (solved) return;
    const next = slots.map((s) => (s === tileIndex ? null : s));
    next[slot] = tileIndex;
    setSlots(next);
    setSelected(null);
    save({ slots: next });
    if (next.every((s) => s !== null)) {
      const ok = next.every((s, i) => tiles[s!] === answer[i]);
      chime(ok ? 'riktig' : 'prøv');
      if (!ok) {
        setShake(true);
        setTimeout(() => {
          setShake(false);
          const kept = next.map((s, i) => (s !== null && tiles[s] === answer[i] ? s : null));
          setSlots(kept);
          save({ slots: kept });
        }, 650);
      }
      respond(ok);
    }
  }

  return (
    <div className="task-body number-task">
      <div className={`order-row ${tickets ? 'tickets' : 'houses'} ${shake ? 'shake' : ''}`} role="group" aria-label="Plasser fra minst til størst">
        {slots.map((s, i) => (
          <button
            key={i}
            type="button"
            data-drop={`slot-${i}`}
            className={`order-slot ${s !== null ? 'is-filled' : ''} ${selected !== null ? 'is-target' : ''}`}
            aria-label={s !== null ? `Plass ${i + 1}: ${tiles[s]}` : `Plass ${i + 1}, tom`}
            onClick={() => {
              if (selected !== null) place(selected, i);
              else if (s !== null && !solved) {
                const next = slots.map((x, k) => (k === i ? null : x));
                setSlots(next);
                save({ slots: next });
              }
            }}
          >
            {!tickets && (
              <svg className="house-roof" viewBox="0 0 100 40" aria-hidden="true">
                <path d="M4,38 L50,4 L96,38 Z" fill={C.rust} stroke={C.line} strokeWidth="4" strokeLinejoin="round" />
              </svg>
            )}
            <span className="order-slot-face">
              {s !== null ? digit(tiles[s]) : help >= 3 ? <GlyphText text={String(answer[i])} height="60%" color={C.greyLight} label="" /> : null}
            </span>
          </button>
        ))}
      </div>
      <div className="tile-tray" role="group" aria-label="Tallbrikker">
        {tiles.map((t, i) =>
          slots.includes(i) ? (
            <span key={i} className="tile-ghost wide" aria-hidden="true" />
          ) : (
            <Tile key={i} id={`o${i}`} selected={selected === i} label={`Brikke ${t}`} disabled={solved} onTap={() => setSelected(selected === i ? null : i)} onDrop={(d) => place(i, Number(d.replace('slot-', '')))} className="wide">
              {digit(t)}
            </Tile>
          ),
        )}
      </div>
    </div>
  );
}

// ---------------- Legge til og ta bort ----------------

export function ChangeTask({ task, help, respond, solved, save, saved, level }: TaskProps) {
  const p = task.params;
  const kind = objectKind(p.object);
  const initial = p.initial ?? 0;
  const delta = p.delta ?? 0;
  const answer = p.answer as number;
  const st = saved as { moved?: number; removed?: number[] } | undefined;
  const [moved, setMoved] = useState(st?.moved ?? 0);
  // Ved «ta bort» kan barnet velge hvilke ting som skal bort.
  const [removedSet, setRemovedSet] = useState<number[]>(st?.removed ?? []);
  const need = Math.abs(delta);
  const actionDone = moved >= need || help >= 3;
  const shown = delta >= 0 ? initial + moved : initial - moved;
  const options = useMemo(() => {
    const rng = makeRng(hashString(task.id + 'opts'));
    const set = new Set([answer]);
    for (const d of rng.shuffle([-1, 1, 2, -2])) {
      if (set.size >= 3) break;
      if (answer + d >= 0) set.add(answer + d);
    }
    return rng.shuffle([...set]);
  }, [task.id, answer]);

  const move = (index?: number) => {
    if (moved >= need || solved) return;
    const m = moved + 1;
    const r = index === undefined ? removedSet : [...removedSet, index];
    setMoved(m);
    setRemovedSet(r);
    save({ moved: m, removed: r });
    chime('tapp');
  };

  const equation = level.areaId === 'park' && solved;
  return (
    <div className="task-body number-task">
      <div className="change-stage">
        <div className="change-group" role="group" aria-label={`Her ligger ${shown} ${plural(kind, shown)}`}>
          {Array.from({ length: delta >= 0 ? initial + moved : initial }, (_, i) => {
            const removed = delta < 0 && removedSet.includes(i);
            const added = delta >= 0 && i >= initial;
            return (
              <span key={i} className={`change-item ${removed ? 'is-removed' : ''} ${added ? 'is-added' : ''}`}>
                <Thing
                  kind={kind}
                  size={76}
                  label={removed ? `${OBJECT_WORDS[kind][0]}, tatt bort` : delta < 0 && !actionDone ? `Ta bort ${OBJECT_WORDS[kind][0]}` : OBJECT_WORDS[kind][0]}
                  onTap={delta < 0 && !removed && !actionDone ? () => move(i) : undefined}
                />
              </span>
            );
          })}
        </div>
        {delta >= 0 && (
          <div className="change-pile" role="group" aria-label={`${need - moved} å legge til`}>
            {Array.from({ length: need - moved }, (_, i) => (
              <Thing key={i} kind={kind} size={76} label={`Legg til ${OBJECT_WORDS[kind][0]}`} onTap={() => move()} className="is-new" />
            ))}
          </div>
        )}
        {delta < 0 && !actionDone && (
          <p className="sr-only">Trykk på det du vil ta bort.</p>
        )}
      </div>
      {actionDone ? (
        <ChoiceGrid options={options} correct={answer} render={digit} describe={numLabel} onPick={(ok) => respond(ok)} help={help} solved={solved} hideOne size="m" />
      ) : (
        <div className="action-hint" aria-hidden="true">
          <Icon name="hånd" size={44} />
        </div>
      )}
      {equation && (
        <div className="equation" role="img" aria-label={`${initial} ${delta >= 0 ? 'pluss' : 'minus'} ${need} er ${answer}`}>
          <GlyphText text={String(initial)} height={60} label="" />
          <span className="eq-sign">{delta >= 0 ? '+' : '−'}</span>
          <GlyphText text={String(need)} height={60} label="" />
          <span className="eq-sign">=</span>
          <GlyphText text={String(answer)} height={60} color={C.coral} label="" />
        </div>
      )}
    </div>
  );
}

// ---------------- Tiere og enere ----------------

export function Group10Task({ task, help, respond, solved, save, saved }: TaskProps) {
  const p = task.params;
  const kind = objectKind(p.object);
  const tens = p.tens ?? 1;
  const ones = p.ones ?? 0;
  const answer = p.answer as number;
  const frames = Math.max(2, tens);
  const supply = answer + 3;
  const st = saved as { frames?: number[]; loose?: number; target?: 'frame' | 'loose' } | undefined;
  const [inFrames, setInFrames] = useState<number[]>(st?.frames ?? Array(frames).fill(0));
  const [loose, setLoose] = useState(st?.loose ?? 0);
  const [target, setTarget] = useState<'frame' | 'loose'>(st?.target ?? 'frame');
  const used = inFrames.reduce((a, b) => a + b, 0) + loose;
  const left = supply - used;

  const persist = (f: number[], l: number, t = target) => {
    setInFrames(f);
    setLoose(l);
    save({ frames: f, loose: l, target: t });
  };
  const add = () => {
    if (left <= 0 || solved) return;
    chime('tapp');
    if (target === 'frame') {
      const i = inFrames.findIndex((c) => c < 10);
      if (i < 0) return persist(inFrames, loose + 1);
      const f = [...inFrames];
      f[i] += 1;
      persist(f, loose);
    } else persist(inFrames, loose + 1);
  };
  const removeFrom = (i: number) => {
    if (solved) return;
    const f = [...inFrames];
    if (f[i] > 0) f[i] -= 1;
    persist(f, loose);
  };
  const check = () => {
    const full = inFrames.filter((c) => c === 10).length;
    const partial = inFrames.some((c) => c > 0 && c < 10);
    const ok = full === tens && !partial && loose === ones;
    chime(ok ? 'riktig' : 'prøv');
    respond(ok);
  };
  return (
    <div className="task-body number-task">
      <NumberCard n={answer} />
      <div className="group10">
        <div className={`frames ${target === 'frame' ? 'is-target' : ''}`}>
          {inFrames.map((c, fi) => (
            <button
              key={fi}
              type="button"
              className={`ten-frame ${c === 10 ? 'is-full' : ''}`}
              aria-label={`Kasse ${fi + 1}: ${c} av 10${c === 10 ? ', full' : ''}. Trykk for å legge i kassene.`}
              onClick={() => {
                setTarget('frame');
                save({ frames: inFrames, loose, target: 'frame' });
              }}
            >
              {Array.from({ length: 10 }, (_, k) => (
                <span
                  key={k}
                  className={`cell ${k < c ? 'is-filled' : ''} ${help >= 1 && fi < tens && k >= c ? 'is-hint' : ''}`}
                  onClick={(e) => {
                    if (k < c) {
                      e.stopPropagation();
                      removeFrom(fi);
                    }
                  }}
                >
                  {k < c && <ObjectArt kind={kind} size="100%" />}
                </span>
              ))}
              {c === 10 && <span className="lid" aria-hidden="true" />}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`loose-area ${target === 'loose' ? 'is-target' : ''}`}
          aria-label={`Løse ${plural(kind, 2)}: ${loose}. Trykk for å legge løst.`}
          onClick={() => {
            setTarget('loose');
            save({ frames: inFrames, loose, target: 'loose' });
          }}
        >
          {Array.from({ length: loose }, (_, k) => (
            <span
              key={k}
              className="loose-item"
              onClick={(e) => {
                e.stopPropagation();
                if (!solved) persist(inFrames, loose - 1);
              }}
            >
              <ObjectArt kind={kind} size={40} />
            </span>
          ))}
          {help >= 1 && Array.from({ length: Math.max(0, ones - loose) }, (_, k) => <span key={`h${k}`} className="slot-hint small" aria-hidden="true" />)}
        </button>
      </div>
      <div className="supply" role="group" aria-label={`${left} igjen i haugen`}>
        <button type="button" className="supply-btn" onClick={add} disabled={left <= 0 || solved} aria-label={`Ta én ${OBJECT_WORDS[kind][0]} fra haugen`}>
          <span className="supply-stack" aria-hidden="true">
            {Array.from({ length: Math.min(left, 6) }, (_, k) => (
              <span key={k} style={{ transform: `translate(${(k % 3) * 18 - 18}px, ${Math.floor(k / 3) * -14}px)` }}>
                <ObjectArt kind={kind} size={60} />
              </span>
            ))}
          </span>
        </button>
        <PillButton tone="green" onClick={check} disabled={solved}>
          Ferdig
        </PillButton>
      </div>
    </div>
  );
}

// ---------------- Fylle opp ----------------

export function SplitTask({ task, help, respond, solved, save, saved }: TaskProps) {
  const p = task.params;
  const kind = objectKind(p.object);
  const total = p.total ?? 10;
  const initial = p.initial ?? 0;
  const answer = p.answer as number;
  const [added, setAdded] = useState((saved as { added?: number })?.added ?? 0);
  const full = initial + added >= total || help >= 3;
  const options = useMemo(() => {
    const rng = makeRng(hashString(task.id + 'split'));
    const set = new Set([answer]);
    for (const d of rng.shuffle([-1, 1, 2, -2])) {
      if (set.size >= 3) break;
      if (answer + d >= 0 && answer + d <= total) set.add(answer + d);
    }
    return rng.shuffle([...set]);
  }, [task.id, answer, total]);
  const add = () => {
    if (initial + added >= total || solved) return;
    const a = added + 1;
    setAdded(a);
    save({ added: a });
    chime('tapp');
  };
  return (
    <div className="task-body number-task">
      <div className={`split-frame total-${total}`} role="group" aria-label={`Ramme med ${total} plasser. ${initial + added} er fylt.`}>
        {Array.from({ length: total }, (_, k) => (
          <span key={k} className={`cell ${k < initial ? 'is-filled' : k < initial + added ? 'is-filled is-added' : ''} ${help >= 1 && k >= initial + added ? 'is-hint' : ''}`}>
            {k < initial + added && <ObjectArt kind={kind} size="100%" />}
          </span>
        ))}
      </div>
      {!full ? (
        <div className="supply">
          <button type="button" className="supply-btn" onClick={add} aria-label={`Legg en ${OBJECT_WORDS[kind][0]} på neste ledige plass`}>
            <span className="supply-stack" aria-hidden="true">
              {Array.from({ length: 4 }, (_, k) => (
                <span key={k} style={{ transform: `translate(${(k % 2) * 22 - 11}px, ${Math.floor(k / 2) * -14}px)` }}>
                  <ObjectArt kind={kind} size={64} />
                </span>
              ))}
            </span>
          </button>
        </div>
      ) : (
        <ChoiceGrid options={options} correct={answer} render={digit} describe={numLabel} onPick={(ok) => respond(ok)} help={help} solved={solved} hideOne size="m" />
      )}
    </div>
  );
}
