import { useRef, useState, type ReactNode } from 'react';

/**
 * Brikke som kan velges med ett trykk og plasseres med et trykk til,
 * eller dras og slippes. Slippmål merkes med data-drop="id".
 */
export function Tile({
  id,
  selected,
  onTap,
  onDrop,
  label,
  className = '',
  disabled,
  children,
}: {
  id: string;
  selected: boolean;
  onTap: () => void;
  onDrop: (dropId: string) => void;
  label: string;
  className?: string;
  disabled?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const [drag, setDrag] = useState<{ dx: number; dy: number } | null>(null);
  const moved = useRef(false);

  return (
    <button
      ref={ref}
      type="button"
      data-tile={id}
      className={`tile ${selected ? 'is-selected' : ''} ${drag ? 'is-dragging' : ''} ${className}`}
      aria-pressed={selected}
      aria-label={label}
      disabled={disabled}
      style={drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.08)` } : undefined}
      onPointerDown={(e) => {
        if (disabled) return;
        start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        moved.current = false;
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s || s.id !== e.pointerId) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        if (!moved.current && Math.hypot(dx, dy) > 10) {
          moved.current = true;
          ref.current?.setPointerCapture(e.pointerId);
        }
        if (moved.current) setDrag({ dx, dy });
      }}
      onPointerUp={(e) => {
        const s = start.current;
        start.current = null;
        if (!s) return;
        if (moved.current) {
          setDrag(null);
          const el = ref.current;
          if (el) el.style.visibility = 'hidden';
          const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]') as HTMLElement | null;
          if (el) el.style.visibility = '';
          if (under?.dataset.drop) onDrop(under.dataset.drop);
          moved.current = false;
        }
      }}
      onPointerCancel={() => {
        start.current = null;
        moved.current = false;
        setDrag(null);
      }}
      onClick={() => {
        if (!moved.current) onTap();
      }}
    >
      {children}
    </button>
  );
}
