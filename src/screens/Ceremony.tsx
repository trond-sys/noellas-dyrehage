import { useEffect, useState } from 'react';
import { useStore } from '../app/store';
import { acknowledgeCeremony } from '../engine/progress';
import { Character, AREA_CHARACTER, type CharacterId } from '../art/characters';
import { assetUrl, hasAsset } from '../art/assets';
import { ObjectArt } from '../art/objects';
import { PillButton } from '../ui/Buttons';
import { Icon } from '../ui/icons';
import { chime, sayText } from '../audio/audio';
import type { Ceremony as CeremonyT } from '../engine/state';
import { C } from '../art/palette';

/** Medaljenes figur, ut fra scenebeskrivelsen i innholdet. */
const MEDAL_WHO: Record<string, CharacterId> = {
  lydlytter: 'luther', bokstavfinner: 'mina', orddetektiv: 'ulla', ordbygger: 'bongo',
  setningsleser: 'ulla', tellemester: 'selma', tallfinner: 'mina', regnevenn: 'bongo',
};

export const MEDAL_COLORS: Record<string, string> = {
  lydlytter: C.coral, bokstavfinner: C.blue, orddetektiv: C.green, ordbygger: C.mustard,
  setningsleser: C.purple, tellemester: C.rust, tallfinner: C.blueLight, regnevenn: C.greenLight,
};

export function TrophyArt({ size = 160, dim }: { size?: number | string; dim?: boolean }) {
  const url = assetUrl('pokal');
  if (url) return <img src={url} className={`illu prize-img ${dim ? 'is-dim' : ''}`} style={{ width: size, height: size }} alt="" aria-hidden="true" draggable={false} />;
  return (
    <svg viewBox="0 0 120 140" width={size} height={size} aria-hidden="true" style={dim ? { filter: 'grayscale(1)', opacity: 0.35 } : undefined}>
      <path d="M30,14 H90 V50 Q90,84 60,84 Q30,84 30,50 Z" fill={C.gold} stroke={C.line} strokeWidth="5" strokeLinejoin="round" />
      <path d="M30,26 H12 Q10,58 34,62 M90,26 H108 Q110,58 86,62" fill="none" stroke={C.line} strokeWidth="5" strokeLinecap="round" />
      <path d="M52,84 H68 V100 H52 Z" fill={C.goldDark} stroke={C.line} strokeWidth="5" strokeLinejoin="round" />
      <rect x="34" y="100" width="52" height="16" rx="4" fill={C.rust} stroke={C.line} strokeWidth="5" />
      <path d="M44,30 Q46,22 54,22" fill="none" stroke={C.white} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function MedalArt({ id, size = 120, dim }: { id: string; size?: number | string; dim?: boolean }) {
  const col = MEDAL_COLORS[id] ?? C.coral;
  const url = assetUrl('medalje');
  if (url) {
    return (
      <span className={`medal-img ${dim ? 'is-dim' : ''}`} style={{ width: size, height: size, ['--medal' as string]: col }}>
        <img src={url} className="illu" alt="" aria-hidden="true" draggable={false} />
      </span>
    );
  }
  return (
    <svg viewBox="0 0 100 120" width={size} height={size} aria-hidden="true" style={dim ? { filter: 'grayscale(1)', opacity: 0.35 } : undefined}>
      <path d="M30,4 L50,46 L70,4" fill="none" stroke={col} strokeWidth="14" />
      <path d="M30,4 L50,46 L70,4" fill="none" stroke={C.line} strokeWidth="3" />
      <circle cx="50" cy="76" r="34" fill={C.gold} stroke={C.line} strokeWidth="5" />
      <circle cx="50" cy="76" r="22" fill={col} stroke={C.line} strokeWidth="3" />
      <path d="M50,62 L54,72 L64,72 L56,79 L59,89 L50,83 L41,89 L44,79 L36,72 L46,72 Z" fill={C.white} />
    </svg>
  );
}

function Confetti() {
  const bits = Array.from({ length: 18 }, (_, i) => i);
  const cols = [C.coral, C.mustard, C.green, C.blue, C.rustLight];
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((i) => (
        <span key={i} style={{ left: `${(i * 53) % 100}%`, background: cols[i % cols.length], animationDelay: `${(i % 6) * 0.18}s` }} />
      ))}
    </div>
  );
}

