// Caches the app shell so the site opens fast and works offline.
// Videos are not cached here (they stream from the server).
const CACHE = 'mm-shell-v35';
const SHELL = [
  'js/env.js',
  // the hub + shared engine
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/sound.js', 'js/util.js', 'js/games.js', 'js/skins.js', 'js/parts.js', 'js/hub.js', 'js/core.js', 'js/welcome.js', 'js/station3d.js', 'js/stationmodel.js',
  'img/icon.svg', 'img/icon-192.png', 'img/icon-512.png', 'img/mascot.svg', 'img/world-g4.svg', 'img/part1.svg', 'img/part2.svg', 'img/part3.svg', 'img/part4.svg', 'img/part5.svg', 'img/part6.svg', 'donate/', 'donate/index.html',
  // g4/b10-p1: בונים את טיל החץ!
  'g4/b10-p1/', 'g4/b10-p1/index.html', 'g4/b10-p1/js/data.js', 'g4/b10-p1/js/scene.js', 'g4/b10-p1/js/part1.js',
  // g4/b10-p2: מנווטים למטרה!
  'g4/b10-p2/', 'g4/b10-p2/index.html', 'g4/b10-p2/css/part2.css', 'g4/b10-p2/js/data.js', 'g4/b10-p2/js/part2.js',
  // g4/b11-p1: בונים בסיס על הירח!
  'g4/b11-p1/', 'g4/b11-p1/index.html', 'g4/b11-p1/css/part3.css', 'g4/b11-p1/js/data.js', 'g4/b11-p1/js/part3.js', 'g4/b11-p1/js/moonpan.js',
  // g4/b12-p1: כורים אבני חן בשביטים!
  'g4/b12-p1/', 'g4/b12-p1/index.html', 'g4/b12-p1/css/part4.css', 'g4/b12-p1/js/data.js', 'g4/b12-p1/js/part4.js',
  // g4/geo-p1: בונים עיר בחלל!
  'g4/geo-p1/', 'g4/geo-p1/index.html', 'g4/geo-p1/css/part5.css', 'g4/geo-p1/js/data.js', 'g4/geo-p1/js/part5.js',
  // g4/rev-p1: הבית שלי בחלל! (review; fetches the data.js of all the parts above)
  'g4/rev-p1/', 'g4/rev-p1/index.html', 'g4/rev-p1/css/part6.css', 'g4/rev-p1/js/data.js', 'g4/rev-p1/js/part6.js', 'g4/rev-p1/js/funzones.js'];
// the production site and the staging copy share one origin, so each keeps its caches under its own path and
// cleans up only its own old caches (and the old caches from before this naming).
const STORE = CACHE + '@' + new URL(self.registration.scope).pathname;
self.addEventListener('install', e => e.waitUntil(caches.open(STORE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== STORE && (!k.includes('@') || k.endsWith('@' + new URL(self.registration.scope).pathname))).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('.mp4')) return;
  // network first, fall back to cache (so updates show up right away)
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(STORE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
