const CACHE = 'crosshabit-mxuvo0iy';
const FILES = ["./","./assets/index-C75P_zlu.css","./assets/index-CqaTQK28.js","./assets/rolemodels-CCm2b5BB.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./icons/apple-touch-icon.png","./icons/icon.svg","./fonts/caveat.ttf"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // 5.16: avatars niet vooraf laden (502 bestanden), maar wel bewaren zodra ze één keer getoond zijn, zodat ze ook offline werken
  const keep = new URL(e.request.url).pathname.includes('/avatars/');
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then(r => r || fetch(e.request).then(res => {
    if (keep && res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return res;
  }).catch(() => keep ? Response.error() : caches.match('./'))));
});
