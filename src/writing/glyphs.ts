/**
 * Skrivebaner for alle norske bokstaver (stor og liten form) og tallene 0–9.
 *
 * Koordinatsystem: høyde 100 enheter. Store bokstaver og tall går fra y=10 til
 * grunnlinjen y=75. Små bokstaver har x-høyde fra y=42. Underlengder går til y=95.
 * Ringen på Å ligger over y=10. Hver strek er en SVG-bane i skriveretning, og
 * første punkt er startprikken. Rekkefølgen i listen er strekrekkefølgen.
 *
 * Formene følger norsk stavskrift for barn, med tydelig skille mellom
 * I (tverrstreker oppe og nede), l (hale nederst) og 1 (flagg oppe).
 */

export interface GlyphDef {
  char: string;
  width: number;
  strokes: string[];
}

export const CAP_TOP = 10;
export const X_TOP = 42;
export const BASELINE = 75;
export const DESC = 95;
/** Synlig område for en glyf, inkludert plass til ringen på Å og underlengder. */
export const VIEW_TOP = -6;
export const VIEW_HEIGHT = 106;

// Hjelpere for runde former. ccw = mot klokka slik øyet ser det (SVG sweep 0).
const ring = (cx: number, cy: number, rx: number, ry: number, from: 'top' | 'right' | 'left', dir: 'ccw' | 'cw') => {
  const s = dir === 'ccw' ? 0 : 1;
  if (from === 'top') {
    return `M${cx},${cy - ry} A${rx},${ry} 0 1 ${s} ${cx},${cy + ry} A${rx},${ry} 0 1 ${s} ${cx},${cy - ry}`;
  }
  if (from === 'right') {
    return `M${cx + rx},${cy} A${rx},${ry} 0 1 ${s} ${cx - rx},${cy} A${rx},${ry} 0 1 ${s} ${cx + rx},${cy}`;
  }
  return `M${cx - rx},${cy} A${rx},${ry} 0 1 ${s} ${cx + rx},${cy} A${rx},${ry} 0 1 ${s} ${cx - rx},${cy}`;
};
const dot = (x: number, y: number) => `M${x},${y} L${x},${y + 0.5}`;

