// 加到主畫面後，沒網路也能玩。網頁本身先抓新的；帶版本號的檔案和固定版本的 3D 程式直接用存好的，開得比較快。
// 快取名稱一定要用自己的開頭：同一個網域下還有舊遊戲，不可以刪到它的。
const C = 'windora-arpg-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('windora-arpg-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const keep = (q, r, one) => { if (r.ok || r.type === 'opaque') { const c = r.clone(); return caches.open(C).then(async s => { if (one) await s.delete(q, { ignoreSearch: true }); await s.put(q, c); }).catch(() => { }); } };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  const mine = u.origin === location.origin, ver = mine && u.searchParams.has('v'), cdn = /three@\d/.test(u.pathname) && u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'fonts.gstatic.com' || u.hostname === 'fonts.googleapis.com';
  if (!mine && !cdn || u.pathname.includes('/tools/')) return;
  const hit = () => caches.open(C).then(s => s.match(q));
  if (ver || cdn) return e.respondWith(hit().then(h => h || fetch(q).then(r => { e.waitUntil(Promise.resolve(keep(q, r, ver))); return r; })));
  e.respondWith(fetch(q.mode === 'navigate' ? new Request(q.url, { cache: 'no-cache' }) : q).then(r => { if (!r.redirected) e.waitUntil(Promise.resolve(keep(q, r))); return r; }).catch(() => hit().then(h => h || Response.error())));
});
