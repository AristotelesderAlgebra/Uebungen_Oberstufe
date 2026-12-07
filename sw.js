// Service Worker: speichert die App auf dem Gerät, damit sie offline läuft.
// Bei einer neuen Version die Nummer erhöhen.
const CACHE = 'mathe-oberstufe-v1';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Erst aus dem Speicher antworten (schnell + offline), im Hintergrund aktualisieren.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const fromNet = fetch(req).then(async resp => {
    if (resp && resp.ok) { const c = await caches.open(CACHE); await c.put(req, resp.clone()); }
    return resp;
  }).catch(() => null);
  e.waitUntil(fromNet);
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit =>
    hit || fromNet.then(resp => resp || caches.match('./index.html'))));
});
