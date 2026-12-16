const CACHE = 'radios-pt-v9';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => { const old = keys.filter(k => k !== CACHE); return Promise.all(old.map(k => caches.delete(k))).then(() => old.length); })
      .then(n => self.clients.claim().then(() => n))
      .then(n => n ? self.clients.matchAll({ type: 'window' }) : [])
      .then(cs => cs.forEach(c => { try { c.navigate(c.url); } catch (e) {} }))
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Só guarda em cache os ficheiros da própria app; streams e APIs vão sempre à rede.
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(url.href, { cache: 'no-cache' })
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
