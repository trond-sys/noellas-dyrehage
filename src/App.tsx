import { useEffect } from 'react';
import { useStore, StoreProvider } from './app/store';
import { MapScreen } from './screens/MapScreen';
import { LevelScreen, openLevelState } from './screens/LevelScreen';
import { CabinetScreen } from './screens/CabinetScreen';
import { ParkScreen } from './screens/ParkScreen';
import { FreeplayScreen } from './screens/FreeplayScreen';
import { ParentScreen } from './screens/ParentScreen';
import { Ceremonies } from './screens/Ceremony';

function useDevJump() {
  const { go, update, lib } = useStore();
  useEffect(() => {
    // Bare i utviklingsmodus: ?niva=H4&oppgave=2 åpner en oppgave i forhåndsvisning, uten å lagre fremdrift.
    if (!import.meta.env.DEV) return;
    const q = new URLSearchParams(location.search);
    const ceremony = q.get('seremoni');
    if (ceremony) {
      const kind = ceremony.startsWith('pokal') ? 'trophy' : 'medal';
      update((s) => ({ ...s, pendingCeremonies: [{ kind, id: ceremony }, ...s.pendingCeremonies.filter((c) => c.id !== ceremony)] }));
      return;
    }
    const id = q.get('niva');
    if (!id || !lib.levelById.has(id)) return;
    const index = Number(q.get('oppgave') ?? 0);
    update((s) => {
      const opened = openLevelState(lib, { ...s, activeSession: null }, id, q.get('ekte') !== '1');
      const steg = (q.get('steg') ?? 'tasks') as 'intro' | 'tasks' | 'scene' | 'done';
      return { ...opened, activeSession: { ...opened.activeSession!, stage: steg, index: Math.min(index, opened.activeSession!.tasks.length - 1) } };
    });
    go({ name: 'level' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

function Screens() {
  const { screen, go, update, lib, reducedMotion } = useStore();
  useDevJump();
  const openLevel = (id: string) => {
    update((s) => openLevelState(lib, s, id), true);
    go({ name: 'level' });
  };
  let body;
  switch (screen.name) {
    case 'level':
      body = <LevelScreen onExit={(to) => go({ name: to })} onOpenLevel={openLevel} />;
      break;
    case 'cabinet':
      body = <CabinetScreen />;
      break;
    case 'park':
      body = <ParkScreen />;
      break;
    case 'freeplay':
      body = <FreeplayScreen />;
      break;
    case 'alphabet':
      body = <FreeplayScreen initial={screen.char ?? 'a'} />;
      break;
    case 'parent':
      body = <ParentScreen onPreview={() => go({ name: 'level' })} />;
      break;
    default:
      body = (
        <>
          <MapScreen onOpenLevel={openLevel} />
          <Ceremonies />
        </>
      );
  }
  return <div className={`app ${reducedMotion ? 'reduced-motion' : 'motion-on'}`}>{body}</div>;
}

export default function App() {
  return (
    <StoreProvider>
      <Screens />
    </StoreProvider>
  );
}
