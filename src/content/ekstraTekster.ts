/** Tekster som leses opp, men som ikke ligger i innholdspakken. Delt mellom appen og lydskriptet. */

export const OFFLINE_MISSIONS = [
  { id: 'tegn-s', text: 'Tegn en S på et ark. Kanskje den blir en slange?', art: 'snake' },
  { id: 'tre-ting', text: 'Finn tre ting til Luther. Tell dem høyt.', art: 'luther' },
  { id: 'sko', text: 'Tell skoene i gangen. Er det flest store eller små?', art: 'count' },
  { id: 'lyd-jakt', text: 'Finn noe hjemme som begynner med mmm.', art: 'mus' },
] as const;

/** Faste replikker i koden. */
export const FIXED_PHRASES = {
  ikkeEnna: 'Ikke ennå. Vi tar en ting av gangen.',
  hint: 'Her er et hint.',
} as const;

/**
 * Skryt etter en oppgave. Pakkens egen frase («Der satt den!», «Det fikk vi til sammen!»)
 * er alltid med i potten, men den samme kommer aldri to ganger på rad.
 */
export const PRAISE = {
  /** Riktig på første forsøk, uten hjelp. */
  independent: [
    'Kjempebra!',
    'Godt jobbet!',
    'Supert!',
    'Helt riktig!',
    'Du klarte det!',
    'Så flink du er!',
    'Strålende!',
    'Toppen!',
    'Hurra!',
    'Nydelig!',
    'Jeg logrer med hele meg!',
  ],
  /** Fikk det til med hint, demonstrasjon eller en voksen ved siden av. */
  guided: [
    'Sånn, ja!',
    'Nå sitter den!',
    'Bra at vi øvde!',
    'Vi klarte det sammen!',
    'Det gikk jo fint!',
    'Flott!',
  ],
} as const;

export type PraiseKind = keyof typeof PRAISE;

/** Trekker en skrytefrase: pakkens frase og potten for typen, aldri `avoid` når det finnes noe annet. */
export function pickPraise(kind: PraiseKind, packPhrase: string | undefined, avoid?: string, random: () => number = Math.random): string {
  const pool = [...new Set([packPhrase, ...PRAISE[kind]].filter((t): t is string => Boolean(t)))];
  const choices = pool.length > 1 ? pool.filter((t) => t !== avoid) : pool;
  return choices[Math.floor(random() * choices.length)] ?? 'Der satt den!';
}
