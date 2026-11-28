// Typer for innholdspakker. Grunnpakken og utvidelser bruker samme format.

export const TASK_TYPES = [
  'sound', 'first', 'vis', 'case', 'choose', 'trace', 'copy', 'freewrite', 'blend', 'assemble',
  'gap', 'sentence', 'give', 'count', 'compare', 'order', 'change', 'group10', 'split', 'create',
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export type Track = 'språk' | 'tall' | 'finale';
export type Assessment = 'independent_response' | 'completion_only';

export interface TaskAudio {
  promptCueId?: string;
  stimulusCueId?: string;
  fullWordCueAfterResponse?: string;
  sentenceCueAfterResponse?: string;
}

/** Parametere for alle oppgavetyper. Hvilke felt som kreves, avhenger av type (se validate.ts). */
export interface TaskParams {
  letter?: string;
  options?: (string | number)[];
  contextWord?: string;
  model?: string;
  target?: string;
  guide?: 'wide' | 'narrow' | 'visible_model' | 'optional_model';
  pathRef?: string;
  answer?: string | number | number[];
  word?: string;
  pattern?: string;
  tiles?: (string | number)[];
  responseMode?: 'repeat_to_adult';
  sentence?: string;
  targets?: number[];
  available?: number;
  object?: string;
  numberDisplay?: 'card';
  count?: number;
  groups?: number[];
  relation?: 'most' | 'fewest' | 'equal';
  initial?: number;
  delta?: number;
  tens?: number;
  ones?: number;
  total?: number;
  artifact?: string;
  wordSuggestions?: string[];
}

export interface Task {
  id: string;
  type: TaskType;
  skill: string;
  prompt: string;
  params: TaskParams;
  assessment: Assessment;
  audio?: TaskAudio;
}

export interface Level {
  id: string;
  areaId: string;
  track: Track;
  title: string;
  goal: string;
  intro: string;
  animation: string;
  sticker: string;
  tasks: Task[];
  requiresCompleted?: string[];
  showWhenAnyCompleted?: string[];
  trophyRequiresAllCompleted?: string[];
  trophyId?: string;
}

export interface Area {
  id: string;
  title: string;
  character: string;
  story: string;
  decoration: string;
  trophy: string;
  levelIds: string[];
}

export interface Medal {
  id: string;
  title: string;
  eligibleSkills: string[];
  scene: string;
}

export interface AlphabetEntry {
  letter: string;
  uppercase: string;
  example: string;
  introOrder: number;
  exampleCueId: string;
  isolatedCueId: string | null;
  fullWordOnly: boolean;
  variants: string[];
}

export interface ProgressRules {
  sessionSuggestedTasks: number;
  medalDistinctStimuli: number;
  medalDistinctLevels: number;
  requiresFirstResponseWithoutAnswerHint: boolean;
  awardEachRewardOnlyOnce: boolean;
  repetitionAffectsUnlocks: boolean;
  trophyRequiresFinaleCompletion: boolean;
  finishWithHelpPermitted: boolean;
}

export interface NumericBank {
  areaId: string;
  range: [number, number];
  types: TaskType[];
}

/** En utvidelse kan legge ekstra varianter til et nivå som finnes fra før. */
export interface ExtraTask {
  levelId: string;
  task: Task;
}

/** Lyd som følger med pakken, lagret som data-URL. */
export interface PackMedia {
  id: string;
  kind: 'audio';
  mime: string;
  dataUrl: string;
}

export interface ContentPack {
  schemaVersion: number;
  packId: string;
  contentVersion: string;
  locale: string;
  title: string;
  /** Utvidelser peker på pakken de bygger på. Grunnpakken har ikke dette feltet. */
  extends?: string;
  areas?: Area[];
  levels?: Level[];
  extraTasks?: ExtraTask[];
  medals?: Medal[];
  progressRules?: ProgressRules;
  supportText?: Record<string, string>;
  activityTypes?: Record<string, string>;
  alphabet?: AlphabetEntry[];
  vocabularyGroups?: Record<string, string[]>;
  wordPictures?: Record<string, string>;
  actionScenes?: Record<string, string>;
  handwriting?: { digitTargets: number[]; guides: Record<string, number> };
  replay?: { numericBanks: NumericBank[]; letterSelection?: string; wordSelection?: string; variation?: string };
  media?: PackMedia[];
}

/** Ferdig sammenslått innhold fra grunnpakke og aktive utvidelser. */
export interface Library {
  packs: { packId: string; contentVersion: string; title: string }[];
  areas: Area[];
  levels: Level[];
  levelById: Map<string, Level>;
  areaById: Map<string, Area>;
  extraTasks: Map<string, Task[]>;
  medals: Medal[];
  rules: ProgressRules;
  supportText: Record<string, string>;
  alphabet: AlphabetEntry[];
  wordPictures: Record<string, string>;
  actionScenes: Record<string, string>;
  numericBanks: NumericBank[];
  vocabularyGroups: Record<string, string[]>;
  media: Map<string, PackMedia>;
}
