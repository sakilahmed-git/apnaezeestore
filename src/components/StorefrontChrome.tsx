'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TopBar } from './storefront/TopBar';
import { Footer } from './storefront/Footer';
import { MobileThumbBar } from './storefront/MobileThumbBar';
import { SearchOverlay } from './storefront/SearchOverlay';
import { BagCheckoutDrawer } from './storefront/BagCheckoutDrawer';
import { BrandPartnerModal } from './storefront/BrandPartnerModal';

export function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { toastMessage, dismissToast } = useStore();
  const isStudio = pathname === '/studio' || pathname.startsWith('/studio/');

  const [hasNavigated, setHasNavigated] = useState(false);
  const [navProgressVisible, setNavProgressVisible] = useState(false);
  const initialPathRef = useRef(pathname);

  useEffect(() => {
    if (pathname !== initialPathRef.current) {
      setHasNavigated(true);
      setNavProgressVisible(true);
      const timer = setTimeout(() => setNavProgressVisible(false), 380);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F1F3F6] text-[#0F172A] overflow-x-clip">
        {/* Top Cinematic Route Progress Bar */}
        <AnimatePresence>
          {navProgressVisible && (
            <motion.div
              key={`progress-${pathname}`}
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-[#1D4ED8] shadow-[0_0_12px_rgba(29,78,216,0.75)] pointer-events-none"
            />
          )}
        </AnimatePresence>

        {!isStudio && <TopBar />}

        <motion.div
          key={pathname}
          initial={hasNavigated ? { opacity: 0, y: 10, scale: 0.996 } : false}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1"
        >
          {children}
        </motion.div>

        {!isStudio && <Footer />}
        {!isStudio && <MobileThumbBar />}

        <SearchOverlay />
        <BagCheckoutDrawer />
        <BrandPartnerModal />

        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key={toastMessage}
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 460, damping: 28 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-16 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm glass-dark text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-medium"
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" aria-hidden="true" />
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
