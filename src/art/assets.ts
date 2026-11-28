/**
 * Malte illustrasjoner. Alt som ligger i src/illustrasjoner/ med riktig filnavn
 * blir brukt av seg selv. Mangler et bilde, tegner appen det selv (SVG).
 *
 * Filnavnene står i illustrasjoner/BESTILLING.md.
 */
const files = import.meta.glob('../illustrasjoner/*.{png,webp,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const byId = new Map<string, string>();
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop()!.replace(/\.(png|webp|jpe?g)$/i, '');
  byId.set(name, url);
}

export function assetUrl(id: string): string | undefined {
  return byId.get(id);
}

export function hasAsset(id: string): boolean {
  return byId.has(id);
}

/** Alle bilde-ID-er som finnes, til voksendelen. */
export function listAssets(): string[] {
  return [...byId.keys()].sort();
}

/** Figurene og hvilke bilder de bruker. Rekkefølgen er prioritert: første som finnes brukes. */
export const CHARACTER_ASSETS: Record<string, string[]> = {
  'luther': ['luther-sitter', 'luther-noekkel'],
  'luther-key': ['luther-noekkel', 'luther-sitter'],
  'luther-happy': ['luther-glad', 'luther-noekkel', 'luther-sitter'],
  'luther-think': ['luther-tenker', 'luther-sitter'],
  'mina': ['mina'],
  'mina-window': ['mina-vindu', 'mina'],
  'bongo': ['bongo'],
  'bongo-juggle': ['bongo-sjonglerer', 'bongo'],
  'selma': ['selma'],
  'ulla': ['ulla'],
  'snake': ['slange'],
};

export function characterAsset(key: string): string | undefined {
  for (const id of CHARACTER_ASSETS[key] ?? [key]) {
    const url = assetUrl(id);
    if (url) return url;
  }
  return undefined;
}
