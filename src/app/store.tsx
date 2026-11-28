import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ContentPack, Library } from '../content/types';
import { BASE_PACK, buildLibrary } from '../content/library';
import { validatePack } from '../content/validate';
import { newSave, now, type SaveState } from '../engine/state';
import { flushState, loadPacks, loadState, saveState } from '../storage/db';
import { buildCueRegistry, loadRecordings, setAudioSettings, type Cue } from '../audio/audio';

export type Screen =
  | { name: 'map' }
  | { name: 'level' }
  | { name: 'cabinet' }
  | { name: 'park' }
  | { name: 'book' }
  | { name: 'freeplay' }
  | { name: 'alphabet'; char?: string }
  | { name: 'parent' };

interface Store {
  lib: Library;
  packs: ContentPack[];
  state: SaveState;
  update: (fn: (s: SaveState) => SaveState, immediate?: boolean) => void;
  replaceState: (s: SaveState) => void;
  screen: Screen;
  go: (s: Screen) => void;
  cues: Map<string, Cue>;
  reducedMotion: boolean;
  reloadPacks: (packs: ContentPack[]) => void;
  recordingsVersion: number;
  refreshRecordings: () => Promise<void>;
  packErrors: string[];
}

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('Store mangler');
  return s;
}

function usePrefersReducedMotion() {
  const [v, setV] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setV(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return v;
}

/** Aktiverer bare pakker som fortsatt er gyldige. En ugyldig pakke stopper ikke resten. */
function activePacks(stored: ContentPack[]): { packs: ContentPack[]; errors: string[] } {
  const ok: ContentPack[] = [];
  const errors: string[] = [];
  for (const p of stored) {
    const r = validatePack(p, { activePacks: [BASE_PACK, ...ok] });
    if (r.ok) ok.push(p);
    else errors.push(`«${p.title ?? p.packId}» ble ikke lastet: ${r.errors[0]}`);
  }
  return { packs: ok, errors };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SaveState | null>(null);
  const [packs, setPacks] = useState<ContentPack[]>([]);
  const [packErrors, setPackErrors] = useState<string[]>([]);
  const [screen, setScreen] = useState<Screen>({ name: 'map' });
  const [recordingsVersion, setRecordingsVersion] = useState(0);
  const systemReduced = usePrefersReducedMotion();
  const stateRef = useRef<SaveState | null>(null);

  const lib = useMemo(() => buildLibrary(BASE_PACK, packs), [packs]);
  const cues = useMemo(() => buildCueRegistry(lib), [lib]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [s, stored] = await Promise.all([loadState(), loadPacks()]);
      if (cancelled) return;
      const { packs: ok, errors } = activePacks(stored);
      setPacks(ok);
      setPackErrors(errors);
      const seen = { ...s.contentSeen };
      for (const p of [BASE_PACK, ...ok]) seen[p.packId] = p.contentVersion;
      // Et besøk som var ferdig spilt (scene eller slutt) eller bare en forhåndsvisning, gjenopptas ikke.
      const sess = s.activeSession;
      const finished = sess && (sess.stage === 'scene' || sess.stage === 'done' || sess.preview);
      const loaded = { ...s, contentSeen: seen, activeSession: finished ? null : sess };
      stateRef.current = loaded;
      setState(loaded);
      if (loaded.activeSession && loaded.activeSession.stage !== 'done' && !loaded.activeSession.preview) setScreen({ name: 'map' });
    })();
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flushState();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
    };
  }, []);

  useEffect(() => {
    void loadRecordings(lib).then(() => setRecordingsVersion((v) => v + 1));
  }, [lib]);

  useEffect(() => {
    if (state) setAudioSettings(state.settings);
  }, [state?.settings]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = useCallback((fn: (s: SaveState) => SaveState, immediate = false) => {
    const cur = stateRef.current ?? newSave();
    const next = { ...fn(cur), updatedAt: now() };
    stateRef.current = next;
    setState(next);
    void saveState(next, immediate);
  }, []);

  const replaceState = useCallback((s: SaveState) => {
    stateRef.current = s;
    setState(s);
  }, []);

  const reloadPacks = useCallback((p: ContentPack[]) => {
    const { packs: ok, errors } = activePacks(p);
    setPacks(ok);
    setPackErrors(errors);
  }, []);

  const refreshRecordings = useCallback(async () => {
    await loadRecordings(lib);
    setRecordingsVersion((v) => v + 1);
  }, [lib]);

  const go = useCallback((s: Screen) => {
    setScreen(s);
    window.scrollTo({ top: 0 });
  }, []);

  if (!state) return <div className="loading" aria-busy="true" />;

  const reducedMotion = state.settings.reducedMotion === 'on' || (state.settings.reducedMotion === 'system' && systemReduced);

  return (
    <Ctx.Provider value={{ lib, packs, state, update, replaceState, screen, go, cues, reducedMotion, reloadPacks, recordingsVersion, refreshRecordings, packErrors }}>
      {children}
    </Ctx.Provider>
  );
}
