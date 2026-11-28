import type { Level, Library, Task, Track } from '../content/types';
import { stimulusKey } from '../content/keys';
import type { AttemptRecord, Ceremony, SaveState, Session, TaskResult } from './state';
import { now } from './state';

export const isCompleted = (s: SaveState, levelId: string) => Boolean(s.completedLevels[levelId]);

/** Finalen blir synlig etter første ordinære nivå i området. */
export function isVisible(s: SaveState, level: Level): boolean {
  if (level.track !== 'finale') return true;
  return (level.showWhenAnyCompleted ?? []).some((id) => isCompleted(s, id));
}

/** Et nivå er åpent når alle nivåene det krever er fullført (med eller uten hjelp). */
export function isUnlocked(s: SaveState, level: Level): boolean {
  if (level.track === 'finale') return isVisible(s, level);
  return (level.requiresCompleted ?? []).every((id) => isCompleted(s, id));
}

export function levelsInTrack(lib: Library, track: Track): Level[] {
  return lib.levels.filter((l) => l.track === track);
}

/** Det neste åpne, ikke fullførte nivået i et spor. Finaler regnes med i begge spor når de er synlige. */
export function nextInTrack(lib: Library, s: SaveState, track: 'språk' | 'tall'): Level | null {
  const active = s.activeSession && !s.activeSession.preview ? lib.levelById.get(s.activeSession.levelId) : undefined;
  if (active && active.track === track && s.activeSession!.stage !== 'done') return active;
  const open = lib.levels.filter((l) => l.track === track && isUnlocked(s, l) && !isCompleted(s, l.id));
  return open[0] ?? null;
}

/** Stedet Luther peker på i kartet: neste åpne nivå uansett spor, med finaler når de er klare. */
export function nextSpot(lib: Library, s: SaveState): Level | null {
  if (s.activeSession && !s.activeSession.preview && s.activeSession.stage !== 'done') {
    return lib.levelById.get(s.activeSession.levelId) ?? null;
  }
  for (const area of lib.areas) {
    for (const id of area.levelIds) {
      const l = lib.levelById.get(id);
      if (!l || !isUnlocked(s, l) || isCompleted(s, l.id)) continue;
      // En finale peker vi på først når resten av området er gjort, så sporene får gå først.
      if (l.track === 'finale' && !(l.trophyRequiresAllCompleted ?? []).every((r) => isCompleted(s, r))) continue;
      return l;
    }
  }
  return null;
}

export function areaUnlocked(lib: Library, s: SaveState, areaId: string): boolean {
  const area = lib.areaById.get(areaId);
  if (!area) return false;
  return area.levelIds.some((id) => {
    const l = lib.levelById.get(id);
    return l && isUnlocked(s, l);
  });
}

/** Registrerer resultatet av én oppgave. */
export function recordResult(s: SaveState, session: Session, task: Task, result: TaskResult): SaveState {
  const attempt: AttemptRecord = {
    levelId: session.levelId,
    taskId: task.id,
    type: task.type,
    skill: task.skill,
    stimulusKey: stimulusKey(task),
    assessment: task.assessment,
    firstCorrect: result.firstCorrect,
    help: result.help,
    usedAnswerAudio: result.usedAnswerAudio,
    preview: Boolean(session.preview),
    at: result.completedAt,
  };
  const attempts = [...s.attempts, attempt].slice(-3000);
  return { ...s, attempts, updatedAt: now() };
}

/** Selvstendig riktig førstesvar uten fasit eller fasitnær hjelp. */
export function isIndependentEvidence(a: AttemptRecord): boolean {
  return !a.preview && a.assessment === 'independent_response' && a.firstCorrect && a.help === 0 && !a.usedAnswerAudio;
}

export function medalProgress(lib: Library, s: SaveState, medalId: string) {
  const medal = lib.medals.find((m) => m.id === medalId);
  if (!medal) return { stimuli: 0, levels: 0, earned: false };
  const ev = s.attempts.filter((a) => medal.eligibleSkills.includes(a.skill) && isIndependentEvidence(a));
  const stimuli = new Set(ev.map((a) => a.stimulusKey)).size;
  const levels = new Set(ev.map((a) => a.levelId)).size;
  const earned = stimuli >= lib.rules.medalDistinctStimuli && levels >= lib.rules.medalDistinctLevels;
  return { stimuli, levels, earned };
}

/** Pokalen krever alle fem ordinære nivåer og finalen. Rekkefølgen spiller ingen rolle. */
export function trophyEarned(s: SaveState, finale: Level): boolean {
  if (!finale.trophyId) return false;
  return isCompleted(s, finale.id) && (finale.trophyRequiresAllCompleted ?? []).every((id) => isCompleted(s, id));
}

