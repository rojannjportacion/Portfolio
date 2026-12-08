/* RJ's Portfolio service worker: makes the site installable and quick to reopen.
   Pages and news.js: network first, so new posts and updates show up right away; the cached copy is only used offline.
   Everything else (icons, photos, games, fonts): served from cache, refreshed in the background.
   When you change this file, bump VERSION so old caches are cleared. */
const VERSION = 'rj-v2.3';
const CORE = ['/', '/news.js', '/manifest.webmanifest', '/favicon.png', '/apple-touch-icon.png', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const fresh = req => fetch(req).then(r => {
  if (r && r.status === 200) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
  return r;
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fonts) return;
  const page = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/') || url.pathname === '/news.js';
  if (page) {
    e.respondWith(fresh(req).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('/'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => {
    const net = fresh(req).catch(() => hit);
    return hit || net;
  }));
});
