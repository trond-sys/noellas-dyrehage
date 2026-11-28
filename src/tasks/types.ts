import type { Level, Task } from '../content/types';
import type { HelpLevel, Stroke } from '../engine/state';

export interface TaskOutput {
  strokes?: Stroke[];
  aspect?: number;
  word?: string;
}

/** Det hver oppgavevisning får. Vurdering, hjelp og lagring styres utenfor visningen. */
export interface TaskProps {
  task: Task;
  level: Level;
  help: HelpLevel;
  /** Et svar fra barnet. Første svar avgjør om det var selvstendig riktig. */
  respond: (correct: boolean) => void;
  /** Oppgaven er ferdig (for oppgaver som bare krever gjennomføring). */
  complete: (out?: TaskOutput) => void;
  /** Barnet ba om å høre fasiten (tallet på kortet, ordet som lydhint). */
  useAnswerAudio: () => void;
  /** En voksen sa lyden eller ordet fordi opptaket mangler. */
  markAdult: () => void;
  /** Delvis utført arbeid som skal overleve omlasting. */
  saved: unknown;
  save: (data: unknown) => void;
  solved: boolean;
  reducedMotion: boolean;
}