const defs: GlyphDef[] = [
  // Store bokstaver
  { char: 'A', width: 60, strokes: ['M30,10 L6,75', 'M30,10 L54,75', 'M14,53 L46,53'] },
  { char: 'B', width: 52, strokes: ['M9,10 L9,75', 'M9,10 L28,10 A15,15.5 0 0 1 28,41 L9,41', 'M9,41 L31,41 A17,17 0 0 1 31,75 L9,75'] },
  { char: 'C', width: 54, strokes: ['M48.7,19.5 A25,32.5 0 1 0 48.7,65.5'] },
  { char: 'D', width: 56, strokes: ['M9,10 L9,75', 'M9,10 L22,10 A27,32.5 0 0 1 22,75 L9,75'] },
  { char: 'E', width: 46, strokes: ['M9,10 L9,75', 'M9,10 L40,10', 'M9,42 L34,42', 'M9,75 L40,75'] },
  { char: 'F', width: 44, strokes: ['M9,10 L9,75', 'M9,10 L40,10', 'M9,42 L34,42'] },
  { char: 'G', width: 60, strokes: ['M48.7,19.5 A25,32.5 0 1 0 56,48 L36,48'] },
  { char: 'H', width: 54, strokes: ['M9,10 L9,75', 'M45,10 L45,75', 'M9,42 L45,42'] },
  { char: 'I', width: 32, strokes: ['M16,10 L16,75', 'M5,10 L27,10', 'M5,75 L27,75'] },
  { char: 'J', width: 40, strokes: ['M31,10 L31,58 A13,17 0 0 1 5,58'] },
  { char: 'K', width: 50, strokes: ['M9,10 L9,75', 'M44,10 L9,46', 'M21,34 L46,75'] },
  { char: 'L', width: 42, strokes: ['M9,10 L9,75 L40,75'] },
  { char: 'M', width: 66, strokes: ['M9,10 L9,75', 'M9,10 L33,52 L57,10 L57,75'] },
  { char: 'N', width: 56, strokes: ['M9,10 L9,75', 'M9,10 L47,75 L47,10'] },
  { char: 'O', width: 62, strokes: [ring(31, 42.5, 25, 32.5, 'top', 'ccw')] },
  { char: 'P', width: 48, strokes: ['M9,10 L9,75', 'M9,10 L26,10 A16,16 0 0 1 26,42 L9,42'] },
  { char: 'Q', width: 64, strokes: [ring(31, 42.5, 25, 32.5, 'top', 'ccw'), 'M38,58 L58,80'] },
  { char: 'R', width: 50, strokes: ['M9,10 L9,75', 'M9,10 L26,10 A16,16 0 0 1 26,42 L9,42', 'M25,42 L46,75'] },
  { char: 'S', width: 48, strokes: ['M41,19 C35,8 9,8 9,26 C9,44 41,38 41,58 C41,79 11,80 6,66'] },
  { char: 'T', width: 52, strokes: ['M26,10 L26,75', 'M4,10 L48,10'] },
  { char: 'U', width: 54, strokes: ['M9,10 L9,52 A18,23 0 0 0 45,52 L45,10'] },
  { char: 'V', width: 56, strokes: ['M4,10 L28,75 L52,10'] },
  { char: 'W', width: 76, strokes: ['M4,10 L20,75 L38,22 L56,75 L72,10'] },
  { char: 'X', width: 52, strokes: ['M6,10 L46,75', 'M46,10 L6,75'] },
  { char: 'Y', width: 54, strokes: ['M4,10 L27,42 L27,75', 'M50,10 L27,42'] },
  { char: 'Z', width: 48, strokes: ['M6,10 L42,10 L6,75 L42,75'] },
  { char: 'Æ', width: 76, strokes: ['M35,10 L6,75', 'M15,53 L35,53', 'M35,10 L35,75 L70,75', 'M35,10 L70,10', 'M35,42 L64,42'] },
  { char: 'Ø', width: 62, strokes: [ring(31, 42.5, 25, 32.5, 'top', 'ccw'), 'M55,4 L7,81'] },
  { char: 'Å', width: 60, strokes: ['M30,18 L6,75', 'M30,18 L54,75', 'M14,55 L46,55', ring(30, 6, 6, 6, 'top', 'ccw')] },

  // Små bokstaver
  { char: 'a', width: 46, strokes: [ring(21, 58.5, 16.5, 16.5, 'right', 'ccw'), 'M37.5,42 L37.5,75'] },
  { char: 'b', width: 46, strokes: ['M8,10 L8,75', ring(24.5, 58.5, 16.5, 16.5, 'left', 'cw')] },
  { char: 'c', width: 42, strokes: ['M36,47.9 A17,16.5 0 1 0 36,69.1'] },
  { char: 'd', width: 46, strokes: [ring(21, 58.5, 16.5, 16.5, 'right', 'ccw'), 'M37.5,10 L37.5,75'] },
  { char: 'e', width: 44, strokes: ['M6,58.5 L38,58.5 A16,16.5 0 1 0 35,69'] },
  { char: 'f', width: 34, strokes: ['M30,13 C26,8 14,8 14,22 L14,75', 'M4,42 L28,42'] },
  { char: 'g', width: 46, strokes: [ring(21, 58.5, 16.5, 16.5, 'right', 'ccw'), 'M37.5,42 L37.5,84 C37.5,96 12,98 6,88'] },
  { char: 'h', width: 46, strokes: ['M8,10 L8,75', 'M8,56 C8,38 38,38 38,56 L38,75'] },
  { char: 'i', width: 20, strokes: ['M10,42 L10,75', dot(10, 26)] },
  { char: 'j', width: 26, strokes: ['M17,42 L17,86 C17,96 7,97 3,92', dot(17, 26)] },
  { char: 'k', width: 40, strokes: ['M8,10 L8,75', 'M34,42 L8,62', 'M17,56 L36,75'] },
  { char: 'l', width: 26, strokes: ['M9,10 L9,67 C9,75 14,77 20,74'] },
  { char: 'm', width: 66, strokes: ['M8,42 L8,75', 'M8,56 C8,38 33,38 33,56 L33,75', 'M33,56 C33,38 58,38 58,56 L58,75'] },
  { char: 'n', width: 46, strokes: ['M8,42 L8,75', 'M8,56 C8,38 38,38 38,56 L38,75'] },
  { char: 'o', width: 44, strokes: [ring(22, 58.5, 16.5, 16.5, 'top', 'ccw')] },
  { char: 'p', width: 46, strokes: ['M8,42 L8,95', ring(24.5, 58.5, 16.5, 16.5, 'left', 'cw')] },
  { char: 'q', width: 46, strokes: [ring(21, 58.5, 16.5, 16.5, 'right', 'ccw'), 'M37.5,42 L37.5,95'] },
  { char: 'r', width: 34, strokes: ['M8,42 L8,75', 'M8,58 C8,44 20,40 30,44'] },
  { char: 's', width: 38, strokes: ['M32,47 C28,40 8,40 8,50 C8,60 32,56 32,66 C32,78 8,78 5,70'] },
  { char: 't', width: 32, strokes: ['M14,18 L14,68 C14,75 20,76 26,73', 'M4,42 L28,42'] },
  { char: 'u', width: 46, strokes: ['M8,42 L8,60 C8,78 38,78 38,60 L38,42', 'M38,42 L38,75'] },
  { char: 'v', width: 42, strokes: ['M4,42 L21,75 L38,42'] },
  { char: 'w', width: 62, strokes: ['M4,42 L17,75 L31,48 L45,75 L58,42'] },
  { char: 'x', width: 40, strokes: ['M6,42 L34,75', 'M34,42 L6,75'] },
  { char: 'y', width: 42, strokes: ['M4,42 L21,75', 'M38,42 L14,95'] },
  { char: 'z', width: 38, strokes: ['M6,42 L32,42 L6,75 L34,75'] },
  { char: 'æ', width: 70, strokes: [ring(19, 58.5, 15, 16.5, 'right', 'ccw'), 'M34,58.5 L64,58.5 A15,16.5 0 1 0 60,70'] },
  { char: 'ø', width: 44, strokes: [ring(22, 58.5, 16.5, 16.5, 'top', 'ccw'), 'M39,39 L5,78'] },
  { char: 'å', width: 46, strokes: [ring(21, 58.5, 16.5, 16.5, 'right', 'ccw'), 'M37.5,42 L37.5,75', ring(21, 26, 6, 6, 'top', 'ccw')] },

  // Tall
  { char: '0', width: 48, strokes: [ring(24, 42.5, 19, 32.5, 'top', 'ccw')] },
  { char: '1', width: 36, strokes: ['M7,25 L24,10 L24,75'] },
  { char: '2', width: 46, strokes: ['M7,24 C11,6 41,6 41,26 C41,44 7,60 7,75 L43,75'] },
  { char: '3', width: 44, strokes: ['M7,17 C15,6 39,8 37,24 C35,38 21,40 19,40 C35,40 41,52 39,62 C35,80 9,78 5,68'] },
  { char: '4', width: 48, strokes: ['M30,10 L4,55 L44,55', 'M34,32 L34,75'] },
  { char: '5', width: 44, strokes: ['M11,10 L9,38 C21,30 41,36 41,54 C41,76 13,80 5,68', 'M11,10 L39,10'] },
  { char: '6', width: 46, strokes: ['M37,14 C27,4 7,14 7,46 C7,70 19,76 25,76 C35,76 41,68 41,58 C41,46 33,40 24,40 C15,40 7,48 7,56'] },
  { char: '7', width: 44, strokes: ['M4,10 L40,10 L16,75'] },
  { char: '8', width: 44, strokes: ['M37,22 C37,8 7,8 7,22 C7,36 37,40 37,58 C37,79 7,79 7,58 C7,40 37,36 37,22'] },
  { char: '9', width: 44, strokes: ['M38,28 C38,14 28,10 22,10 C12,10 6,18 6,28 C6,38 14,44 22,44 C30,44 38,38 38,28 L38,75'] },
];

