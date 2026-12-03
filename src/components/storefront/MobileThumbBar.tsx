'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { Home, LayoutGrid, Search, ShoppingBag, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function MobileThumbBar() {
  const pathname = usePathname();
  const { cartCalculation, bagPulseKey, setIsBagOpen, setIsSearchOpen } = useStore();

  if (pathname === '/studio') return null;

  const isHome = pathname === '/';
  const isShop = pathname === '/shop' || pathname.startsWith('/category') || pathname === '/categories';
  const isAccount = pathname.startsWith('/account') || pathname.startsWith('/orders');

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-surface border-t border-[#E2E8F0]/90 h-[52px] px-1 grid grid-cols-5 items-center shadow-[0_-8px_24px_-8px_rgba(15,23,42,0.12)]"
    >
      <Link
        href="/"
        className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-lg text-[10.5px] font-semibold transition-transform active:scale-95 ${
          isHome ? 'text-[#1D4ED8]' : 'text-[#475569]'
        }`}
      >
        {isHome && (
          <motion.span
            layoutId="mobileThumbActive"
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            className="absolute top-0 w-7 h-0.5 rounded-full bg-[#1D4ED8]"
          />
        )}
        <Home className={`w-[18px] h-[18px] transition-transform ${isHome ? 'scale-110' : ''}`} aria-hidden="true" />
        <span>Home</span>
      </Link>

      <Link
        href="/shop"
        className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-lg text-[10.5px] font-semibold transition-transform active:scale-95 ${
          isShop ? 'text-[#1D4ED8]' : 'text-[#475569]'
        }`}
      >
        {isShop && (
          <motion.span
            layoutId="mobileThumbActive"
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            className="absolute top-0 w-7 h-0.5 rounded-full bg-[#1D4ED8]"
          />
        )}
        <LayoutGrid className={`w-[18px] h-[18px] transition-transform ${isShop ? 'scale-110' : ''}`} aria-hidden="true" />
        <span>Shop</span>
      </Link>

      <button
        type="button"
        onClick={() => setIsSearchOpen(true)}
        className="flex flex-col items-center justify-center gap-0.5 h-11 rounded-lg text-[10.5px] font-semibold text-[#475569] active:scale-95 transition-transform cursor-pointer"
      >
        <Search className="w-[18px] h-[18px]" aria-hidden="true" />
        <span>Search</span>
      </button>

      <motion.button
        key={bagPulseKey}
        initial={bagPulseKey > 0 ? { scale: 0.88 } : false}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 20 }}
        whileTap={{ scale: 0.92 }}
        type="button"
        onClick={() => setIsBagOpen(true)}
        className="relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-lg text-[10.5px] font-semibold text-[#0F172A] cursor-pointer"
      >
        <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
        <span>Bag</span>
        {cartCalculation.itemCount > 0 && (
          <span className="absolute top-1 right-4 min-w-[16px] h-4 px-1 rounded-full bg-[#059669] text-white font-mono text-[9.5px] font-bold flex items-center justify-center shadow-sm">
            {cartCalculation.itemCount}
          </span>
        )}
      </motion.button>

      <Link
        href="/account"
        className={`relative flex flex-col items-center justify-center gap-0.5 h-11 rounded-lg text-[10.5px] font-semibold transition-transform active:scale-95 ${
          isAccount ? 'text-[#1D4ED8]' : 'text-[#475569]'
        }`}
      >
        {isAccount && (
          <motion.span
            layoutId="mobileThumbActive"
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            className="absolute top-0 w-7 h-0.5 rounded-full bg-[#1D4ED8]"
          />
        )}
        <User className={`w-[18px] h-[18px] transition-transform ${isAccount ? 'scale-110' : ''}`} aria-hidden="true" />
        <span>Account</span>
      </Link>
    </nav>
  );
}
