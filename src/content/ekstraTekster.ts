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
