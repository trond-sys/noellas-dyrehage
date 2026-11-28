import kart from '../illustrasjoner/kart.json';
import { assetUrl } from './assets';
import { AREA_X, MAP_H, MAP_W, stonePosition } from './MapArt';

/**
 * Hvor ting ligger på kartet, i prosent av kartets bredde og høyde.
 * Det malte kartet (kart.png) styres av kart.json. Det tegnede kartet har
 * sine egne faste plasseringer.
 */
export interface Pt {
  x: number;
  y: number;
}

export interface MapLayout {
  painted: boolean;
  url?: string;
  aspect: number;
  area: (id: string) => Pt;
  stone: (areaId: string, index: number) => Pt;
  sign: (areaId: string) => Pt;
  /** Størrelsen på trykkflaten over et sted, i prosent. */
  hit: { w: number; h: number };
}

/** Steinene rundt et sted på det malte kartet: en bue under stedet, finalen rett under. */
const ARC: [number, number][] = [
  [-7, 9],
  [-3.8, 12.5],
  [0, 14],
  [3.8, 12.5],
  [7, 9],
  [0, 4.5],
];

interface KartJson {
  aspect?: number;
  areas: Record<string, Pt>;
  stones?: Record<string, [number, number][]>;
  stoneSpread?: number;
  signs?: Record<string, Pt>;
}

export function getMapLayout(): MapLayout {
  const url = assetUrl('kart');
  if (url) {
    const k = kart as unknown as KartJson;
    const spread = k.stoneSpread ?? 1;
    const area = (id: string): Pt => k.areas[id] ?? { x: 50, y: 50 };
    return {
      painted: true,
      url,
      aspect: k.aspect ?? 1.5,
      area,
      stone: (areaId, index) => {
        const c = area(areaId);
        const fixed = k.stones?.[areaId];
        if (fixed && index < fixed.length) return { x: fixed[index][0], y: fixed[index][1] };
        if (index < ARC.length) {
          const [dx, dy] = ARC[index];
          return { x: c.x + dx * spread, y: c.y + dy * spread };
        }
        // Nivåer fra utvidelser legges til høyre for stedet.
        return { x: c.x + (10 + (index - ARC.length) * 4) * spread, y: c.y + 4 * spread };
      },
      sign: (areaId) => k.signs?.[areaId] ?? { x: area(areaId).x - 10, y: area(areaId).y - 4 },
      hit: { w: 18, h: 34 },
    };
  }
  return {
    painted: false,
    aspect: MAP_W / MAP_H,
    area: (id) => ({ x: ((AREA_X[id] ?? 800) / MAP_W) * 100, y: (560 / MAP_H) * 100 }),
    stone: (areaId, index) => {
      const p = stonePosition(areaId, index);
      return { x: (p.x / MAP_W) * 100, y: (p.y / MAP_H) * 100 };
    },
    sign: (areaId) => ({ x: ((AREA_X[areaId] + (areaId === 'park' ? 150 : -250)) / MAP_W) * 100, y: (500 / MAP_H) * 100 }),
    hit: { w: (300 / MAP_W) * 100, h: (320 / MAP_H) * 100 },
  };
}
