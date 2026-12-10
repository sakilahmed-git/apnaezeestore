'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { Home, LayoutGrid, ShoppingBag, Tag, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function MobileThumbBar() {
  const pathname = usePathname();
  const { cartCalculation, bagPulseKey, setIsBagOpen, isBagOpen, isSearchOpen } = useStore();
  const [hiddenByScroll, setHiddenByScroll] = useState(false);

  const lastScrollYRef = useRef(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const scheduleIdleReveal = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        setHiddenByScroll(false);
      }, 420);
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (currentY < 48) {
        setHiddenByScroll(false);
      } else if (delta > 6) {
        setHiddenByScroll(true);
      } else if (delta < -4) {
        setHiddenByScroll(false);
      }

      lastScrollYRef.current = currentY;
      scheduleIdleReveal();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  // Yield bottom space on PDP, Cart, and Checkout where dedicated 1-tap commerce action bars live
  if (
    pathname === '/studio' ||
    pathname.startsWith('/studio/') ||
    pathname.startsWith('/product/') ||
    pathname === '/cart' ||
    pathname === '/checkout'
  ) {
    return null;
  }

  const isVisible = !hiddenByScroll || isBagOpen || isSearchOpen;

  const isHome = pathname === '/';
  const isShop =
    pathname === '/shop' ||
    pathname.startsWith('/category') ||
    pathname === '/categories';
  const isFlash = pathname === '/flash-sales' || pathname === '/deals';
  const isAccount = pathname.startsWith('/account') || pathname.startsWith('/orders');

  return (
    <motion.nav
      aria-label="Mobile quick navigation"
      initial={false}
      animate={{
        y: isVisible ? 0 : '118%',
        opacity: isVisible ? 1 : 0,
      }}
      transition={{ type: 'spring', stiffness: 440, damping: 34, mass: 0.85 }}
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EDEBED] h-[48px] px-1.5 grid grid-cols-5 items-center shadow-[0_-8px_24px_-10px_rgba(15,23,42,0.12)] will-change-transform"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <Link
        href="/"
        prefetch
        className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[10px] font-semibold transition-transform active:scale-92 ${
          isHome ? 'text-[#EA580C]' : 'text-[#535766]'
        }`}
      >
        {isHome && (
          <motion.span
            layoutId="mobileThumbActive"
            transition={{ type: 'spring', stiffness: 520, damping: 32 }}
            className="absolute top-0 w-7 h-[2.5px] rounded-full bg-[#EA580C]"
          />
        )}
        <Home
          className={`w-[18px] h-[18px] transition-transform ${
            isHome ? 'scale-110 stroke-[2.3]' : ''
          }`}
          aria-hidden="true"
        />
        <span>Home</span>
      </Link>

      <Link
        href="/shop"
        prefetch
        className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[10px] font-semibold transition-transform active:scale-92 ${
          isShop ? 'text-[#EA580C]' : 'text-[#535766]'
        }`}
      >
        {isShop && (
          <motion.span
            layoutId="mobileThumbActive"
            transition={{ type: 'spring', stiffness: 520, damping: 32 }}
            className="absolute top-0 w-7 h-[2.5px] rounded-full bg-[#EA580C]"
          />
        )}
        <LayoutGrid
          className={`w-[18px] h-[18px] transition-transform ${
            isShop ? 'scale-110 stroke-[2.3]' : ''
          }`}
          aria-hidden="true"
        />
        <span>Shop</span>
      </Link>

      <Link
        href="/flash-sales"
        prefetch
        className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[10px] font-semibold transition-transform active:scale-92 ${
          isFlash ? 'text-[#EA580C]' : 'text-[#535766]'
        }`}
      >
        {isFlash && (
          <motion.span
            layoutId="mobileThumbActive"
            transition={{ type: 'spring', stiffness: 520, damping: 32 }}
            className="absolute top-0 w-7 h-[2.5px] rounded-full bg-[#EA580C]"
          />
        )}
        <Tag
          className={`w-[18px] h-[18px] transition-transform ${
            isFlash ? 'scale-110 text-[#EA580C] stroke-[2.3]' : ''
          }`}
          aria-hidden="true"
        />
        <span>Deals</span>
      </Link>

      <Link
        href="/account"
        prefetch
        className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[10px] font-semibold transition-transform active:scale-92 ${
          isAccount ? 'text-[#EA580C]' : 'text-[#535766]'
        }`}
      >
        {isAccount && (
          <motion.span
            layoutId="mobileThumbActive"
            transition={{ type: 'spring', stiffness: 520, damping: 32 }}
            className="absolute top-0 w-7 h-[2.5px] rounded-full bg-[#EA580C]"
          />
        )}
        <User
          className={`w-[18px] h-[18px] transition-transform ${
            isAccount ? 'scale-110 stroke-[2.3]' : ''
          }`}
          aria-hidden="true"
        />
        <span>Account</span>
      </Link>

      <motion.button
        key={bagPulseKey}
        initial={bagPulseKey > 0 ? { scale: 0.86 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 20 }}
        whileTap={{ scale: 0.9 }}
        type="button"
        onClick={() => setIsBagOpen(true)}
        className="relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-xl text-[10px] font-semibold text-[#282C3F] cursor-pointer"
      >
        <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
        <span>Bag</span>
        {cartCalculation.itemCount > 0 && (
          <span className="absolute top-1 right-3.5 min-w-[16px] h-4 px-1 rounded-full bg-[#EA580C] text-white font-mono text-[9.5px] font-bold flex items-center justify-center shadow-sm">
            {cartCalculation.itemCount}
          </span>
        )}
      </motion.button>
    </motion.nav>
  );
}
