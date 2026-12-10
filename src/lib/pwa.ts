import type { MetadataRoute } from 'next';

export type InstallPlatform = 'installed' | 'native-prompt' | 'ios-safari' | 'manual-guide';

export type DeviceOS = 'ios' | 'android' | 'desktop';

export type SwCacheStrategy =
  | 'manifest-network-first'
  | 'navigate-network-first'
  | 'rsc-network-first'
  | 'code-network-first'
  | 'static-cache-first'
  | 'skip';

export const PWA_SHORT_NAME = 'ApnaEzee';
export const NATIVE_APP_ID = 'com.apnaezee.store';

export const PRECACHE_ROUTES: string[] = [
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

export const PRECACHE_ASSETS: string[] = [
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
  '/src/assets/images/hero_workstation_craft_1796320650666.jpg',
];

export type ExtendedWebAppManifest = MetadataRoute.Manifest & {
  launch_handler?: {
    client_mode: 'auto' | 'focus-existing' | 'navigate-existing' | 'navigate-new';
  };
  screenshots?: Array<{
    src: string;
    sizes: string;
    type: string;
    form_factor?: 'narrow' | 'wide';
    label?: string;
  }>;
  shortcuts?: Array<{
    name: string;
    short_name?: string;
    description?: string;
    url: string;
    icons?: Array<{ src: string; sizes: string; type?: string }>;
  }>;
};

export const PWA_MANIFEST_CONFIG: ExtendedWebAppManifest = {
  id: '/',
  name: 'ApnaEzeeStore',
  short_name: PWA_SHORT_NAME,
  description:
    'Express Indian bazaar and lifestyle store for verified electronics, fashion, footwear, homeware, and fragrances.',
  start_url: '/?source=pwa',
  scope: '/',
  display: 'standalone',
  display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
  launch_handler: {
    client_mode: 'focus-existing',
  },
  prefer_related_applications: false,
  orientation: 'portrait-primary',
  background_color: '#FFFFFF',
  theme_color: '#EA580C',
  categories: ['shopping', 'lifestyle'],
  icons: [
    {
      src: '/pwa-192x192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/pwa-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/pwa-maskable-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
  screenshots: [
    {
      src: '/screenshots/mobile-home.png',
      sizes: '540x960',
      type: 'image/png',
      form_factor: 'narrow',
      label: 'ApnaEzeeStore iOS & Android Shopping App',
    },
    {
      src: '/screenshots/desktop-home.png',
      sizes: '1280x720',
      type: 'image/png',
      form_factor: 'wide',
      label: 'ApnaEzeeStore Desktop Web App',
    },
  ],
  shortcuts: [
    {
      name: 'Shop All Products',
      short_name: 'Shop',
      description: 'Browse verified electronics, apparel, footwear & ceramics',
      url: '/shop',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
    },
    {
      name: 'Live Flash Deals',
      short_name: 'Flash',
      description: 'View timed flash drops and curated bundles',
      url: '/flash-sales',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
    },
    {
      name: 'My Bag & Checkout',
      short_name: 'Bag',
      description: 'Open shopping bag and instant INR checkout',
      url: '/cart',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
    },
    {
      name: 'Track My Orders',
      short_name: 'Orders',
      description: 'Check live courier tracking and order updates',
      url: '/orders',
      icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
    },
  ],
};

export function isIOSUserAgent(userAgent: string, maxTouchPoints = 0): boolean {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return true;
  // Modern iPadOS reports Macintosh in UA with multi-touch support
  if (ua.includes('macintosh') && maxTouchPoints > 1) return true;
  return false;
}

export function detectDeviceOS(userAgent: string, maxTouchPoints = 0): DeviceOS {
  if (isIOSUserAgent(userAgent, maxTouchPoints)) return 'ios';
  if (userAgent.toLowerCase().includes('android')) return 'android';
  return 'desktop';
}

export function detectInstallPlatform(options: {
  isStandalone: boolean;
  hasDeferredPrompt: boolean;
  userAgent: string;
  maxTouchPoints?: number;
}): InstallPlatform {
  if (options.isStandalone) return 'installed';
  if (options.hasDeferredPrompt) return 'native-prompt';
  if (isIOSUserAgent(options.userAgent, options.maxTouchPoints)) return 'ios-safari';
  return 'manual-guide';
}

export function shouldCacheSwRequest(urlPathname: string, method = 'GET'): boolean {
  if (method.toUpperCase() !== 'GET') return false;
  if (urlPathname.startsWith('/api/')) return false;
  if (urlPathname.startsWith('/_next/webpack-hmr')) return false;
  if (urlPathname.startsWith('/_next/static/webpack/')) return false;
  return true;
}

export function classifySwRequest(options: {
  pathname: string;
  search?: string;
  method?: string;
  mode?: string;
  hasRscHeader?: boolean;
}): SwCacheStrategy {
  const method = options.method ?? 'GET';
  if (!shouldCacheSwRequest(options.pathname, method)) return 'skip';

  if (options.pathname === '/manifest.webmanifest') {
    return 'manifest-network-first';
  }

  const search = options.search ?? '';
  if (options.hasRscHeader || search.includes('_rsc=')) {
    return 'rsc-network-first';
  }

  if (options.mode === 'navigate') {
    return 'navigate-network-first';
  }

  if (
    options.pathname.startsWith('/_next/static/') ||
    /\.(?:js|css)$/i.test(options.pathname)
  ) {
    return 'code-network-first';
  }

  const isMediaAsset =
    options.pathname.startsWith('/assets/') ||
    options.pathname.startsWith('/src/assets/') ||
    options.pathname.startsWith('/screenshots/') ||
    /\.(?:png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(options.pathname);

  return isMediaAsset ? 'static-cache-first' : 'skip';
}
