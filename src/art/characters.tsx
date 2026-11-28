import type { CSSProperties } from 'react';
import { C } from './palette';
import { Illustration } from './Illustration';
import { characterAsset } from './assets';

/**
 * Figurene i dyrehagen, tegnet som flate former med mørkebrun kontur.
 * Hver figur har navngitte deler (klasser) som animasjonene kan bevege.
 */

const S = { stroke: C.line, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

interface Props {
  size?: number | string;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

function Svg({ size = 160, className, style, title, viewBox, children }: Props & { viewBox: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      width={size}
      height={size}
      className={className}
      style={style}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Øyne med tunge øyelokk, til det tørre uttrykket alle dyrene deler. */
function SleepyEye({ x, y, r = 7, look = 1.5, lid = C.tan }: { x: number; y: number; r?: number; look?: number; lid?: string }) {
  return (
    <g className="eye">
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.8} fill={C.white} {...S} strokeWidth={2.5} />
      <circle cx={x + look} cy={y + 1.2} r={r * 0.45} fill={C.black} />
      <path className="lid" d={`M${x - r - 1},${y - 0.5} Q${x},${y - r * 1.25} ${x + r + 1},${y - 0.5} Z`} fill={lid} stroke={C.line} strokeWidth={2.5} strokeLinejoin="round" />
    </g>
  );
}

export function LutherArt({ withKey = false, ...p }: Props & { withKey?: boolean }) {
  return (
    <Svg viewBox="0 0 220 230" title={p.title ?? 'Luther'} {...p}>
      <g className="luther">
        {/* Hale med pels */}
        <path className="luther-tail" d="M150,182 C172,182 186,168 184,146 C176,154 166,158 152,160 Z" fill={C.white} {...S} />
        {/* Kropp, sal og bryst */}
        <path d="M52,212 C40,160 70,120 106,118 C150,118 172,154 164,212 Z" fill={C.tan} {...S} />
        <path d="M118,124 C150,126 166,152 164,192 C150,176 132,158 116,146 Z" fill={C.black} />
        <path d="M70,212 C60,168 80,138 104,136 C120,150 120,184 114,212 Z" fill={C.white} {...S} />
        {/* Korte bein */}
        <rect x="66" y="188" width="24" height="30" rx="11" fill={C.white} {...S} />
        <rect x="100" y="190" width="24" height="28" rx="11" fill={C.white} {...S} />
        <path d="M74,212 v6 M82,212 v6 M108,212 v6 M116,212 v6" stroke={C.line} strokeWidth="2" />
        {/* Ører: det venstre står, det høyre henger */}
        <g className="luther-ear-left">
          <path d="M66,78 L52,14 L98,50 Z" fill={C.tan} {...S} />
          <path d="M68,66 L60,28 L88,52 Z" fill={C.pink} />
        </g>
        <g className="luther-ear-right">
          <path d="M112,50 L146,30 L144,80 Z" fill={C.tan} {...S} />
          <path d="M146,30 L170,50 L150,60 Z" fill={C.tanDark} {...S} />
          <path d="M118,54 L140,40 L139,70 Z" fill={C.pink} />
        </g>
        {/* Hode */}
        <path d="M56,98 C50,64 72,44 104,44 C136,44 158,64 152,98 C148,118 130,130 104,130 C78,130 60,118 56,98 Z" fill={C.tan} {...S} />
        <path d="M82,50 C92,44 116,44 126,50 C118,56 90,56 82,50 Z" fill={C.black} />
        <path d="M104,54 C97,66 95,80 88,96 C82,110 86,128 104,130 C122,128 126,110 120,96 C113,80 111,66 104,54 Z" fill={C.white} />
        <ellipse cx="104" cy="110" rx="24" ry="16" fill={C.white} {...S} strokeWidth={2.5} />
        <SleepyEye x={84} y={88} />
        <SleepyEye x={124} y={88} />
        <path d="M96,103 Q104,97 112,103 Q109,111 104,111 Q99,111 96,103 Z" fill={C.black} {...S} strokeWidth={2} />
        <path d="M104,111 L104,116 M104,116 Q96,121 91,117 M104,116 Q112,120 118,114" fill="none" {...S} strokeWidth={2.5} />
        {/* Grønt skjerf */}
        <path d="M64,124 Q104,142 146,124 L140,140 Q104,156 70,140 Z" fill={C.green} {...S} />
        <path d="M92,142 L104,172 L118,142 Z" fill={C.green} {...S} />
        {withKey && (
          <g className="luther-key">
            <path d="M168,62 C152,62 146,78 156,88 L164,94 L172,94 L180,88 C190,78 184,62 168,62 Z M168,72 C162,72 160,80 166,84 L170,84 C176,80 174,72 168,72 Z" fill={C.gold} fillRule="evenodd" {...S} />
            <rect x="163" y="92" width="11" height="104" rx="4" fill={C.gold} {...S} />
            <path d="M174,160 h16 v10 h-16 M174,178 h22 v10 h-22" fill={C.gold} {...S} />
            <ellipse cx="160" cy="140" rx="13" ry="11" fill={C.white} {...S} />
          </g>
        )}
      </g>
    </Svg>
  );
}

export function MinaArt(p: Props) {
  return (
    <Svg viewBox="0 0 200 200" title={p.title ?? 'Musa Mina'} {...p}>
      <g className="mina">
        <path className="mina-tail" d="M140,170 C176,170 182,140 162,132" fill="none" {...S} strokeWidth={4} />
        <path d="M58,190 C50,140 72,112 100,112 C128,112 150,140 142,190 Z" fill={C.greyLight} {...S} />
        <ellipse cx="100" cy="166" rx="24" ry="22" fill={C.cream} />
        <g className="mina-ear-left">
          <circle cx="58" cy="50" r="30" fill={C.greyLight} {...S} />
          <circle cx="58" cy="50" r="19" fill={C.pink} />
        </g>
        <g className="mina-ear-right">
          <circle cx="142" cy="50" r="30" fill={C.greyLight} {...S} />
          <circle cx="142" cy="50" r="19" fill={C.pink} />
        </g>
        <path d="M62,92 C58,62 78,48 100,48 C122,48 142,62 138,92 C134,112 120,124 100,124 C80,124 66,112 62,92 Z" fill={C.greyLight} {...S} />
        <SleepyEye x={84} y={86} r={7} lid={C.greyLight} />
        <SleepyEye x={116} y={86} r={7} lid={C.greyLight} />
        <circle cx="100" cy="104" r="6" fill={C.pink} {...S} strokeWidth={2} />
        <path d="M100,110 Q94,116 90,112 M100,110 Q106,116 110,112" fill="none" {...S} strokeWidth={2} />
        <path d="M80,104 L56,98 M80,108 L56,110 M120,104 L144,98 M120,108 L144,110" stroke={C.line} strokeWidth="1.8" />
        {/* Sløyfe */}
        <path d="M100,126 L82,116 L82,136 Z M100,126 L118,116 L118,136 Z" fill={C.rust} {...S} strokeWidth={2.5} />
        <circle cx="100" cy="126" r="5" fill={C.rustLight} {...S} strokeWidth={2} />
        <ellipse cx="80" cy="188" rx="14" ry="8" fill={C.pink} {...S} strokeWidth={2.5} />
        <ellipse cx="120" cy="188" rx="14" ry="8" fill={C.pink} {...S} strokeWidth={2.5} />
      </g>
    </Svg>
  );
}

export function BongoArt(p: Props) {
  return (
    <Svg viewBox="0 0 200 210" title={p.title ?? 'Apen Bongo'} {...p}>
      <g className="bongo">
        <path className="bongo-tail" d="M140,176 C180,176 186,128 160,124 C146,122 144,140 156,142" fill="none" stroke={C.line} strokeWidth="12" strokeLinecap="round" />
        <path className="bongo-tail" d="M140,176 C180,176 186,128 160,124 C146,122 144,140 156,142" fill="none" stroke={C.tanDark} strokeWidth="6" strokeLinecap="round" />
        <path d="M58,204 C48,150 72,118 100,118 C128,118 152,150 142,204 Z" fill={C.tanDark} {...S} />
        <ellipse cx="100" cy="170" rx="26" ry="28" fill={C.tanLight} />
        <path className="bongo-arm" d="M64,150 C44,160 40,186 56,196" fill="none" stroke={C.line} strokeWidth="16" strokeLinecap="round" />
        <path className="bongo-arm" d="M64,150 C44,160 40,186 56,196" fill="none" stroke={C.tanDark} strokeWidth="9" strokeLinecap="round" />
        <circle cx="46" cy="76" r="20" fill={C.tanDark} {...S} />
        <circle cx="46" cy="76" r="11" fill={C.tanLight} />
        <circle cx="154" cy="76" r="20" fill={C.tanDark} {...S} />
        <circle cx="154" cy="76" r="11" fill={C.tanLight} />
        <circle cx="100" cy="74" r="50" fill={C.tanDark} {...S} />
        <path d="M100,70 C92,52 64,56 66,82 C66,104 82,118 100,118 C118,118 134,104 134,82 C136,56 108,52 100,70 Z" fill={C.tanLight} {...S} strokeWidth={2.5} />
        <SleepyEye x={86} y={78} r={7} lid={C.tanLight} look={2} />
        <SleepyEye x={114} y={78} r={7} lid={C.tanLight} look={2} />
        <path d="M96,94 q4,3 8,0" fill="none" {...S} strokeWidth={2.5} />
        <path d="M86,104 Q100,114 116,102" fill="none" {...S} strokeWidth={2.5} />
        <path d="M76,40 q6,-14 16,-6 q4,-10 14,-2" fill="none" {...S} strokeWidth={3} />
      </g>
    </Svg>
  );
}

export function SelmaArt(p: Props) {
  return (
    <Svg viewBox="0 0 200 210" title={p.title ?? 'Selen Selma'} {...p}>
      <g className="selma">
        <path d="M46,204 C34,140 60,64 100,64 C140,64 166,140 154,204 Z" fill={C.blueLight} {...S} />
        <path d="M70,204 C64,160 78,120 100,120 C122,120 136,160 130,204 Z" fill={C.cream} />
        <path className="selma-flipper" d="M52,150 C30,160 24,182 36,190 C48,186 58,170 60,160 Z" fill={C.blue} {...S} />
        <path className="selma-flipper" d="M148,150 C170,160 176,182 164,190 C152,186 142,170 140,160 Z" fill={C.blue} {...S} />
        <SleepyEye x={84} y={96} r={8} lid={C.blueLight} look={1} />
        <SleepyEye x={116} y={96} r={8} lid={C.blueLight} look={1} />
        <ellipse cx="100" cy="116" rx="16" ry="11" fill={C.cream} {...S} strokeWidth={2.5} />
        <ellipse cx="100" cy="110" rx="6" ry="4" fill={C.black} />
        <path d="M86,118 L64,114 M86,122 L64,126 M114,118 L136,114 M114,122 L136,126" stroke={C.line} strokeWidth="1.8" />
        <path d="M94,124 Q100,128 106,124" fill="none" {...S} strokeWidth={2} />
        {/* Sykepleierlue med plaster */}
        <path d="M66,66 L72,40 L128,40 L134,66 Q100,58 66,66 Z" fill={C.white} {...S} />
        <rect x="86" y="44" width="28" height="12" rx="5" fill={C.tanLight} {...S} strokeWidth={2} transform="rotate(-12 100 50)" />
        <circle cx="96" cy="50" r="1.2" fill={C.line} />
        <circle cx="104" cy="48" r="1.2" fill={C.line} />
      </g>
    </Svg>
  );
}

export function UllaArt(p: Props) {
  return (
    <Svg viewBox="0 0 200 210" title={p.title ?? 'Ugla Ulla'} {...p}>
      <g className="ulla">
        <path d="M44,192 C30,120 54,52 100,52 C146,52 170,120 156,192 Q100,206 44,192 Z" fill={C.woodDark} {...S} />
        <path d="M66,190 C58,140 74,108 100,108 C126,108 142,140 134,190 Q100,198 66,190 Z" fill={C.cream} />
        <path d="M84,136 q6,6 12,0 M104,136 q6,6 12,0 M78,156 q6,6 12,0 M98,156 q6,6 12,0 M118,156 q6,6 12,0 M88,176 q6,6 12,0 M108,176 q6,6 12,0" fill="none" stroke={C.woodDark} strokeWidth="2.5" strokeLinecap="round" />
        <path className="ulla-wing" d="M48,120 C30,140 34,176 50,184 C58,160 60,138 56,120 Z" fill={C.wood} {...S} />
        <path className="ulla-wing" d="M152,120 C170,140 166,176 150,184 C142,160 140,138 144,120 Z" fill={C.wood} {...S} />
        <path d="M58,64 L50,30 L82,56 Z M142,64 L150,30 L118,56 Z" fill={C.woodDark} {...S} />
        <circle cx="78" cy="88" r="22" fill={C.cream} {...S} />
        <circle cx="122" cy="88" r="22" fill={C.cream} {...S} />
        <SleepyEye x={78} y={90} r={10} lid={C.cream} look={1} />
        <SleepyEye x={122} y={90} r={10} lid={C.cream} look={1} />
        <path d="M92,104 L108,104 L100,120 Z" fill={C.mustard} {...S} strokeWidth={2.5} />
        <path d="M80,196 v-8 M90,196 v-8 M110,196 v-8 M120,196 v-8" stroke={C.mustard} strokeWidth="5" strokeLinecap="round" />
      </g>
    </Svg>
  );
}

/** Slangen som våkner når en S blir tegnet. */
export function SnakeArt({ awake = false, ...p }: Props & { awake?: boolean }) {
  return (
    <Svg viewBox="0 0 160 80" title={p.title ?? 'Slange'} {...p}>
      <g className={`snake ${awake ? 'is-awake' : ''}`}>
        <path d="M6,60 C26,60 30,44 50,44 C70,44 74,62 94,62 C108,62 112,46 122,40" fill="none" stroke={C.line} strokeWidth="15" strokeLinecap="round" />
        <path d="M6,60 C26,60 30,44 50,44 C70,44 74,62 94,62 C108,62 112,46 122,40" fill="none" stroke={C.green} strokeWidth="9" strokeLinecap="round" />
        <ellipse cx="132" cy="34" rx="17" ry="12" fill={C.green} {...S} />
        {awake ? (
          <>
            <circle cx="132" cy="27" r="5.5" fill={C.white} {...S} strokeWidth={2} />
            <circle cx="142" cy="27" r="5.5" fill={C.white} {...S} strokeWidth={2} />
            <circle cx="134" cy="28" r="2.4" fill={C.black} />
            <circle cx="144" cy="28" r="2.4" fill={C.black} />
            <path d="M148,38 l8,3 m-8,-3 l7,-2" stroke={C.coral} strokeWidth="2" strokeLinecap="round" />
          </>
        ) : (
          <path d="M128,30 q4,3 8,0 M138,30 q4,3 8,0" fill="none" stroke={C.line} strokeWidth="2" strokeLinecap="round" />
        )}
      </g>
    </Svg>
  );
}

export type CharacterId = 'luther' | 'mina' | 'bongo' | 'selma' | 'ulla' | 'snake';

export const AREA_CHARACTER: Record<string, CharacterId> = {
  hage: 'luther',
  hus: 'mina',
  mat: 'bongo',
  klinikk: 'selma',
  skog: 'ulla',
  park: 'luther',
};

export type CharacterPose = 'default' | 'key' | 'happy' | 'think' | 'juggle' | 'window';

/** Tegnet utgave av en figur. Brukes når det malte bildet mangler. */
function DrawnCharacter({ id, withKey, ...p }: Props & { id: CharacterId; withKey?: boolean }) {
  switch (id) {
    case 'luther':
      return <LutherArt withKey={withKey} {...p} />;
    case 'mina':
      return <MinaArt {...p} />;
    case 'bongo':
      return <BongoArt {...p} />;
    case 'selma':
      return <SelmaArt {...p} />;
    case 'ulla':
      return <UllaArt {...p} />;
    case 'snake':
      return <SnakeArt awake {...p} />;
  }
}

/**
 * En figur: det malte bildet når det finnes i src/illustrasjoner/, ellers tegningen.
 * `pose` velger bilde (for eksempel Luther med nøkkel). `withKey` er beholdt for gammel kode.
 */
export function Character({ id, pose, withKey, size = 160, className, style, title }: Props & { id: CharacterId; withKey?: boolean; pose?: CharacterPose }) {
  const p = pose ?? (withKey ? 'key' : 'default');
  const key = p === 'default' ? id : `${id}-${p}`;
  const url = characterAsset(key) ?? characterAsset(id);
  return (
    <Illustration
      url={url}
      size={size}
      className={`character character-${id} ${className ?? ''}`}
      style={style}
      label={title}
      fallback={<DrawnCharacter id={id} withKey={withKey || p === 'key'} size={size} className={className} style={style} title={title} />}
    />
  );
}

export const CHARACTER_NAMES: Record<CharacterId, string> = {
  luther: 'Luther',
  mina: 'Mina',
  bongo: 'Bongo',
  selma: 'Selma',
  ulla: 'Ulla',
  snake: 'Slangen',
};
