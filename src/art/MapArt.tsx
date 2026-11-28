import { C } from './palette';
import { BongoArt, MinaArt, SelmaArt, UllaArt } from './characters';

export const MAP_W = 2400;
export const MAP_H = 900;

/** Midtpunktet for hvert område langs stien. */
export const AREA_X: Record<string, number> = { hage: 250, hus: 650, mat: 1050, klinikk: 1450, skog: 1850, park: 2200 };

/** Steinene for de seks nivåene i et område, i rekkefølgen i innholdet. */
const STONE_OFFSETS: [number, number][] = [
  [-160, 700], [-84, 758], [0, 786], [84, 758], [160, 700], [0, 640],
];

export function stonePosition(areaId: string, index: number): { x: number; y: number } {
  const cx = AREA_X[areaId] ?? 800;
  if (index < STONE_OFFSETS.length) {
    const [dx, y] = STONE_OFFSETS[index];
    return { x: cx + dx, y };
  }
  // Nivåer fra utvidelser legges over stien.
  return { x: cx + 230, y: 640 + (index - STONE_OFFSETS.length) * 70 };
}

const S = { stroke: C.line, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Tree({ x, y, s = 1, tone = C.forest }: { x: number; y: number; s?: number; tone?: string }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M0,-150 L42,-70 H22 L54,-10 H-54 L-22,-70 H-42 Z" fill={tone} {...S} />
      <rect x="-8" y="-12" width="16" height="22" fill={C.woodDark} {...S} />
    </g>
  );
}

function Bush({ x, y, s = 1, tone = C.green }: { x: number; y: number; s?: number; tone?: string }) {
  return <path transform={`translate(${x},${y}) scale(${s})`} d="M-50,0 C-60,-30 -30,-44 -14,-32 C-6,-54 26,-52 30,-30 C52,-38 64,-10 50,0 Z" fill={tone} {...S} />;
}

