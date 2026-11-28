import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import './styles.css';
import App from './App';
import { markInteraction } from './audio/audio';

// Nettlesere spiller ikke lyd før brukeren har trykket. Første trykk åpner for lyd.
window.addEventListener('pointerdown', () => markInteraction(), { once: true, capture: true });
window.addEventListener('keydown', () => markInteraction(), { once: true, capture: true });

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Uten service worker virker appen fortsatt, bare ikke uten nett.
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
