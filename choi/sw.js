// keeps the game's files; the page itself is asked from the network first so updates arrive
const C = 'xkst-01f13904f7', HERE = new URL('./', self.location).href;
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('xkst-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// the very first visit downloads before this worker is in charge: the page then sends the list and the files come from the browser's own cache
self.addEventListener('message', e => e.waitUntil(caches.open(C).then(async k => { for (const u of new Set(e.data)) if (u.startsWith(HERE) && !u.endsWith('sw.js') && !(await k.match(u))) { const r = await fetch(u, { cache: 'force-cache' }).catch(() => null); if (r && r.status === 200) await k.put(u, r).catch(() => {}); } })));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(HERE)) return;
  const keep = r => { if (r.ok && r.status === 200) { const c = r.clone(); e.waitUntil(caches.open(C).then(k => k.put(q, c)).catch(() => {})); } return r; };
  if (q.mode === 'navigate') e.respondWith(fetch(q).then(keep).catch(() => caches.match(q, { ignoreSearch: true })));
  else e.respondWith(caches.match(q).then(r => r || fetch(q).then(keep)));
});
