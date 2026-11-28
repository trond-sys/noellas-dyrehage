import { describe, expect, it } from 'vitest';
import { BASE_PACK, buildLibrary } from '../content/library';
import { TASK_TYPES, type ContentPack } from '../content/types';
import { validatePack, validateTask } from '../content/validate';
import { stimulusKey, correctOption } from '../content/keys';
import { GLYPHS, ALPHABET, DIGITS, strokeStart } from '../writing/glyphs';
import { newSave, migrate, SAVE_FORMAT_VERSION, type SaveState, type Session, type TaskResult } from './state';
import {
  awardRewards, completeLevel, isUnlocked, isVisible, medalProgress, nextInTrack, recordResult, trophyEarned,
} from './progress';
import { startSession } from './session';
import ekstra from '../../public/eksempelpakker/ekstra-lydjakt.json';
import ugyldig from '../../public/eksempelpakker/ugyldig-pakke.json';

const lib = buildLibrary(BASE_PACK);

function result(taskId: string, ok = true, help: 0 | 1 | 2 | 3 = 0): TaskResult {
  return { taskId, baseTaskId: taskId, firstCorrect: ok, help, usedAnswerAudio: false, adultAssisted: false, completedAt: new Date().toISOString() };
}

/** Spiller et nivå ferdig, med eller uten hjelp. */
function play(s: SaveState, levelId: string, opts: { help?: boolean; seed?: number; mode?: 'story' | 'variant' } = {}) {
  const session: Session = startSession(lib, s, levelId, opts.mode ?? 'story', opts.seed ?? 1);
  let state = s;
  for (const t of session.tasks) {
    const r = result(t.id, !opts.help, opts.help ? 3 : 0);
    session.results.push(r);
    state = recordResult(state, session, t, r);
  }
  return completeLevel(lib, state, session);
}

