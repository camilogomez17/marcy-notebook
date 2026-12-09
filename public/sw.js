const CACHE = 'marcy-offline-v1';
self.addEventListener('install', e => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function save(url) {
 const cache = await caches.open(CACHE);
 const response = await fetch(url);
 if (!response.ok) throw new Error(url);
 await cache.put(url, response.clone());
 return response;
}
self.addEventListener('message', e => {
 if (e.data?.type !== 'DOWNLOAD') return;
 e.waitUntil((async () => {
 let done = 0, failed = 0;
 for (const path of e.data.paths) {
 try {
 const url = new URL(path, self.location.origin);
 if (url.origin !== self.location.origin) throw new Error('origin');
 const cache = await caches.open(CACHE);
 const html = await (await save(url.href).catch(async error => { const cached = await cache.match(url.href); if (cached) return cached; throw error; })).text();
 const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => new URL(m[1].replaceAll('&amp;', '&'), url));
 await Promise.all([...new Set(assets.filter(a => a.origin === url.origin && (a.pathname.startsWith('/_next/static/') || a.pathname.startsWith('/book-logos/') || /\.(png|jpg|jpeg|svg|webp|gif)$/i.test(a.pathname))).map(a => a.href))].map(async a => { const c = await caches.open(CACHE); if (!(await c.match(a))) await save(a); }));
 } catch { failed++; }
 e.source?.postMessage({type:'PROGRESS',done:++done,total:e.data.paths.length,failed});
 }
 })());
});
self.addEventListener('fetch', e => {
 const r = e.request;
 if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
 e.respondWith((async () => {
 const cache = await caches.open(CACHE);
 try {
 const response = await fetch(r);
 if (response.ok && (r.mode === 'navigate' || new URL(r.url).pathname.startsWith('/_next/static/') || ['image','font','style','script'].includes(r.destination))) await cache.put(r,response.clone());
 return response;
 } catch {
 return await cache.match(r) || (r.mode === 'navigate' ? new Response('This page is not cached yet. Reconnect to finish automatic caching.',{status:503,headers:{'Content-Type':'text/plain'}}) : Response.error());
 }
 })());
});