/**
 * Deler ut premier som er fortjent og ikke delt ut før. Hver premie har stabil ID
 * og registreres én gang. Seremonier legges i kø og blir liggende til de er vist.
 */
export function awardRewards(lib: Library, s: SaveState): { state: SaveState; awarded: Ceremony[] } {
  const awarded: Ceremony[] = [];
  const t = now();
  const rewards = {
    stickers: { ...s.rewards.stickers },
    medals: { ...s.rewards.medals },
    trophies: { ...s.rewards.trophies },
  };
  for (const id of Object.keys(s.completedLevels)) {
    if (lib.levelById.has(id) && !rewards.stickers[id]) {
      rewards.stickers[id] = t;
      awarded.push({ kind: 'sticker', id });
    }
  }
  for (const m of lib.medals) {
    if (!rewards.medals[m.id] && medalProgress(lib, s, m.id).earned) {
      rewards.medals[m.id] = t;
      awarded.push({ kind: 'medal', id: m.id });
    }
  }
  for (const l of lib.levels) {
    if (l.trophyId && !rewards.trophies[l.trophyId] && trophyEarned(s, l)) {
      rewards.trophies[l.trophyId] = t;
      awarded.push({ kind: 'trophy', id: l.trophyId });
    }
  }
  const queued = new Set(s.pendingCeremonies.map((c) => `${c.kind}:${c.id}`));
  const pending = [...s.pendingCeremonies, ...awarded.filter((c) => c.kind !== 'sticker' && !queued.has(`${c.kind}:${c.id}`))];
  return { state: { ...s, rewards, pendingCeremonies: pending, updatedAt: t }, awarded };
}

/** Markerer nivået som fullført. Fullføring med hjelp åpner neste nivå på samme måte som uten. */
export function completeLevel(lib: Library, s: SaveState, session: Session): { state: SaveState; awarded: Ceremony[] } {
  if (session.preview) return { state: s, awarded: [] };
  const t = now();
  const prev = s.completedLevels[session.levelId];
  const withHelp = session.results.some((r) => r.help > 0 || !r.firstCorrect);
  const completedLevels = {
    ...s.completedLevels,
    [session.levelId]: prev
      ? { ...prev, lastAt: t, times: prev.times + 1 }
      : { firstAt: t, lastAt: t, times: 1, firstWithHelp: withHelp },
  };
  return awardRewards(lib, { ...s, completedLevels });
}

export function acknowledgeCeremony(s: SaveState, c: Ceremony): SaveState {
  return { ...s, pendingCeremonies: s.pendingCeremonies.filter((p) => !(p.kind === c.kind && p.id === c.id)) };
}

/** Oppsummering for foreldredelen, per spor. */
export function trackSummary(lib: Library, s: SaveState, track: 'språk' | 'tall') {
  const levels = lib.levels.filter((l) => l.track === track);
  const levelIds = new Set(levels.map((l) => l.id));
  const done = levels.filter((l) => isCompleted(s, l.id));
  const attempts = s.attempts.filter((a) => levelIds.has(a.levelId) && !a.preview);
  const scored = attempts.filter((a) => a.assessment === 'independent_response');
  return {
    levels: levels.length,
    completed: done.length,
    completedWithHelp: done.filter((l) => s.completedLevels[l.id].firstWithHelp).length,
    tasksDone: attempts.length,
    independentFirst: scored.filter(isIndependentEvidence).length,
    withSupport: attempts.filter((a) => a.help > 0 || a.usedAnswerAudio).length,
    scored: scored.length,
  };
}

/** Bokstaver barnet har møtt i fullførte nivåer eller utforsket selv. */
export function metLetters(lib: Library, s: SaveState): string[] {
  const set = new Set<string>(s.exploredLetters.map((l) => l.toLocaleLowerCase('nb-NO')));
  for (const id of Object.keys(s.completedLevels)) {
    for (const t of lib.levelById.get(id)?.tasks ?? []) {
      const p = t.params;
      for (const v of [p.letter, p.model, p.target, ...(p.options ?? []), ...(p.tiles ?? [])]) {
        if (typeof v === 'string' && [...v].length === 1 && /\p{L}/u.test(v)) set.add(v.toLocaleLowerCase('nb-NO'));
      }
    }
  }
  return [...set];
}

/** Ord barnet har møtt i fullførte nivåer. */
export function metWords(lib: Library, s: SaveState): string[] {
  const set = new Set<string>();
  for (const id of Object.keys(s.completedLevels)) {
    for (const t of lib.levelById.get(id)?.tasks ?? []) if (t.params.word && t.params.word.length > 1) set.add(t.params.word);
  }
  return [...set];
}
