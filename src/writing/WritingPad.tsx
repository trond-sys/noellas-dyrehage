import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { Stroke } from '../engine/state';
import { layoutText, VIEW_HEIGHT, VIEW_TOP } from './glyphs';
import { ModelGhost, TraceGuide, WritingLines } from './Glyph';
import { C } from '../art/palette';

/**
 * Skrivefelt for finger og Apple Pencil. Strekene lagres i normaliserte
 * koordinater (0–1) så de kan vises i andre størrelser. Bare selve feltet
 * stopper scrolling (touch-action: none). Når en penn er brukt, overses
 * berøring med håndflaten.
 */
export interface WritingPadProps {
  /** Teksten feltet er laget for. Bestemmer bredden. Tom for fri tegning. */
  target: string;
  mode: 'trace-wide' | 'trace-narrow' | 'blank' | 'ghost' | 'draw';
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  color?: string;
  /** Høyde/bredde for fri tegning uten mål. */
  drawAspect?: number;
  label: string;
  /** Spilles over feltet når barnet er ferdig, for eksempel slangen. */
  overlay?: React.ReactNode;
}

const PAD = 16;

export function fieldBox(target: string, mode: WritingPadProps['mode'], drawAspect = 0.62) {
  if (mode === 'draw' || !target) {
    const w = 320;
    return { x: 0, y: 0, w, h: w * drawAspect };
  }
  const { width } = layoutText(target);
  const w = Math.max(width + PAD * 2, 110);
  return { x: -PAD - (w - (width + PAD * 2)) / 2, y: VIEW_TOP - 2, w, h: VIEW_HEIGHT + 4 };
}

export function WritingPad({ target, mode, strokes, onChange, color = C.coral, drawAspect, label, overlay }: WritingPadProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const box = fieldBox(target, mode, drawAspect);
  const [live, setLive] = useState<Stroke | null>(null);
  const liveRef = useRef<Stroke | null>(null);
  const penSeen = useRef(false);
  const activePointer = useRef<number | null>(null);

  useEffect(() => {
    liveRef.current = live;
  }, [live]);

  const toNorm = (e: { clientX: number; clientY: number; pressure?: number }) => {
    const svg = svgRef.current!;
    const r = svg.getBoundingClientRect();
    // viewBox med preserveAspectRatio="xMidYMid meet": regn ut faktisk tegneflate.
    const scale = Math.min(r.width / box.w, r.height / box.h);
    const ox = r.left + (r.width - box.w * scale) / 2;
    const oy = r.top + (r.height - box.h * scale) / 2;
    const x = (e.clientX - ox) / scale / box.w;
    const y = (e.clientY - oy) / scale / box.h;
    return { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, p: e.pressure ? Math.round(e.pressure * 100) / 100 : undefined };
  };

  const down = (e: RPointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'pen') penSeen.current = true;
    if (e.pointerType === 'touch' && penSeen.current) return;
    if (activePointer.current !== null) return;
    activePointer.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    const tool = e.pointerType === 'pen' ? 'pen' : e.pointerType === 'touch' ? 'finger' : 'mus';
    const s: Stroke = { points: [toNorm(e)], tool, color };
    liveRef.current = s;
    setLive(s);
  };
  const move = (e: RPointerEvent<SVGSVGElement>) => {
    if (activePointer.current !== e.pointerId || !liveRef.current) return;
    const events = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? [e.nativeEvent];
    const pts = events.map((ev) => toNorm(ev));
    const s = { ...liveRef.current, points: [...liveRef.current.points, ...pts] };
    liveRef.current = s;
    setLive(s);
  };
  const up = (e: RPointerEvent<SVGSVGElement>) => {
    if (activePointer.current !== e.pointerId) return;
    activePointer.current = null;
    const s = liveRef.current;
    liveRef.current = null;
    setLive(null);
    if (s && s.points.length > 0) onChange([...strokes, s]);
  };

  const all = live ? [...strokes, live] : strokes;
  return (
    <div className={`writing-pad mode-${mode}`}>
      <svg
        ref={svgRef}
        className="writing-surface"
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={label}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <rect x={box.x + 1} y={box.y + 1} width={box.w - 2} height={box.h - 2} rx="12" fill={mode === 'draw' ? C.cream : C.greenLight} fillOpacity={mode === 'draw' ? 1 : 0.55} stroke={C.line} strokeWidth="1.4" />
        {mode !== 'draw' && <WritingLines x={box.x + 6} width={box.w - 12} />}
        {mode === 'trace-wide' && <TraceGuide text={target} guide="wide" active={all.length} />}
        {mode === 'trace-narrow' && <TraceGuide text={target} guide="narrow" active={all.length} />}
        {mode === 'ghost' && <ModelGhost text={target} />}
        <StrokesLayer strokes={all} box={box} />
        {overlay}
      </svg>
    </div>
  );
}

export function strokePath(s: Stroke, w: number, h: number, ox = 0, oy = 0): string {
  if (s.points.length === 1) {
    const p = s.points[0];
    return `M${ox + p.x * w},${oy + p.y * h} l0.1,0.1`;
  }
  return s.points.map((p, i) => `${i ? 'L' : 'M'}${(ox + p.x * w).toFixed(1)},${(oy + p.y * h).toFixed(1)}`).join(' ');
}

function StrokesLayer({ strokes, box }: { strokes: Stroke[]; box: { x: number; y: number; w: number; h: number } }) {
  return (
    <g>
      {strokes.map((s, i) => (
        <path key={i} d={strokePath(s, box.w, box.h, box.x, box.y)} fill="none" stroke={s.color ?? C.coral} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </g>
  );
}

/** Viser lagrede streker i hvilken som helst størrelse, for skilt, bok og park. */
export function StrokesView({ strokes, aspect, width = 200, label, background }: { strokes: Stroke[]; aspect: number; width?: number | string; label?: string; background?: string }) {
  const w = 300;
  const h = w * aspect;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={width} style={{ height: 'auto', display: 'block' }} role="img" aria-label={label ?? 'Tegning'} focusable="false">
      {background && <rect width={w} height={h} rx="10" fill={background} />}
      {strokes.map((s, i) => (
        <path key={i} d={strokePath(s, w, h)} fill="none" stroke={s.color ?? C.coral} strokeWidth={w / 40} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
