// Lets the game open without internet: the page itself comes from the web when it can, else the kept copy.
// The big files are kept by the page (cache "eldervale-files").
const PAGE = 'eldervale-page';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(PAGE).then(c => c.addAll(['./', 'manifest.json', 'icon-180.png', 'title.webp']))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/files/') || u.pathname.endsWith('version.json')) return;
  const key = e.request.mode === 'navigate' ? new URL('./', self.registration.scope).href : e.request;
  e.respondWith((async () => {
    const c = await caches.open(PAGE);
    const web = fetch(e.request, { cache: 'no-store' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    web.catch(() => {});
    const slow = new Promise(f => setTimeout(f, 4000, null));
    const r = await Promise.race([web.catch(() => null), slow]);
    return r || await c.match(key) || web;
  })());
});
