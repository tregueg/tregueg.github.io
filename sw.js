// TREGU site service worker: lets the site install as an app and open without internet.
// The page itself is always fetched fresh first (so updates show at once); the cached copy is only for offline.
// Product photos are served from cache and refreshed in the background. Other sites (Google form, scripts) are never touched.
const V = 'tregu-v2';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(['/', '/manifest.webmanifest', '/icon-192.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(u.pathname, copy)); }   // each page under its own address
      return res;
    }).catch(() => caches.match(u.pathname).then(hit => hit || caches.match('/'))));
    return;
  }
  if (u.pathname.startsWith('/img/') || /\.(png|jpg|webmanifest)$/.test(u.pathname)) {
    e.respondWith(caches.open(V).then(c => c.match(r).then(hit => {
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});
