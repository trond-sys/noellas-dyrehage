import { C } from '../art/palette';

/** Egne ikoner i samme strek som figurene. */
export type IconName =
  | 'hjem' | 'høyttaler' | 'hjelp' | 'pokal' | 'tilbake' | 'igjen' | 'hake' | 'lås' | 'stjerne' | 'angre'
  | 'bok' | 'tre' | 'pensel' | 'voksen' | 'lukk' | 'pil' | 'kart' | 'blyant' | 'hånd' | 'medalje' | 'øye' | 'papir';

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function Icon({ name, size = 32, color }: { name: IconName; size?: number; color?: string }) {
  const body = (() => {
    switch (name) {
      case 'hjem':
        return <path d="M6,19 L20,7 L34,19 V33 H24 V24 H16 V33 H6 Z" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />;
      case 'høyttaler':
        return (
          <>
            <path d="M6,15 H12 L21,8 V32 L12,25 H6 Z" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M26,14 Q30,20 26,26" {...S} />
            <path d="M30,10 Q37,20 30,30" {...S} />
          </>
        );
      case 'hjelp':
        return (
          <>
            <path d="M14,14 Q14,7 20,7 Q27,7 27,13 Q27,18 20,21 V25" {...S} strokeWidth={4} />
            <circle cx="20" cy="32" r="2.6" fill="currentColor" />
          </>
        );
      case 'pokal':
        return (
          <>
            <path d="M12,6 H28 V16 Q28,26 20,26 Q12,26 12,16 Z" fill={C.gold} stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M12,10 H6 Q6,19 13,20 M28,10 H34 Q34,19 27,20" {...S} strokeWidth={2.5} />
            <path d="M20,26 V30 M13,34 H27 V30 H13 Z" fill={C.gold} stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
          </>
        );
      case 'tilbake':
        return <path d="M24,8 L12,20 L24,32" {...S} strokeWidth={4.5} />;
      case 'pil':
        return <path d="M16,8 L28,20 L16,32" {...S} strokeWidth={4.5} />;
      case 'igjen':
        return (
          <>
            <path d="M30,20 A10,10 0 1 1 26,12" {...S} strokeWidth={4} />
            <path d="M27,5 L27,13 L19,13" {...S} strokeWidth={4} />
          </>
        );
      case 'hake':
        return <path d="M8,21 L16,29 L32,11" {...S} strokeWidth={5} />;
      case 'lås':
        return (
          <>
            <rect x="9" y="17" width="22" height="16" rx="4" fill="currentColor" />
            <path d="M14,17 V12 Q14,6 20,6 Q26,6 26,12 V17" {...S} strokeWidth={3.5} />
          </>
        );
      case 'stjerne':
        return <path d="M20,5 L24.5,15 L35,16 L27,23 L29.5,34 L20,28.5 L10.5,34 L13,23 L5,16 L15.5,15 Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />;
      case 'angre':
        return (
          <>
            <path d="M12,16 H26 Q33,16 33,23 Q33,30 26,30 H16" {...S} strokeWidth={3.5} />
            <path d="M17,10 L11,16 L17,22" {...S} strokeWidth={3.5} />
          </>
        );
      case 'bok':
        return (
          <>
            <path d="M20,10 Q13,6 5,8 V31 Q13,29 20,33 Q27,29 35,31 V8 Q27,6 20,10 Z" {...S} fill="currentColor" fillOpacity="0.15" />
            <path d="M20,10 V33" {...S} />
          </>
        );
      case 'tre':
        return (
          <>
            <path d="M20,4 L32,22 H25 L33,32 H7 L15,22 H8 Z" {...S} fill="currentColor" fillOpacity="0.2" />
            <path d="M20,32 V37" {...S} strokeWidth={4} />
          </>
        );
      case 'pensel':
        return (
          <>
            <path d="M30,6 L34,10 L18,26 L14,22 Z" {...S} fill="currentColor" fillOpacity="0.2" />
            <path d="M14,22 Q6,22 6,32 Q16,32 18,26" fill="currentColor" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
          </>
        );
      case 'blyant':
        return (
          <>
            <path d="M8,32 L10,24 L28,6 L34,12 L16,30 Z" {...S} fill="currentColor" fillOpacity="0.18" />
            <path d="M24,10 L30,16" {...S} />
          </>
        );
      case 'voksen':
        return (
          <>
            <circle cx="20" cy="20" r="6" {...S} />
            <path d="M20,4 V9 M20,31 V36 M4,20 H9 M31,20 H36 M8.7,8.7 L12.2,12.2 M27.8,27.8 L31.3,31.3 M8.7,31.3 L12.2,27.8 M27.8,12.2 L31.3,8.7" {...S} />
          </>
        );
      case 'lukk':
        return <path d="M10,10 L30,30 M30,10 L10,30" {...S} strokeWidth={4.5} />;
      case 'kart':
        return (
          <>
            <path d="M5,9 L14,6 L26,10 L35,7 V31 L26,34 L14,30 L5,33 Z" {...S} fill="currentColor" fillOpacity="0.15" />
            <path d="M14,6 V30 M26,10 V34" {...S} />
          </>
        );
      case 'hånd':
        return (
          <path d="M14,34 Q8,28 8,22 V16 Q8,13 11,13 Q14,13 14,16 V8 Q14,5 17,5 Q20,5 20,8 V7 Q20,4 23,4 Q26,4 26,7 V9 Q26,6 29,6 Q32,6 32,9 V24 Q32,34 24,34 Z" {...S} fill="currentColor" fillOpacity="0.15" strokeWidth={2.6} />
        );
      case 'medalje':
        return (
          <>
            <path d="M13,4 L20,16 L27,4" {...S} />
            <circle cx="20" cy="25" r="10" fill={C.gold} stroke="currentColor" strokeWidth="2.5" />
          </>
        );
      case 'øye':
        return (
          <>
            <path d="M4,20 Q20,6 36,20 Q20,34 4,20 Z" {...S} />
            <circle cx="20" cy="20" r="5" fill="currentColor" />
          </>
        );
      case 'papir':
        return (
          <>
            <path d="M9,5 H25 L32,12 V35 H9 Z" {...S} fill="currentColor" fillOpacity="0.12" />
            <path d="M14,18 Q18,14 22,18 T28,20 M14,26 H26" {...S} strokeWidth={2.6} />
          </>
        );
    }
  })();
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} style={{ color }} aria-hidden="true" focusable="false">
      {body}
    </svg>
  );
}
