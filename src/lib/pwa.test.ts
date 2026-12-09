import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRECACHE_ROUTES,
  PWA_MANIFEST_CONFIG,
  PWA_SHORT_NAME,
  classifySwRequest,
  detectInstallPlatform,
  isIOSUserAgent,
  shouldCacheSwRequest,
} from './pwa';

test('manifest config satisfies core PWA installability constraints', () => {
  assert.equal(PWA_MANIFEST_CONFIG.id, '/');
  assert.equal(PWA_MANIFEST_CONFIG.start_url, '/');
  assert.equal(PWA_MANIFEST_CONFIG.scope, '/');
  assert.equal(PWA_MANIFEST_CONFIG.display, 'standalone');
  assert.equal(PWA_MANIFEST_CONFIG.prefer_related_applications, false);
  assert.ok(PWA_MANIFEST_CONFIG.display_override?.includes('standalone'));
  assert.ok(PWA_SHORT_NAME.length <= 12, 'short_name must stay <= 12 characters');

  const icons = PWA_MANIFEST_CONFIG.icons ?? [];
  const any192 = icons.find((i) => i.sizes === '192x192' && i.purpose === 'any');
  const any512 = icons.find((i) => i.sizes === '512x512' && i.purpose === 'any');
  const maskable512 = icons.find((i) => i.sizes === '512x512' && i.purpose === 'maskable');

  assert.ok(any192, '192x192 any icon required');
  assert.ok(any512, '512x512 any icon required');
  assert.ok(maskable512, '512x512 dedicated maskable icon required');
  assert.ok(
    icons.every((i) => i.purpose !== ('any maskable' as unknown)),
    'any and maskable purposes must stay separated'
  );
});

test('detectInstallPlatform identifies standalone, native prompt, iOS, and manual guide states', () => {
  assert.equal(
    detectInstallPlatform({
      isStandalone: true,
      hasDeferredPrompt: true,
      userAgent: 'Mozilla/5.0 Chrome/120.0',
    }),
    'installed'
  );
  assert.equal(
    detectInstallPlatform({
      isStandalone: false,
      hasDeferredPrompt: true,
      userAgent: 'Mozilla/5.0 Chrome/120.0',
    }),
    'native-prompt'
  );
  assert.equal(
    detectInstallPlatform({
      isStandalone: false,
      hasDeferredPrompt: false,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X)',
    }),
    'ios-safari'
  );
  assert.equal(
    isIOSUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5),
    true
  );
  assert.equal(
    detectInstallPlatform({
      isStandalone: false,
      hasDeferredPrompt: false,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0',
    }),
    'manual-guide'
  );
});

test('shouldCacheSwRequest skips mutations, API routes, and Next dev HMR sockets', () => {
  assert.equal(shouldCacheSwRequest('/shop', 'GET'), true);
  assert.equal(shouldCacheSwRequest('/_next/static/chunks/app.js', 'GET'), true);
  assert.equal(shouldCacheSwRequest('/api/store', 'GET'), false);
  assert.equal(shouldCacheSwRequest('/api/orders', 'POST'), false);
  assert.equal(shouldCacheSwRequest('/shop', 'POST'), false);
  assert.equal(shouldCacheSwRequest('/_next/webpack-hmr', 'GET'), false);
});

test('classifySwRequest enforces instant offline-first SWR navigation & RSC separation', () => {
  assert.ok(PRECACHE_ROUTES.includes('/shop'));
  assert.ok(PRECACHE_ROUTES.includes('/cart'));
  assert.ok(PRECACHE_ROUTES.includes('/notifications'));
  assert.ok(PRECACHE_ROUTES.includes('/deals'));

  assert.equal(
    classifySwRequest({ pathname: '/manifest.webmanifest' }),
    'manifest-network-first'
  );
  assert.equal(
    classifySwRequest({ pathname: '/shop', mode: 'navigate' }),
    'navigate-swr'
  );
  assert.equal(
    classifySwRequest({ pathname: '/shop', search: '?_rsc=abc', hasRscHeader: true }),
    'rsc-swr'
  );
  assert.equal(
    classifySwRequest({ pathname: '/src/assets/images/footwear_leather_sneaker_1796320649849.jpg' }),
    'static-cache-first'
  );
  assert.equal(
    classifySwRequest({ pathname: '/api/store', method: 'GET' }),
    'skip'
  );
});
