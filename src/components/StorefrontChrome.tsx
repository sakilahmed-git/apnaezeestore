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
];

export function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { store, toastMessage, dismissToast, isBagOpen } = useStore();
  const isStudio = pathname === '/studio' || pathname.startsWith('/studio/');

  const [hasNavigated, setHasNavigated] = useState(false);
  const [navProgressVisible, setNavProgressVisible] = useState(false);
  const initialPathRef = useRef(pathname);

  // Eagerly prefetch storefront routes & popular product pages on idle so navigation feels instant & offline-ready
  useEffect(() => {
    const productRoutes = store.products
      .filter((p) => p.active && (p.featured || p.bestseller || p.trending))
      .slice(0, 10)
      .map((p) => `/product/${p.slug}`);

    const allRoutes = [...PREFETCH_ROUTES, ...productRoutes];

    const prefetchAll = () => {
      for (const route of allRoutes) {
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
      const idleId = win.requestIdleCallback(prefetchAll, { timeout: 900 });
      return () => win.cancelIdleCallback?.(idleId);
    }

    const timer = window.setTimeout(prefetchAll, 200);
    return () => window.clearTimeout(timer);
  }, [pathname, router, store.products]);

  useEffect(() => {
    if (pathname !== initialPathRef.current) {
      setHasNavigated(true);
      setNavProgressVisible(true);
      const timer = setTimeout(() => setNavProgressVisible(false), 180);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-[#282C3F] overflow-x-clip">
        {/* Crisp Minimal Route Progress Bar */}
        <AnimatePresence>
          {navProgressVisible && (
            <motion.div
              key={`progress-${pathname}`}
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] bg-[#EA580C] pointer-events-none"
            />
          )}
        </AnimatePresence>

        {!isStudio && <TopBar />}

        <motion.div
          key={pathname}
          initial={hasNavigated ? { opacity: 0.96 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.08 }}
          className="flex-1 bg-white"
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
          {toastMessage && !isBagOpen && (
            <motion.div
              key={toastMessage}
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 480, damping: 28 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-18 lg:bottom-6 right-3 sm:right-6 z-40 max-w-sm bg-white border border-[#EDEBED] text-[#282C3F] px-4 py-2.5 rounded-xl shadow-[0_14px_34px_-12px_rgba(15,23,42,0.16)] flex items-center gap-2.5 text-xs font-semibold"
            >
              <CheckCircle2 className="w-4 h-4 text-[#03A685] shrink-0" aria-hidden="true" />
              <span className="flex-1">{toastMessage}</span>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="text-[#535766] hover:text-[#282C3F] cursor-pointer"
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
