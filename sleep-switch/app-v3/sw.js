// Offline cache: the app works without internet once opened.
// Pages: network first, skipping the phone's page cache (so updates arrive at once), cache when offline. Other files: cache first.
const C = 'sleep-switch-v20-test';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon2-192.png', 'icon2-512.png', 'icon2-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const put = r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; };
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(put).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(put)));
});
