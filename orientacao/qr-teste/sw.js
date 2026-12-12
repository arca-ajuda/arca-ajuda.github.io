/* Orientação QR · service worker: guarda a app para funcionar sem rede.
   Ao mudar ficheiros, aumenta o número da versão em V. */
const V = 'ori-qr-teste-1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png?v=t1', './icon-180.png?v=t1', './icon-maskable-512.png?v=t1', './logo-home.png?v=22', './logo-arca.png?v=2', './logo-head.png?v=27', './fundo.jpg?v=1', './icon-512.png?v=t1'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'ori-fotos').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method === 'GET' && r.url.includes('/storage/v1/object/public/pontos/')) {
    e.respondWith(caches.open('ori-fotos').then(c => c.match(r).then(h => h || fetch(r).then(res => { c.put(r, res.clone()); return res; }))));
    return;
  }
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-store' }).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => {
      if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => hit || caches.match('./index.html'));
    return hit || net;
  }));
});
