// FELT service worker: makes the game installable and repeat visits fast.
// - The page itself is always fetched fresh (so updates land at once); the saved copy is only used offline.
// - three.js, images and the content-hashed casino.js?v=... never change for a given URL, so they come from the cache.
// - Socket.IO and the API are never touched.
// bump C whenever a file under /vendor or /img is replaced in place (e.g. a three.js upgrade)
const C = 'felt-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['/vendor/three.module.min.js', '/img/icon-192.png']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/socket.io') || u.pathname.startsWith('/api')) return;
  const immutable = u.pathname.startsWith('/vendor/') || u.pathname.startsWith('/img/') || (u.pathname === '/casino.js' && u.searchParams.has('v'));
  if (immutable) {
    e.respondWith(caches.open(C).then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
    return;
  }
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { if (res.ok) caches.open(C).then(c => c.put('/', res.clone())); return res; })
      .catch(() => caches.match('/').then(hit => hit || new Response('<!doctype html><meta name=viewport content="width=device-width"><body style="background:#0b101a;color:#f3ead6;font:16px system-ui;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><h1 style="font-family:Georgia;letter-spacing:.2em">FELT</h1><p>You\'re offline. FELT needs a connection to play with others.</p><button onclick="location.reload()" style="padding:10px 18px;border-radius:10px;border:0;background:#e9bd55;font-weight:700">Try again</button></div>', { headers: { 'Content-Type': 'text/html' } }))));
  }
});