function Flower({ x, y, c = C.white }: { x: number; y: number; c?: string }) {
  return (
    <g transform={`translate(${x},${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-7" rx="5" ry="7" fill={c} stroke={C.line} strokeWidth="1.8" transform={`rotate(${a})`} />
      ))}
      <circle r="4" fill={C.mustard} stroke={C.line} strokeWidth="1.5" />
    </g>
  );
}

function Fog({ x, w }: { x: number; w: number }) {
  // Tåke over steder som ikke er åpnet ennå: en klynge myke skyer.
  const puffs = [
    [-0.42, 520, 0.22], [-0.2, 470, 0.26], [0.05, 430, 0.28], [0.3, 470, 0.25], [0.45, 530, 0.2],
    [-0.3, 380, 0.2], [0.0, 330, 0.24], [0.26, 370, 0.2], [-0.05, 560, 0.3], [0.2, 570, 0.26],
  ];
  return (
    <g className="map-fog" aria-hidden="true">
      {puffs.map(([dx, y, r], i) => (
        <circle key={i} cx={x + dx * w} cy={y} r={r * w} fill={C.cream} fillOpacity="0.72" />
      ))}
    </g>
  );
}

/** Det illustrerte kartet. Knapper og Luther legges oppå i HTML. */
export function MapArt({ locked, pathPoints }: { locked: Record<string, boolean>; pathPoints: { x: number; y: number }[] }) {
  const path = smoothPath(pathPoints);
  return (
    <svg className="map-art" viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFDDEB" />
          <stop offset="1" stopColor="#E3F0EE" />
        </linearGradient>
      </defs>
      <rect width={MAP_W} height={MAP_H} fill="url(#himmel)" />
      <g transform={`scale(${MAP_W / 1600},1)`}>
      {/* Skyer */}
      <g fill={C.white} stroke={C.line} strokeOpacity="0.25" strokeWidth="3">
        <path className="cloud cloud-a" d="M240,120 c0,-30 40,-40 56,-20 c14,-30 70,-26 74,8 c30,-4 40,30 14,36 h-130 c-24,0 -30,-20 -14,-24 Z" />
        <path className="cloud cloud-b" d="M1080,90 c0,-30 40,-40 56,-20 c14,-30 70,-26 74,8 c30,-4 40,30 14,36 h-130 c-24,0 -30,-20 -14,-24 Z" />
      </g>
      {/* Åser og skog bak */}
      <path d={`M0,430 C200,330 380,380 560,340 C760,300 900,380 1100,330 C1300,290 1460,360 ${MAP_W},320 V${MAP_H} H0 Z`} fill="#7FAE7C" />
      {Array.from({ length: 22 }, (_, i) => (
        <Tree key={i} x={40 + i * 74 + (i % 3) * 10} y={420 - (i % 4) * 14} s={0.72 + (i % 3) * 0.12} tone={i % 2 ? C.forest : '#4F7F56'} />
      ))}
      {/* Eng */}
      <path d={`M0,470 C300,430 600,480 900,450 C1200,420 1400,470 ${MAP_W},440 V${MAP_H} H0 Z`} fill={C.meadow} />
      <path d={`M0,620 C300,600 700,640 1000,610 C1250,590 1450,620 ${MAP_W},600 V${MAP_H} H0 Z`} fill={C.meadowLight} opacity="0.55" />
      </g>
      {/* Stien */}
      <path d={path} fill="none" stroke="#D9C49C" strokeWidth="58" strokeLinecap="round" strokeLinejoin="round" />
      <path d={path} fill="none" stroke="#E8D7B3" strokeWidth="44" strokeLinecap="round" strokeLinejoin="round" />

      {/* Velkomsthagen: port med potetrykk */}
      <g transform={`translate(${AREA_X.hage},560) scale(1.3)`}>
        <rect x="-110" y="-150" width="30" height="160" fill={C.wood} {...S} />
        <rect x="60" y="-150" width="30" height="160" fill={C.wood} {...S} />
        <path d="M-130,-140 Q-10,-230 110,-140 L104,-120 Q-10,-200 -124,-120 Z" fill={C.rust} {...S} />
        <rect x="-50" y="-190" width="80" height="50" rx="14" fill={C.cream} {...S} />
        <g transform="translate(-10,-165)" fill={C.line}>
          <ellipse cx="0" cy="6" rx="11" ry="9" />
          <circle cx="-12" cy="-8" r="5" />
          <circle cx="-4" cy="-14" r="5" />
          <circle cx="6" cy="-14" r="5" />
          <circle cx="13" cy="-8" r="5" />
        </g>
        <path d="M-80,-100 H-14 V10 H-80 Z M-14,-100 H60 V10 H-14 Z" fill={C.wood} fillOpacity="0.85" {...S} />
        <path d="M-70,-100 V10 M-56,-100 V10 M-42,-100 V10 M-28,-100 V10 M0,-100 V10 M14,-100 V10 M28,-100 V10 M44,-100 V10" stroke={C.woodDark} strokeWidth="3" />
        <Flower x={-130} y={20} c={C.white} />
        <Flower x={-150} y={0} c={C.coral} />
        <Flower x={100} y={26} c={C.white} />
      </g>

      {/* Dyrehusene */}
      <g transform={`translate(${AREA_X.hus},560) scale(1.3)`}>
        <rect x="-120" y="-110" width="100" height="110" fill={C.cream} {...S} />
        <path d="M-136,-104 L-70,-170 L-4,-104 Z" fill={C.rust} {...S} />
        <rect x="-86" y="-60" width="30" height="60" rx="14" fill={C.woodDark} {...S} />
        <rect x="0" y="-130" width="120" height="130" fill={C.cream} {...S} />
        <path d="M-16,-124 L60,-200 L136,-124 Z" fill={C.rust} {...S} />
        <rect x="30" y="-104" width="60" height="56" rx="8" fill="#5B4636" {...S} />
        <g transform="translate(36,-104)">
          <MinaArt size={48} />
        </g>
        <path d="M26,-104 h-16 v56 h16 M94,-104 h16 v56 h-16" fill={C.rust} {...S} strokeWidth={3} />
      </g>

      {/* Matboden */}
      <g transform={`translate(${AREA_X.mat},560) scale(1.3)`}>
        <rect x="-110" y="-140" width="14" height="140" fill={C.wood} {...S} />
        <rect x="96" y="-140" width="14" height="140" fill={C.wood} {...S} />
        <path d="M-130,-140 H130 L118,-190 H-118 Z" fill={C.orange} {...S} />
        <path d="M-82,-190 L-90,-140 M-38,-190 L-40,-140 M6,-190 L6,-140 M50,-190 L54,-140 M94,-190 L100,-140" stroke="#F5B26B" strokeWidth="18" />
        <path d="M-130,-140 H130 L118,-190 H-118 Z" fill="none" {...S} />
        <path d="M-130,-140 q22,24 44,0 q22,24 44,0 q22,24 44,0 q22,24 44,0 q22,24 44,0 q22,24 44,0" fill={C.orange} {...S} />
        <g transform="translate(-40,-150)">
          <BongoArt size={80} />
        </g>
        <rect x="-110" y="-60" width="70" height="60" fill={C.wood} {...S} />
        <rect x="-36" y="-60" width="70" height="60" fill={C.wood} {...S} />
        <rect x="38" y="-60" width="70" height="60" fill={C.wood} {...S} />
        <path d="M-100,-62 q12,-24 30,-10 q10,-20 24,0" fill={C.gold} {...S} strokeWidth={3} />
        <circle cx="-14" cy="-66" r="11" fill={C.red} {...S} strokeWidth={3} />
        <circle cx="10" cy="-66" r="11" fill={C.red} {...S} strokeWidth={3} />
        <path d="M48,-60 q10,-26 24,-14 q10,-18 26,2" fill={C.greenLight} {...S} strokeWidth={3} />
      </g>

      {/* Dyresykehuset */}
      <g transform={`translate(${AREA_X.klinikk},560) scale(1.3)`}>
        <rect x="-110" y="-140" width="220" height="140" rx="10" fill={C.white} {...S} />
        <path d="M-124,-136 L0,-196 L124,-136 Z" fill={C.blue} {...S} />
        <rect x="-26" y="-74" width="52" height="74" rx="20" fill={C.blueLight} {...S} />
        <rect x="-90" y="-110" width="44" height="38" rx="6" fill={C.sky} {...S} />
        <rect x="46" y="-110" width="44" height="38" rx="6" fill={C.sky} {...S} />
        <path d="M118,-136 V-250" {...S} />
        <path d="M118,-250 L176,-236 L118,-218 Z" fill={C.tanLight} {...S} strokeWidth={3} />
        <g transform="translate(-160,-80)">
          <SelmaArt size={76} />
        </g>
      </g>

      {/* Eventyrskogen */}
      <g transform={`translate(${AREA_X.skog},560) scale(1.3)`}>
        <Tree x={-120} y={10} s={1.25} />
        <Tree x={110} y={10} s={1.35} tone="#4F7F56" />
        <rect x="-30" y="-210" width="36" height="220" fill={C.woodDark} {...S} />
        <path d="M-90,-170 C-60,-250 60,-250 90,-170 C110,-130 -110,-130 -90,-170 Z" fill={C.forest} {...S} />
        <path d="M6,-150 H70" {...S} strokeWidth={8} />
        <g transform="translate(26,-210)">
          <UllaArt size={66} />
        </g>
        <path d="M-60,-150 v20" {...S} strokeWidth={3} />
        <g transform="translate(-76,-130)">
          <rect x="4" y="0" width="24" height="32" rx="5" fill={C.gold} {...S} strokeWidth={3} />
          <rect x="0" y="-6" width="32" height="8" rx="3" fill={C.black} />
        </g>
      </g>

      {/* Egen dyrepark */}
      <g transform={`translate(${AREA_X.park},560) scale(1.3)`}>
        <path d="M-120,0 L-100,-120 L0,-190 L100,-120 L120,0 Z" fill={C.cream} {...S} />
        <path d="M-100,-120 L-80,0 M-50,-160 L-40,0 M0,-190 V0 M50,-160 L40,0 M100,-120 L80,0" stroke={C.red} strokeWidth="22" />
        <path d="M-120,0 L-100,-120 L0,-190 L100,-120 L120,0 Z" fill="none" {...S} />
        <path d="M-26,0 Q0,-70 26,0 Z" fill="#5B4636" {...S} />
        <path d="M0,-190 V-240" {...S} />
        <path className="flag" d="M0,-240 L44,-228 L0,-214 Z" fill={C.mustard} {...S} strokeWidth={3} />
        <path d="M-160,20 H160 M-150,0 V36 M-90,0 V36 M90,0 V36 M150,0 V36" stroke={C.wood} strokeWidth="10" strokeLinecap="round" />
      </g>

      <Bush x={450} y={870} s={1.4} />
      <Bush x={1250} y={880} s={1.2} tone={C.forest} />
      <Bush x={2050} y={870} s={1.5} />
      <Flower x={860} y={850} c={C.coral} />
      <Flower x={890} y={870} c={C.white} />
      <Flower x={1650} y={860} c={C.white} />

      {Object.entries(AREA_X).map(([id, x]) => (locked[id] ? <Fog key={id} x={x} w={380} /> : null))}
    </svg>
  );
}

/** Myk kurve gjennom alle steinene. */
export function smoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return '';
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const mx = (p0.x + p1.x) / 2;
    d += ` C${mx},${p0.y} ${mx},${p1.y} ${p1.x},${p1.y}`;
  }
  return d;
}
