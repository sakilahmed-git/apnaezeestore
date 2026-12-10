const CACHE_VERSION = 'apnaezee-pwa-v7';
const PAGE_CACHE = 'apnaezee-pages-v7';
const RSC_CACHE = 'apnaezee-rsc-v7';

const PRECACHE_ROUTES = [
  '/',
  '/shop',
  '/deals',
  '/flash-sales',
  '/categories',
  '/new-arrivals',
  '/trending',
  '/bestsellers',
  '/gifts',
  '/brands',
  '/collections',
  '/wishlist',
  '/notifications',
  '/account',
  '/orders',
  '/cart',
  '/checkout',
  '/get-app',
];

const PRECACHE_ASSETS = [
  '/manifest.webmanifest',
  '/icon.png',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/assets/aistudio/logo1_bdbcf33d.png',
  '/src/assets/images/hero_flagship_atelier_1796229090053.jpg',
  '/src/assets/images/hero_festive_bazaar_1796320651128.jpg',
  '/src/assets/images/hero_acoustic_campaign_1796318043627.jpg',
];

const OFFLINE_FALLBACK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <title>ApnaEzeeStore — Offline</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #FFFFFF; color: #0F172A; display: grid; place-items: center; min-height: 100vh; padding: 24px; }
    .card { max-width: 380px; background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 20px; padding: 28px; text-align: center; box-shadow: 0 20px 40px -24px rgba(15,23,42,.18); }
    .badge { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 16px; background: #F8FAFC; border: 1px solid #E5E7EB; margin-bottom: 14px; overflow: hidden; }
    .badge img { width: 38px; height: 38px; object-fit: contain; }
    h1 { margin: 0 0 8px; font-size: 20px; }
    p { margin: 0 0 20px; font-size: 14px; color: #64748B; line-height: 1.5; }
    button { border: 0; border-radius: 999px; background: #EA580C; color: #fff; font-weight: 600; font-size: 13px; padding: 11px 22px; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge"><img src="/pwa-192x192.png" alt="ApnaEzeeStore" /></div>
    <h1>Instant App Shell</h1>
    <p>Cached catalog pages remain browsable offline. Reconnect when ready to sync live orders.</p>
    <button onclick="location.href='/'">Open Cached Store</button>
  </div>
</body>
</html>`;

async function precacheAppShell(includeAllRoutes = false) {
  const assetCache = await caches.open(CACHE_VERSION);
  await Promise.allSettled(
    PRECACHE_ASSETS.map((url) =>
      assetCache
        .add(new Request(url, { cache: 'reload', credentials: 'same-origin' }))
        .catch(() => undefined)
    )
  );

  const pageCache = await caches.open(PAGE_CACHE);
  const routesToWarm = includeAllRoutes ? PRECACHE_ROUTES : ['/'];
  await Promise.allSettled(
    routesToWarm.map((route) =>
      pageCache
        .add(new Request(route, { credentials: 'same-origin' }))
        .catch(() => undefined)
    )
  );
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(precacheAppShell(false));
});

self.addEventListener('activate', (event) => {
  const activeCaches = new Set([CACHE_VERSION, PAGE_CACHE, RSC_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !activeCaches.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'SYNC_OFFLINE_CATALOG') return;
  event.waitUntil(
    precacheAppShell(true).then(async () => {
      const pageCache = await caches.open(PAGE_CACHE);
      const keys = await pageCache.keys();
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ ok: true, cachedRoutes: keys.length });
      }
    })
  );
});

function shouldHandleRequest(request) {
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.startsWith('/api/')) return false;
  if (url.pathname.startsWith('/_next/webpack-hmr')) return false;
  if (url.pathname.startsWith('/_next/static/webpack/')) return false;
  return true;
}

function isRscRequest(request, url) {
  return (
    url.searchParams.has('_rsc') ||
    request.headers.get('rsc') === '1' ||
    request.headers.get('next-router-state-tree') !== null
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!shouldHandleRequest(request)) return;

  const url = new URL(request.url);

  // 1. Web App Manifest: network-first with credentials so WebAPK checks never hit stale cache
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

  // 2. Next.js Client RSC payloads: Network-First so navigation never uses stale chunk manifests
  if (isRscRequest(request, url)) {
    const rscCacheKey = new Request(url.origin + url.pathname + '?__rsc=1');
    event.respondWith(
      caches.open(RSC_CACHE).then(async (cache) => {
        try {
          const response = await fetch(request);
          const contentType = response.headers.get('content-type') || '';
          if (response && response.status === 200 && !contentType.includes('text/html')) {
            cache.put(rscCacheKey, response.clone());
          }
          return response;
        } catch {
          const cached = await cache.match(rscCacheKey);
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // 3. HTML Page Navigations: Network-First (never serve stale HTML pointing to deleted JS chunks)
  if (request.mode === 'navigate') {
    const pageCacheKey = new Request(url.origin + url.pathname);
    event.respondWith(
      caches.open(PAGE_CACHE).then(async (cache) => {
        try {
          const response = await fetch(request);
          const contentType = response.headers.get('content-type') || '';
          if (
            response &&
            response.status === 200 &&
            response.type === 'basic' &&
            contentType.includes('text/html')
          ) {
            cache.put(pageCacheKey, response.clone());
          }
          return response;
        } catch {
          const cached = (await cache.match(pageCacheKey)) || (await cache.match(request));
          if (cached) return cached;
          const home = await cache.match('/');
          if (home) return home;
          return new Response(OFFLINE_FALLBACK_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }
      })
    );
    return;
  }

  // 4. JS/CSS bundles: Network-First & reject HTML error pages (prevents SyntaxError: Unexpected token '<')
  const isCodeAsset =
    url.pathname.startsWith('/_next/static/') || /\.(?:js|css)$/i.test(url.pathname);

  if (isCodeAsset) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        try {
          const response = await fetch(request);
          const contentType = response.headers.get('content-type') || '';
          if (
            response &&
            response.status === 200 &&
            response.type === 'basic' &&
            !contentType.includes('text/html')
          ) {
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          const cached =
            (await cache.match(request)) ||
            (await cache.match(request, { ignoreSearch: true }));
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // 5. Images, fonts, icons & screenshots: Cache-first + silent background refresh
  const isMediaAsset =
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/src/assets/') ||
    url.pathname.startsWith('/screenshots/') ||
    /\.(?:png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname);

  if (isMediaAsset) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached =
          (await cache.match(request)) ||
          (await cache.match(request, { ignoreSearch: true }));
        const networkPromise = fetch(request)
          .then((response) => {
            const contentType = response.headers.get('content-type') || '';
            if (
              response &&
              response.status === 200 &&
              response.type === 'basic' &&
              !contentType.includes('text/html')
            ) {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => cached || Response.error());

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        return networkPromise;
      })
    );
  }
});
