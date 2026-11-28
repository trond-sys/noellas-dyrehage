import type { ComponentType } from 'react';
import type { TaskType } from '../content/types';
import type { TaskProps } from './types';
import { CaseTask, ChooseTask, FirstSoundTask, GapTask, SoundTask, VisTask } from './LetterTasks';
import { AssembleTask, BlendTask, SentenceTask } from './WordTasks';
import { ChangeTask, CompareTask, CountTask, GiveTask, Group10Task, OrderTask, SplitTask } from './NumberTasks';
import { CopyTask, CreateTask, FreewriteTask, TraceTask } from './WritingTasks';

/** Én visning per oppgavetype. Ingen oppgavespesifikke regler her, bare data fra innholdet. */
export const TASK_VIEWS: Record<TaskType, ComponentType<TaskProps>> = {
  sound: SoundTask,
  first: FirstSoundTask,
  vis: VisTask,
  case: CaseTask,
  choose: ChooseTask,
  gap: GapTask,
  blend: BlendTask,
  assemble: AssembleTask,
  sentence: SentenceTask,
  trace: TraceTask,
  copy: CopyTask,
  freewrite: FreewriteTask,
  create: CreateTask,
  count: CountTask,
  give: GiveTask,
  compare: CompareTask,
  order: OrderTask,
  change: ChangeTask,
  group10: Group10Task,
  split: SplitTask,
};
