import type { ContentPack } from '../content/types';
import { migrate, newSave, type SaveState } from '../engine/state';

/**
 * Lokal lagring i IndexedDB. Alt blir på enheten: fremdrift, tegninger, skilt,
 * egne opptak og importerte pakker. Ingenting sendes noe sted.
 */
const DB_NAME = 'noellas-dyrehage';
const DB_VERSION = 1;

export interface Recording {
  cueId: string;
  blob: Blob;
  mime: string;
  createdAt: string;
  source: 'opptak' | 'fil';
}

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('recordings')) db.createObjectStore('recordings', { keyPath: 'cueId' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const s = t.objectStore(store);
        const req = fn(s);
        let value: T;
        if (req) req.onsuccess = () => (value = req.result);
        t.oncomplete = () => resolve(value);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      }),
  );
}

export async function loadState(): Promise<SaveState> {
  try {
    const raw = await tx<unknown>('kv', 'readonly', (s) => s.get('state'));
    return raw ? migrate(raw) : newSave();
  } catch {
    return newSave();
  }
}

let pending: SaveState | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

/** Lagrer løpende. Flere endringer rett etter hverandre slås sammen. */
export function saveState(s: SaveState, immediate = false): Promise<void> {
  pending = s;
  if (timer) clearTimeout(timer);
  const run = async () => {
    timer = null;
    const v = pending;
    pending = null;
    if (v) await tx('kv', 'readwrite', (st) => st.put(v, 'state'));
  };
  if (immediate) return run();
  timer = setTimeout(run, 250);
  return Promise.resolve();
}

/** Skriver ut det som venter, for eksempel når appen legges i bakgrunnen. */
export function flushState(): Promise<void> {
  if (!pending) return Promise.resolve();
  return saveState(pending, true);
}

export async function loadPacks(): Promise<ContentPack[]> {
  try {
    return ((await tx<ContentPack[]>('kv', 'readonly', (s) => s.get('packs'))) ?? []) as ContentPack[];
  } catch {
    return [];
  }
}

export function savePacks(packs: ContentPack[]): Promise<void> {
  return tx('kv', 'readwrite', (s) => s.put(packs, 'packs')).then(() => undefined);
}

export function putRecording(r: Recording): Promise<void> {
  return tx('recordings', 'readwrite', (s) => s.put(r)).then(() => undefined);
}

export function deleteRecording(cueId: string): Promise<void> {
  return tx('recordings', 'readwrite', (s) => s.delete(cueId)).then(() => undefined);
}

export function listRecordings(): Promise<Recording[]> {
  return tx<Recording[]>('recordings', 'readonly', (s) => s.getAll());
}

// ---------- Sikkerhetskopi ----------

export interface Backup {
  kind: 'noellas-dyrehage-sikkerhetskopi';
  backupVersion: 1;
  createdAt: string;
  state: SaveState;
  packs: ContentPack[];
  recordings: { cueId: string; mime: string; createdAt: string; source: Recording['source']; dataUrl: string }[];
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:${blob.type || 'application/octet-stream'};base64,${btoa(bin)}`;
}

export function dataUrlToBlob(url: string): Blob {
  const [head, data] = url.split(',');
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? 'application/octet-stream';
  const bin = atob(data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export async function makeBackup(state: SaveState): Promise<Backup> {
  const recs = await listRecordings();
  return {
    kind: 'noellas-dyrehage-sikkerhetskopi',
    backupVersion: 1,
    createdAt: new Date().toISOString(),
    state,
    packs: await loadPacks(),
    recordings: await Promise.all(
      recs.map(async (r) => ({ cueId: r.cueId, mime: r.mime, createdAt: r.createdAt, source: r.source, dataUrl: await blobToDataUrl(r.blob) })),
    ),
  };
}

/** Sjekker en sikkerhetskopi uten å endre noe. */
export function checkBackup(raw: unknown): { ok: true; backup: Backup } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Filen er ikke en sikkerhetskopi.' };
  const b = raw as Partial<Backup>;
  if (b.kind !== 'noellas-dyrehage-sikkerhetskopi') return { ok: false, error: 'Filen er ikke en sikkerhetskopi fra denne appen.' };
  if (b.backupVersion !== 1) return { ok: false, error: `Sikkerhetskopien har versjon ${String(b.backupVersion)}, som denne utgaven ikke kan lese.` };
  if (!b.state || typeof b.state !== 'object') return { ok: false, error: 'Sikkerhetskopien mangler fremdrift.' };
  return { ok: true, backup: b as Backup };
}

/** Gjenoppretter alt fra en kontrollert sikkerhetskopi. */
export async function restoreBackup(b: Backup): Promise<SaveState> {
  const state = migrate(b.state);
  await saveState(state, true);
  await savePacks(b.packs ?? []);
  const existing = await listRecordings();
  for (const r of existing) await deleteRecording(r.cueId);
  for (const r of b.recordings ?? []) {
    await putRecording({ cueId: r.cueId, mime: r.mime, createdAt: r.createdAt, source: r.source, blob: dataUrlToBlob(r.dataUrl) });
  }
  return state;
}
