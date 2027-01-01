/* PHARMA HUB service worker.
   Network first for everything on this site, cache as the offline fallback, so a
   new deploy is visible on the next load instead of the load after it.
   The lecture files are never cached here: they stream from the site, and a
   shelf of whole PDFs would fill the phone's storage for no gain. */
const CACHE = 'pharma-hub-v153';
const SHELL = [
  '/', '/subjects', '/subject', '/search', '/status', '/about', '/deck', '/404',
  '/guide', '/study', '/quiz', '/cards', '/progress', '/tools', '/sheet', '/grades', '/favs', '/glossary', '/timeline', '/card', '/review', '/mock',
  './assets/css/style.css', './assets/js/app.js', './assets/js/study.js', './assets/js/grades.js', './assets/js/favs.js', './assets/js/glossary.js', './assets/js/timeline.js', './assets/js/card.js', './assets/js/hero3d.js', './assets/js/review.js', './assets/js/mock.js',
  './assets/vendor/three.module.min.js',
  './data/library.json', './data/study/index.json', './data/glossary/index.json', './data/exams.json',
  './data/study/pool.json', './data/glossary.json', './data/site.json', './assets/img/qr-site.svg',
  './assets/img/favicon.svg', './assets/img/faculty-emblem.png', './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  /* One file that cannot be fetched must not throw the whole install away: a
     failed addAll leaves no worker at all, and without a worker Chrome will not
     offer to install the site. Each entry is cached on its own, and the misses
     are simply picked up on a later visit. */
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // a served file goes straight to the network: it is big, it is read once, and
  // a partial (range) response cannot be stored anyway
  if (url.pathname.startsWith('/files/')) return;
  // the page images and the narration clips of the decks stream the same way:
  // a shelf of them would fill the phone's storage, and a media element's range
  // request must reach the network untouched
  if (url.pathname.startsWith('/derived/')) return;
  // the site guide video is a one-off watch, not part of the shell:
  // caching it would spend the phone's storage on a file that is never reopened offline
  if (url.pathname.startsWith('/media/')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('/')))
  );
});
