/* Caché offline de la aplicación y recursos visuales. */
const VERSION = 'mp-ornamentacion-v3';
const SHELL_CACHE = `${VERSION}-shell`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const SHELL = ['./index.html', './styles.css', './app.js', './manifest.json'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL_CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('mp-ornamentacion-') && key !== SHELL_CACHE && key !== RUNTIME_CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    const navigation = fetch(request).then(response => {
      if (!response.ok) return response;
      return caches.open(SHELL_CACHE)
      .then(cache => cache.put('./index.html', response.clone()))
      .catch(error => console.warn('No se pudo actualizar la página almacenada:', error))
      .then(() => response);
    });
    event.respondWith(navigation.catch(() => caches.match('./index.html')));
    return;
  }

  const isSameOriginShell = url.origin === self.location.origin && SHELL.some(path => url.pathname.endsWith(path.replace('./', '/')));
  if (isSameOriginShell) {
    event.respondWith(caches.match(request, { ignoreSearch: true }).then(cached => cached || fetch(request)));
    return;
  }

  const isVisualResource = request.destination === 'image' || request.destination === 'font' || url.hostname.includes('googleapis.com') || url.hostname.includes('gstatic.com') || url.hostname.includes('cdnjs.cloudflare.com') || url.hostname.includes('unsplash.com');
  if (isVisualResource) {
    const cachePromise = caches.open(RUNTIME_CACHE);
    const cachedResponse = cachePromise.then(cache => cache.match(request));
    const networkResponse = cachePromise.then(cache => fetch(request).then(response => {
      if (response.ok || response.type === 'opaque') {
        return cache.put(request, response.clone()).catch(error => {
          console.warn('No se pudo guardar un recurso en caché:', error);
        }).then(() => response);
      }
      return response;
    }));
    event.waitUntil(networkResponse.catch(error => {
      console.warn('No se pudo actualizar un recurso de caché:', error);
    }));
    event.respondWith(cachedResponse.then(cached => {
      if (cached) return cached;
      return networkResponse;
    }));
  }
});
