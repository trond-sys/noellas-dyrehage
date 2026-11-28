import type { Library, Task, TaskParams } from '../content/types';
import { correctOption, stimulusKey } from '../content/keys';
import { makeRng, type Rng } from './rng';
import type { SaveState, Session } from './state';
import { now } from './state';
import { isCompleted, metLetters, metWords } from './progress';
import { hasPicture } from '../art/wordPictureList';

export const baseTaskId = (id: string) => id.split('~')[0];

/** Bytter ut navneoppgaven med barnets eget navn og navnene foreldrene har valgt. */
export function personalize(task: Task, s: SaveState): Task {
  if (task.skill !== 'personlig_navn' || task.type !== 'choose') return task;
  const name = s.settings.childName || 'Noella';
  const others = s.settings.nameDistractors.filter((n) => n && n !== name).slice(0, 2);
  while (others.length < 2) others.push(['Luther', 'Mamma', 'Bongo'].find((n) => !others.includes(n) && n !== name)!);
  return { ...task, params: { ...task.params, answer: name, options: [name, ...others] } };
}

/** Flytter fasiten til en annen plass enn sist, så den ikke huskes på plassering. */
function reshuffleOptions(task: Task, rng: Rng): Task {
  const opts = task.params.options;
  if (!opts || opts.length < 2) return task;
  const answer = correctOption(task);
  const before = opts.findIndex((o) => o === answer);
  let next = rng.shuffle(opts);
  for (let i = 0; i < 5 && next.findIndex((o) => o === answer) === before; i++) next = rng.shuffle(opts);
  return { ...task, params: { ...task.params, options: next } };
}

const range = (lo: number, hi: number) => Array.from({ length: Math.max(0, hi - lo + 1) }, (_, i) => lo + i);

function numberOptions(answer: number, lo: number, hi: number, n: number, rng: Rng): number[] {
  const near = range(Math.max(lo, answer - 2), Math.min(hi, answer + 2)).filter((v) => v !== answer);
  const pool = near.length >= n - 1 ? near : range(lo, hi).filter((v) => v !== answer);
  return rng.shuffle([answer, ...rng.shuffle(pool).slice(0, n - 1)]);
}

function letterOptions(answer: string, pool: string[], n: number, rng: Rng): string[] {
  const others = rng.shuffle(pool.filter((l) => l !== answer)).slice(0, n - 1);
  return rng.shuffle([answer, ...others]);
}

interface VariantContext {
  lib: Library;
  letters: string[];
  soundLetters: string[];
  words: string[];
  lo: number;
  hi: number;
  rng: Rng;
}

