import type { ReactNode } from 'react';
import { C } from './palette';
import { BongoArt, LutherArt, MinaArt, SelmaArt } from './characters';
import { assetUrl, characterAsset } from './assets';

const ascii = (w: string) => w.replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/æ/g, 'ae');
const WORD_ASSET: Record<string, string> = { banan: 'ting-banan', lys: 'ting-lys' };
import { ObjectArt } from './objects';

const S = { stroke: C.line, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** Tydelige bilder til ordene barnet leser. Like store og like detaljerte, så ingen skiller seg ut. */
const words: Record<string, ReactNode> = {
  is: (
    <>
      <path d="M34,46 L50,92 L66,46 Z" fill={C.tanLight} {...S} />
      <path d="M38,56 L62,56 M42,68 L58,68" stroke={C.tan} strokeWidth="3" />
      <circle cx="50" cy="34" r="20" fill={C.pink} {...S} />
      <path d="M32,40 q6,8 12,0 q6,8 12,0 q6,8 12,0" fill={C.pink} {...S} strokeWidth={3} />
    </>
  ),
  mus: (
    <>
      <circle cx="30" cy="40" r="14" fill={C.greyLight} {...S} />
      <circle cx="70" cy="40" r="14" fill={C.greyLight} {...S} />
      <ellipse cx="50" cy="62" rx="28" ry="24" fill={C.greyLight} {...S} />
      <circle cx="40" cy="58" r="3.5" fill={C.black} />
      <circle cx="60" cy="58" r="3.5" fill={C.black} />
      <circle cx="50" cy="70" r="4.5" fill={C.pink} {...S} strokeWidth={2} />
    </>
  ),
  lam: (
    <>
      <path d="M20,56 q-6,-14 8,-18 q2,-14 18,-10 q10,-10 22,0 q16,-2 16,14 q12,8 2,20 q2,14 -14,14 q-8,10 -22,4 q-14,6 -20,-6 q-14,-2 -10,-18 Z" fill={C.white} {...S} />
      <ellipse cx="74" cy="50" rx="13" ry="11" fill={C.black} />
      <circle cx="78" cy="48" r="2.5" fill={C.white} />
      <path d="M34,80 v12 M50,82 v12 M64,80 v12" {...S} />
    </>
  ),
  sel: (
    <>
      <path d="M10,78 C20,48 52,36 76,44 C92,50 92,66 80,70 C66,74 58,82 50,86 Q24,92 10,78 Z" fill={C.blueLight} {...S} />
      <circle cx="76" cy="54" r="3.5" fill={C.black} />
      <path d="M86,62 l8,-2 M86,66 l8,2" stroke={C.line} strokeWidth="2" />
      <path d="M30,80 q-6,10 -16,8" fill="none" {...S} />
    </>
  ),
  sol: (
    <>
      <circle cx="50" cy="50" r="20" fill={C.mustard} {...S} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d="M50,22 V10" {...S} transform={`rotate(${a} 50 50)`} />
      ))}
    </>
  ),
  sil: (
    <>
      <path d="M14,40 H70 C70,64 58,78 42,78 C26,78 14,64 14,40 Z" fill={C.greyLight} {...S} />
      <path d="M70,44 H94" {...S} strokeWidth={6} />
      {[26, 36, 46, 56].map((x) => [52, 62].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill={C.line} />))}
    </>
  ),
  lim: (
    <>
      <rect x="30" y="34" width="40" height="54" rx="8" fill={C.white} {...S} />
      <path d="M40,34 L46,16 H54 L60,34 Z" fill={C.coral} {...S} />
      <rect x="36" y="50" width="28" height="20" rx="4" fill={C.blueLight} {...S} strokeWidth={3} />
    </>
  ),
  ris: (
    <>
      <path d="M12,52 H88 C86,76 70,88 50,88 C30,88 14,76 12,52 Z" fill={C.blue} {...S} />
      <path d="M16,52 C22,32 78,32 84,52 Z" fill={C.white} {...S} />
      <path d="M34,44 l4,-2 M48,40 l4,2 M60,44 l4,-2 M42,48 l3,-2 M56,48 l3,1" stroke={C.greyLight} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  bål: (
    <>
      <path d="M20,84 L80,70 M20,70 L80,84" stroke={C.line} strokeWidth="13" strokeLinecap="round" />
      <path d="M20,84 L80,70 M20,70 L80,84" stroke={C.woodDark} strokeWidth="7" strokeLinecap="round" />
      <path d="M50,12 C70,32 74,52 64,68 C58,76 42,76 36,68 C26,52 34,40 42,30 C44,40 48,44 52,44 C54,34 52,22 50,12 Z" fill={C.orange} {...S} />
      <path d="M50,44 C58,52 58,62 52,68 C48,70 44,68 44,62 C44,56 48,52 50,44 Z" fill={C.gold} />
    </>
  ),
  bil: (
    <>
      <path d="M8,66 V52 Q8,46 16,46 L28,46 L38,30 H66 L78,46 H86 Q94,46 94,54 V66 Z" fill={C.rust} {...S} />
      <path d="M42,34 H62 L70,46 H36 Z" fill={C.blueLight} {...S} strokeWidth={3} />
      <circle cx="28" cy="68" r="11" fill={C.black} {...S} />
      <circle cx="74" cy="68" r="11" fill={C.black} {...S} />
      <circle cx="28" cy="68" r="4" fill={C.greyLight} />
      <circle cx="74" cy="68" r="4" fill={C.greyLight} />
    </>
  ),
  pil: (
    <>
      <path d="M14,78 L80,22" {...S} strokeWidth={6} />
      <path d="M80,22 L58,26 L76,44 Z" fill={C.greyLight} {...S} />
      <path d="M14,78 L10,64 M14,78 L28,82 M22,70 L18,56 M22,70 L36,74" stroke={C.coral} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  banan: <ObjectArt kind="banan" size="100" />,
  ål: (
    <>
      <path d="M8,60 C24,40 40,76 56,56 C66,44 76,44 88,50" fill="none" stroke={C.line} strokeWidth="16" strokeLinecap="round" />
      <path d="M8,60 C24,40 40,76 56,56 C66,44 76,44 88,50" fill="none" stroke={C.forest} strokeWidth="9" strokeLinecap="round" />
      <circle cx="84" cy="48" r="2.5" fill={C.white} />
    </>
  ),
  måne: (
    <path d="M62,12 C40,16 26,34 28,56 C30,76 48,90 70,88 C52,80 44,62 48,44 C50,30 56,20 62,12 Z" fill={C.gold} {...S} />
  ),
  bær: (
    <>
      <path d="M50,20 C50,30 40,40 34,48 M50,20 C52,32 62,40 68,48" fill="none" stroke={C.green} strokeWidth="4" strokeLinecap="round" />
      <path d="M50,20 C60,10 74,12 78,18 C70,24 58,24 50,20 Z" fill={C.green} {...S} strokeWidth={3} />
      <circle cx="32" cy="60" r="14" fill={C.red} {...S} />
      <circle cx="68" cy="60" r="14" fill={C.red} {...S} />
      <circle cx="50" cy="74" r="14" fill={C.red} {...S} />
    </>
  ),
  løv: (
    <>
      <path d="M20,80 C16,40 44,16 84,16 C84,56 60,84 20,80 Z" fill={C.green} {...S} />
      <path d="M20,80 L70,30 M40,60 L40,44 M52,48 L66,48" stroke={C.greenDark} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  lys: <ObjectArt kind="lys" size="100" />,
};

export function WordPicture({ word, size = 120, label }: { word: string; size?: number | string; label?: string }) {
  const art = words[word];
  const url = assetUrl(WORD_ASSET[word] ?? `ord-${ascii(word)}`);
  if (url) return <img src={url} className="illu obj" style={{ width: size, height: size }} alt={label ?? `Bilde: ${word}`} draggable={false} />;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={label ?? `Bilde: ${word}`} focusable="false">
      {art ?? <text x="50" y="58" textAnchor="middle" fontSize="20">{word}</text>}
    </svg>
  );
}

/** En figur inne i en SVG: malt bilde når det finnes, ellers tegningen. */
function SvgChar({ id, x, y, w, h, fallback }: { id: string; x: number; y: number; w: number; h: number; fallback: ReactNode }) {
  const url = characterAsset(id);
  if (url) return <image href={url} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMax meet" />;
  return <g transform={`translate(${x},${y})`}>{fallback}</g>;
}

/** Små scener til lappene i skogen og parken. Luther gjør handlingen. */
function Binoculars() {
  return (
    <g>
      <rect x="54" y="20" width="12" height="18" rx="4" fill={C.black} {...S} strokeWidth={2.5} />
      <rect x="68" y="20" width="12" height="18" rx="4" fill={C.black} {...S} strokeWidth={2.5} />
    </g>
  );
}

export function ActionScene({ id, size = 150 }: { id: string; size?: number | string }) {
  const look = id.startsWith('look');
  const feedIs = id.startsWith('feed_is');
  const feed = id.startsWith('feed') && !feedIs;
  const target = id.endsWith('sel') ? 'sel' : id.endsWith('sol') ? 'sol' : id.endsWith('rain') ? 'regn' : id.endsWith('car') ? 'bil' : 'mus';
  return (
    <svg viewBox="0 0 160 110" width={size} height={(Number(size) || 150) * 0.69} aria-hidden="true" focusable="false">
      <SvgChar id="luther" x={0} y={14} w={80} h={80} fallback={<LutherArt size={80} />} />
      {look && <Binoculars />}
      {feed && (
        <g transform="translate(58,44) scale(0.28)">
          <ObjectArt kind="kjeks" size="100" />
        </g>
      )}
      {feedIs && (
        <g transform="translate(56,34) scale(0.34)">
          <path d="M34,46 L50,92 L66,46 Z" fill={C.tanLight} {...S} />
          <circle cx="50" cy="34" r="20" fill={C.pink} {...S} />
        </g>
      )}
      <g transform="translate(92,26)">
        {target === 'mus' && <SvgChar id="mina" x={0} y={10} w={64} h={64} fallback={<MinaArt size={64} />} />}
        {target === 'sel' && <SvgChar id="selma" x={0} y={4} w={66} h={66} fallback={<SelmaArt size={66} />} />}
        {target === 'sol' && (
          <g transform="translate(4,-14) scale(0.6)">
            <circle cx="50" cy="50" r="20" fill={C.mustard} {...S} />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} d="M50,22 V10" {...S} transform={`rotate(${a} 50 50)`} />
            ))}
          </g>
        )}
        {target === 'regn' && (
          <g>
            <path d="M6,20 q0,-16 18,-14 q8,-12 24,-4 q16,0 16,14 q0,10 -12,10 H16 q-10,0 -10,-6 Z" fill={C.greyLight} {...S} strokeWidth={3} />
            <path d="M16,40 l-4,10 M30,40 l-4,10 M44,40 l-4,10 M24,56 l-4,10 M38,56 l-4,10" stroke={C.blue} strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}
        {target === 'bil' && (
          <g>
            <g transform="translate(-4,26) scale(0.7)">
              <path d="M8,66 V52 Q8,46 16,46 L28,46 L38,30 H66 L78,46 H86 Q94,46 94,54 V66 Z" fill={C.rust} {...S} />
              <circle cx="28" cy="68" r="11" fill={C.black} {...S} />
              <circle cx="74" cy="68" r="11" fill={C.black} {...S} />
            </g>
            <SvgChar id="mina" x={18} y={6} w={34} h={34} fallback={<MinaArt size={34} />} />
          </g>
        )}
      </g>
    </svg>
  );
}

/** Gjengen samlet, til feiringer og forsider. */
export function Gang({ size = 260 }: { size?: number }) {
  return (
    <div className="gang" style={{ width: size }} aria-hidden="true">
      <LutherArt size={size * 0.42} />
      <MinaArt size={size * 0.28} />
      <BongoArt size={size * 0.32} />
    </div>
  );
}
