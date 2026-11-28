import { assetUrl } from './assets';

/**
 * Malt bakgrunn nederst på oppgavesidene (bakgrunn-<område>.png). Vises bare
 * når bildet finnes. Toppen tones ut i kremfargen så oppgaven alltid har ro.
 */
export function TaskBackdrop({ areaId }: { areaId: string }) {
  const url = assetUrl(`bakgrunn-${areaId}`);
  if (!url) return null;
  return (
    <div className="task-backdrop" aria-hidden="true">
      <img src={url} alt="" draggable={false} />
    </div>
  );
}

export function hasBackdrop(areaId: string): boolean {
  return Boolean(assetUrl(`bakgrunn-${areaId}`));
}