export function CeremonyView({ c, onClose, replay }: { c: CeremonyT; onClose: (placeInPark?: boolean) => void; replay?: boolean }) {
  const { lib, reducedMotion } = useStore();
  const [key, setKey] = useState(0);
  const finale = c.kind === 'trophy' ? lib.levels.find((l) => l.trophyId === c.id) : undefined;
  const area = finale ? lib.areaById.get(finale.areaId) : undefined;
  const medal = c.kind === 'medal' ? lib.medals.find((m) => m.id === c.id) : undefined;
  const title = area?.trophy ?? medal?.title ?? '';
  const who: CharacterId = c.kind === 'medal' ? MEDAL_WHO[c.id] ?? 'luther' : AREA_CHARACTER[area?.id ?? 'hage'] ?? 'luther';

  useEffect(() => {
    chime('fest');
    void sayText(c.kind === 'trophy' ? `${title}!` : `${title}! ${medal?.scene ?? ''}`);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const juggle = c.id === 'pokal-mat';
  return (
    <div className="ceremony" role="dialog" aria-modal="true" aria-label={`${c.kind === 'trophy' ? 'Pokal' : 'Medalje'}: ${title}`}>
      {!reducedMotion && <Confetti key={`c${key}`} />}
      <div className={`ceremony-stage ${reducedMotion ? 'is-still' : ''}`} key={key}>
        <h2 className="ceremony-title">{title}</h2>
        <div className="ceremony-row">
          <div className={`ceremony-who ${juggle ? 'juggling' : 'cheer'}`}>
            <Character id={juggle ? 'bongo' : who} pose={juggle ? 'juggle' : who === 'luther' ? 'key' : 'default'} size="100%" />
            {juggle && !hasAsset('bongo-sjonglerer') && (
              <div className="juggle-buns" aria-hidden="true">
                <span><ObjectArt kind="bolle" size="100%" /></span>
                <span><ObjectArt kind="bolle" size="100%" /></span>
                <span className="on-head"><ObjectArt kind="bolle" size="100%" /></span>
              </div>
            )}
          </div>
          <div className="ceremony-prize rise">{c.kind === 'trophy' ? <TrophyArt size="100%" /> : <MedalArt id={c.id} size="100%" />}</div>
        </div>
        {medal && <p className="ceremony-scene">{medal.scene}</p>}
      </div>
      <div className="ceremony-actions">
        <PillButton tone="cream" onClick={() => setKey((k) => k + 1)} aria-label="Se feiringen igjen">
          <Icon name="igjen" size={34} />
        </PillButton>
        {c.id === 'pokal-park' && !replay && (
          <PillButton tone="gold" onClick={() => onClose(true)} aria-label="Sett pokalen i parken">
            <Icon name="tre" size={34} /> <Icon name="pokal" size={34} />
          </PillButton>
        )}
        <PillButton tone="green" onClick={() => onClose()} aria-label="Videre">
          <Icon name="pil" size={38} />
        </PillButton>
      </div>
    </div>
  );
}

/** Viser seremonier som venter. De ligger i køen til de er sett, også etter avbrudd. */
export function Ceremonies() {
  const { state, update, go } = useStore();
  const c = state.pendingCeremonies[0];
  if (!c) return null;
  return (
    <CeremonyView
      c={c}
      onClose={(park) => {
        update((s) => acknowledgeCeremony(s, c), true);
        if (park) go({ name: 'park' });
      }}
    />
  );
}
