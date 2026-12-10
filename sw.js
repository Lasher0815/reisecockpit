// ReiseCockpit Offline Service Worker (iOS / PWA)
const CACHE_NAME = 'reisecockpit-pwa-20261210175938';
const OCR_CACHE_NAME = 'reisecockpit-ocr-v1';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon.svg'
];

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(
        APP_SHELL.map((asset) =>
          fetch(new Request(asset, { cache: 'no-cache' }))
            .then((res) => (res && res.ok ? cache.put(asset, res) : null))
            .catch(() => null)
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith('reisecockpit-pwa-') && k !== CACHE_NAME && k !== OCR_CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function isOcrCdnRequest(url) {
  return (
    url.hostname === 'cdn.jsdelivr.net' ||
    url.hostname === 'unpkg.com' ||
    url.pathname.includes('tesseract') ||
    url.pathname.endsWith('.traineddata.gz') ||
    url.pathname.endsWith('.wasm')
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Niemals GitHub API Requests oder den separaten /client/ (ReiseClient PWA) abfangen!
  if (url.hostname === 'api.github.com' || url.hostname.endsWith('.github.com')) {
    return;
  }
  if (url.pathname.includes('/client/')) {
    return;
  }

  // version.json: niemals cachen – immer frisch vom Server für zuverlässige iOS-Update-Erkennung
  if (url.origin === self.location.origin && url.pathname.endsWith('/version.json')) {
    event.respondWith(
      fetch(new Request(req.url, { cache: 'no-store', credentials: 'same-origin' }))
    );
    return;
  }

  // 1. Navigation / index.html: Network-First mit cache:'no-cache' und Offline-Cache-Fallback
  if (req.mode === 'navigate' || (url.origin === self.location.origin && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')))) {
    event.respondWith(
      fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }))
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./')))
    );
    return;
  }

  // 2. Lokale App-Ressourcen (Icons, Manifest): Cache-First
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // 3. Tesseract.js OCR-Dateien (Skript, WASM, Sprachdaten): dauerhaft für Offline-OCR cachen
  if (isOcrCdnRequest(url)) {
    event.respondWith(
      caches.open(OCR_CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && (res.ok || res.type === 'opaque')) {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          });
        })
      )
    );
  }
});
