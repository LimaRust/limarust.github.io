// Keeps the site open when the network or the hosting fails: always try the network first,
// fall back to the last copy this browser saw. Only the site's own files, never the API.
const CACHE = 'lima-site-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.origin + url.pathname; // no query strings, so codes in the address are not stored
  e.respondWith((async () => {
    try {
      const fresh = await fetch(e.request);
      if (fresh.ok) { const c = await caches.open(CACHE); await c.put(key, fresh.clone()); return fresh; }
      if (fresh.status < 500) return fresh;
      return (await caches.match(key)) ?? fresh;
    } catch (error) {
      const saved = await caches.match(key);
      if (saved) return saved;
      throw error;
    }
  })());
});
