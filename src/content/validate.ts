import { TASK_TYPES, type ContentPack, type Level, type Task } from './types';
import { answerKey, caseAnswer } from './keys';
import { canWrite } from '../writing/glyphs';

export const SUPPORTED_SCHEMA_VERSIONS = [1];
export const BASE_PACK_ID = 'noellas-dyrehage-grunnspill';

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  summary: { areas: number; levels: number; tasks: number; extraTasks: number; media: number };
}

interface Context {
  /** Pakker som allerede er aktive (grunnpakken og andre utvidelser). */
  activePacks: ContentPack[];
  /** Forrige versjon av samme pakke, hvis den finnes. Brukes til ID-kontroll ved oppdatering. */
  previousVersion?: ContentPack;
}

const SEMVER = /^\d+\.\d+\.\d+$/;
const ID = /^[A-Za-z0-9æøåÆØÅ_-]+$/;
const CUE = /^[a-z0-9æøå-]+$/;

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const nonNegInt = (v: unknown): v is number => isInt(v) && v >= 0;

function sameMultiset<T>(a: T[], b: T[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].map(String).sort();
  const sb = [...b].map(String).sort();
  return sa.every((v, i) => v === sb[i]);
}

function containsAll(pool: string[], need: string[]): boolean {
  const left = [...pool];
  for (const n of need) {
    const i = left.indexOf(n);
    if (i < 0) return false;
    left.splice(i, 1);
  }
  return true;
}

