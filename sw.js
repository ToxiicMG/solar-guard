// Solar Guard – Offline-Cache. Version wechselt bei jedem Update automatisch.
const CACHE = 'solarguard-87ce4d6b8d';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Netz zuerst (immer die neueste Version), aber höchstens 3 s warten – sonst sofort aus dem Cache starten
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const net = fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; });
  const cached = () => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'));
  e.respondWith(new Promise(resolve => {
    let done = false; const fin = v => { if (!done && v) { done = true; resolve(v); } };
    const t = setTimeout(() => cached().then(fin), 3000);
    net.then(res => { clearTimeout(t); fin(res); }).catch(() => { clearTimeout(t); cached().then(m => fin(m || Response.error())); });
  }));
});
