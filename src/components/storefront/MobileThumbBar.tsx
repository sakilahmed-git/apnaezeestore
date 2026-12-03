'use client';

import React from 'react';
import { LayoutGrid, Search, ShoppingBag, SlidersHorizontal, User } from 'lucide-react';
import type { AppSectionTarget } from './TopBar';

interface MobileThumbBarProps {
  activeMode: 'storefront' | 'studio';
  activeTarget: AppSectionTarget;
  bagCount: number;
  wishlistCount: number;
  onNavigateSection: (target: AppSectionTarget) => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
}

export function MobileThumbBar({
  activeMode,
  activeTarget,
  bagCount,
  wishlistCount,
  onNavigateSection,
  onOpenSearch,
  onOpenBag,
}: MobileThumbBarProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] bg-white/95 backdrop-blur-md border-t border-[#E6E4DD] grid grid-cols-5 items-center px-1"
    >
      <button
        type="button"
        onClick={() => onNavigateSection('collection')}
        className={`h-[50px] w-full flex flex-col items-center justify-center gap-1 py-1 leading-none cursor-pointer ${
          activeMode === 'storefront' && activeTarget === 'collection'
            ? 'text-[#111111] font-semibold'
            : 'text-[#71717A]'
        }`}
      >
        <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="text-[10px] leading-none tracking-tight">Shop</span>
      </button>

      <button
        type="button"
        onClick={onOpenSearch}
        className="h-[50px] w-full flex flex-col items-center justify-center gap-1 py-1 leading-none text-[#71717A] cursor-pointer"
      >
        <Search className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="text-[10px] leading-none tracking-tight">Search</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateSection('account')}
        aria-label={`Customer account (${wishlistCount} saved)`}
        className={`h-[50px] w-full flex flex-col items-center justify-center gap-1 py-1 leading-none cursor-pointer relative ${
          activeMode === 'storefront' && activeTarget === 'account'
            ? 'text-[#111111] font-semibold'
            : 'text-[#71717A]'
        }`}
      >
        <span className="relative inline-flex items-center justify-center w-5 h-5">
          <User className="w-[18px] h-[18px]" aria-hidden="true" />
          {wishlistCount > 0 && (
            <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#B45309] text-white font-mono text-[9px] font-bold flex items-center justify-center">
              {wishlistCount}
            </span>
          )}
        </span>
        <span className="text-[10px] leading-none tracking-tight">Saved</span>
      </button>

      <button
        type="button"
        onClick={onOpenBag}
        aria-label={`Bag (${bagCount})`}
        className="h-[50px] w-full flex flex-col items-center justify-center gap-1 py-1 leading-none text-[#71717A] cursor-pointer relative"
      >
        <span className="relative inline-flex items-center justify-center w-5 h-5">
          <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
          {bagCount > 0 && (
            <span className="absolute -top-1 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#111111] text-white font-mono text-[9px] font-bold flex items-center justify-center">
              {bagCount}
            </span>
          )}
        </span>
        <span className="text-[10px] leading-none tracking-tight">Bag</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateSection('studio')}
        className={`h-[50px] w-full flex flex-col items-center justify-center gap-1 py-1 leading-none cursor-pointer ${
          activeMode === 'studio' ? 'text-[#111111] font-semibold' : 'text-[#71717A]'
        }`}
      >
        <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="text-[10px] leading-none tracking-tight">Studio</span>
      </button>
    </nav>
  );
}