/** Lager en ny variant av en oppgave innenfor ferdighetene barnet har møtt. */
export function makeVariant(task: Task, ctx: VariantContext, attempt: number): Task {
  const { rng, lo, hi } = ctx;
  const p = task.params;
  const q: TaskParams = { ...p };
  const nOpts = p.options?.length ?? 3;
  const cap = (v: number) => Math.min(v, 20);
  switch (task.type) {
    case 'sound': {
      const letter = rng.pick(ctx.soundLetters);
      q.letter = letter;
      delete q.contextWord;
      q.options = letterOptions(letter, ctx.soundLetters, nOpts, rng);
      return { ...task, params: q, audio: { ...task.audio, stimulusCueId: `lyd-${letter}` } };
    }
    case 'vis': {
      const letter = rng.pick(ctx.letters);
      return { ...task, params: { ...q, letter, options: letterOptions(letter, ctx.letters, nOpts, rng) } };
    }
    case 'case': {
      const l = rng.pick(ctx.letters);
      const upperModel = rng.next() < 0.5;
      const model = upperModel ? l.toLocaleUpperCase('nb-NO') : l;
      const answer = upperModel ? l : l.toLocaleUpperCase('nb-NO');
      const pool = ctx.letters.map((x) => (upperModel ? x : x.toLocaleUpperCase('nb-NO')));
      return { ...task, params: { ...q, model, options: letterOptions(answer, pool, nOpts, rng) } };
    }
    case 'first': {
      const words = ctx.words.filter((w) => ctx.soundLetters.includes(w[0]));
      if (!words.length) break;
      const word = rng.pick(words);
      q.word = word;
      q.letter = word[0];
      q.options = letterOptions(word[0], ctx.soundLetters, nOpts, rng);
      return { ...task, params: q, audio: { ...task.audio, stimulusCueId: `ord-${word}` } };
    }
    case 'blend': {
      if (p.responseMode) break;
      const pics = ctx.words.filter(hasPicture);
      if (pics.length < 3) break;
      const word = rng.pick(pics);
      return {
        ...task,
        params: { ...q, word, options: letterOptions(word, pics, nOpts, rng) },
        audio: { ...task.audio, fullWordCueAfterResponse: `ord-${word}` },
      };
    }
    case 'assemble': {
      const words = ctx.words.filter((w) => w.length <= 4);
      if (!words.length) break;
      const word = rng.pick(words);
      const extra = rng.shuffle(ctx.letters.filter((l) => !word.includes(l))).slice(0, Math.max(1, (p.tiles?.length ?? 3) - word.length));
      return { ...task, params: { ...q, word, tiles: rng.shuffle([...word, ...extra]) }, audio: { ...task.audio, stimulusCueId: `ord-${word}` } };
    }
    case 'gap': {
      const words = ctx.words.filter((w) => w.length >= 2 && w.length <= 4);
      if (!words.length) break;
      const word = rng.pick(words);
      const pos = rng.pick([0, word.length - 1]);
      const letter = word[pos];
      const pattern = word.slice(0, pos) + '_' + word.slice(pos + 1);
      return {
        ...task,
        params: { ...q, word, letter, pattern, options: letterOptions(letter, ctx.letters, nOpts, rng) },
        audio: { ...task.audio, stimulusCueId: `ord-${word}` },
      };
    }
    case 'sentence': {
      const pool = ctx.lib.levels.flatMap((l) => l.tasks).filter((t) => t.type === 'sentence');
      const other = rng.pick(pool);
      return { ...task, params: { ...other.params, options: rng.shuffle(other.params.options ?? []) }, audio: { ...task.audio, sentenceCueAfterResponse: other.audio?.sentenceCueAfterResponse } };
    }
    case 'trace':
    case 'copy':
    case 'freewrite': {
      const target = p.target ?? '';
      if (/^\d+$/.test(target)) {
        const v = target.length > 1 ? rng.int(Math.max(10, lo), cap(Math.max(hi, 12))) : rng.int(0, 9);
        return { ...task, params: { ...q, target: String(v) } };
      }
      if (target.length > 1) {
        const words = ctx.words.filter((w) => w.length <= 4);
        return words.length ? { ...task, params: { ...q, target: rng.pick(words) } } : task;
      }
      const l = rng.pick(ctx.letters);
      const t = target === target.toLocaleUpperCase('nb-NO') ? l.toLocaleUpperCase('nb-NO') : l;
      return { ...task, params: { ...q, target: t } };
    }
    case 'count': {
      const count = rng.int(lo, Math.min(hi, 12));
      return { ...task, params: { ...q, count, options: numberOptions(count, lo, Math.min(hi, 12), nOpts, rng) } };
    }
    case 'give': {
      if ((p.targets?.length ?? 0) > 1) {
        const bowls = rng.int(2, 4);
        return { ...task, params: { ...q, targets: Array(bowls).fill(1), available: bowls + rng.int(1, 2) } };
      }
      const n = rng.int(Math.max(1, lo), Math.min(hi, 10));
      return { ...task, params: { ...q, targets: [n], available: n + rng.int(1, 3) } };
    }
    case 'compare': {
      const top = Math.min(Math.max(hi, 6), 10);
      const a = rng.int(Math.max(1, lo), top);
      let b = rng.int(Math.max(1, lo), top);
      if (p.relation === 'equal') b = a;
      else while (b === a) b = rng.int(1, top);
      return { ...task, params: { ...q, groups: [a, b] } };
    }
    case 'order': {
      const start = rng.int(lo, Math.max(lo, Math.min(hi, 20) - 2));
      const answer = [start, start + 1, start + 2];
      let tiles = rng.shuffle(answer);
      while (tiles.every((v, i) => v === answer[i])) tiles = rng.shuffle(answer);
      return { ...task, params: { ...q, answer, tiles } };
    }
    case 'change': {
      const top = Math.min(Math.max(hi, 6), 12);
      const grow = (p.delta ?? 1) >= 0;
      const delta = rng.int(1, Math.min(4, Math.max(1, Math.floor(top / 3))));
      const initial = grow ? rng.int(Math.max(0, lo), top - delta) : rng.int(delta, top);
      const d = grow ? delta : -delta;
      return { ...task, params: { ...q, initial, delta: d, answer: initial + d } };
    }
    case 'group10': {
      const answer = rng.int(11, 20);
      return { ...task, params: { ...q, answer, tens: Math.floor(answer / 10), ones: answer % 10 } };
    }
    case 'split': {
      const total = p.total ?? 10;
      const initial = rng.int(1, total - 1);
      return { ...task, params: { ...q, initial, answer: total - initial } };
    }
    default:
      break;
  }
  // Oppgaver uten egne varianter (navn, egne produkter) spilles som de er, med ny plassering.
  return attempt >= 0 ? reshuffleOptions(task, rng) : task;
}

