import { useRef, useState, type ReactNode } from 'react';
import { useStore } from '../app/store';
import { RoundButton } from '../ui/Buttons';
import { Character, type CharacterId } from '../art/characters';
import { TrophyArt } from './Ceremony';
import { StrokesView } from '../writing/WritingPad';
import { GlyphText } from '../writing/Glyph';
import { C } from '../art/palette';
import { isCompleted } from '../engine/progress';
import type { Placement } from '../engine/state';

/**
 * Noellas egen dyrepark. Gjenstander har et fast hjem i samlingen og kan settes
 * ut og flyttes. Velg med ett trykk og plasser med ett til, eller dra.
 */
interface Item {
  id: string;
  label: string;
  art: ReactNode;
  size: number;
}

const AREA_ANIMAL: Record<string, CharacterId> = { hage: 'luther', hus: 'mina', mat: 'bongo', klinikk: 'selma', skog: 'ulla', park: 'snake' };

function Decoration({ area }: { area: string }) {
  const S = { stroke: C.line, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const art: Record<string, ReactNode> = {
    hage: (
      <>
        <rect x="14" y="14" width="72" height="42" rx="8" fill={C.cream} {...S} />
        <path d="M30,56 V94 M70,56 V94" {...S} />
        <g transform="translate(50,36)" fill={C.line}>
          <ellipse cx="0" cy="5" rx="9" ry="7" />
          <circle cx="-10" cy="-6" r="4" />
          <circle cx="-3" cy="-11" r="4" />
          <circle cx="5" cy="-11" r="4" />
          <circle cx="11" cy="-6" r="4" />
        </g>
      </>
    ),
    hus: (
      <>
        <rect x="18" y="28" width="64" height="36" rx="6" fill={C.wood} {...S} />
        <circle cx="30" cy="24" r="10" fill={C.greyLight} {...S} />
        <circle cx="70" cy="24" r="10" fill={C.greyLight} {...S} />
        <path d="M50,64 V94" {...S} />
      </>
    ),
    mat: (
      <>
        <path d="M6,30 H94 L84,10 H16 Z" fill={C.orange} {...S} />
        <path d="M6,30 q11,14 22,0 q11,14 22,0 q11,14 22,0 q11,14 22,0" fill={C.orange} {...S} />
        <path d="M14,30 V94 M86,30 V94" {...S} />
      </>
    ),
    klinikk: (
      <>
        <path d="M24,94 V8" {...S} />
        <path d="M24,10 L84,24 L24,40 Z" fill={C.tanLight} {...S} />
      </>
    ),
    skog: (
      <>
        <path d="M38,22 Q50,8 62,22" fill="none" {...S} />
        <rect x="32" y="24" width="36" height="10" rx="3" fill={C.black} {...S} />
        <rect x="34" y="34" width="32" height="40" rx="6" fill={C.gold} {...S} />
        <rect x="30" y="74" width="40" height="10" rx="3" fill={C.black} {...S} />
      </>
    ),
    park: (
      <>
        <path d="M10,94 V30 Q50,0 90,30 V94" fill="none" {...S} strokeWidth={10} stroke={C.line} />
        <path d="M10,94 V30 Q50,0 90,30 V94" fill="none" stroke={C.rust} strokeWidth="5" />
        <path d="M30,40 V94 M50,32 V94 M70,40 V94" stroke={C.wood} strokeWidth="6" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      {art[area]}
    </svg>
  );
}

export function useParkItems(): Item[] {
  const { lib, state } = useStore();
  const items: Item[] = [];
  for (const a of lib.areas) {
    const anyDone = a.levelIds.some((id) => isCompleted(state, id));
    if (!anyDone) continue;
    const who = AREA_ANIMAL[a.id] ?? 'luther';
    items.push({ id: `dyr:${a.id}`, label: who === 'snake' ? 'Slangen' : a.character, art: <Character id={who} size="100%" />, size: 15 });
    items.push({ id: `pynt:${a.id}`, label: a.decoration, art: <Decoration area={a.id} />, size: 11 });
  }
  for (const l of lib.levels) {
    if (l.trophyId && state.rewards.trophies[l.trophyId]) {
      items.push({ id: `pokal:${l.trophyId}`, label: lib.areaById.get(l.areaId)?.trophy ?? 'Pokal', art: <TrophyArt size="100%" />, size: 10 });
    }
  }
  for (const c of state.creations) {
    if (c.kind === 'skilt' || c.kind === 'festskilt' || c.kind === 'fritt') {
      items.push({
        id: `skilt:${c.id}`,
        label: c.word ? `Skilt: ${c.word}` : 'Eget skilt',
        size: 16,
        art: (
          <div className="park-sign">
            {c.word && <GlyphText text={c.word} height={30} label="" weight={11} />}
            <StrokesView strokes={c.strokes} aspect={c.aspect} width="100%" label="" />
          </div>
        ),
      });
    }
  }
  return items;
}

export function ParkScreen() {
  const { state, update, go } = useStore();
  const items = useParkItems();
  const ground = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const placed = state.park.placements;
  const byId = new Map(items.map((i) => [i.id, i]));

  const setPlacements = (p: Placement[]) => update((s) => ({ ...s, park: { placements: p } }));
  const placeAt = (itemId: string, clientX: number, clientY: number) => {
    const r = ground.current?.getBoundingClientRect();
    if (!r) return;
    const x = Math.min(0.95, Math.max(0.05, (clientX - r.left) / r.width));
    const y = Math.min(0.95, Math.max(0.12, (clientY - r.top) / r.height));
    setPlacements([...placed.filter((p) => p.itemId !== itemId), { itemId, x, y }]);
    setSelected(null);
  };

  return (
    <div className="screen park-screen">
      <header className="task-top">
        <RoundButton icon="hjem" label="Til kartet" onClick={() => go({ name: 'map' })} />
        <h1 className="level-title">{state.settings.childName}s dyrepark</h1>
        <RoundButton
          icon="angre"
          label={selected ? 'Legg tilbake i samlingen' : 'Velg noe i parken først'}
          tone="ink"
          disabled={!selected || !placed.some((p) => p.itemId === selected)}
          onClick={() => {
            setPlacements(placed.filter((p) => p.itemId !== selected));
            setSelected(null);
          }}
        />
      </header>
      <div
        ref={ground}
        className={`park-ground ${selected ? 'is-placing' : ''}`}
        role="application"
        aria-label={selected ? `Trykk der du vil sette ${byId.get(selected)?.label}` : 'Parken. Velg noe i samlingen nedenfor.'}
        onClick={(e) => {
          if (selected && (e.target as HTMLElement).classList.contains('park-ground')) placeAt(selected, e.clientX, e.clientY);
        }}
        onDragOver={(e) => e.preventDefault()}
      >
        <svg className="park-bg" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <rect width="400" height="240" fill={C.sky} />
          <path d="M0,70 C80,40 160,80 240,56 C300,40 360,64 400,50 V240 H0 Z" fill="#7FAE7C" />
          <path d="M0,96 C100,80 220,104 400,86 V240 H0 Z" fill={C.meadow} />
          <path d="M0,170 C120,160 260,182 400,166 V240 H0 Z" fill={C.meadowLight} opacity="0.6" />
        </svg>
        {placed.map((p) => {
          const it = byId.get(p.itemId);
          if (!it) return null;
          return (
            <button
              key={p.itemId}
              type="button"
              className={`park-item ${selected === p.itemId ? 'is-selected' : ''}`}
              style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${it.size}%` }}
              aria-label={`${it.label} i parken. Trykk for å flytte.`}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(selected === p.itemId ? null : p.itemId);
              }}
              onPointerUp={(e) => {
                if (selected && selected !== p.itemId) placeAt(selected, e.clientX, e.clientY);
              }}
            >
              {it.art}
            </button>
          );
        })}
        {!items.length && <p className="park-empty">Fullfør et sted på kartet, så flytter dyrene inn.</p>}
      </div>
      <div className="collection" role="group" aria-label="Samlingen">
        {items.map((it) => {
          const out = placed.some((p) => p.itemId === it.id);
          return (
            <button
              key={it.id}
              type="button"
              className={`collection-item ${selected === it.id ? 'is-selected' : ''} ${out ? 'is-out' : ''}`}
              aria-pressed={selected === it.id}
              aria-label={`${it.label}${out ? ', står i parken' : ''}`}
              onClick={() => setSelected(selected === it.id ? null : it.id)}
              onPointerUp={(e) => {
                // Dra fra samlingen og slipp i parken.
                const r = ground.current?.getBoundingClientRect();
                if (r && e.clientY < r.bottom && e.clientY > r.top && e.pointerType !== 'mouse') placeAt(it.id, e.clientX, e.clientY);
              }}
            >
              {it.art}
            </button>
          );
        })}
      </div>
    </div>
  );
}
