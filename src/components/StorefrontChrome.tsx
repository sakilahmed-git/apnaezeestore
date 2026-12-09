'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TopBar } from './storefront/TopBar';
import { Footer } from './storefront/Footer';
import { MobileThumbBar } from './storefront/MobileThumbBar';
import { SearchOverlay } from './storefront/SearchOverlay';
import { BagCheckoutDrawer } from './storefront/BagCheckoutDrawer';
import { BrandPartnerModal } from './storefront/BrandPartnerModal';
import { StoreQuickViewModal } from './storefront/StoreQuickViewModal';
import { ServiceWorkerRegistrar } from './pwa/ServiceWorkerRegistrar';
import { OfflineIndicator } from './pwa/OfflineIndicator';

const PREFETCH_ROUTES = [
  '/shop',
  '/deals',
  '/flash-sales',
  '/categories',
  '/new-arrivals',
  '/trending',
  '/bestsellers',
  '/gifts',
  '/brands',
  '/wishlist',
  '/account',
  '/orders',
  '/cart',
];

export function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toastMessage, dismissToast } = useStore();
  const isStudio = pathname === '/studio' || pathname.startsWith('/studio/');

  const [hasNavigated, setHasNavigated] = useState(false);
  const [navProgressVisible, setNavProgressVisible] = useState(false);
  const initialPathRef = useRef(pathname);

  // Eagerly prefetch primary storefront routes during browser idle time for instant navigation
  useEffect(() => {
    const prefetchAll = () => {
      for (const route of PREFETCH_ROUTES) {
        if (route !== pathname) {
          router.prefetch(route);
        }
      }
    };

    const win = window as typeof window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(prefetchAll, { timeout: 1200 });
      return () => win.cancelIdleCallback?.(idleId);
    }

    const timer = window.setTimeout(prefetchAll, 350);
    return () => window.clearTimeout(timer);
  }, [pathname, router]);

  useEffect(() => {
    if (pathname !== initialPathRef.current) {
      setHasNavigated(true);
      setNavProgressVisible(true);
      const timer = setTimeout(() => setNavProgressVisible(false), 260);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FFFBF5] text-[#0B1936] overflow-x-clip">
        {/* Top Sunset Orange Route Progress Bar */}
        <AnimatePresence>
          {navProgressVisible && (
            <motion.div
              key={`progress-${pathname}`}
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-gradient-to-r from-[#F97316] via-[#FB7185] to-[#FACC15] shadow-[0_0_12px_rgba(249,115,22,0.6)] pointer-events-none"
            />
          )}
        </AnimatePresence>

        {!isStudio && <TopBar />}

        <motion.div
          key={pathname}
          initial={hasNavigated ? { opacity: 0.86, y: 4 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1"
        >
          {children}
        </motion.div>

        {!isStudio && <Footer />}
        {!isStudio && <MobileThumbBar />}

        <SearchOverlay />
        <BagCheckoutDrawer />
        <BrandPartnerModal />
        <StoreQuickViewModal />
        <ServiceWorkerRegistrar />
        <OfflineIndicator />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key={toastMessage}
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 480, damping: 28 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-16 lg:bottom-6 right-3 sm:right-6 z-50 max-w-sm glass-dark text-white px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-medium"
            >
              <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" aria-hidden="true" />
              <span className="flex-1">{toastMessage}</span>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
