import type { ReactNode } from 'react';
import { C } from './palette';
import { assetUrl } from './assets';

const ASCII: Record<string, string> = { 'frø': 'froe' };

/** Ting som kan telles, flyttes og deles ut. Alle i en 100×100-boks. */

const S = { stroke: C.line, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export type ObjectKind =
  | 'kjeks' | 'eple' | 'stein' | 'frø' | 'brev' | 'konvolutt' | 'pute' | 'banan' | 'bolle' | 'teppe'
  | 'plaster' | 'kopp' | 'kloss' | 'kongle' | 'lys' | 'stol' | 'ballong' | 'fat' | 'lykt';

/** Navnet i innholdet (flertall) til tegningen. */
export const OBJECT_FROM_NAME: Record<string, ObjectKind> = {
  kjeks: 'kjeks', epler: 'eple', steiner: 'stein', frø: 'frø', brev: 'brev', konvolutter: 'konvolutt',
  puter: 'pute', bananer: 'banan', boller: 'bolle', tepper: 'teppe', plastre: 'plaster', kopper: 'kopp',
  klosser: 'kloss', kongler: 'kongle', lys: 'lys', stoler: 'stol', ballonger: 'ballong', fat: 'fat', lykter: 'lykt',
};

/** Entall og flertall til tilgjengelighetstekst. */
export const OBJECT_WORDS: Record<ObjectKind, [string, string]> = {
  kjeks: ['kjeks', 'kjeks'], eple: ['eple', 'epler'], stein: ['stein', 'steiner'], frø: ['frø', 'frø'], brev: ['brev', 'brev'],
  konvolutt: ['konvolutt', 'konvolutter'], pute: ['pute', 'puter'], banan: ['banan', 'bananer'], bolle: ['bolle', 'boller'],
  teppe: ['teppe', 'tepper'], plaster: ['plaster', 'plastre'], kopp: ['kopp', 'kopper'], kloss: ['kloss', 'klosser'],
  kongle: ['kongle', 'kongler'], lys: ['lys', 'lys'], stol: ['stol', 'stoler'], ballong: ['ballong', 'ballonger'], fat: ['fat', 'fat'], lykt: ['lykt', 'lykter'],
};

export function objectKind(name?: string): ObjectKind {
  return OBJECT_FROM_NAME[name ?? ''] ?? 'kjeks';
}

const shapes: Record<ObjectKind, ReactNode> = {
  kjeks: (
    <>
      <circle cx="50" cy="52" r="34" fill={C.tanLight} {...S} />
      <circle cx="38" cy="42" r="4" fill={C.woodDark} />
      <circle cx="60" cy="40" r="4" fill={C.woodDark} />
      <circle cx="50" cy="60" r="4" fill={C.woodDark} />
      <circle cx="66" cy="62" r="3.5" fill={C.woodDark} />
      <circle cx="34" cy="62" r="3.5" fill={C.woodDark} />
    </>
  ),
  eple: (
    <>
      <path d="M50,32 C32,20 12,34 16,58 C20,82 38,92 50,84 C62,92 80,82 84,58 C88,34 68,20 50,32 Z" fill={C.red} {...S} />
      <path d="M50,32 C50,22 52,16 56,10" fill="none" {...S} />
      <path d="M54,22 C62,10 76,12 78,16 C72,24 62,26 54,22 Z" fill={C.green} {...S} strokeWidth={3} />
      <path d="M28,48 q2,-8 10,-10" fill="none" stroke={C.white} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    </>
  ),
  stein: (
    <>
      <path d="M14,66 C10,44 30,28 52,30 C76,30 92,46 88,66 C84,80 64,84 48,84 C30,84 16,80 14,66 Z" fill={C.stone} {...S} />
      <path d="M36,50 q6,-4 12,0 M60,62 q5,-3 10,0" fill="none" stroke={C.grey} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  frø: (
    <>
      <path d="M50,16 C70,30 76,56 66,74 C60,86 40,86 34,74 C24,56 30,30 50,16 Z" fill={C.wood} {...S} />
      <path d="M50,26 C56,42 56,60 50,76" fill="none" stroke={C.woodDark} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  brev: (
    <>
      <rect x="12" y="26" width="76" height="52" rx="5" fill={C.white} {...S} />
      <path d="M12,30 L50,58 L88,30" fill="none" {...S} />
    </>
  ),
  konvolutt: (
    <>
      <rect x="12" y="26" width="76" height="52" rx="5" fill={C.blueLight} {...S} />
      <path d="M12,30 L50,58 L88,30" fill="none" {...S} />
      <circle cx="50" cy="58" r="7" fill={C.rust} {...S} strokeWidth={3} />
    </>
  ),
  pute: (
    <>
      <path d="M14,30 Q50,20 86,30 Q94,50 86,72 Q50,82 14,72 Q6,50 14,30 Z" fill={C.mustard} {...S} />
      <path d="M30,44 q20,8 40,0 M30,58 q20,8 40,0" fill="none" stroke={C.goldDark} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  banan: (
    <>
      <path d="M18,30 C24,64 50,82 84,74 C88,72 88,66 84,64 C56,66 36,54 28,28 C26,22 18,22 18,30 Z" fill={C.gold} {...S} />
      <path d="M18,28 l-4,-8" {...S} />
      <path d="M84,74 l6,2" {...S} />
    </>
  ),
  bolle: (
    <>
      <path d="M12,66 C12,36 30,24 50,24 C70,24 88,36 88,66 Q50,76 12,66 Z" fill={C.tanLight} {...S} />
      <path d="M12,66 Q50,76 88,66 L86,74 Q50,84 14,74 Z" fill={C.tan} {...S} />
      <circle cx="38" cy="42" r="3" fill={C.white} />
      <circle cx="56" cy="36" r="3" fill={C.white} />
      <circle cx="66" cy="48" r="3" fill={C.white} />
    </>
  ),
  teppe: (
    <>
      <rect x="14" y="26" width="72" height="50" rx="8" fill={C.blue} {...S} />
      <path d="M14,42 H86 M14,60 H86 M38,26 V76 M62,26 V76" stroke={C.blueLight} strokeWidth="5" />
      <rect x="14" y="26" width="72" height="50" rx="8" fill="none" {...S} />
    </>
  ),
  plaster: (
    <>
      <rect x="8" y="36" width="84" height="30" rx="14" fill={C.tanLight} {...S} transform="rotate(-18 50 51)" />
      <rect x="36" y="38" width="28" height="26" rx="4" fill={C.cream} transform="rotate(-18 50 51)" />
      <circle cx="44" cy="50" r="2" fill={C.tan} />
      <circle cx="56" cy="48" r="2" fill={C.tan} />
      <circle cx="50" cy="56" r="2" fill={C.tan} />
    </>
  ),
  kopp: (
    <>
      <path d="M18,30 H74 V62 C74,76 64,84 46,84 C28,84 18,76 18,62 Z" fill={C.cream} {...S} />
      <path d="M74,40 C92,40 92,64 74,64" fill="none" {...S} />
      <path d="M26,46 H66" stroke={C.rust} strokeWidth="5" />
    </>
  ),
  kloss: (
    <>
      <path d="M22,36 L50,22 L78,36 L78,68 L50,82 L22,68 Z" fill={C.coral} {...S} />
      <path d="M22,36 L50,50 L78,36 M50,50 V82" fill="none" {...S} />
      <path d="M50,50 L78,36 L78,68 L50,82 Z" fill={C.rust} opacity="0.5" />
    </>
  ),
  kongle: (
    <>
      <path d="M50,12 C72,22 80,52 70,74 C64,86 36,86 30,74 C20,52 28,22 50,12 Z" fill={C.woodDark} {...S} />
      <path d="M36,36 q14,10 28,0 M32,52 q18,12 36,0 M34,68 q16,10 32,0" fill="none" stroke={C.wood} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  lys: (
    <>
      <rect x="36" y="38" width="28" height="48" rx="4" fill={C.cream} {...S} />
      <path d="M50,38 V30" {...S} strokeWidth={3} />
      <path className="flame" d="M50,8 C60,20 58,30 50,32 C42,30 40,20 50,8 Z" fill={C.mustard} {...S} strokeWidth={3} />
    </>
  ),
  stol: (
    <>
      <rect x="26" y="14" width="10" height="72" rx="3" fill={C.wood} {...S} />
      <rect x="26" y="50" width="50" height="10" rx="3" fill={C.wood} {...S} />
      <rect x="66" y="56" width="10" height="30" rx="3" fill={C.wood} {...S} />
      <rect x="26" y="20" width="10" height="24" fill={C.woodDark} />
      <rect x="26" y="14" width="10" height="72" rx="3" fill="none" {...S} />
    </>
  ),
  ballong: (
    <>
      <path d="M50,86 C46,78 54,74 50,66" fill="none" {...S} strokeWidth={3} />
      <ellipse cx="50" cy="38" rx="26" ry="30" fill={C.purple} {...S} />
      <path d="M46,68 L54,68 L50,62 Z" fill={C.purple} {...S} strokeWidth={3} />
      <path d="M36,28 q4,-10 12,-10" fill="none" stroke={C.white} strokeWidth="4" strokeLinecap="round" opacity="0.6" />
    </>
  ),
  fat: (
    <>
      <ellipse cx="50" cy="56" rx="40" ry="20" fill={C.white} {...S} />
      <ellipse cx="50" cy="54" rx="24" ry="10" fill="none" stroke={C.blueLight} strokeWidth="4" />
    </>
  ),
  lykt: (
    <>
      <path d="M38,20 Q50,8 62,20" fill="none" {...S} />
      <rect x="30" y="22" width="40" height="10" rx="3" fill={C.black} {...S} strokeWidth={3} />
      <rect x="32" y="32" width="36" height="42" rx="6" fill={C.gold} {...S} />
      <path d="M32,44 H68 M50,32 V74" stroke={C.black} strokeWidth="3" />
      <rect x="28" y="74" width="44" height="10" rx="3" fill={C.black} {...S} strokeWidth={3} />
    </>
  ),
};

export function ObjectArt({ kind, size = 56, label }: { kind: ObjectKind; size?: number | string; label?: string }) {
  const url = assetUrl(`ting-${ASCII[kind] ?? kind}`);
  if (url) {
    return <img src={url} className="illu obj" style={{ width: size, height: size }} alt={label ?? ''} aria-hidden={label ? undefined : true} draggable={false} />;
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      {shapes[kind]}
    </svg>
  );
}

/** Beholdere som ting legges i. */
export function Container({ kind, width = 160, children }: { kind: 'skål' | 'potte' | 'kurv' | 'postkasse' | 'brett'; width?: number | string; children?: ReactNode }) {
  const art: Record<string, ReactNode> = {
    skål: (
      <>
        <path d="M8,40 H192 C188,90 150,112 100,112 C50,112 12,90 8,40 Z" fill={C.blue} {...S} />
        <path d="M30,60 Q100,74 170,60" fill="none" stroke={C.blueLight} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
    potte: (
      <>
        <path d="M24,34 H176 L156,116 H44 Z" fill={C.rustLight} {...S} />
        <rect x="16" y="22" width="168" height="22" rx="6" fill={C.rust} {...S} />
      </>
    ),
    kurv: (
      <>
        <path d="M50,40 C50,0 150,0 150,40" fill="none" stroke={C.line} strokeWidth="10" />
        <path d="M50,40 C50,0 150,0 150,40" fill="none" stroke={C.wood} strokeWidth="5" />
        <path d="M10,40 H190 L172,116 H28 Z" fill={C.wood} {...S} />
        <path d="M16,62 H184 M22,86 H178 M60,40 L66,116 M100,40 V116 M140,40 L134,116" stroke={C.woodDark} strokeWidth="3" />
      </>
    ),
    postkasse: (
      <>
        <rect x="30" y="14" width="140" height="96" rx="14" fill={C.rust} {...S} />
        <rect x="56" y="34" width="88" height="14" rx="6" fill={C.black} {...S} strokeWidth={3} />
      </>
    ),
    brett: (
      <>
        <rect x="6" y="40" width="188" height="70" rx="14" fill={C.wood} {...S} />
        <rect x="18" y="50" width="164" height="50" rx="10" fill={C.tanLight} opacity="0.6" />
      </>
    ),
  };
  return (
    <div className="container-art" style={{ width }}>
      <svg viewBox="0 0 200 120" width="100%" aria-hidden="true" focusable="false">
        {art[kind]}
      </svg>
      {children && <div className="container-content">{children}</div>}
    </div>
  );
}
