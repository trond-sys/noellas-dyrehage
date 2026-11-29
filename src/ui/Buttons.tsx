import { useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Icon, type IconName } from './icons';
import { chime, markInteraction } from '../audio/audio';

/** Rund knapp med ikon, som hjem og høyttaler i hjørnene. Navnet leses av skjermleser. */
export function RoundButton({
  icon,
  label,
  tone = 'rust',
  size = 'l',
  className = '',
  ...rest
}: { icon: IconName; label: string; tone?: 'rust' | 'ink' | 'gold' | 'green'; size?: 'm' | 'l' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`round-btn tone-${tone} size-${size} ${className}`}
      aria-label={label}
      title={label}
      {...rest}
      onClick={(e) => {
        markInteraction();
        chime('tapp');
        rest.onClick?.(e);
      }}
    >
      <Icon name={icon} size={size === 'l' ? 40 : 30} />
    </button>
  );
}

/** Stor pilleknapp, som «Ferdig» og inngangene på kartet. */
export function PillButton({
  children,
  tone = 'green',
  className = '',
  ...rest
}: { children: ReactNode; tone?: 'green' | 'blue' | 'cream' | 'rust' | 'gold' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`pill-btn tone-${tone} ${className}`}
      {...rest}
      onClick={(e) => {
        markInteraction();
        chime('tapp');
        rest.onClick?.(e);
      }}
    >
      {children}
    </button>
  );
}

/** Knapp som må holdes inne en stund. Brukes til voksendelen, så barn ikke havner der ved et uhell. */
export function HoldButton({ onDone, label, ms = 2000 }: { onDone: () => void; label: string; ms?: number }) {
  const [progress, setProgress] = useState(0);
  const timer = useRef<number | null>(null);
  const start = useRef(0);
  const stop = () => {
    if (timer.current) cancelAnimationFrame(timer.current);
    timer.current = null;
    setProgress(0);
  };
  const tick = () => {
    const p = Math.min(1, (performance.now() - start.current) / ms);
    setProgress(p);
    if (p >= 1) {
      stop();
      onDone();
    } else timer.current = requestAnimationFrame(tick);
  };
  return (
    <button
      type="button"
      className="hold-btn"
      aria-label={`${label}. Hold inne i ${ms / 1000} sekunder.`}
      title={`${label} (hold inne)`}
      onPointerDown={() => {
        start.current = performance.now();
        timer.current = requestAnimationFrame(tick);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!timer.current) {
            start.current = performance.now();
            timer.current = requestAnimationFrame(tick);
          }
        }
      }}
      onKeyUp={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="hold-ring">
        <svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true">
          <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
          <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${progress * 106.8} 200`} transform="rotate(-90 20 20)" />
        </svg>
        <span className="hold-icon">
          <Icon name="voksen" size={22} />
        </span>
      </span>
      <span className="hold-label" aria-hidden="true">
        {progress > 0 ? 'Hold inne …' : label}
      </span>
    </button>
  );
}
