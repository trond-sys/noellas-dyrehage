import type { Task } from './types';

/**
 * Fasitnøkkel for en oppgave. Samme fasit med ny plassering av svaralternativer gir
 * samme nøkkel. Brukes både til medaljebevis (ulike eksempler) og til å oppdage at
 * en oppdatert pakke har endret fasit uten å bytte ID.
 */
export function answerKey(task: Task): string {
  const p = task.params;
  switch (task.type) {
    case 'sound':
      return `${p.letter}${p.contextWord ? '@' + p.contextWord : ''}`;
    case 'vis':
      return `${p.letter}`;
    case 'case':
      return `${p.model}`;
    case 'first':
    case 'gap':
      return `${p.word}:${p.letter}${p.pattern ? ':' + p.pattern : ''}`;
    case 'choose':
    case 'sentence':
      return `${p.answer}`;
    case 'blend':
    case 'assemble':
      return `${p.word}`;
    case 'trace':
    case 'copy':
    case 'freewrite':
      return `${p.target}`;
    case 'give':
      return (p.targets ?? []).join('+');
    case 'count':
      return `${p.count}`;
    case 'compare':
      return `${[...(p.groups ?? [])].sort((a, b) => a - b).join('/')}:${p.relation}`;
    case 'order':
      return (Array.isArray(p.answer) ? p.answer : []).join(',');
    case 'change':
      return `${p.initial}${(p.delta ?? 0) >= 0 ? '+' : ''}${p.delta}`;
    case 'group10':
      return `${p.answer}`;
    case 'split':
      return `${p.initial}/${p.total}`;
    case 'create':
      return `${p.artifact}`;
  }
}

/** Nøkkelen som teller som «ett eksempel» i en ferdighetsfamilie. */
export function stimulusKey(task: Task): string {
  return `${task.type}:${answerKey(task)}`;
}

/** Riktig bokstav i en stor/liten-oppgave er motsatt form av modellen. */
export function caseAnswer(model: string): string {
  const lower = model.toLocaleLowerCase('nb-NO');
  return lower === model ? model.toLocaleUpperCase('nb-NO') : lower;
}

/** Riktig svar i en valgoppgave, uansett type. Gir undefined for oppgaver uten valg. */
export function correctOption(task: Task): string | number | undefined {
  const p = task.params;
  switch (task.type) {
    case 'sound':
    case 'first':
    case 'vis':
    case 'gap':
      return p.letter;
    case 'case':
      return caseAnswer(p.model ?? '');
    case 'choose':
    case 'sentence':
      return p.answer as string;
    case 'blend':
      return p.word;
    case 'count':
      return p.count;
    case 'change':
    case 'split':
    case 'group10':
      return p.answer as number;
    default:
      return undefined;
  }
}
