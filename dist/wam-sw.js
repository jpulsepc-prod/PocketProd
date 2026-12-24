/* PocketProd. WAM offline worker for development: serves /__wam/ files from IndexedDB and leaves
 * every other request alone (no app shell caching, so Vite hot reload keeps working).
 */
importScripts('wam-sw-core.js');

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (self.__pocketprodWamServe && self.__pocketprodWamServe(event)) return;
});
