import { useEffect, useRef, useState } from 'react';
import { useStore } from '../app/store';
import { Character, AREA_CHARACTER } from '../art/characters';
import { LevelScene, Sticker } from '../art/Scene';
import { PillButton, RoundButton } from '../ui/Buttons';
import { Icon } from '../ui/icons';
import { TASK_VIEWS } from '../tasks';
import { Demo } from '../tasks/Demo';
import type { TaskOutput } from '../tasks/types';
import { completeLevel, isCompleted, nextInTrack, recordResult } from '../engine/progress';
import { baseTaskId, startSession } from '../engine/session';
import { newSeed } from '../engine/rng';
import { now, type HelpLevel, type SaveState, type Session, type TaskResult } from '../engine/state';
import { hasInteracted, playCue, sayText, stopAll } from '../audio/audio';
import { Ceremonies } from './Ceremony';
import { TaskBackdrop, hasBackdrop } from '../art/TaskBackdrop';
import { FIXED_PHRASES, pickPraise } from '../content/ekstraTekster';

interface Flow {
  wrong: number;
  help: HelpLevel;
  firstCorrect: boolean | null;
  usedAnswerAudio: boolean;
  adult: boolean;
  solved: boolean;
  demo: boolean;
  offerDemo: boolean;
}

const freshFlow = (): Flow => ({ wrong: 0, help: 0, firstCorrect: null, usedAnswerAudio: false, adult: false, solved: false, demo: false, offerDemo: false });

