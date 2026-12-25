/* PocketProd. offline shell: network-first for navigation, cache-first for built assets and local WAM plugins. */
importScripts('wam-sw-core.js');

const CACHE = 'pocketprod-shell-v11-fl-studio';

// Responses stored in the cache keep the original transfer headers (content-encoding, vary). Some
// proxies compress files and add "vary: Origin", which breaks module imports served from the cache
// while offline. Return a clean copy with the already-decoded body.
function cleanResponse(response) {
  if (!response) return response;
  const headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  headers.delete('vary');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll([
          '/',
          '/index.html',
          '/manifest.webmanifest',
          '/icon.svg',
          '/icon-192.png',
          '/icon-512.png',
          '/icon-maskable-192.png',
          '/icon-maskable-512.png',
          '/plugins/manifest.json',
          '/plugins/drive/index.js',
          '/plugins/echo/index.js',
          '/plugins/filter/index.js',
        ]),
      )
      .then(() => self.skipWaiting())
      .catch(() => undefined),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Downloaded WAM plugin files are served from IndexedDB over /__wam/ virtual URLs.
  if (self.__pocketprodWamServe && self.__pocketprodWamServe(event)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = cleanResponse(response.clone());
          caches.open(CACHE).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(() => caches.match('/index.html').then(cleanResponse)),
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) return cleanResponse(cached);
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = cleanResponse(response.clone());
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
