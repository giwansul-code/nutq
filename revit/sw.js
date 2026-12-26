/* Works offline: fresh files when online, the kept copy otherwise. Separate from the language app's worker. */
const C = 'revit-5', CORE = ['./', 'css/app.css', 'js/house.js', 'js/ref.js', 'js/kit.js', 'js/u1.js', 'js/u2.js', 'js/app.js', 'manifest.webmanifest', '../fonts/readex.woff2', '../img/icon-192.png', 'img/browser.png', 'img/cube.png', 'img/cube2.png', 'img/hover.png', 'img/measure.png', 'img/move.png', 'img/optbar.png', 'img/pos-center.png', 'img/pos-origin.png', 'img/prop.png', 'img/rib-insert.png', 'img/rib-modify.png', 'img/rotate.png', 'img/sample.png', 'img/trim-1.png', 'img/trim-2.png', 'img/types.png', 'img/ui.png', 'img/window.png', 'files/RTW-A-00.dxf', 'files/RTW-A-01.dxf', 'files/RTW-A-02.dxf', 'files/RTW-A-model.ifc'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('revit-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(C); try { const n = await fetch(r.url, { cache: 'no-cache' }); if (n.ok) c.put(r, n.clone()).catch(() => {}); return n; } catch (x) { const h = await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' && await c.match('./')); if (h) return h; throw x; } })());
});
