const CACHE_PREFIX = `mala-tablica-shell-${self.registration.scope}-`;
const CACHE_NAME = `${CACHE_PREFIX}v3`;
const APP_SHELL = [
  './', './index.html', './pwa.js', './analytics.js', './analytics-config.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './icons/maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(
    APP_SHELL.map(path => new Request(new URL(path, self.registration.scope), { cache: 'reload' }))
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const scope = new URL(self.registration.scope);
  if (event.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const home = new URL('./', scope).href;
  const index = new URL('./index.html', scope).href;
  const navigation = event.request.mode === 'navigate' && (url.pathname === new URL(home).pathname || url.pathname === new URL(index).pathname);
  const asset = APP_SHELL.map(path => new URL(path, scope).href).includes(url.href);
  if (!navigation && !asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(navigation ? home : event.request);
    return cached || fetch(event.request);
  })());
});