export const GLYPHS: Record<string, GlyphDef> = Object.fromEntries(defs.map((d) => [d.char, d]));

export const SPACE_WIDTH = 26;
export const LETTER_GAP = 6;

export function hasGlyph(ch: string): boolean {
  return ch === ' ' || ch === '.' || ch in GLYPHS;
}

/** Sann hvis alle tegnene i teksten har en skrivebane (mellomrom og punktum er lov). */
export function canWrite(text: string): boolean {
  return [...text].every(hasGlyph);
}

/** Startpunktet for en strek, lest fra den første M-kommandoen. */
export function strokeStart(d: string): { x: number; y: number } {
  const m = /^M\s*(-?[\d.]+)[ ,](-?[\d.]+)/.exec(d.trim());
  if (!m) throw new Error(`Strek mangler startpunkt: ${d}`);
  return { x: Number(m[1]), y: Number(m[2]) };
}

export interface PlacedGlyph {
  def: GlyphDef;
  x: number;
}

/** Legger ut tegnene i en tekst ved siden av hverandre. Tosifrede tall bygges av enkeltsifre. */
export function layoutText(text: string): { glyphs: PlacedGlyph[]; width: number } {
  const glyphs: PlacedGlyph[] = [];
  let x = 0;
  for (const ch of text) {
    if (ch === ' ') {
      x += SPACE_WIDTH;
      continue;
    }
    if (ch === '.') {
      glyphs.push({ def: { char: '.', width: 14, strokes: [dot(6, 74)] }, x });
      x += 14 + LETTER_GAP;
      continue;
    }
    const def = GLYPHS[ch];
    if (!def) continue;
    glyphs.push({ def, x });
    x += def.width + LETTER_GAP;
  }
  return { glyphs, width: Math.max(0, x - LETTER_GAP) };
}

/** Bokstavene i norsk alfabetisk rekkefølge, små. */
export const ALPHABET = 'abcdefghijklmnopqrstuvwxyzæøå'.split('');
export const DIGITS = '0123456789'.split('');
