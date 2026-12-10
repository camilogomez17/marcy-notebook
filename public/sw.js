// Retire the previous offline worker and remove its cache.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await caches.delete('marcy-offline-v1');
  await self.registration.unregister();
  await self.clients.claim();
})()));
