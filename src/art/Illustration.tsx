import type { CSSProperties, ReactNode } from 'react';
import { assetUrl } from './assets';

/**
 * Viser et malt bilde når det finnes i src/illustrasjoner/, ellers tegningen
 * appen har fra før. Størrelsen settes som for SVG-ene: tall i px eller prosent.
 */
export function Illustration({
  id,
  url,
  fallback,
  size,
  width,
  className = '',
  style,
  label,
}: {
  id?: string;
  /** Ferdig oppslått adresse, hvis den som kaller alt har funnet bildet. */
  url?: string;
  fallback: ReactNode;
  size?: number | string;
  width?: number | string;
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  const src = url ?? (id ? assetUrl(id) : undefined);
  if (!src) return <>{fallback}</>;
  const w = width ?? size;
  return (
    <img
      src={src}
      alt={label ?? ''}
      aria-hidden={label ? undefined : true}
      draggable={false}
      className={`illu ${className}`}
      style={{ width: w, height: 'auto', ...style }}
    />
  );
}
