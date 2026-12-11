// Rollmancer service worker: keeps the app on the phone so it opens offline. Bump VERSION on every release.
const VERSION = 'rollmancer-v20';
const SHELL = ['/app/', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/app/img/ad-wren.webp', '/app/img/ad-wren-face.webp', '/app/img/app-store.svg', '/app/img/google-play.svg', '/fonts/cinzel-latin-400-normal.woff2', '/fonts/cinzel-latin-700-normal.woff2', '/fonts/eb-garamond-latin-400-normal.woff2', '/fonts/eb-garamond-latin-700-normal.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') { // newest page when online, the saved copy when not; the app works offline even if the gift page was never saved
    const key = new URL(r.url).pathname.startsWith('/app') ? '/app/' : r.url;
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then((ca) => ca.put(key, c)); } return res; }).catch(() => caches.match(key).then((m) => m || caches.match('/app/'))));
    return;
  }
  const path = new URL(r.url).pathname;
  if (path.startsWith('/app') || path.startsWith('/fonts/') || path.startsWith('/icons/') || path.startsWith('/sounds/')) { // the app's files and sounds: from the phone first, so it opens offline
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then((ca) => ca.put(r, c)); } return res; })));
    return;
  }
  // the gift website: always the newest copy when online
  e.respondWith(fetch(r).catch(() => caches.match(r)));
});
