/* Dinosaurs & Dragons — Lightweight Offline-Capable Service Worker */
const CACHE_NAME = 'dd-cache-v21';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles.css?v=21',
  './js/data.js?v=21',
  './js/progression.js?v=21',
  './js/collection.js?v=21',
  './js/multiplayer.js?v=21',
  './js/audio.js?v=21',
  './js/prefs.js?v=21',
  './js/art.js?v=21',
  './js/zoom.js?v=21',
  './js/profile-ui.js?v=21',
  './js/collection-ui.js?v=21',
  './js/ai.js?v=21',
  './js/game.js?v=21',
  './assets/logo.png?v=5',
  './assets/favicon.png?v=16',
  './assets/crest_dinos.png?v=16',
  './assets/crest_dragons.png?v=16',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/dinos/ptero_1.svg',
  './assets/dinos/ptero_2.svg',
  './assets/dinos/ptero_3.svg',
  './assets/dinos/stego_1.svg',
  './assets/dinos/stego_2.svg',
  './assets/dinos/stego_3.svg',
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
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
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
