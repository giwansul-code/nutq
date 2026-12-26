/* Works offline: fresh files when online, the kept copy otherwise. Separate from the language app's worker. */
const C = 'revit-3', CORE = ['./', 'css/app.css', 'js/house.js', 'js/lessons.js', 'js/figs.js', 'js/start.js', 'js/app.js', 'manifest.webmanifest', '../fonts/readex.woff2', '../img/icon-192.png', 'files/RTW-A-00.dxf', 'files/RTW-A-01.dxf', 'files/RTW-A-02.dxf', 'files/RTW-A-model.ifc'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('revit-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(C); try { const n = await fetch(r.url, { cache: 'no-cache' }); if (n.ok) c.put(r, n.clone()).catch(() => {}); return n; } catch (x) { const h = await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' && await c.match('./')); if (h) return h; throw x; } })());
});
