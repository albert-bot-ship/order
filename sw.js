/* 讓網站離線也打得開。店家資料 restaurants.json 由 index.html 自己處理，這裡不碰。 */
const CACHE = 'eat-today-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'style.css'])));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.endsWith('/restaurants.json')) return;
  const own = url.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;
  /* 有網路就用最新的並順手存一份，沒網路才用存下來的 */
  e.respondWith(caches.open(CACHE).then(async c => {
    if (url.hostname === 'fonts.gstatic.com') { const hit = await c.match(e.request); if (hit) return hit; }
    try {
      const res = await fetch(e.request);
      if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
      return res;
    } catch (err) {
      const hit = await c.match(e.request, { ignoreSearch: own });
      if (hit) return hit;
      throw err;
    }
  }));
});