describe('grunnpakken', () => {
  it('har 6 områder, 36 nivåer, 110 oppgaver og alle 20 oppgavetyper', () => {
    expect(lib.areas).toHaveLength(6);
    expect(lib.levels).toHaveLength(36);
    expect(lib.levels.flatMap((l) => l.tasks)).toHaveLength(110);
    const types = new Set(lib.levels.flatMap((l) => l.tasks.map((t) => t.type)));
    expect([...types].sort()).toEqual([...TASK_TYPES].sort());
  });

  it('er gyldig etter skjemaet', () => {
    const r = validatePack(BASE_PACK);
    expect(r.errors).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it('har riktig svar blant alternativene i alle valgoppgaver', () => {
    for (const t of lib.levels.flatMap((l) => l.tasks)) {
      const c = correctOption(t);
      if (c !== undefined && t.params.options && t.params.responseMode !== 'repeat_to_adult') {
        expect(t.params.options, t.id).toContain(c);
      }
    }
  });

  it('har skrivebaner for alle 29 bokstaver i stor og liten form og tallene 0–9', () => {
    for (const l of ALPHABET) {
      expect(GLYPHS[l], l).toBeDefined();
      expect(GLYPHS[l.toLocaleUpperCase('nb-NO')], l).toBeDefined();
    }
    for (const d of DIGITS) expect(GLYPHS[d]).toBeDefined();
    for (const g of Object.values(GLYPHS)) for (const s of g.strokes) expect(() => strokeStart(s)).not.toThrow();
  });
});

describe('låser og spor', () => {
  it('åpner H1 og H4 ved første åpning', () => {
    const s = newSave();
    const open = lib.levels.filter((l) => isUnlocked(s, l)).map((l) => l.id);
    expect(open).toEqual(['H1', 'H4']);
  });

  it('lar språk og tall utvikle seg hver for seg', () => {
    let s = newSave();
    s = play(s, 'H1').state;
    s = play(s, 'H2').state;
    expect(nextInTrack(lib, s, 'språk')?.id).toBe('H3');
    expect(nextInTrack(lib, s, 'tall')?.id).toBe('H4');
    s = play(s, 'H4').state;
    expect(nextInTrack(lib, s, 'tall')?.id).toBe('H5');
    expect(nextInTrack(lib, s, 'språk')?.id).toBe('H3');
  });

  it('åpner neste nivå når runden er fullført med hjelp', () => {
    const s = play(newSave(), 'H1', { help: true }).state;
    expect(isUnlocked(s, lib.levelById.get('H2')!)).toBe(true);
    expect(s.completedLevels.H1.firstWithHelp).toBe(true);
  });

  it('viser finalen etter første ordinære nivå i området', () => {
    const s0 = newSave();
    expect(isVisible(s0, lib.levelById.get('HF')!)).toBe(false);
    const s1 = play(s0, 'H4').state;
    expect(isVisible(s1, lib.levelById.get('HF')!)).toBe(true);
  });
});

describe('premier', () => {
  it('gir klistremerke også når nivået er gjort med hjelp, og bare én gang', () => {
    let s = newSave();
    const a = play(s, 'H1', { help: true });
    expect(a.awarded).toContainEqual({ kind: 'sticker', id: 'H1' });
    s = a.state;
    const b = play(s, 'H1');
    expect(b.awarded.filter((x) => x.kind === 'sticker')).toEqual([]);
    expect(Object.keys(b.state.rewards.stickers)).toEqual(['H1']);
  });

  it('gir pokalen når siste krav er oppfylt etter at finalen ble spilt tidlig', () => {
    let s = newSave();
    s = play(s, 'H1').state;
    const f = play(s, 'HF');
    expect(f.awarded.some((x) => x.kind === 'trophy')).toBe(false);
    s = f.state;
    for (const id of ['H2', 'H3', 'H4']) s = play(s, id).state;
    expect(trophyEarned(s, lib.levelById.get('HF')!)).toBe(false);
    const last = play(s, 'H5');
    expect(last.awarded).toContainEqual({ kind: 'trophy', id: 'pokal-hage' });
    expect(last.state.pendingCeremonies).toContainEqual({ kind: 'trophy', id: 'pokal-hage' });
    // Ingen dobbel utdeling.
    const again = awardRewards(lib, last.state);
    expect(again.awarded).toEqual([]);
    expect(again.state.pendingCeremonies.filter((c) => c.id === 'pokal-hage')).toHaveLength(1);
  });

  it('gir medalje først ved tre ulike selvstendige svar fra minst to nivåer', () => {
    let s = newSave();
    s = play(s, 'H1').state; // lyd: s, m, i fra ett nivå
    expect(medalProgress(lib, s, 'lydlytter')).toMatchObject({ stimuli: 3, levels: 1, earned: false });
    expect(s.rewards.medals.lydlytter).toBeUndefined();
    s = play(s, 'H2').state;
    s = play(s, 'H3').state;
    s = play(s, 'D1').state;
    const r = play(s, 'D2'); // ny lyd: a, fra nytt nivå
    expect(r.awarded).toContainEqual({ kind: 'medal', id: 'lydlytter' });
  });

  it('regner ikke samme fasit med ny plassering som et nytt eksempel', () => {
    let s = newSave();
    s = play(s, 'H1', { seed: 1 }).state;
    s = play(s, 'H1', { seed: 2 }).state; // samme fasit, ny plassering, samme nivå
    expect(medalProgress(lib, s, 'lydlytter')).toMatchObject({ stimuli: 3, levels: 1, earned: false });
    s = play(s, 'H2').state;
    s = play(s, 'H3').state;
    s = play(s, 'H4').state;
    s = play(s, 'H5').state;
    s = play(s, 'HF').state; // lyd s igjen i nytt nivå, men samme fasit
    expect(medalProgress(lib, s, 'lydlytter')).toMatchObject({ stimuli: 3, levels: 2, earned: true });
    // HF gjentok bare s. Det er fortsatt tre ulike fasiter, men nå fra to nivåer.
  });

  it('teller ikke svar med fasitnær hjelp som medaljebevis', () => {
    let s = newSave();
    for (const id of ['H1', 'H2', 'H3', 'D1', 'D2']) s = play(s, id, { help: true }).state;
    expect(s.rewards.medals.lydlytter).toBeUndefined();
    expect(Object.keys(s.rewards.stickers)).toHaveLength(5);
  });
});

describe('varianter og gjenopptak', () => {
  it('lager samme oppsett med samme frø', () => {
    let s = newSave();
    for (const id of ['H4', 'H5']) s = play(s, id).state;
    const a = startSession(lib, s, 'H5', 'variant', 42);
    const b = startSession(lib, s, 'H5', 'variant', 42);
    expect(a.tasks).toEqual(b.tasks);
  });

  it('varierer tall i en ny runde, men beholder historieoppgavene', () => {
    let s = newSave();
    s = play(s, 'H4').state;
    const story = startSession(lib, s, 'H4', 'story', 3);
    expect(story.tasks.map((t) => stimulusKey(t))).toEqual(lib.levelById.get('H4')!.tasks.map((t) => stimulusKey(t)));
    const variant = startSession(lib, s, 'H4', 'variant', 3);
    const changed = variant.tasks.filter((t, i) => stimulusKey(t) !== stimulusKey(lib.levelById.get('H4')!.tasks[i]));
    expect(changed.length).toBeGreaterThan(0);
    for (const t of variant.tasks) expect(validateTask({ ...t, id: 'variant' }, 'H4')).toEqual([]);
  });

  it('bruker barnets eget navn i navneoppgaven', () => {
    const s = newSave();
    s.settings.childName = 'Ada';
    s.completedLevels.H2 = { firstAt: '', lastAt: '', times: 1, firstWithHelp: false };
    const sess = startSession(lib, s, 'H3', 'story', 1);
    expect(sess.tasks[0].params.answer).toBe('Ada');
    expect(sess.tasks[0].params.options).toContain('Ada');
  });
});

describe('lagring', () => {
  it('beholder fremdrift ved migrering fra eldre format', () => {
    const old = {
      formatVersion: 1,
      profile: { name: 'Noella' },
      completedLevels: { H1: { firstAt: 'x', lastAt: 'x', times: 1, firstWithHelp: false } },
      rewards: { stickers: { H1: 'x' }, medals: {}, trophies: {} },
      park: { placements: [{ itemId: 'luther', x: 0.5, y: 0.5 }] },
      creations: [{ id: 'c1', kind: 'skilt', word: 'sol', strokes: [], aspect: 0.6, createdAt: 'x' }],
    };
    const s = migrate(old);
    expect(s.formatVersion).toBe(SAVE_FORMAT_VERSION);
    expect(s.completedLevels.H1).toBeDefined();
    expect(s.rewards.stickers.H1).toBe('x');
    expect(s.park.placements).toHaveLength(1);
    expect(s.creations[0].word).toBe('sol');
    expect(s.settings.childName).toBe('Noella');
    expect(s.attempts).toEqual([]);
  });
});

describe('pakker', () => {
  it('godtar eksempelpakken og viser den nye oppgaven', () => {
    const r = validatePack(ekstra, { activePacks: [BASE_PACK] });
    expect(r.errors).toEqual([]);
    const lib2 = buildLibrary(BASE_PACK, [ekstra as ContentPack]);
    expect(lib2.levels.length).toBe(37);
    expect(lib2.extraTasks.get('H1')?.length).toBe(1);
  });

  it('avviser den ugyldige pakken med forståelige feil', () => {
    const r = validatePack(ugyldig, { activePacks: [BASE_PACK] });
    expect(r.ok).toBe(false);
    expect(r.errors.join('\n')).toMatch(/finnes ikke|brukt før|ukjent oppgavetype/);
  });

  it('krever ny ID når fasiten endres i en oppdatering', () => {
    const v1 = ekstra as ContentPack;
    const v2 = JSON.parse(JSON.stringify(v1)) as ContentPack;
    v2.contentVersion = '1.1.0';
    v2.extraTasks![0].task.params.letter = 'm';
    v2.extraTasks![0].task.params.options = ['m', 'l', 'a'];
    const r = validatePack(v2, { activePacks: [BASE_PACK, v1], previousVersion: v1 });
    expect(r.errors.join(' ')).toMatch(/ny fasit/);
  });

  it('avviser feil skjemaversjon', () => {
    expect(validatePack({ ...BASE_PACK, schemaVersion: 9 }).errors[0]).toMatch(/skjemaversjon 9/);
    expect(validatePack('tull').ok).toBe(false);
  });
});
