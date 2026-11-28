/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/**
 * Lager service worker-en ved bygging. Den får hele listen over filer i
 * bygget, slik at appen virker uten nett etter første komplette innlasting.
 */
function offlinePlugin(): Plugin {
  return {
    name: 'noella-offline',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const publicFiles = ['manifest.webmanifest', 'icons/ikon-192.png', 'icons/ikon-512.png', 'icons/apple-touch-icon.png', 'eksempelpakker/ekstra-lydjakt.json', 'eksempelpakker/ugyldig-pakke.json'];
      const precache = ['./', ...files, ...publicFiles].map((f) => (f === './' ? f : './' + f));
      const version = `${pkg.version}-${Date.now()}`;
      const sw = readFileSync(new URL('./src/sw-mal.js', import.meta.url), 'utf8')
        .replace('__VERSJON__', version)
        .replace('__FILER__', JSON.stringify(precache));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), offlinePlugin()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  // Med dev.pfx (lag den med scripts/lag-sertifikat.ps1) kjører utviklingsserveren på HTTPS, som iPad krever for mikrofon.
  server: { port: 5180, https: existsSync(new URL('./dev.pfx', import.meta.url)) ? { pfx: readFileSync(new URL('./dev.pfx', import.meta.url)), passphrase: 'dyrehagen' } : undefined },
  test: { environment: 'node' },
});
