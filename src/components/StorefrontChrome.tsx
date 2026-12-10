'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { Check, ShoppingBag, X } from 'lucide-react';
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
  const {
    store,
    toastMessage,
    toastPayload,
    dismissToast,
    isBagOpen,
    setIsBagOpen,
  } = useStore();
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

  const hasBottomBarOnMobile =
    !isStudio &&
    !pathname.startsWith('/studio/');

  const handleToastAction = () => {
    if (toastPayload?.actionType === 'open_bag') {
      dismissToast();
      setIsBagOpen(true);
    }
  };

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

        <LayoutGroup id="apnaezee-mobile-search">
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
        </LayoutGroup>

        <BagCheckoutDrawer />
        <BrandPartnerModal />
        <StoreQuickViewModal />
        <ServiceWorkerRegistrar />
        <OfflineIndicator />

        {/* Editorial Aligned Notification Toast */}
        <AnimatePresence>
          {toastMessage && !isBagOpen && (
            <motion.div
              key={toastPayload?.id ?? toastMessage}
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              aria-live="polite"
              className={`fixed z-40 left-3 right-3 sm:left-auto sm:right-6 sm:w-[372px] mx-auto sm:mx-0 max-w-[420px] ${
                hasBottomBarOnMobile ? 'bottom-[68px] lg:bottom-6' : 'bottom-4 lg:bottom-6'
              }`}
            >
              <div className="bg-[#1F2433] text-white rounded-xl border border-white/10 shadow-[0_18px_40px_-10px_rgba(15,23,42,0.4)] px-3.5 py-2.5 flex items-center gap-3">
                {toastPayload?.imageUrl ? (
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-white/10 shrink-0 border border-white/10">
                    <img
                      src={toastPayload.imageUrl}
                      alt={toastPayload.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                    {toastPayload?.actionType === 'open_bag' ? (
                      <ShoppingBag className="w-4 h-4 text-[#FB923C]" aria-hidden="true" />
                    ) : (
                      <Check className="w-4 h-4 text-[#34D399] stroke-[2.5]" aria-hidden="true" />
                    )}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  {toastPayload?.subtitle && (
                    <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#34D399] truncate leading-tight">
                      {toastPayload.subtitle}
                    </p>
                  )}
                  <p className="text-[12.5px] font-semibold text-white truncate leading-snug">
                    {toastPayload?.title ?? toastMessage}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {toastPayload?.actionLabel && (
                    <button
                      type="button"
                      onClick={handleToastAction}
                      className="h-7 px-2.5 rounded-md bg-[#EA580C] hover:bg-[#C2410C] text-white text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors"
                    >
                      {toastPayload.actionLabel}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={dismissToast}
                    aria-label="Dismiss notification"
                    className="w-7 h-7 rounded-md flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
