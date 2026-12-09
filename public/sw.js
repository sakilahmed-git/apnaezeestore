const CACHE_VERSION = 'apnaezee-pwa-v3';
const PRECACHE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/icon.png',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
];

const OFFLINE_FALLBACK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>ApnaEzeeStore — Offline</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #FFFBF5; color: #0B1936; display: grid; place-items: center; min-height: 100vh; padding: 24px; }
    .card { max-width: 380px; background: #fff; border: 1px solid #F1E2D0; border-radius: 22px; padding: 28px; text-align: center; box-shadow: 0 24px 48px -24px rgba(194,65,12,.25); }
    .badge { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 16px; background: #FFF8F0; border: 1px solid #FED7AA; margin-bottom: 14px; overflow: hidden; }
    .badge img { width: 38px; height: 38px; object-fit: contain; }
    h1 { margin: 0 0 8px; font-size: 20px; }
    p { margin: 0 0 20px; font-size: 14px; color: #4E5B73; line-height: 1.5; }
    button { border: 0; border-radius: 999px; background: linear-gradient(135deg,#F97316,#C2410C); color: #fff; font-weight: 600; font-size: 13px; padding: 11px 22px; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge"><img src="/pwa-192x192.png" alt="ApnaEzeeStore" /></div>
    <h1>You are offline</h1>
    <p>Reconnect to browse live flash deals and place orders on ApnaEzeeStore.</p>
    <button onclick="location.reload()">Try Again</button>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      Promise.allSettled(
        PRECACHE_ASSETS.map((url) =>
          cache
            .add(new Request(url, { cache: 'reload', credentials: 'same-origin' }))
            .catch(() => undefined)
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function shouldHandleRequest(request) {
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.startsWith('/api/')) return false;
  if (url.pathname.startsWith('/_next/webpack-hmr')) return false;
  return true;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!shouldHandleRequest(request)) return;

  // Navigation requests: Network-first with cached storefront fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const home = await caches.match('/');
          if (home) return home;
          return new Response(OFFLINE_FALLBACK_HTML, {
            status: 503,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        })
    );
    return;
  }

  const url = new URL(request.url);

  // Web App Manifest: always network-first with credentials so Chromium WebAPK validation never hits stale/redirected cache
  if (url.pathname === '/manifest.webmanifest') {
    event.respondWith(
      fetch(new Request(request, { credentials: 'same-origin' }))
        .then((response) => {
          const contentType = response.headers.get('content-type') || '';
          if (
            response &&
            response.status === 200 &&
            response.type === 'basic' &&
            contentType.includes('json')
          ) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || Response.error();
        })
    );
    return;
  }

  // Static Next.js assets, icons, and local product artwork: Cache-first + background refresh
  const isStaticAsset =
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/assets/') ||
    /\.(?:png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname);

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === 'basic') {
              const copy = response.clone();
              caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    );
  }
});
