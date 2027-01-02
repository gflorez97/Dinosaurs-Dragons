/* Dinosaurs & Dragons — Lightweight Offline-Capable Service Worker */
const CACHE_NAME = 'dd-cache-v25';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles.css?v=25',
  './js/data.js?v=25',
  './js/progression.js?v=25',
  './js/collection.js?v=25',
  './js/multiplayer.js?v=25',
  './js/audio.js?v=25',
  './js/prefs.js?v=25',
  './js/art.js?v=25',
  './js/zoom.js?v=25',
  './js/profile-ui.js?v=25',
  './js/collection-ui.js?v=25',
  './js/ai.js?v=25',
  './js/game.js?v=25',
  './assets/logo.png?v=5',
  './assets/favicon.png?v=16',
  './assets/crest_dinos.png?v=16',
  './assets/crest_dragons.png?v=16',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/dinos/trex_1.jpg',
  './assets/dinos/trex_2.jpg',
  './assets/dinos/trex_3.jpg',
  './assets/dinos/trike_1.jpg',
  './assets/dinos/trike_2.jpg',
  './assets/dinos/trike_3.jpg',
  './assets/dinos/ankylo_1.jpg',
  './assets/dinos/ankylo_2.jpg',
  './assets/dinos/ankylo_3.jpg',
  './assets/dinos/raptor_1.jpg',
  './assets/dinos/raptor_2.jpg',
  './assets/dinos/raptor_3.jpg',
  './assets/dinos/ptero_1.svg',
  './assets/dinos/ptero_2.svg',
  './assets/dinos/ptero_3.svg',
  './assets/dinos/stego_1.svg',
  './assets/dinos/stego_2.svg',
  './assets/dinos/stego_3.svg',
  './assets/dragons/euro_1.jpg',
  './assets/dragons/euro_2.jpg',
  './assets/dragons/euro_3.jpg',
  './assets/dragons/chinese_1.jpg',
  './assets/dragons/chinese_2.jpg',
  './assets/dragons/chinese_3.jpg',
  './assets/dragons/lava_1.jpg',
  './assets/dragons/lava_2.jpg',
  './assets/dragons/lava_3.jpg',
  './assets/dragons/ryujin_1.jpg',
  './assets/dragons/japanese_2.jpg',
  './assets/dragons/ryujin_3.jpg',
  './assets/dragons/frost_1.svg',
  './assets/dragons/frost_2.svg',
  './assets/dragons/frost_3.svg',
  './assets/dragons/hydra_1.svg',
  './assets/dragons/hydra_2.svg',
  './assets/dragons/hydra_3.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept cross-origin MQTT/WebSocket, CDN, or font requests
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML navigations so updates ship immediately
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first with background fill for static local assets
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
