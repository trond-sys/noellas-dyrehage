import type { ReactNode } from 'react';
import { Character, AREA_CHARACTER, type CharacterId } from './characters';
import { ObjectArt, type ObjectKind } from './objects';
import { WordPicture } from './pictures';
import { C } from './palette';
import { assetUrl } from './assets';

/**
 * Avslutningsscener. Hver nivå har sin figur, sin rekvisitt og sin bevegelse,
 * satt sammen fra et lite sett bevegelser. Med redusert bevegelse vises
 * sluttbildet stille.
 */
type Motion = 'wiggle' | 'bounce' | 'spin' | 'peek' | 'tumble' | 'grow' | 'march' | 'juggle' | 'float' | 'fall' | 'flip' | 'shiver' | 'roll';
type Prop =
  | { obj: ObjectKind; n?: number }
  | { word: string }
  | { custom: 'paw' | 'sprout' | 'key' | 'bubble' | 'crown' | 'book' | 'plane' | 'fish' | 'duck' | 'sign' | 'bark' | 'ruler' | 'cage' | 'cake' | 'glasses' | 'ribbon' | 'feathers' };

interface SceneDef {
  who: CharacterId;
  motion: Motion;
  prop?: Prop;
  propMotion?: Motion;
}

const SCENES: Record<string, SceneDef> = {
  H1: { who: 'luther', motion: 'wiggle', prop: { custom: 'bark' }, propMotion: 'peek' },
  H2: { who: 'luther', motion: 'tumble', prop: { custom: 'paw' }, propMotion: 'grow' },
  H3: { who: 'luther', motion: 'shiver', prop: { custom: 'feathers' }, propMotion: 'float' },
  H4: { who: 'mina', motion: 'spin', prop: { obj: 'kjeks', n: 3 }, propMotion: 'bounce' },
  H5: { who: 'luther', motion: 'bounce', prop: { custom: 'sprout' }, propMotion: 'grow' },
  HF: { who: 'luther', motion: 'march', prop: { custom: 'key' }, propMotion: 'fall' },
  D1: { who: 'mina', motion: 'peek', prop: { obj: 'konvolutt' }, propMotion: 'bounce' },
  D2: { who: 'mina', motion: 'wiggle', prop: { obj: 'teppe' }, propMotion: 'float' },
  D3: { who: 'mina', motion: 'shiver', prop: { word: 'is' }, propMotion: 'bounce' },
  D4: { who: 'mina', motion: 'bounce', prop: { obj: 'brev' }, propMotion: 'float' },
  D5: { who: 'mina', motion: 'roll', prop: { word: 'bil' }, propMotion: 'march' },
  DF: { who: 'mina', motion: 'peek', prop: { obj: 'teppe', n: 3 }, propMotion: 'roll' },
  M1: { who: 'bongo', motion: 'bounce', prop: { obj: 'banan' }, propMotion: 'peek' },
  M2: { who: 'bongo', motion: 'tumble', prop: { obj: 'kopp' }, propMotion: 'bounce' },
  M3: { who: 'bongo', motion: 'peek', prop: { custom: 'glasses' }, propMotion: 'fall' },
  M4: { who: 'bongo', motion: 'wiggle', prop: { custom: 'ruler' }, propMotion: 'spin' },
  M5: { who: 'bongo', motion: 'juggle', prop: { obj: 'bolle', n: 3 }, propMotion: 'juggle' },
  MF: { who: 'bongo', motion: 'march', prop: { custom: 'ribbon' }, propMotion: 'float' },
  K1: { who: 'selma', motion: 'wiggle', prop: { obj: 'konvolutt' }, propMotion: 'float' },
  K2: { who: 'selma', motion: 'bounce', prop: { custom: 'duck' }, propMotion: 'peek' },
  K3: { who: 'selma', motion: 'tumble', prop: { custom: 'fish' }, propMotion: 'bounce' },
  K4: { who: 'mina', motion: 'grow', prop: { obj: 'pute', n: 4 }, propMotion: 'grow' },
  K5: { who: 'selma', motion: 'shiver', prop: { obj: 'kloss', n: 2 }, propMotion: 'bounce' },
  KF: { who: 'selma', motion: 'bounce', prop: { custom: 'bubble' }, propMotion: 'float' },
  S1: { who: 'ulla', motion: 'bounce', prop: { custom: 'sign' }, propMotion: 'peek' },
  S2: { who: 'ulla', motion: 'shiver', prop: { custom: 'feathers' }, propMotion: 'float' },
  S3: { who: 'ulla', motion: 'flip', prop: { custom: 'sign' }, propMotion: 'flip' },
  S4: { who: 'ulla', motion: 'wiggle', prop: { obj: 'kongle', n: 4 }, propMotion: 'roll' },
  S5: { who: 'ulla', motion: 'bounce', prop: { obj: 'kongle', n: 3 }, propMotion: 'bounce' },
  SF: { who: 'ulla', motion: 'spin', prop: { obj: 'lykt', n: 3 }, propMotion: 'grow' },
  P1: { who: 'luther', motion: 'wiggle', prop: { custom: 'plane' }, propMotion: 'march' },
  P2: { who: 'luther', motion: 'bounce', prop: { custom: 'crown' }, propMotion: 'fall' },
  P3: { who: 'luther', motion: 'peek', prop: { custom: 'book' }, propMotion: 'grow' },
  P4: { who: 'luther', motion: 'spin', prop: { custom: 'ribbon' }, propMotion: 'spin' },
  P5: { who: 'bongo', motion: 'tumble', prop: { custom: 'cage' }, propMotion: 'bounce' },
  PF: { who: 'bongo', motion: 'juggle', prop: { custom: 'cake' }, propMotion: 'peek' },
};

