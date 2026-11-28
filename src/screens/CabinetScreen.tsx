import { useState } from 'react';
import { useStore } from '../app/store';
import { RoundButton } from '../ui/Buttons';
import { Sticker, LevelScene } from '../art/Scene';
import { CeremonyView, MedalArt, TrophyArt } from './Ceremony';
import type { Ceremony } from '../engine/state';
import { medalProgress } from '../engine/progress';
import { PillButton } from '../ui/Buttons';
import { Icon } from '../ui/icons';

/** Premieskapet: medaljer, pokaler og klistremerker. Alt kan spilles av igjen. */
export function CabinetScreen() {
  const { lib, state, go, reducedMotion } = useStore();
  const [show, setShow] = useState<Ceremony | null>(null);
  const [scene, setScene] = useState<string | null>(null);
  const sceneLevel = scene ? lib.levelById.get(scene) : undefined;

  return (
    <div className="screen cabinet-screen">
      <header className="task-top">
        <RoundButton icon="hjem" label="Til kartet" onClick={() => go({ name: 'map' })} />
        <h1 className="level-title">Premieskapet</h1>
        <span />
      </header>

      <section className="shelf trophies" aria-label="Pokaler">
        {lib.areas.map((a) => {
          const finale = lib.levels.find((l) => l.areaId === a.id && l.trophyId);
          const id = finale?.trophyId ?? '';
          const has = Boolean(state.rewards.trophies[id]);
          return (
            <button key={a.id} type="button" className={`prize ${has ? 'is-earned' : ''}`} disabled={!has} aria-label={has ? `${a.trophy}. Se feiringen.` : `${a.trophy}, ikke vunnet ennå`} onClick={() => setShow({ kind: 'trophy', id })}>
              <TrophyArt size="100%" dim={!has} />
            </button>
          );
        })}
      </section>

      <section className="shelf medals" aria-label="Medaljer">
        {lib.medals.map((m) => {
          const has = Boolean(state.rewards.medals[m.id]);
          const prog = medalProgress(lib, state, m.id);
          return (
            <button
              key={m.id}
              type="button"
              className={`prize ${has ? 'is-earned' : ''}`}
              disabled={!has}
              aria-label={has ? `${m.title}. Se feiringen.` : `${m.title}, ${Math.min(prog.stimuli, 3)} av 3 eksempler`}
              onClick={() => setShow({ kind: 'medal', id: m.id })}
            >
              <MedalArt id={m.id} size="100%" dim={!has} />
              {!has && (
                <span className="medal-pips" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <i key={i} className={i < Math.min(prog.stimuli, 3) ? 'on' : ''} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </section>

      <section className="stickers" aria-label="Klistremerker">
        {lib.areas.map((a) => (
          <div key={a.id} className="sticker-row" role="group" aria-label={a.title}>
            {a.levelIds.map((id) => {
              const l = lib.levelById.get(id);
              if (!l) return null;
              const has = Boolean(state.rewards.stickers[id]);
              return (
                <button key={id} type="button" className="sticker-btn" disabled={!has} aria-label={has ? `${l.sticker}. Se scenen igjen.` : `${l.sticker}, ikke fått ennå`} onClick={() => setScene(id)}>
                  <Sticker levelId={id} areaId={a.id} size="100%" faded={!has} />
                </button>
              );
            })}
          </div>
        ))}
      </section>

      {show && <CeremonyView c={show} replay onClose={() => setShow(null)} />}
      {sceneLevel && (
        <div className="ceremony" role="dialog" aria-modal="true" aria-label={sceneLevel.sticker}>
          <LevelScene levelId={sceneLevel.id} areaId={sceneLevel.areaId} description={sceneLevel.animation} reducedMotion={reducedMotion} />
          <div className="ceremony-actions">
            <PillButton tone="green" onClick={() => setScene(null)} aria-label="Lukk">
              <Icon name="hake" size={36} />
            </PillButton>
          </div>
        </div>
      )}
    </div>
  );
}
