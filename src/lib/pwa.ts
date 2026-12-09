import type { MetadataRoute } from 'next';

export type InstallPlatform = 'installed' | 'native-prompt' | 'ios-safari' | 'manual-guide';

export const PWA_SHORT_NAME = 'ApnaEzee';

export const PWA_MANIFEST_CONFIG: MetadataRoute.Manifest = {
  id: '/',
  name: 'ApnaEzeeStore',
  short_name: PWA_SHORT_NAME,
  description:
    'Express Indian bazaar and lifestyle store for verified electronics, fashion, footwear, homeware, and fragrances.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  display_override: ['standalone', 'minimal-ui'],
  prefer_related_applications: false,
  orientation: 'portrait-primary',
  background_color: '#FFFBF5',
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
};

export function isIOSUserAgent(userAgent: string, maxTouchPoints = 0): boolean {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return true;
  // Modern iPadOS reports Macintosh in UA with multi-touch support
  if (ua.includes('macintosh') && maxTouchPoints > 1) return true;
  return false;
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
  return true;
}