/** Kontrollerer feltene for én oppgave. Gir norske feilmeldinger som en voksen kan forstå. */
export function validateTask(task: Task, where: string): string[] {
  const e: string[] = [];
  const at = `${where} (${task.id ?? 'uten ID'})`;
  if (!task || typeof task !== 'object') return [`${where}: oppgaven er ikke et objekt.`];
  if (typeof task.id !== 'string' || !ID.test(task.id)) e.push(`${at}: oppgaven mangler gyldig ID.`);
  if (!TASK_TYPES.includes(task.type)) {
    e.push(`${at}: ukjent oppgavetype «${String(task.type)}». Gyldige typer er ${TASK_TYPES.join(', ')}.`);
    return e;
  }
  if (typeof task.skill !== 'string' || !task.skill) e.push(`${at}: ferdighet (skill) mangler.`);
  if (typeof task.prompt !== 'string' || !task.prompt) e.push(`${at}: instruksjonstekst (prompt) mangler.`);
  if (task.assessment !== 'independent_response' && task.assessment !== 'completion_only') {
    e.push(`${at}: vurdering må være independent_response eller completion_only.`);
  }
  const p = task.params;
  if (!p || typeof p !== 'object') {
    e.push(`${at}: params mangler.`);
    return e;
  }
  const opts = Array.isArray(p.options) ? p.options : undefined;
  const needOpts = (answer: unknown, label: string) => {
    if (!opts || opts.length < 1) e.push(`${at}: svaralternativer (options) mangler.`);
    else if (!opts.some((o) => o === answer)) e.push(`${at}: ${label} «${String(answer)}» finnes ikke blant svaralternativene.`);
    else if (new Set(opts.map(String)).size !== opts.length) e.push(`${at}: samme svaralternativ står to ganger.`);
  };
  const needWritable = (text: unknown, label: string) => {
    if (typeof text !== 'string' || !text) e.push(`${at}: ${label} mangler.`);
    else if (!canWrite(text)) e.push(`${at}: ${label} «${text}» har tegn appen ikke kan tegne.`);
  };

  switch (task.type) {
    case 'sound':
    case 'vis':
      needWritable(p.letter, 'bokstav');
      needOpts(p.letter, 'bokstaven');
      break;
    case 'first':
      needWritable(p.word, 'ord');
      needWritable(p.letter, 'bokstav');
      if (typeof p.word === 'string' && typeof p.letter === 'string' && !p.word.startsWith(p.letter)) {
        e.push(`${at}: «${p.word}» begynner ikke med «${p.letter}».`);
      }
      needOpts(p.letter, 'bokstaven');
      break;
    case 'case':
      needWritable(p.model, 'modellbokstav');
      if (typeof p.model === 'string') needOpts(caseAnswer(p.model), 'motsatt form');
      break;
    case 'choose':
      needOpts(p.answer, 'svaret');
      break;
    case 'trace':
    case 'copy':
    case 'freewrite':
      needWritable(p.target, 'mål for skriving');
      if (!['wide', 'narrow', 'visible_model', 'optional_model'].includes(p.guide ?? '')) {
        e.push(`${at}: skrivestøtte (guide) må være wide, narrow, visible_model eller optional_model.`);
      }
      break;
    case 'blend':
      needWritable(p.word, 'ord');
      if (p.responseMode !== 'repeat_to_adult') needOpts(p.word, 'ordet');
      break;
    case 'assemble':
      needWritable(p.word, 'ord');
      if (!Array.isArray(p.tiles) || !containsAll(p.tiles.map(String), [...(p.word ?? '')])) {
        e.push(`${at}: brikkene dekker ikke alle bokstavene i «${p.word}».`);
      }
      break;
    case 'gap': {
      needWritable(p.word, 'ord');
      needOpts(p.letter, 'bokstaven');
      const pat = p.pattern ?? '';
      if ((pat.match(/_/g) ?? []).length !== 1) e.push(`${at}: mønsteret må ha nøyaktig én tom plass (_).`);
      else if (pat.replace('_', p.letter ?? '') !== p.word) e.push(`${at}: mønsteret «${pat}» med «${p.letter}» blir ikke «${p.word}».`);
      break;
    }
    case 'sentence':
      needWritable(p.sentence, 'setning');
      needOpts(p.answer, 'handlingen');
      break;
    case 'give':
      if (!Array.isArray(p.targets) || p.targets.length < 1 || !p.targets.every(nonNegInt)) e.push(`${at}: targets må være en liste med hele tall.`);
      else if (!nonNegInt(p.available) || p.available < p.targets.reduce((a, b) => a + b, 0)) e.push(`${at}: det er ikke nok ting (available) til alle mottakerne.`);
      break;
    case 'count':
      if (!nonNegInt(p.count)) e.push(`${at}: count må være et helt tall.`);
      needOpts(p.count, 'antallet');
      break;
    case 'compare': {
      const g = p.groups;
      if (!Array.isArray(g) || g.length !== 2 || !g.every(nonNegInt)) e.push(`${at}: groups må ha to hele tall.`);
      else if (p.relation === 'equal' && g[0] !== g[1]) e.push(`${at}: «like mange» krever like store grupper.`);
      else if ((p.relation === 'most' || p.relation === 'fewest') && g[0] === g[1]) e.push(`${at}: gruppene er like store, så det finnes ingen ${p.relation === 'most' ? 'flest' : 'færrest'}.`);
      else if (!['most', 'fewest', 'equal'].includes(p.relation ?? '')) e.push(`${at}: relation må være most, fewest eller equal.`);
      break;
    }
    case 'order': {
      const a = p.answer;
      if (!Array.isArray(a) || !a.every(nonNegInt)) e.push(`${at}: answer må være en liste med tall.`);
      else if (!Array.isArray(p.tiles) || !sameMultiset(a, p.tiles)) e.push(`${at}: brikkene stemmer ikke med fasiten.`);
      else if (a.some((v, i) => i > 0 && v < a[i - 1])) e.push(`${at}: fasiten står ikke fra minst til størst.`);
      break;
    }
    case 'change':
      if (!nonNegInt(p.initial) || !isInt(p.delta) || !nonNegInt(p.answer)) e.push(`${at}: initial, delta og answer må være hele tall.`);
      else if (p.initial + p.delta !== p.answer) e.push(`${at}: ${p.initial} ${p.delta >= 0 ? '+' : '−'} ${Math.abs(p.delta)} blir ikke ${p.answer}.`);
      break;
    case 'group10':
      if (!nonNegInt(p.tens) || !nonNegInt(p.ones) || !nonNegInt(p.answer)) e.push(`${at}: tens, ones og answer må være hele tall.`);
      else if (p.tens * 10 + p.ones !== p.answer) e.push(`${at}: ${p.tens} tiere og ${p.ones} enere blir ikke ${p.answer}.`);
      else if (p.ones > 9) e.push(`${at}: det kan ikke være mer enn ni løse enere.`);
      break;
    case 'split':
      if (!nonNegInt(p.total) || !nonNegInt(p.initial) || !nonNegInt(p.answer)) e.push(`${at}: total, initial og answer må være hele tall.`);
      else if (p.initial + p.answer !== p.total) e.push(`${at}: ${p.initial} og ${p.answer} blir ikke ${p.total}.`);
      break;
    case 'create':
      if (typeof p.artifact !== 'string' || !p.artifact) e.push(`${at}: artifact mangler.`);
      break;
  }

  if (task.audio) {
    for (const [k, v] of Object.entries(task.audio)) {
      if (typeof v !== 'string' || !CUE.test(v)) e.push(`${at}: lydreferansen ${k} «${String(v)}» har ugyldig format.`);
    }
  }
  return e;
}

function allLevels(packs: ContentPack[]): Level[] {
  return packs.flatMap((p) => p.levels ?? []);
}

/**
 * Validerer en innholdspakke før den aktiveres. Ingenting i pakken tas i bruk
 * hvis resultatet har feil.
 */
