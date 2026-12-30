const prefix = 'bosque-das-letras-' + self.registration.scope + '-';
const cacheName = prefix + '2';
const files = [
  './', './index.html', './estilo.css', './app.js', './jogo.js',
  './manifest.webmanifest', './bosque.webp', './icon-192.png', './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name === 'bosque-das-letras-1' || (name.startsWith(prefix) && name !== cacheName))
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(request, { ignoreSearch: true });
    return saved || fetch(request);
  })());
});
