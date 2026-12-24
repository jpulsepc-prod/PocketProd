/* PocketProd. WAM offline file server core (shared by wam-sw.js and sw.js).
 * Serves files stored in IndexedDB (downloadedWams) over same-origin /__wam/ virtual URLs so
 * downloaded plugins can resolve relative imports, descriptor.json, wasm and worklet paths without
 * a network connection.
 */
(function () {
  if (self.__pocketprodWamReady) return;
  self.__pocketprodWamReady = true;

  const DB_NAME = 'riffbox-studio';
  const STORE = 'downloadedWams';

  function decodeKey(key) {
    try {
      const padded = key.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((key.length + 3) % 4);
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    } catch {
      return '';
    }
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function readRecord(id) {
    try {
      const db = await openDb();
      const record = await new Promise((resolve) => {
        try {
          const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(id);
          request.onsuccess = () => resolve(request.result || null);
          request.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      try {
        db.close();
      } catch {
        // Already closed.
      }
      return record;
    } catch {
      return null;
    }
  }

  function mimeFor(url, type) {
    if (type === 'js') return 'text/javascript; charset=utf-8';
    if (/\.wasm(\?|$)/i.test(url)) return 'application/wasm';
    if (/\.json(\?|$)/i.test(url)) return 'application/json; charset=utf-8';
    if (/\.css(\?|$)/i.test(url)) return 'text/css; charset=utf-8';
    if (/\.svg(\?|$)/i.test(url)) return 'image/svg+xml';
    if (/\.png(\?|$)/i.test(url)) return 'image/png';
    if (/\.jpe?g(\?|$)/i.test(url)) return 'image/jpeg';
    if (/\.gif(\?|$)/i.test(url)) return 'image/gif';
    if (/\.webp(\?|$)/i.test(url)) return 'image/webp';
    if (/\.html?(\?|$)/i.test(url)) return 'text/html; charset=utf-8';
    if (/\.ttf(\?|$)/i.test(url)) return 'font/ttf';
    if (/\.otf(\?|$)/i.test(url)) return 'font/otf';
    if (/\.woff2(\?|$)/i.test(url)) return 'font/woff2';
    if (/\.woff(\?|$)/i.test(url)) return 'font/woff';
    if (/\.(txt|md)(\?|$)/i.test(url)) return 'text/plain; charset=utf-8';
    return 'application/octet-stream';
  }

  function virtualPrefix(key) {
    return `${self.location.origin}${new URL(self.registration.scope).pathname}__wam/${key}/`;
  }

  async function serve(key, scheme, host, filePath, search) {
    const id = decodeKey(key);
    const record = await readRecord(id);
    if (!record || !record.files) return new Response('Plugin not downloaded.', { status: 404 });
    const cleanPath = filePath
      .split('/')
      .map((part) => {
        try {
          return decodeURIComponent(part);
        } catch {
          return part;
        }
      })
      .join('/');
    const original = `${scheme}://${host}/${cleanPath}${search}`;
    let storedUrl = original;
    let file = record.files[storedUrl];
    if (!file) {
      storedUrl =
        Object.keys(record.files).find((url) => {
          try {
            const parsed = new URL(url);
            return parsed.protocol === `${scheme}:` && parsed.host === host && parsed.pathname === `/${cleanPath}` && parsed.search === search;
          } catch {
            return false;
          }
        }) || '';
      if (storedUrl) file = record.files[storedUrl];
    }
    if (!file) {
      storedUrl =
        Object.keys(record.files).find((url) => {
          try {
            const parsed = new URL(url);
            return parsed.protocol === `${scheme}:` && parsed.host === host && decodeURIComponent(parsed.pathname) === `/${cleanPath}`;
          } catch {
            return false;
          }
        }) || '';
      if (storedUrl) file = record.files[storedUrl];
    }
    if (!file) return new Response('Plugin file not found.', { status: 404 });

    let body;
    if (file.type === 'js') {
      let text = String(file.data);
      // Point stored cross-origin module imports at the virtual offline URLs as well.
      const prefix = virtualPrefix(key);
      for (const abs of Object.keys(record.files).sort((a, b) => b.length - a.length)) {
        if (!/^https?:\/\//i.test(abs) || !text.includes(abs)) continue;
        try {
          const parsed = new URL(abs);
          const virtual = `${prefix}${parsed.protocol.replace(':', '')}/${parsed.host}${parsed.pathname}${parsed.search}`;
          text = text.split(abs).join(virtual);
        } catch {
          // Ignore malformed stored URLs.
        }
      }
      body = text;
    } else if (file.type === 'text') {
      body = String(file.data);
    } else {
      body = file.data;
    }
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': mimeFor(storedUrl, file.type),
        'Cache-Control': 'no-store',
      },
    });
  }

  /**
   * Handles /__wam/<key>/<scheme>/<host>/<path> requests. Returns true when the request was
   * answered from IndexedDB and false for every other request.
   */
  self.__pocketprodWamServe = function (event) {
    const request = event.request;
    if (request.method !== 'GET') return false;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return false;
    const marker = '/__wam/';
    const index = url.pathname.indexOf(marker);
    if (index === -1) return false;
    const rest = url.pathname.slice(index + marker.length);
    const parts = rest.split('/');
    if (parts.length < 4) return false;
    const key = parts[0];
    const scheme = parts[1];
    const host = parts[2];
    if (scheme !== 'http' && scheme !== 'https') return false;
    const filePath = parts.slice(3).join('/');
    event.respondWith(serve(key, scheme, host, filePath, url.search));
    return true;
  };
})();
