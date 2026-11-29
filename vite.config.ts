/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';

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

/**
 * Bare i utvikling: tar imot opptak fra studioet i voksendelen og legger dem rett i
 * src/lyd/, så de blir en del av appen ved neste bygg. GET /__lyd/liste viser hva som ligger der.
 */
function recordingInboxPlugin(): Plugin {
  const dir = new URL('./src/lyd/', import.meta.url);
  const EXT: Record<string, string> = { 'audio/mp4': 'm4a', 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav' };
  const ID = /^[a-z0-9æøå-]+$/;
  return {
    name: 'noella-opptak',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__lyd', (req, res) => {
        const url = (req.url ?? '').replace(/^\/+/, '').split('?')[0];
        if (req.method === 'GET' && url === 'liste') {
          const files = readdirSync(dir).filter((f) => /\.(mp3|m4a|webm|ogg|wav)$/i.test(f));
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify(files.map((f) => f.replace(/\.[^.]+$/, ''))));
          return;
        }
        if (req.method !== 'POST' || !ID.test(url)) {
          res.statusCode = 400;
          res.end('Ugyldig lyd-ID');
          return;
        }
        const mime = (req.headers['content-type'] ?? '').split(';')[0];
        const ext = EXT[mime] ?? 'webm';
        const chunks: Buffer[] = [];
        req.on('data', (c: Buffer) => chunks.push(c));
        req.on('end', () => {
          const body = Buffer.concat(chunks);
          if (body.length < 500) {
            res.statusCode = 400;
            res.end('Tomt opptak');
            return;
          }
          for (const old of Object.values(EXT)) {
            const p = new URL(`${url}.${old}`, dir);
            if (old !== ext && existsSync(p)) unlinkSync(p);
          }
          writeFileSync(new URL(`${url}.${ext}`, dir), body);
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ ok: true, file: `${url}.${ext}`, bytes: body.length }));
        });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), offlinePlugin(), recordingInboxPlugin()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  // Med dev.pfx (lag den med scripts/lag-sertifikat.ps1) kjører utviklingsserveren på HTTPS, som iPad krever for mikrofon.
  server: {
    port: 5180,
    https: existsSync(new URL('./dev.pfx', import.meta.url)) ? { pfx: readFileSync(new URL('./dev.pfx', import.meta.url)), passphrase: 'dyrehagen' } : undefined,
    // Nye opptak i src/lyd skal ikke laste siden på nytt midt i en innspilling. De er med ved neste start eller bygg.
    watch: { ignored: ['**/src/lyd/**'] },
  },
  test: { environment: 'node' },
});
