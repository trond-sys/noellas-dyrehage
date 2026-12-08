import type { Library, Task } from '../content/types';
import { FIXED_PHRASES, OFFLINE_MISSIONS, PRAISE } from '../content/ekstraTekster';

/**
 * Lydregisteret: alt appen kan si, med stabile ID-er. Denne modulen har ingen
 * nettleseravhengigheter, så lydskriptet (scripts/lag-lyd.mjs) kan bruke den også.
 *
 * Regler:
 *  - Bokstavlyder (lyd-*) spilles bare fra ekte opptak eller filer en voksen har godkjent.
 *    Talesyntese brukes aldri som erstatning for et fonem.
 *  - Ord, setninger, instruksjoner og replikker kan leses med talesyntese når fil mangler.
 */

export type CueKind = 'instruksjon' | 'bokstavlyd' | 'ord' | 'setning' | 'tall' | 'tekst';

export interface Cue {
  id: string;
  kind: CueKind;
  /** Teksten som leses, eller som en voksen skal si inn. */
  text: string;
  /** Råd til den som spiller inn. */
  guidance: string;
  /** Kan talesyntese brukes når opptak mangler? Aldri for bokstavlyder. */
  ttsAllowed: boolean;
}

const PHONEME_GUIDE: Record<string, { say: string; how: string }> = {
  a: { say: 'aaa', how: 'Lang a som i «ape».' },
  b: { say: 'b', how: 'Kort b, uten e etter. Ikke «be».' },
  d: { say: 'd', how: 'Kort d, uten e etter. Ikke «de».' },
  e: { say: 'eee', how: 'Lang e som i «esel».' },
  f: { say: 'fff', how: 'Lang f-lyd, bare luft. Ikke «eff».' },
  g: { say: 'g', how: 'Kort g, uten e etter. Ikke «ge».' },
  h: { say: 'hhh', how: 'Bare pust. Ikke «hå».' },
  i: { say: 'iii', how: 'Lang i som i «is».' },
  j: { say: 'jjj', how: 'Lang j-lyd som i starten av «jakke». Ikke «je».' },
  k: { say: 'k', how: 'Kort k, uten vokal. Ikke «kå».' },
  l: { say: 'lll', how: 'Lang l-lyd. Ikke «ell».' },
  m: { say: 'mmm', how: 'Lang m med lukket munn. Ikke «emm».' },
  n: { say: 'nnn', how: 'Lang n-lyd. Ikke «enn».' },
  o: { say: 'ooo', how: 'O-lyden som i «sol».' },
  p: { say: 'p', how: 'Kort p, bare et lite pust. Ikke «pe».' },
  r: { say: 'rrr', how: 'R slik dere sier den, uten vokal. Ikke «ærr».' },
  s: { say: 'sss', how: 'Lang s-lyd som en slange. Ikke «ess».' },
  t: { say: 't', how: 'Kort t, uten vokal. Ikke «te».' },
  u: { say: 'uuu', how: 'U-lyden som i «ull».' },
  v: { say: 'vvv', how: 'Lang v-lyd. Ikke «ve».' },
  y: { say: 'yyy', how: 'Lang y som i «yoghurt».' },
  æ: { say: 'æææ', how: 'Lang æ som i «ærfugl».' },
  ø: { say: 'øøø', how: 'Lang ø som i «øye».' },
  å: { say: 'ååå', how: 'Lang å som i «ål».' },
};

export function phonemeGuide(letter: string) {
  return PHONEME_GUIDE[letter] ?? { say: letter, how: 'Si lyden kort, uten vokal etter.' };
}

const NUMBER_WORDS = ['null', 'en', 'to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni', 'ti', 'elleve', 'tolv', 'tretten', 'fjorten', 'femten', 'seksten', 'sytten', 'atten', 'nitten', 'tjue'];

export function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

