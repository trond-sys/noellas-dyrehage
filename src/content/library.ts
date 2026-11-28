import type { Area, ContentPack, Library, Level, Task } from './types';
import basePackJson from './Noellas_dyrehage_spillinnhold.json';

export const BASE_PACK = basePackJson as unknown as ContentPack;

/** Slår sammen grunnpakken og aktive utvidelser til ett bibliotek. */
export function buildLibrary(base: ContentPack, extensions: ContentPack[] = []): Library {
  const areas: Area[] = (base.areas ?? []).map((a) => ({ ...a, levelIds: [...a.levelIds] }));
  const levels: Level[] = [...(base.levels ?? [])];
  const extraTasks = new Map<string, Task[]>();
  const media = new Map((base.media ?? []).map((m) => [m.id, m]));

  for (const ext of extensions) {
    for (const a of ext.areas ?? []) areas.push({ ...a, levelIds: [...a.levelIds] });
    for (const l of ext.levels ?? []) {
      levels.push(l);
      const area = areas.find((a) => a.id === l.areaId);
      if (area && !area.levelIds.includes(l.id)) area.levelIds.push(l.id);
    }
    for (const x of ext.extraTasks ?? []) {
      const list = extraTasks.get(x.levelId) ?? [];
      list.push(x.task);
      extraTasks.set(x.levelId, list);
    }
    for (const m of ext.media ?? []) media.set(m.id, m);
  }

  return {
    packs: [base, ...extensions].map((p) => ({ packId: p.packId, contentVersion: p.contentVersion, title: p.title })),
    areas,
    levels,
    levelById: new Map(levels.map((l) => [l.id, l])),
    areaById: new Map(areas.map((a) => [a.id, a])),
    extraTasks,
    medals: base.medals ?? [],
    rules: base.progressRules!,
    supportText: base.supportText ?? {},
    alphabet: base.alphabet ?? [],
    wordPictures: base.wordPictures ?? {},
    actionScenes: base.actionScenes ?? {},
    numericBanks: base.replay?.numericBanks ?? [],
    vocabularyGroups: base.vocabularyGroups ?? {},
    media,
  };
}

/** Alle oppgaver i grunninnholdet (uten ekstra varianter). */
export function allTasks(lib: Library): Task[] {
  return lib.levels.flatMap((l) => l.tasks);
}
