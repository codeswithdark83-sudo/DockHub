// DockHub service worker: minimal offline cache for the app shell.
const CACHE = 'dockhub-v2';
const SHELL = [
  './', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './css/base.css', './css/splash.css', './css/gate.css', './css/dragdrop.css',
  './js/utils.js', './js/config.js', './js/icons.js', './js/state.js', './js/logos.js',
  './js/render.js', './js/tutorial.js', './js/modals.js', './js/dragdrop.js',
  './js/admin.js', './js/auth.js', './js/pwa.js', './js/main.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // never cache Supabase/CDN calls
  e.respondWith(
    caches.match(e.request).then(cached => {
      const network = fetch(e.request).then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