/** Bygger registeret ut fra referansene i innholdet. */
export function buildCueRegistry(lib: Library): Map<string, Cue> {
  const reg = new Map<string, Cue>();
  const add = (c: Cue) => {
    if (!reg.has(c.id)) reg.set(c.id, c);
  };
  const tasks: Task[] = [...lib.levels.flatMap((l) => l.tasks), ...[...lib.extraTasks.values()].flat()];
  for (const t of tasks) {
    const a = t.audio ?? {};
    if (a.promptCueId) add({ id: a.promptCueId, kind: 'instruksjon', text: t.prompt, guidance: 'Les instruksjonen rolig og vennlig.', ttsAllowed: true });
    if (a.stimulusCueId) add(stimulusCue(a.stimulusCueId, t));
    if (a.fullWordCueAfterResponse) add(wordCue(a.fullWordCueAfterResponse));
    if (a.sentenceCueAfterResponse && t.params.sentence) {
      add({ id: a.sentenceCueAfterResponse, kind: 'setning', text: t.params.sentence, guidance: `Les setningen tydelig: «${t.params.sentence}»`, ttsAllowed: true });
    }
  }
  for (const a of lib.alphabet) {
    if (a.isolatedCueId) add(stimulusCue(a.isolatedCueId));
    add(wordCue(a.exampleCueId));
  }
  for (let n = 0; n <= 20; n++) add({ id: `tall-${n}`, kind: 'tall', text: numberWord(n), guidance: `Si tallet ${n}.`, ttsAllowed: true });
  // Frie tekster (replikker, scener, støttetekster, feiringer) får ID tekst-<nøkkel>, som sayText() slår opp.
  const guidanceByKind: Record<FreeText['kind'], string> = {
    replikk: 'Les replikken med figurens stemme.',
    scene: 'Beskriv det som skjer, som en forteller.',
    støtte: 'Si det vennlig og rolig, som til barnet.',
    historie: 'Fortell, som en forteller.',
    feiring: 'Si det med glede.',
    oppdrag: 'Les oppdraget rolig.',
    fast: 'Si det vennlig og rolig.',
  };
  for (const t of freeTexts(lib)) add({ id: `tekst-${t.key}`, kind: 'tekst', text: t.text, guidance: guidanceByKind[t.kind], ttsAllowed: true });
  return reg;
}

function stimulusCue(id: string, t?: Task): Cue {
  if (id.startsWith('lyd-')) {
    // lyd-s, lyd-å, lyd-o-i-sol
    const rest = id.slice(4);
    const letter = rest.split('-')[0];
    const g = phonemeGuide(letter);
    const ctx = /-i-(.+)$/.exec(rest)?.[1] ?? t?.params.contextWord;
    return {
      id,
      kind: 'bokstavlyd',
      text: g.say,
      guidance: ctx ? `${g.how} Si lyden slik den høres i «${ctx}».` : g.how,
      ttsAllowed: false,
    };
  }
  return wordCue(id);
}

function wordCue(id: string): Cue {
  const word = id.replace(/^ord-/, '');
  return { id, kind: 'ord', text: word, guidance: `Si ordet «${word}» tydelig, i vanlig tempo.`, ttsAllowed: true };
}

/** Stabil nøkkel for en fri tekst, så en innebygd lydfil kan finnes igjen: tekst-<nøkkel>.mp3 */
export function textKey(text: string): string {
  const norm = text.trim().replace(/\s+/g, ' ');
  let h = 2166136261;
  for (let i = 0; i < norm.length; i++) {
    h ^= norm.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export interface FreeText {
  key: string;
  text: string;
  kind: 'replikk' | 'scene' | 'støtte' | 'historie' | 'feiring' | 'oppdrag' | 'fast';
}

/**
 * Alle frie tekster appen leser med sayText(): replikker, scenebeskrivelser,
 * støttetekster, områdefortellinger, feiringer og faste setninger.
 */
export function freeTexts(lib: Library): FreeText[] {
  const out = new Map<string, FreeText>();
  const add = (text: string, kind: FreeText['kind']) => {
    if (!text) return;
    const key = textKey(text);
    if (!out.has(key)) out.set(key, { key, text, kind });
  };
  for (const l of lib.levels) {
    add(l.intro, 'replikk');
    add(l.animation, 'scene');
  }
  for (const t of Object.values(lib.supportText)) add(t, 'støtte');
  for (const a of lib.areas) {
    add(a.story, 'historie');
    add(`${a.trophy}!`, 'feiring');
  }
  for (const m of lib.medals) add(`${m.title}! ${m.scene}`, 'feiring');
  for (const m of OFFLINE_MISSIONS) add(m.text, 'oppdrag');
  for (const t of Object.values(FIXED_PHRASES)) add(t, 'fast');
  for (const t of [...PRAISE.independent, ...PRAISE.guided]) add(t, 'feiring');
  return [...out.values()];
}