export function validatePack(input: unknown, ctx: Context = { activePacks: [] }): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const summary = { areas: 0, levels: 0, tasks: 0, extraTasks: 0, media: 0 };
  const fail = (msg: string): ValidationResult => ({ ok: false, errors: [...errors, msg], warnings, summary });

  if (!input || typeof input !== 'object' || Array.isArray(input)) return fail('Filen er ikke en innholdspakke (fant ikke et JSON-objekt).');
  const pack = input as ContentPack;

  if (!SUPPORTED_SCHEMA_VERSIONS.includes(pack.schemaVersion)) {
    return fail(`Pakken bruker skjemaversjon ${String(pack.schemaVersion)}. Denne utgaven av appen kan lese versjon ${SUPPORTED_SCHEMA_VERSIONS.join(', ')}.`);
  }
  if (typeof pack.packId !== 'string' || !ID.test(pack.packId)) errors.push('Pakken mangler gyldig packId.');
  if (typeof pack.contentVersion !== 'string' || !SEMVER.test(pack.contentVersion)) errors.push('contentVersion må ha formen 1.0.0.');
  if (typeof pack.title !== 'string' || !pack.title) errors.push('Pakken mangler tittel.');
  if (pack.locale && pack.locale !== 'nb-NO') warnings.push(`Pakken er merket ${pack.locale}. Appen er laget for nb-NO.`);

  const isBase = !pack.extends;
  if (!isBase) {
    const parent = ctx.activePacks.find((p) => p.packId === pack.extends);
    if (!parent) errors.push(`Pakken bygger på «${pack.extends}», men den pakken er ikke aktiv.`);
  }

  // Pakker som er aktive, bortsett fra eldre utgaver av denne.
  const others = ctx.activePacks.filter((p) => p.packId !== pack.packId);
  const otherLevelIds = new Set(allLevels(others).map((l) => l.id));
  const otherTaskIds = new Set(allLevels(others).flatMap((l) => l.tasks.map((t) => t.id)));
  for (const o of others) for (const x of o.extraTasks ?? []) otherTaskIds.add(x.task.id);
  const otherAreaIds = new Set(others.flatMap((p) => p.areas ?? []).map((a) => a.id));

  const areas = Array.isArray(pack.areas) ? pack.areas : [];
  const levels = Array.isArray(pack.levels) ? pack.levels : [];
  const extras = Array.isArray(pack.extraTasks) ? pack.extraTasks : [];
  summary.areas = areas.length;
  summary.levels = levels.length;
  summary.extraTasks = extras.length;
  summary.media = pack.media?.length ?? 0;

  if (isBase && (areas.length === 0 || levels.length === 0)) errors.push('Grunnpakken må ha områder og nivåer.');
  if (!isBase && areas.length === 0 && levels.length === 0 && extras.length === 0) errors.push('Utvidelsen inneholder ingen områder, nivåer eller oppgaver.');

  const areaIds = new Set<string>();
  for (const a of areas) {
    if (!a?.id || !ID.test(a.id)) errors.push('Et område mangler gyldig ID.');
    else if (areaIds.has(a.id) || otherAreaIds.has(a.id)) errors.push(`Område-ID «${a.id}» er brukt før.`);
    else areaIds.add(a.id);
    if (!a?.title) errors.push(`Område ${a?.id}: tittel mangler.`);
  }
  const knownAreas = new Set([...areaIds, ...otherAreaIds]);

  const levelIds = new Set<string>();
  const taskIds = new Set<string>();
  for (const l of levels) {
    if (!l?.id || !ID.test(l.id)) {
      errors.push('Et nivå mangler gyldig ID.');
      continue;
    }
    if (levelIds.has(l.id) || otherLevelIds.has(l.id)) errors.push(`Nivå-ID «${l.id}» er brukt før.`);
    levelIds.add(l.id);
  }
  const knownLevels = new Set([...levelIds, ...otherLevelIds]);

  for (const l of levels) {
    if (!l?.id) continue;
    const where = `Nivå ${l.id}`;
    if (!knownAreas.has(l.areaId)) errors.push(`${where}: området «${l.areaId}» finnes ikke.`);
    if (!['språk', 'tall', 'finale'].includes(l.track)) errors.push(`${where}: spor må være språk, tall eller finale.`);
    for (const f of ['title', 'intro', 'sticker'] as const) if (!l[f]) errors.push(`${where}: ${f} mangler.`);
    if (!Array.isArray(l.tasks) || l.tasks.length === 0) errors.push(`${where}: nivået har ingen oppgaver.`);
    for (const ref of [...(l.requiresCompleted ?? []), ...(l.showWhenAnyCompleted ?? []), ...(l.trophyRequiresAllCompleted ?? [])]) {
      if (!knownLevels.has(ref)) errors.push(`${where}: krever nivået «${ref}», som ikke finnes.`);
      if (ref === l.id) errors.push(`${where}: nivået kan ikke kreve seg selv.`);
    }
    if (l.track === 'finale' && !l.showWhenAnyCompleted?.length) errors.push(`${where}: finalen må si når den blir synlig (showWhenAnyCompleted).`);
    if (l.trophyId && !l.trophyRequiresAllCompleted?.length) errors.push(`${where}: pokalen mangler krav (trophyRequiresAllCompleted).`);
    for (const t of l.tasks ?? []) {
      summary.tasks++;
      if (t?.id && (taskIds.has(t.id) || otherTaskIds.has(t.id))) errors.push(`${where}: oppgave-ID «${t.id}» er brukt før.`);
      if (t?.id) taskIds.add(t.id);
      errors.push(...validateTask(t, where));
    }
  }

  for (const x of extras) {
    const where = `Ekstraoppgave til ${x?.levelId}`;
    if (!x?.levelId || !knownLevels.has(x.levelId)) errors.push(`${where}: nivået finnes ikke.`);
    if (!x?.task) {
      errors.push(`${where}: oppgaven mangler.`);
      continue;
    }
    if (x.task.id && (taskIds.has(x.task.id) || otherTaskIds.has(x.task.id))) errors.push(`${where}: oppgave-ID «${x.task.id}» er brukt før.`);
    if (x.task.id) taskIds.add(x.task.id);
    errors.push(...validateTask(x.task, where));
  }

  for (const a of areas) {
    for (const id of a.levelIds ?? []) if (!knownLevels.has(id)) errors.push(`Område ${a.id}: nivået «${id}» finnes ikke.`);
  }

  // Låsekjeder må kunne åpnes: ingen sirkler i krav.
  const all = [...allLevels(others), ...levels];
  const byId = new Map(all.map((l) => [l.id, l]));
  const visiting = new Set<string>();
  const done = new Set<string>();
  const visit = (id: string, path: string[]): void => {
    if (done.has(id)) return;
    if (visiting.has(id)) {
      errors.push(`Nivåene krever hverandre i ring: ${[...path, id].join(' → ')}.`);
      return;
    }
    visiting.add(id);
    for (const r of byId.get(id)?.requiresCompleted ?? []) visit(r, [...path, id]);
    visiting.delete(id);
    done.add(id);
  };
  for (const l of levels) if (l?.id) visit(l.id, []);
  if (isBase && !levels.some((l) => (l.requiresCompleted ?? []).length === 0 && l.track !== 'finale')) {
    errors.push('Ingen nivåer er åpne fra start.');
  }

  // Lydfiler i pakken.
  const mediaIds = new Set<string>();
  for (const m of pack.media ?? []) {
    if (!m?.id || !CUE.test(m.id)) errors.push('En lydfil mangler gyldig ID.');
    else if (mediaIds.has(m.id)) errors.push(`Lydfilen «${m.id}» står to ganger.`);
    else mediaIds.add(m.id);
    if (m?.kind !== 'audio' || typeof m.dataUrl !== 'string' || !m.dataUrl.startsWith('data:audio/')) {
      errors.push(`Lydfilen «${m?.id}» er ikke en gyldig lyd (forventet data:audio/...).`);
    }
  }

  // Samme ID med ny fasit er ikke lov ved oppdatering. Ny fasit eller nytt læringsmål skal få ny ID.
  if (ctx.previousVersion) {
    const prev = ctx.previousVersion;
    const prevTasks = new Map<string, Task>();
    for (const l of prev.levels ?? []) for (const t of l.tasks) prevTasks.set(t.id, t);
    for (const x of prev.extraTasks ?? []) prevTasks.set(x.task.id, x.task);
    const newTasks = [...levels.flatMap((l) => l.tasks ?? []), ...extras.map((x) => x.task)];
    for (const t of newTasks) {
      const old = t?.id ? prevTasks.get(t.id) : undefined;
      if (!old) continue;
      if (old.type !== t.type || old.skill !== t.skill || answerKey(old) !== answerKey(t)) {
        errors.push(`Oppgave ${t.id} har fått ny fasit eller nytt læringsmål. Gi den en ny ID.`);
      }
    }
    if (compareVersions(pack.contentVersion, prev.contentVersion) <= 0) {
      errors.push(`Versjon ${pack.contentVersion} er ikke nyere enn den som er i bruk (${prev.contentVersion}).`);
    }
  }

  return { ok: errors.length === 0, errors, warnings, summary };
}

export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
  return 0;
}
