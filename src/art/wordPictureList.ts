/** Ord som har en tegning i appen. Brukes når nye varianter skal lages. */
export const PICTURED_WORDS = [
  'is', 'mus', 'lam', 'sel', 'sol', 'sil', 'lim', 'ris', 'bål', 'bil', 'pil', 'banan', 'ål', 'måne', 'bær', 'løv', 'lys',
] as const;

export function hasPicture(word: string): boolean {
  return (PICTURED_WORDS as readonly string[]).includes(word);
}
