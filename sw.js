/* RJ's Portfolio no longer installs as an app. This file only exists so browsers that installed the old
   offline helper replace it with this one, which clears its caches, removes itself and reloads open tabs. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
  })());
});
