import type { Task } from '../content/types';

/** Lagringsformatets versjon. Øk og legg til en migrering i migrate() ved endringer. */
export const SAVE_FORMAT_VERSION = 2;

/** 0 = ingen hjelp, 1 = hint, 2 = demonstrasjon, 3 = gjort sammen (fasit vist). */
export type HelpLevel = 0 | 1 | 2 | 3;

export interface Stroke {
  /** Punkter i normaliserte koordinater 0–1 innenfor skrivefeltet. */
  points: { x: number; y: number; p?: number }[];
  tool: 'finger' | 'pen' | 'mus';
  color?: string;
}

export interface TaskResult {
  taskId: string;
  baseTaskId: string;
  firstCorrect: boolean;
  help: HelpLevel;
  /** Høre tallet i kortmodus, eller ordet som lydhint, teller som hjelp. */
  usedAnswerAudio: boolean;
  adultAssisted: boolean;
  completedAt: string;
}

export interface AttemptRecord {
  levelId: string;
  taskId: string;
  type: Task['type'];
  skill: string;
  stimulusKey: string;
  assessment: Task['assessment'];
  firstCorrect: boolean;
  help: HelpLevel;
  usedAnswerAudio: boolean;
  preview: boolean;
  at: string;
}

export interface Session {
  levelId: string;
  mode: 'story' | 'variant' | 'single';
  seed: number;
  /** Oppgavene slik de ble lagt ut, med fast rekkefølge på svaralternativer. */
  tasks: Task[];
  index: number;
  results: TaskResult[];
  stage: 'intro' | 'tasks' | 'scene' | 'done';
  startedAt: string;
  /** Streker i oppgaven som pågår, så de overlever omlasting. */
  draft?: { taskId: string; strokes: Stroke[] };
  /** Delvis utført handling i oppgaven som pågår (flyttede ting, plasserte brikker). */
  taskState?: { taskId: string; data: unknown };
  preview?: boolean;
}

export interface Creation {
  id: string;
  kind: 'skilt' | 'bokforside' | 'bokside' | 'festskilt' | 'fritt';
  levelId?: string;
  taskId?: string;
  word: string;
  strokes: Stroke[];
  /** Feltets høyde/bredde, så tegningen kan vises i andre størrelser uten å bli strukket. */
  aspect: number;
  createdAt: string;
}

export interface WritingSample {
  id: string;
  taskId: string;
  levelId: string;
  target: string;
  strokes: Stroke[];
  aspect: number;
  createdAt: string;
}

export interface Placement {
  itemId: string;
  x: number;
  y: number;
}

export interface Ceremony {
  kind: 'sticker' | 'medal' | 'trophy';
  id: string;
}

export interface Settings {
  sound: boolean;
  speech: boolean;
  voiceURI?: string;
  reducedMotion: 'system' | 'on' | 'off';
  childName: string;
  nameDistractors: string[];
}

export interface SaveState {
  formatVersion: number;
  createdAt: string;
  updatedAt: string;
  settings: Settings;
  completedLevels: Record<string, { firstAt: string; lastAt: string; times: number; firstWithHelp: boolean }>;
  attempts: AttemptRecord[];
  rewards: {
    stickers: Record<string, string>;
    medals: Record<string, string>;
    trophies: Record<string, string>;
  };
  pendingCeremonies: Ceremony[];
  activeSession: Session | null;
  /** Bokstaver barnet har utforsket i alfabetverkstedet. */
  exploredLetters: string[];
  park: { placements: Placement[] };
  creations: Creation[];
  bookPageIds: string[];
  writing: WritingSample[];
  offlineMissionsDone: string[];
  /** Pakkene og versjonene fremdriften ble lagret med. */
  contentSeen: Record<string, string>;
}

export function now(): string {
  return new Date().toISOString();
}

export function defaultSettings(): Settings {
  return { sound: true, speech: true, reducedMotion: 'system', childName: 'Noella', nameDistractors: ['Luther', 'Mamma'] };
}

export function newSave(): SaveState {
  const t = now();
  return {
    formatVersion: SAVE_FORMAT_VERSION,
    createdAt: t,
    updatedAt: t,
    settings: defaultSettings(),
    completedLevels: {},
    attempts: [],
    rewards: { stickers: {}, medals: {}, trophies: {} },
    pendingCeremonies: [],
    activeSession: null,
    exploredLetters: [],
    park: { placements: [] },
    creations: [],
    bookPageIds: [],
    writing: [],
    offlineMissionsDone: [],
    contentSeen: {},
  };
}

/**
 * Oppgraderer lagrede data fra eldre formater. Ingen felt fjernes; nye felt får
 * standardverdier. Ukjente felt fra nyere utgaver beholdes som de er.
 */
export function migrate(raw: unknown): SaveState {
  if (!raw || typeof raw !== 'object') return newSave();
  const s = { ...(raw as Record<string, unknown>) } as Record<string, unknown> & Partial<SaveState>;
  const v = typeof s.formatVersion === 'number' ? s.formatVersion : 1;
  const base = newSave();

  if (v < 2) {
    // Format 1 hadde navn i egen profil og ingen samling av skrivearbeid.
    const profile = (s as { profile?: { name?: string } }).profile;
    s.settings = { ...base.settings, ...(s.settings ?? {}), childName: profile?.name ?? s.settings?.childName ?? 'Noella' };
    delete (s as { profile?: unknown }).profile;
    s.writing = s.writing ?? [];
  }

  const merged: SaveState = {
    ...base,
    ...s,
    settings: { ...base.settings, ...(s.settings ?? {}) },
    rewards: {
      stickers: { ...(s.rewards?.stickers ?? {}) },
      medals: { ...(s.rewards?.medals ?? {}) },
      trophies: { ...(s.rewards?.trophies ?? {}) },
    },
    park: { placements: [...(s.park?.placements ?? [])] },
    formatVersion: SAVE_FORMAT_VERSION,
  };
  return merged;
}
