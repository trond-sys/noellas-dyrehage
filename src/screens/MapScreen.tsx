import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../app/store';
import { MapArt } from '../art/MapArt';
import { getMapLayout } from '../art/mapLayout';
import { Character } from '../art/characters';
import { GlyphText } from '../writing/Glyph';
import { StrokesView } from '../writing/WritingPad';
import { HoldButton, PillButton, RoundButton } from '../ui/Buttons';
import { Icon } from '../ui/icons';
import { areaUnlocked, isCompleted, isUnlocked, isVisible, nextInTrack, nextSpot } from '../engine/progress';
import { sayText } from '../audio/audio';
import type { Level } from '../content/types';
import { C } from '../art/palette';
import { FIXED_PHRASES } from '../content/ekstraTekster';

/** Startsiden: levende kart, to store innganger og premieskapet. */
export function MapScreen({ onOpenLevel }: { onOpenLevel: (levelId: string) => void }) {
  const { lib, state, go, reducedMotion } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [nudge, setNudge] = useState<string | null>(null);
  const layout = useMemo(() => getMapLayout(), []);

  const spot = nextSpot(lib, state);
  const stones = useMemo(() => {
    const out: { level: Level; x: number; y: number }[] = [];
    for (const area of lib.areas) {
      area.levelIds.forEach((id, i) => {
        const level = lib.levelById.get(id);
        if (level) out.push({ level, ...layout.stone(area.id, i) });
      });
    }
    return out;
  }, [lib, layout]);

  const locked = Object.fromEntries(lib.areas.map((a) => [a.id, !areaUnlocked(lib, state, a.id)]));
  const pathPoints = useMemo(
    () => stones.filter((s) => s.level.track !== 'finale').map((s) => ({ x: (s.x / 100) * 2400, y: (s.y / 100) * 900 })).sort((a, b) => a.x - b.x),
    [stones],
  );
  const spotStone = stones.find((s) => s.level.id === spot?.id);

  // Skilt barnet har laget i skogen og til festen står langs stien.
  const forestSign = [...state.creations].reverse().find((c) => c.kind === 'skilt');
  const partySign = [...state.creations].reverse().find((c) => c.kind === 'festskilt');

  // Rull kartet slik at Luther er synlig på smale skjermer.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || !spotStone) return;
    const canvas = el.firstElementChild as HTMLElement | null;
    if (!canvas) return;
    const x = (spotStone.x / 100) * canvas.clientWidth;
    el.scrollLeft = Math.max(0, x - el.clientWidth / 2);
  }, [spotStone?.level.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!nudge) return;
    const t = setTimeout(() => setNudge(null), 1400);
    return () => clearTimeout(t);
  }, [nudge]);

  const openTrack = (track: 'språk' | 'tall') => {
    const level = nextInTrack(lib, state, track);
    if (level) onOpenLevel(level.id);
    else {
      // Alt i sporet er gjort: gå til det siste stedet for en ny runde.
      const done = lib.levels.filter((l) => l.track === track && isCompleted(state, l.id));
      if (done.length) onOpenLevel(done[done.length - 1].id);
    }
  };

  const tapStone = (level: Level) => {
    if (isUnlocked(state, level)) onOpenLevel(level.id);
    else {
      setNudge(level.id);
      void sayText(FIXED_PHRASES.ikkeEnna);
    }
  };

  const languageNext = nextInTrack(lib, state, 'språk');
  const numbersNext = nextInTrack(lib, state, 'tall');
  const trophies = Object.keys(state.rewards.trophies).length;
  const pct = (v: number) => `${v}%`;

  const sign = (c: { word: string; strokes: import('../engine/state').Stroke[]; aspect: number }, areaId: string, label: string) => {
    const p = layout.sign(areaId);
    return (
      <div className="map-sign" style={{ left: pct(p.x), top: pct(p.y) }} aria-label={`${label}: ${c.word}`} role="img">
        {c.word && <GlyphText text={c.word} height={26} label="" weight={11} className="map-sign-word" />}
        <StrokesView strokes={c.strokes} aspect={c.aspect} width="100%" background={C.cream} label="" />
        <span className="map-sign-post" />
      </div>
    );
  };

  return (
    <div className={`screen map-screen ${layout.painted ? 'is-painted' : ''}`}>
      <header className="map-top">
        <h1 className="map-title">
          Noella og den <span>tullete dyrehagen</span>
        </h1>
        <div className="map-top-actions">
          <RoundButton icon="pensel" label="Frilek" tone="green" onClick={() => go({ name: 'freeplay' })} />
          <RoundButton icon="pokal" label={`Premieskapet, ${trophies} av 6 pokaler`} tone="gold" onClick={() => go({ name: 'cabinet' })} />
        </div>
      </header>

      <div className="map-scroll" ref={scrollRef} style={layout.url ? { ['--kart' as string]: `url("${layout.url}")` } : undefined}>
        <div className="map-canvas" style={{ ['--r' as string]: String(layout.aspect) }}>
          {layout.painted ? (
            <img className="map-art" src={layout.url} alt="" draggable={false} />
          ) : (
            <MapArt locked={locked} pathPoints={pathPoints} />
          )}

          {layout.painted &&
            lib.areas.map((a) =>
              locked[a.id] ? (
                <div key={a.id} className="map-mist" style={{ left: pct(layout.area(a.id).x), top: pct(layout.area(a.id).y) }} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              ) : null,
            )}

          {forestSign && sign(forestSign, 'skog', 'Skiltet ditt')}
          {partySign && sign(partySign, 'park', 'Festskiltet ditt')}

          {lib.areas.map((a) => {
            const c = layout.area(a.id);
            return (
              <button
                key={a.id}
                type="button"
                className="map-area-hit"
                style={{ left: pct(c.x - layout.hit.w / 2), top: pct(c.y - layout.hit.h * 0.75), width: pct(layout.hit.w), height: pct(layout.hit.h) }}
                aria-label={locked[a.id] ? `${a.title}, ikke åpnet ennå` : a.id === 'park' ? `${a.title}. Åpne parken din.` : a.title}
                onClick={() => {
                  if (locked[a.id]) {
                    setNudge(a.levelIds[0]);
                    return;
                  }
                  if (a.id === 'park') go({ name: 'park' });
                  else void sayText(a.story);
                }}
              />
            );
          })}

          {stones.map(({ level, x, y }) => {
            const visible = isVisible(state, level);
            if (!visible || locked[level.areaId]) return null;
            const open = isUnlocked(state, level);
            const done = isCompleted(state, level.id);
            const isSpot = spot?.id === level.id;
            const area = lib.areaById.get(level.areaId);
            const trackName = level.track === 'språk' ? 'Bokstaver' : level.track === 'tall' ? 'Tall' : 'Festoppdrag';
            return (
              <button
                key={level.id}
                type="button"
                className={`stone track-${level.track} ${open ? 'is-open' : 'is-locked'} ${done ? 'is-done' : ''} ${isSpot ? 'is-spot' : ''} ${nudge === level.id ? 'is-nudged' : ''}`}
                style={{ left: pct(x), top: pct(y) }}
                aria-label={`${trackName} i ${area?.title}: ${level.title}${done ? ', fullført' : open ? '' : ', ikke åpnet ennå'}`}
                onClick={() => tapStone(level)}
              >
                <span className="stone-face">
                  {level.track === 'finale' ? (
                    <Icon name="stjerne" size={30} />
                  ) : level.track === 'språk' ? (
                    <GlyphText text="a" height="58%" label="" weight={11} />
                  ) : (
                    <GlyphText text="3" height="58%" label="" weight={11} />
                  )}
                </span>
                {done && (
                  <span className="stone-check" aria-hidden="true">
                    <Icon name="hake" size={18} />
                  </span>
                )}
                {!open && (
                  <span className="stone-lock" aria-hidden="true">
                    <Icon name="lås" size={16} />
                  </span>
                )}
              </button>
            );
          })}

          {spotStone && (
            <div className={`map-luther ${reducedMotion ? '' : 'bob'}`} style={{ left: pct(spotStone.x), top: pct(spotStone.y) }} aria-hidden="true">
              <Character id="luther" pose="key" size="100%" />
            </div>
          )}
        </div>
      </div>

      <footer className="map-bottom">
        <PillButton tone="green" className="entry" onClick={() => openTrack('språk')} aria-label={`Bokstaver${languageNext ? `: ${languageNext.title}` : ''}`}>
          <span className="entry-glyph">
            <GlyphText text="a" height={56} label="" weight={12} />
          </span>
          <span className="entry-text">Bokstaver</span>
        </PillButton>
        <PillButton tone="blue" className="entry" onClick={() => openTrack('tall')} aria-label={`Tall${numbersNext ? `: ${numbersNext.title}` : ''}`}>
          <span className="entry-glyph">
            <GlyphText text="3" height={56} label="" weight={12} />
          </span>
          <span className="entry-text">Tall</span>
        </PillButton>
        <div className="parent-corner">
          <HoldButton label="Voksne" onDone={() => go({ name: 'parent' })} />
        </div>
      </footer>
    </div>
  );
}
