// Works offline. The network goes first so a new version shows up straight away;
// the saved copy is for when there isn't one.
const CACHE = 'kiss-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'fonts/zen-kurenaido-latin-400-normal.woff2', 'fonts/zen-kaku-gothic-new-latin-500-normal.woff2',
  'js/app.js', 'js/config.js', 'js/model.js', 'js/store.js', 'js/reminders.js', 'js/update.js', 'js/ui/dom.js', 'js/ui/ink.js', 'js/ui/sound.js', 'js/ui/animals.js', 'js/ui/costumes.js', 'js/ui/palette.js', 'js/ui/props.js', 'js/ui/sky.js', 'js/ui/words.js',
  'js/views/today.js', 'js/views/pages.js', 'js/views/slips.js', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith('kiss-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((open) => (open[0] ? open[0].focus() : self.clients.openWindow('./'))));
});
