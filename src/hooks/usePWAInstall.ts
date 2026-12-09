'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  PRECACHE_ROUTES,
  detectDeviceOS,
  detectInstallPlatform,
  isIOSUserAgent,
  type DeviceOS,
} from '../lib/pwa';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [deviceOS, setDeviceOS] = useState<DeviceOS>('desktop');
  const [isEmbedded, setIsEmbedded] = useState(false);
  const [standaloneUrl, setStandaloneUrl] = useState('');
  const [swReady, setSwReady] = useState(false);
  const [cachedRoutesCount, setCachedRoutesCount] = useState(0);
  const [syncingOffline, setSyncingOffline] = useState(false);

  const refreshCacheStats = useCallback(async () => {
    if (typeof window === 'undefined' || !('caches' in window)) return 0;
    try {
      const keys = await window.caches.keys();
      const pageCacheName = keys.find((k) => k.startsWith('apnaezee-pages'));
      if (!pageCacheName) return 0;
      const cache = await window.caches.open(pageCacheName);
      const cachedRequests = await cache.keys();
      setCachedRoutesCount(cachedRequests.length);
      return cachedRequests.length;
    } catch {
      return 0;
    }
  }, []);

  useEffect(() => {
    const checkStandalone = () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    setIsInstalled(checkStandalone());
    setIsIOS(isIOSUserAgent(window.navigator.userAgent, window.navigator.maxTouchPoints));
    setDeviceOS(detectDeviceOS(window.navigator.userAgent, window.navigator.maxTouchPoints));
    setIsEmbedded(window.self !== window.top);
    setStandaloneUrl(window.location.href);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => {
          setSwReady(true);
          void refreshCacheStats();
        })
        .catch(() => {
          // Ignore service worker check errors in restricted sandboxes
        });
    }

    const media = window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsInstalled(true);
    };

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    media.addEventListener('change', handleDisplayChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      media.removeEventListener('change', handleDisplayChange);
    };
  }, [refreshCacheStats]);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const syncOfflineCatalog = useCallback(async () => {
    if (typeof window === 'undefined') return 0;
    setSyncingOffline(true);
    try {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        const synced = await new Promise<number>((resolve) => {
          const channel = new MessageChannel();
          const timeout = window.setTimeout(async () => {
            const count = await refreshCacheStats();
            resolve(count);
          }, 2500);

          channel.port1.onmessage = (event) => {
            window.clearTimeout(timeout);
            const count = Number(event.data?.cachedRoutes ?? PRECACHE_ROUTES.length);
            setCachedRoutesCount(count);
            resolve(count);
          };

          navigator.serviceWorker.controller?.postMessage(
            { type: 'SYNC_OFFLINE_CATALOG' },
            [channel.port2]
          );
        });
        return synced;
      }
      const count = await refreshCacheStats();
      return count;
    } finally {
      setSyncingOffline(false);
    }
  }, [refreshCacheStats]);

  const platform = detectInstallPlatform({
    isStandalone: isInstalled,
    hasDeferredPrompt: Boolean(deferredPrompt),
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
    maxTouchPoints: typeof window !== 'undefined' ? window.navigator.maxTouchPoints : 0,
  });

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    deviceOS,
    isEmbedded,
    standaloneUrl,
    swReady,
    cachedRoutesCount,
    totalPrecacheRoutes: PRECACHE_ROUTES.length,
    syncingOffline,
    platform,
    install,
    syncOfflineCatalog,
  };
}