export function LevelScreen({ onExit, onOpenLevel }: { onExit: (to: 'map' | 'freeplay') => void; onOpenLevel: (id: string) => void }) {
  const { lib, state, update, reducedMotion, cues } = useStore();
  const session = state.activeSession;
  const level = session ? lib.levelById.get(session.levelId) : undefined;
  const area = level ? lib.areaById.get(level.areaId) : undefined;
  const who = AREA_CHARACTER[level?.areaId ?? 'hage'] ?? 'luther';

  const [bubble, setBubble] = useState<string | null>(null);
  const [react, setReact] = useState<'yay' | 'hmm' | null>(null);
  const [sceneKey, setSceneKey] = useState(0);
  const advanceTimer = useRef<number | null>(null);
  const lastPraise = useRef<string | undefined>(undefined);

  const task = session && session.stage === 'tasks' ? session.tasks[session.index] : undefined;
  const flowSaved = (session?.taskState?.taskId === task?.id ? (session?.taskState?.data as { flow?: Flow; view?: unknown }) : undefined) ?? {};
  const flow: Flow = flowSaved.flow ?? freshFlow();
  const viewSaved = flowSaved.view;

  const setSession = (fn: (s: Session) => Session, immediate = false) =>
    update((st) => (st.activeSession ? { ...st, activeSession: fn(st.activeSession) } : st), immediate);

  const setTaskData = (patch: { flow?: Flow; view?: unknown }) =>
    setSession((s) => {
      const cur = s.taskState?.taskId === s.tasks[s.index]?.id ? (s.taskState!.data as { flow?: Flow; view?: unknown }) : {};
      return { ...s, taskState: { taskId: s.tasks[s.index].id, data: { ...cur, ...patch } } };
    });
  const setFlow = (f: Partial<Flow>) => setTaskData({ flow: { ...flow, ...f } });

  // Les instruksjonen når en ny oppgave starter, om nettleseren tillater lyd uten trykk.
  useEffect(() => {
    if (!task || !hasInteracted()) return;
    let alive = true;
    const t = setTimeout(async () => {
      await playCue(cues.get(task.audio?.promptCueId ?? ''), task.prompt);
      if (alive) window.dispatchEvent(new Event('noella:instruksjon-ferdig'));
    }, 350);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [task?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    stopAll();
  }, []);

  useEffect(() => {
    if (!bubble) return;
    const t = setTimeout(() => setBubble(null), 2600);
    return () => clearTimeout(t);
  }, [bubble]);

  const say = (text: string) => {
    setBubble(text);
    void sayText(text);
  };

  if (!session || !level || !area) {
    return (
      <div className="screen">
        <RoundButton icon="hjem" label="Til kartet" onClick={() => onExit('map')} />
      </div>
    );
  }

  const support = lib.supportText;

  // ---------- Overganger ----------

  const startTasks = (mode: 'story' | 'variant') => {
    if (mode !== session.mode) {
      const fresh = startSession(lib, state, level.id, mode, newSeed(), { preview: session.preview });
      update((st) => ({ ...st, activeSession: { ...fresh, stage: 'tasks' } }), true);
    } else setSession((s) => ({ ...s, stage: 'tasks' }), true);
  };

  const finishTask = (out?: TaskOutput) => {
    if (!task) return;
    const f = flow;
    const result: TaskResult = {
      taskId: task.id,
      baseTaskId: baseTaskId(task.id),
      firstCorrect: f.firstCorrect ?? true,
      help: f.help,
      usedAnswerAudio: f.usedAnswerAudio,
      adultAssisted: f.adult,
      completedAt: now(),
    };
    const independent = task.assessment === 'completion_only' || (result.firstCorrect && result.help === 0);
    const praise = pickPraise(independent ? 'independent' : 'guided', independent ? support.independentFinish : support.guidedFinish, lastPraise.current);
    lastPraise.current = praise;
    say(praise);
    setReact('yay');
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    const preview = Boolean(session.preview);
    advanceTimer.current = window.setTimeout(() => {
      setReact(null);
      update((st) => {
        const s = st.activeSession!;
        let next: SaveState = preview ? st : recordResult(st, s, task, result);
        if (!preview && out?.strokes) {
          const id = `${task.id}-${Date.now()}`;
          if (task.type === 'create') {
            const kind = (task.params.artifact as 'skilt' | 'bokforside' | 'bokside' | 'festskilt') ?? 'skilt';
            next = {
              ...next,
              creations: [...next.creations, { id, kind, levelId: level.id, taskId: task.id, word: out.word ?? '', strokes: out.strokes, aspect: out.aspect ?? 0.6, createdAt: now() }],
              bookPageIds: kind === 'bokforside' || kind === 'bokside' ? [...next.bookPageIds, id] : next.bookPageIds,
            };
          } else {
            next = {
              ...next,
              writing: [...next.writing, { id, taskId: task.id, levelId: level.id, target: task.params.target ?? '', strokes: out.strokes, aspect: out.aspect ?? 1, createdAt: now() }].slice(-300),
            };
          }
        }
        const results = [...s.results, result];
        const last = s.index + 1 >= s.tasks.length;
        let sess: Session = { ...s, results, index: s.index + 1, taskState: undefined, draft: undefined, stage: last ? 'scene' : 'tasks' };
        if (last) {
          // Premiene registreres med en gang, så de beholdes selv om barnet avbryter under feiringen.
          const done = completeLevel(lib, next, sess);
          next = done.state;
          sess = { ...sess };
        }
        return { ...next, activeSession: sess };
      }, true);
    }, 1500);
  };

  const respond = (correct: boolean) => {
    if (flow.solved) return;
    const first = flow.firstCorrect === null ? correct : flow.firstCorrect;
    if (correct) {
      setFlow({ firstCorrect: first, solved: true, offerDemo: false });
      finishTask();
      return;
    }
    const wrong = flow.wrong + 1;
    setReact('hmm');
    setTimeout(() => setReact(null), 700);
    if (wrong === 1) {
      say(support.tryAgain ?? 'Prøv en gang til.');
      setFlow({ wrong, firstCorrect: first });
    } else if (wrong === 2) {
      say(support.tryAgain ?? 'Prøv en gang til.');
      setFlow({ wrong, firstCorrect: first, help: Math.max(flow.help, 1) as HelpLevel });
    } else if (wrong === 3) {
      say(support.offerModel ?? 'Vil du at jeg skal vise deg?');
      setFlow({ wrong, firstCorrect: first, help: Math.max(flow.help, 1) as HelpLevel, offerDemo: true });
    } else {
      say(support.moveOn ?? 'Vi kan gjøre denne sammen.');
      setFlow({ wrong, firstCorrect: first, help: 3, offerDemo: false, demo: false });
    }
  };

  const askHelp = () => {
    const next = Math.min(3, flow.help + 1) as HelpLevel;
    if (next === 1) say(FIXED_PHRASES.hint);
    if (next === 2) say(support.offerModel ?? 'Vil du at jeg skal vise deg?');
    if (next === 3) say(support.moveOn ?? 'Vi kan gjøre denne sammen.');
    setFlow({ help: next, demo: next === 2, offerDemo: false });
  };

  const repeatInstruction = () => {
    if (!task) return;
    void playCue(cues.get(task.audio?.promptCueId ?? ''), task.prompt).then(() => window.dispatchEvent(new Event('noella:instruksjon-ferdig')));
  };

  const goNextMission = () => {
    const track = level.track === 'finale' ? 'språk' : level.track;
    const next = nextInTrack(lib, { ...state, activeSession: null }, track) ?? nextInTrack(lib, { ...state, activeSession: null }, track === 'språk' ? 'tall' : 'språk');
    if (next) onOpenLevel(next.id);
    else onOpenLevel(level.id);
  };

  const leave = (to: 'map' | 'freeplay') => {
    stopAll();
    if (session.stage === 'done' || session.stage === 'scene') {
      update((st) => ({ ...st, activeSession: null }), true);
    }
    onExit(to);
  };

  // ---------- Visning ----------

  const replay = isCompleted(state, level.id) && session.stage === 'intro';
  const header = (
    <header className="task-top">
      <RoundButton icon="hjem" label="Til kartet" onClick={() => leave('map')} />
      {session.stage === 'tasks' ? (
        <ol className="progress-dots" aria-label={`Oppgave ${session.index + 1} av ${session.tasks.length}`}>
          {session.tasks.map((t, i) => (
            <li key={t.id} className={i < session.index ? 'is-done' : i === session.index ? 'is-now' : ''} />
          ))}
        </ol>
      ) : (
        <h1 className="level-title">{level.title}</h1>
      )}
      {session.stage === 'tasks' ? (
        <RoundButton icon="høyttaler" label="Hør oppgaven igjen" tone="ink" onClick={repeatInstruction} />
      ) : (
        <RoundButton icon="høyttaler" label="Hør Luther" tone="ink" onClick={() => void sayText(session.stage === 'intro' ? level.intro : level.animation)} />
      )}
    </header>
  );

  if (session.stage === 'intro') {
    return (
      <div className={`screen level-screen area-${area.id} ${hasBackdrop(area.id) ? 'has-backdrop' : ''}`}>
        <TaskBackdrop areaId={area.id} />
        {header}
        {session.preview && <div className="preview-flag">Forhåndsvisning. Ingenting lagres.</div>}
        <div className="intro">
          <div className={`intro-character ${reducedMotion ? '' : 'enter'}`}>
            <Character id={who} size="100%" pose={who === 'luther' ? 'key' : who === 'mina' ? 'window' : 'default'} />
          </div>
          <div className="speech">
            <p>{level.intro}</p>
          </div>
        </div>
        <div className="intro-actions">
          {replay ? (
            <>
              <PillButton tone="cream" onClick={() => startTasks('story')} aria-label="Spill historien slik den var">
                <Icon name="bok" size={34} /> Historien
              </PillButton>
              <PillButton tone="green" onClick={() => startTasks('variant')} aria-label="Ny runde med nye ord og tall">
                <Icon name="igjen" size={34} /> Ny runde
              </PillButton>
            </>
          ) : (
            <PillButton tone="green" className="start" onClick={() => startTasks(session.mode === 'variant' ? 'variant' : 'story')} aria-label="Start">
              <Icon name="pil" size={44} />
            </PillButton>
          )}
        </div>
      </div>
    );
  }

  if (session.stage === 'scene') {
    return (
      <div className={`screen level-screen area-${area.id} ${hasBackdrop(area.id) ? 'has-backdrop' : ''}`}>
        <TaskBackdrop areaId={area.id} />
        {header}
        <LevelScene levelId={level.id} areaId={area.id} description={level.animation} reducedMotion={reducedMotion} playKey={sceneKey} />
        <div className="scene-actions">
          <RoundButton icon="igjen" label="Se en gang til" tone="ink" onClick={() => setSceneKey((k) => k + 1)} />
          <PillButton tone="green" onClick={() => setSession((s) => ({ ...s, stage: 'done' }), true)} aria-label="Videre">
            <Icon name="pil" size={40} />
          </PillButton>
        </div>
        <AutoAdvance ms={reducedMotion ? 2500 : 4200} onDone={() => setSession((s) => ({ ...s, stage: 'done' }), true)} key={sceneKey} />
      </div>
    );
  }

  if (session.stage === 'done') {
    return (
      <div className={`screen level-screen area-${area.id} ${hasBackdrop(area.id) ? 'has-backdrop' : ''}`}>
        <TaskBackdrop areaId={area.id} />
        {header}
        <Ceremonies />
        <div className="done-stage">
          {!session.preview && (
            <div className={`sticker-reveal ${reducedMotion ? '' : 'pop'}`}>
              <Sticker levelId={level.id} areaId={area.id} size={170} />
              <span className="sr-only">Klistremerke: {level.sticker}</span>
            </div>
          )}
          <p className="end-line">{support.endOfVisit}</p>
          <div className="end-choices" role="group" aria-label="Hva nå?">
            <PillButton tone="cream" onClick={() => leave('map')} aria-label="Til kartet">
              <Icon name="kart" size={40} />
            </PillButton>
            <PillButton tone="blue" onClick={() => leave('freeplay')} aria-label="Frilek">
              <Icon name="pensel" size={40} />
            </PillButton>
            <PillButton tone="green" onClick={goNextMission} aria-label="Ett oppdrag til">
              <Icon name="pil" size={40} />
              <Icon name="stjerne" size={28} />
            </PillButton>
          </div>
        </div>
      </div>
    );
  }

  // Oppgaver
  if (!task) return null;
  const View = TASK_VIEWS[task.type];
  return (
    <div className={`screen level-screen area-${area.id} ${hasBackdrop(area.id) ? 'has-backdrop' : ''}`}>
      <TaskBackdrop areaId={area.id} />
      {header}
      {session.preview && <div className="preview-flag">Forhåndsvisning. Ingenting lagres.</div>}
      <h2 className="task-prompt">{task.prompt}</h2>
      <main className="task-stage" key={task.id}>
        <View
          task={task}
          level={level}
          help={flow.help}
          solved={flow.solved}
          respond={respond}
          complete={(out) => {
            if (flow.solved) return;
            setFlow({ solved: true, firstCorrect: flow.firstCorrect ?? true });
            finishTask(out);
          }}
          useAnswerAudio={() => setFlow({ usedAnswerAudio: true })}
          markAdult={() => setFlow({ adult: true })}
          saved={viewSaved}
          save={(data) => setTaskData({ view: data })}
          reducedMotion={reducedMotion}
        />
        {(flow.demo || flow.offerDemo) && !flow.solved && (
          <div className="demo-panel" role="dialog" aria-label="Eksempel">
            {flow.offerDemo && !flow.demo ? (
              <div className="demo-offer">
                <PillButton tone="green" onClick={() => setFlow({ demo: true, offerDemo: false, help: 2 })} aria-label="Ja, vis meg">
                  <Icon name="øye" size={34} />
                </PillButton>
                <PillButton tone="cream" onClick={() => setFlow({ offerDemo: false })} aria-label="Nei, jeg prøver selv">
                  <Icon name="hånd" size={34} />
                </PillButton>
              </div>
            ) : (
              <>
                <Demo task={task} />
                <PillButton tone="green" onClick={() => setFlow({ demo: false })} aria-label="Prøv selv">
                  <Icon name="hånd" size={34} />
                </PillButton>
              </>
            )}
          </div>
        )}
      </main>
      <footer className="task-bottom">
        <RoundButton icon="hjelp" label="Hjelp" tone="ink" onClick={askHelp} disabled={flow.solved} />
        <div className={`task-buddy ${react ? `react-${react}` : ''} ${reducedMotion ? 'still' : ''}`} aria-hidden="true">
          <Character id={who} size="100%" pose={react === 'yay' ? 'happy' : react === 'hmm' ? 'think' : 'default'} />
        </div>
        {bubble && (
          <div className="buddy-bubble" role="status">
            {bubble}
          </div>
        )}
      </footer>
    </div>
  );
}

function AutoAdvance({ ms, onDone }: { ms: number; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, ms);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Brukes av App når et nivå åpnes fra kartet. Gjenopptar et påbegynt besøk. */
export function openLevelState(lib: ReturnType<typeof useStore>['lib'], st: SaveState, levelId: string, preview = false): SaveState {
  const s = st.activeSession;
  if (s && s.levelId === levelId && s.stage !== 'done' && Boolean(s.preview) === preview) return st;
  const fresh = startSession(lib, st, levelId, 'story', newSeed(), { preview });
  return { ...st, activeSession: fresh };
}

