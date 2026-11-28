/* Service worker for Noella og den tullete dyrehagen. Lages ved bygging. */
const VERSJON = '__VERSJON__';
const FILER = __FILER__;
const CACHE = 'noella-' + VERSJON;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILER)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('noella-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Prøv nettet først for selve siden, slik at nye versjoner kommer fram. Faller tilbake på lagret side.
    event.respondWith(
      fetch(req).then((res) => {
        const kopi = res.clone();
        caches.open(CACHE).then((c) => c.put('./', kopi));
        return res;
      }).catch(() => caches.match('./', { ignoreSearch: true, ignoreVary: true })),
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(req)),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'versjon') event.source && event.source.postMessage({ type: 'versjon', versjon: VERSJON });
});
