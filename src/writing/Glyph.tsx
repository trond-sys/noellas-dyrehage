import { useLayoutEffect, useRef, useState } from 'react';
import { layoutText, strokeStart, VIEW_HEIGHT, VIEW_TOP, BASELINE, X_TOP, CAP_TOP } from './glyphs';
import { C } from '../art/palette';

/**
 * Viser tekst med appens egne skriftformer, slik barnet lærer dem.
 * Bokstavene tegnes fra de samme banene som brukes i skrivefeltet.
 */
export function GlyphText({
  text,
  height = 80,
  color = C.line,
  weight = 9,
  label,
  className,
}: {
  text: string;
  height?: number | string;
  color?: string;
  weight?: number;
  label?: string;
  className?: string;
}) {
  const { glyphs, width } = layoutText(text);
  const pad = weight;
  const vbW = Math.max(width + pad * 2, 20);
  return (
    <svg
      className={className}
      viewBox={`${-pad} ${VIEW_TOP} ${vbW} ${VIEW_HEIGHT}`}
      height={height}
      style={{ width: 'auto', overflow: 'visible' }}
      role={label === '' ? undefined : 'img'}
      aria-hidden={label === '' ? true : undefined}
      aria-label={label === '' ? undefined : label ?? text}
      focusable="false"
    >
      {glyphs.map((g, i) => (
        <g key={i} transform={`translate(${g.x},0)`}>
          {g.def.strokes.map((d, j) => (
            <path key={j} d={d} fill="none" stroke={color} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </g>
      ))}
    </svg>
  );
}

export type GuideKind = 'wide' | 'narrow' | 'visible_model' | 'optional_model' | 'free';

/** Skrivelinjer: grunnlinje, x-høyde og topp, som i en skrivebok. */
export function WritingLines({ x, width }: { x: number; width: number }) {
  return (
    <g aria-hidden="true">
      <line x1={x} x2={x + width} y1={CAP_TOP} y2={CAP_TOP} stroke={C.greenDark} strokeOpacity="0.18" strokeWidth="1" />
      <line x1={x} x2={x + width} y1={X_TOP} y2={X_TOP} stroke={C.greenDark} strokeOpacity="0.28" strokeWidth="1" strokeDasharray="4 4" />
      <line x1={x} x2={x + width} y1={BASELINE} y2={BASELINE} stroke={C.greenDark} strokeOpacity="0.45" strokeWidth="1.5" />
    </g>
  );
}

/** Retningspil som viser hvor streken går fra startprikken. */
function DirectionArrow({ d }: { d: string }) {
  const ref = useRef<SVGPathElement>(null);
  const [arrow, setArrow] = useState<{ x: number; y: number; a: number } | null>(null);
  useLayoutEffect(() => {
    const p = ref.current;
    if (!p || typeof p.getTotalLength !== 'function') return;
    try {
      const len = p.getTotalLength();
      const a = p.getPointAtLength(Math.min(len, 13));
      const b = p.getPointAtLength(Math.min(len, 19));
      setArrow({ x: a.x, y: a.y, a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI });
    } catch {
      setArrow(null);
    }
  }, [d]);
  return (
    <>
      <path ref={ref} d={d} fill="none" stroke="none" />
      {arrow && (
        <path d="M-3.5,-3.5 L3,0 L-3.5,3.5" transform={`translate(${arrow.x},${arrow.y}) rotate(${arrow.a})`} fill="none" stroke={C.blue} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </>
  );
}

/** Sporet barnet tegner langs: bred eller smal bane, startprikk, nummer og retning. */
export function TraceGuide({ text, guide, active = 0 }: { text: string; guide: 'wide' | 'narrow'; active?: number }) {
  const { glyphs } = layoutText(text);
  const track = guide === 'wide' ? 24 : 15;
  let n = 0;
  return (
    <g aria-hidden="true">
      {glyphs.map((g, i) => (
        <g key={i} transform={`translate(${g.x},0)`}>
          {g.def.strokes.map((d, j) => (
            <path key={`t${j}`} d={d} fill="none" stroke={C.white} strokeWidth={track} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {g.def.strokes.map((d, j) => (
            <path key={`c${j}`} d={d} fill="none" stroke={C.greenDark} strokeOpacity="0.35" strokeWidth="1.6" strokeDasharray="3 5" strokeLinecap="round" />
          ))}
          {g.def.strokes.map((d, j) => {
            const s = strokeStart(d);
            n += 1;
            // Bare streken som er neste, får prikk og pil. Da er det ett sted å begynne.
            if (n - 1 !== active) return null;
            return (
              <g key={`s${j}`} className="start-marker">
                <DirectionArrow d={d} />
                <circle cx={s.x} cy={s.y} r="5.5" fill={C.coral} stroke={C.white} strokeWidth="1.6" />
                <text x={s.x} y={s.y + 2.6} textAnchor="middle" fontSize="7" fontWeight="700" fill={C.white} fontFamily="Andika, sans-serif">
                  {n}
                </text>
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
}

/** Modellen tegnet svakt, som eksempel ved behov. */
export function ModelGhost({ text, opacity = 0.25 }: { text: string; opacity?: number }) {
  const { glyphs } = layoutText(text);
  return (
    <g aria-hidden="true" opacity={opacity}>
      {glyphs.map((g, i) => (
        <g key={i} transform={`translate(${g.x},0)`}>
          {g.def.strokes.map((d, j) => (
            <path key={j} d={d} fill="none" stroke={C.blue} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </g>
      ))}
    </g>
  );
}
