import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { checkBackup, listRecordings, loadPacks, loadState, makeBackup, putRecording, restoreBackup, savePacks, saveState, deleteRecording } from './db';
import { newSave } from '../engine/state';
import ekstra from '../../public/eksempelpakker/ekstra-lydjakt.json';
import type { ContentPack } from '../content/types';

describe('lokal lagring og sikkerhetskopi', () => {
  it('lagrer og leser fremdrift, tegninger og pakker', async () => {
    const s = newSave();
    s.completedLevels.H1 = { firstAt: 'x', lastAt: 'x', times: 1, firstWithHelp: true };
    s.creations.push({ id: 'skilt-1', kind: 'skilt', word: 'sol', strokes: [{ tool: 'pen', points: [{ x: 0.1, y: 0.2 }, { x: 0.5, y: 0.6 }] }], aspect: 0.58, createdAt: 'x' });
    await saveState(s, true);
    await savePacks([ekstra as ContentPack]);
    const back = await loadState();
    expect(back.completedLevels.H1.firstWithHelp).toBe(true);
    expect(back.creations[0].strokes[0].points[1]).toEqual({ x: 0.5, y: 0.6 });
    expect((await loadPacks()).map((p) => p.packId)).toEqual(['ekstra-lydjakt']);
  });

  it('tar sikkerhetskopi med opptak og gjenoppretter alt', async () => {
    const s = await loadState();
    await putRecording({ cueId: 'lyd-s', blob: new Blob([new Uint8Array([1, 2, 3, 250])], { type: 'audio/mp4' }), mime: 'audio/mp4', createdAt: 'x', source: 'opptak' });
    const backup = JSON.parse(JSON.stringify(await makeBackup(s)));
    expect(backup.recordings[0].dataUrl.startsWith('data:audio/mp4;base64,')).toBe(true);

    // Alt slettes, så gjenopprettes det fra filen.
    await saveState(newSave(), true);
    await savePacks([]);
    await deleteRecording('lyd-s');
    expect((await loadState()).completedLevels.H1).toBeUndefined();

    const checked = checkBackup(backup);
    expect(checked.ok).toBe(true);
    if (!checked.ok) return;
    await restoreBackup(checked.backup);
    const after = await loadState();
    expect(after.completedLevels.H1).toBeDefined();
    expect(after.creations[0].word).toBe('sol');
    expect((await loadPacks()).length).toBe(1);
    const recs = await listRecordings();
    expect(recs.map((r) => r.cueId)).toEqual(['lyd-s']);
    expect(new Uint8Array(await recs[0].blob.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3, 250]));
  });

  it('avviser filer som ikke er sikkerhetskopier', () => {
    expect(checkBackup({ hei: 1 }).ok).toBe(false);
    expect(checkBackup({ kind: 'noellas-dyrehage-sikkerhetskopi', backupVersion: 7, state: {} })).toMatchObject({ ok: false });
  });
});
