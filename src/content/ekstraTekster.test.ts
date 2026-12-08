import { describe, expect, it } from 'vitest';
import { BASE_PACK, buildLibrary } from './library';
import { freeTexts, textKey } from '../audio/cues';
import { PRAISE, pickPraise } from './ekstraTekster';

describe('skryt etter oppgaver', () => {
  it('trekker aldri samme frase to ganger på rad', () => {
    let last: string | undefined;
    for (let i = 0; i < 200; i++) {
      const next = pickPraise('independent', 'Der satt den!', last);
      expect(next).not.toBe(last);
      last = next;
    }
  });

  it('har pakkens frase med i potten og bruker hele potten', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 2000; i++) seen.add(pickPraise('guided', 'Det fikk vi til sammen!'));
    expect(seen).toContain('Det fikk vi til sammen!');
    for (const t of PRAISE.guided) expect(seen).toContain(t);
    expect(seen.size).toBe(PRAISE.guided.length + 1);
  });

  it('klarer seg uten pakkefrase og med én eneste frase i potten', () => {
    expect(PRAISE.independent).toContain(pickPraise('independent', undefined));
    expect(pickPraise('independent', 'Bare denne', undefined, () => 0)).toBeTruthy();
  });

  it('alle skrytefrasene er med i lydregisteret som feiring', () => {
    const texts = freeTexts(buildLibrary(BASE_PACK));
    for (const t of [...PRAISE.independent, ...PRAISE.guided]) {
      const hit = texts.find((x) => x.key === textKey(t));
      expect(hit?.text).toBe(t);
      expect(hit?.kind).toBe('feiring');
    }
  });
});