/** Legger ut oppgavene for et besøk på et nivå. Resultatet lagres og brukes ved gjenopptak. */
export function startSession(
  lib: Library,
  s: SaveState,
  levelId: string,
  mode: 'story' | 'variant',
  seed: number,
  opts: { preview?: boolean } = {},
): Session {
  const level = lib.levelById.get(levelId);
  if (!level) throw new Error(`Ukjent nivå ${levelId}`);
  const rng = makeRng(seed);
  const replay = isCompleted(s, levelId);
  let tasks: Task[];

  if (mode === 'variant') {
    const bank = lib.numericBanks.find((b) => b.areaId === level.areaId);
    const [lo, hi] = bank?.range ?? [1, 10];
    const letters = metLetters(lib, s);
    const alphabet = lib.alphabet;
    const soundLetters = letters.filter((l) => alphabet.find((a) => a.letter === l && a.isolatedCueId));
    const fallbackLetters = ['s', 'm', 'i', 'l', 'a'];
    const ctx: VariantContext = {
      lib,
      rng,
      lo,
      hi,
      letters: letters.length >= 3 ? letters : fallbackLetters,
      soundLetters: soundLetters.length >= 3 ? soundLetters : fallbackLetters,
      words: (() => {
        const w = metWords(lib, s);
        return w.length >= 3 ? w : ['is', 'mus', 'lam', 'sel'];
      })(),
    };
    const used = new Set<string>();
    const pool = [...level.tasks, ...(lib.extraTasks.get(levelId) ?? [])];
    tasks = pool.map((t, i) => {
      const base = personalize(t, s);
      let v = base;
      for (let k = 0; k < 12; k++) {
        v = makeVariant(base, ctx, k);
        const key = stimulusKey(v);
        if (!used.has(key) && (key !== stimulusKey(base) || k === 11)) break;
      }
      used.add(stimulusKey(v));
      const changed = stimulusKey(v) !== stimulusKey(base);
      return { ...v, id: changed ? `${baseTaskId(t.id)}~v${i}${seed % 1000}` : t.id };
    });
  } else {
    tasks = level.tasks.map((t) => {
      const base = personalize(t, s);
      return replay ? reshuffleOptions(base, rng) : base;
    });
  }

  return {
    levelId,
    mode,
    seed,
    tasks,
    index: 0,
    results: [],
    stage: 'intro',
    startedAt: now(),
    preview: opts.preview,
  };
}
