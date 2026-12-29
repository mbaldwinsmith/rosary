// Bump when any local file changes. No cross-origin requests enter this cache.
const prefix = 'chanted-rosary-' + self.registration.scope + '-';
const version = prefix + 'v6';
const shell = [
  './index.html', './app.webmanifest', './style.css', './app.js',
  './assets/Lora_400Regular.woff2', './assets/Lora_400Regular_Italic.woff2',
  ...[1,2,3,4].map(n => './assets/' + n + '.webp'),
  ...[180,192,512].map(n => './assets/icon-' + n + '.png')
];
const resources = new Set(shell.map(p => new URL(p, self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(shell.map(path => new Request(path, {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  url.search = '';
  url.hash = '';
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  if (!resources.has(url.href)) return;
  event.respondWith(caches.open(version).then(async cache =>
    (await cache.match(url.href)) || fetch(event.request)));
});