const S = { stroke: C.line, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function CustomProp({ kind }: { kind: string }): ReactNode {
  const art: Record<string, ReactNode> = {
    bark: (
      <>
        <path d="M10,20 Q10,8 24,8 H76 Q90,8 90,20 V54 Q90,66 76,66 H40 L24,84 L28,66 H24 Q10,66 10,54 Z" fill={C.white} {...S} />
        <g transform="translate(50,38)" fill={C.line}>
          <ellipse cx="0" cy="6" rx="9" ry="7" />
          <circle cx="-10" cy="-6" r="4" />
          <circle cx="-3" cy="-11" r="4" />
          <circle cx="5" cy="-11" r="4" />
          <circle cx="11" cy="-6" r="4" />
        </g>
      </>
    ),
    paw: (
      <g fill={C.blue}>
        <ellipse cx="50" cy="60" rx="20" ry="16" />
        <circle cx="26" cy="36" r="9" />
        <circle cx="42" cy="26" r="9" />
        <circle cx="60" cy="26" r="9" />
        <circle cx="75" cy="36" r="9" />
      </g>
    ),
    sprout: (
      <>
        <path d="M50,90 V44" {...S} />
        <path d="M50,56 C30,56 22,40 24,30 C40,30 50,40 50,56 Z" fill={C.green} {...S} />
        <path d="M50,48 C70,48 78,32 76,22 C60,22 50,32 50,48 Z" fill={C.greenLight} {...S} />
        <path d="M30,92 H70 L66,72 H34 Z" fill={C.rustLight} {...S} />
      </>
    ),
    key: (
      <>
        <circle cx="30" cy="50" r="18" fill={C.gold} {...S} />
        <circle cx="30" cy="50" r="7" fill={C.paper} {...S} strokeWidth={3} />
        <path d="M48,50 H90 M78,50 V64 M88,50 V60" {...S} strokeWidth={8} stroke={C.line} />
        <path d="M48,50 H90 M78,50 V64 M88,50 V60" stroke={C.gold} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    bubble: (
      <>
        <circle cx="50" cy="50" r="34" fill={C.sky} fillOpacity="0.5" {...S} strokeWidth={3} />
        <path d="M32,36 Q38,26 50,26" fill="none" stroke={C.white} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
    crown: (
      <>
        <path d="M14,70 L20,30 L38,50 L50,22 L62,50 L80,30 L86,70 Z" fill={C.gold} {...S} />
        <circle cx="50" cy="16" r="8" fill="none" {...S} />
      </>
    ),
    book: (
      <>
        <path d="M50,24 Q32,14 10,18 V80 Q32,76 50,86 Q68,76 90,80 V18 Q68,14 50,24 Z" fill={C.cream} {...S} />
        <path d="M50,24 V86" {...S} />
        <circle cx="30" cy="44" r="8" fill={C.coral} />
        <path d="M60,40 H80 M60,52 H76" stroke={C.blue} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    plane: <path d="M10,54 L90,20 L60,84 L48,60 Z M48,60 L90,20" fill={C.white} {...S} />,
    fish: (
      <>
        <path d="M18,50 C34,26 66,28 78,50 C66,72 34,74 18,50 Z" fill={C.coral} {...S} />
        <path d="M78,50 L94,36 V64 Z" fill={C.coral} {...S} />
        <circle cx="34" cy="46" r="3.5" fill={C.black} />
      </>
    ),
    duck: (
      <>
        <path d="M20,60 C20,44 36,40 52,44 C52,26 76,24 78,40 L92,44 L78,50 C80,70 62,82 44,80 C30,80 20,72 20,60 Z" fill={C.gold} {...S} />
        <circle cx="66" cy="36" r="3" fill={C.black} />
      </>
    ),
    sign: (
      <>
        <rect x="14" y="20" width="72" height="40" rx="6" fill={C.wood} {...S} />
        <path d="M50,60 V92" {...S} strokeWidth={8} />
        <path d="M28,40 H72" stroke={C.cream} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
    ruler: (
      <>
        <rect x="4" y="40" width="92" height="20" rx="3" fill={C.mustard} {...S} />
        <path d="M16,40 V50 M28,40 V48 M40,40 V50 M52,40 V48 M64,40 V50 M76,40 V48 M88,40 V50" stroke={C.line} strokeWidth="2.5" />
      </>
    ),
    cage: (
      <>
        <path d="M20,86 V44 Q20,14 50,14 Q80,14 80,44 V86 Z" fill="none" {...S} />
        <path d="M35,86 V20 M50,86 V14 M65,86 V20" stroke={C.line} strokeWidth="3" />
        <path d="M14,86 H86" {...S} strokeWidth={6} />
      </>
    ),
    cake: (
      <>
        <rect x="16" y="48" width="68" height="38" rx="6" fill={C.pink} {...S} />
        <path d="M16,58 q11,10 22,0 q11,10 22,0 q12,10 24,0" fill={C.white} {...S} strokeWidth={3} />
        <path d="M50,48 V34" {...S} strokeWidth={3} />
        <path d="M50,20 C56,28 54,34 50,34 C46,34 44,28 50,20 Z" fill={C.mustard} {...S} strokeWidth={2.5} />
      </>
    ),
    glasses: (
      <>
        <circle cx="30" cy="50" r="16" fill={C.sky} fillOpacity="0.6" {...S} />
        <circle cx="70" cy="50" r="16" fill={C.sky} fillOpacity="0.6" {...S} />
        <path d="M46,50 H54" {...S} />
      </>
    ),
    ribbon: <path d="M6,30 C30,10 40,70 60,46 C76,28 84,64 96,50" fill="none" stroke={C.line} strokeWidth="14" strokeLinecap="round" />,
    feathers: (
      <>
        <path d="M30,80 C20,50 36,24 52,18 C54,44 46,66 30,80 Z" fill={C.wood} {...S} strokeWidth={3} />
        <path d="M66,84 C56,60 64,38 80,30 C84,52 78,72 66,84 Z" fill={C.tanLight} {...S} strokeWidth={3} />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      {art[kind]}
    </svg>
  );
}

function PropArt({ prop }: { prop: Prop }) {
  if ('obj' in prop) {
    return (
      <div className="prop-group">
        {Array.from({ length: prop.n ?? 1 }, (_, i) => (
          <span key={i} className="prop-item" style={{ ['--i' as string]: i }}>
            <ObjectArt kind={prop.obj} size="100%" />
          </span>
        ))}
      </div>
    );
  }
  if ('word' in prop) return <WordPicture word={prop.word} size="100%" label="" />;
  return <CustomProp kind={prop.custom} />;
}

export function sceneFor(levelId: string, areaId: string): SceneDef {
  return SCENES[levelId] ?? { who: AREA_CHARACTER[areaId] ?? 'luther', motion: 'bounce', prop: { custom: 'sprout' }, propMotion: 'grow' };
}

export function LevelScene({ levelId, areaId, description, reducedMotion, playKey = 0 }: { levelId: string; areaId: string; description: string; reducedMotion: boolean; playKey?: number }) {
  const def = sceneFor(levelId, areaId);
  return (
    <figure key={playKey} className={`level-scene ${reducedMotion ? 'is-still' : ''}`} aria-label={description}>
      <div className={`scene-ground`} aria-hidden="true" />
      <div className={`scene-character m-${def.motion}`}>
        <Character id={def.who} size="100%" withKey={def.who === 'luther' && levelId === 'HF'} />
      </div>
      {def.prop && (
        <div className={`scene-prop m-${def.propMotion ?? 'bounce'}`}>
          <PropArt prop={def.prop} />
        </div>
      )}
    </figure>
  );
}

/** Klistremerke: en rund lapp med figuren fra området. */
export function Sticker({ levelId, areaId, size = 120, faded }: { levelId: string; areaId: string; size?: number | string; faded?: boolean }) {
  const def = sceneFor(levelId, areaId);
  const frame = assetUrl('klistremerke-ramme');
  return (
    <div className={`sticker ${faded ? 'is-faded' : ''} ${frame ? 'is-painted' : ''}`} style={{ width: size, height: size }} aria-hidden="true">
      {frame && <img src={frame} className="illu sticker-frame" alt="" draggable={false} />}
      <div className="sticker-face">
        <Character id={def.who} size="78%" />
      </div>
      {def.prop && (
        <div className="sticker-prop">
          <PropArt prop={def.prop} />
        </div>
      )}
    </div>
  );
}
