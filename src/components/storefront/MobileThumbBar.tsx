'use client';

import React from 'react';
import { LayoutGrid, PackageSearch, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import type { AppSectionTarget } from './TopBar';

interface MobileThumbBarProps {
  activeMode: 'storefront' | 'studio';
  activeTarget: AppSectionTarget;
  bagCount: number;
  onNavigateSection: (target: AppSectionTarget) => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
}

export function MobileThumbBar({
  activeMode,
  activeTarget,
  bagCount,
  onNavigateSection,
  onOpenSearch,
  onOpenBag,
}: MobileThumbBarProps) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E3E3DE] grid grid-cols-5 items-center px-1"
    >
      <button
        type="button"
        onClick={() => onNavigateSection('collection')}
        className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
          activeMode === 'storefront' && activeTarget === 'collection'
            ? 'text-[#1D4ED8]'
            : 'text-[#575652]'
        }`}
      >
        <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="text-[10px] font-medium tracking-tight">Shop</span>
      </button>

      <button
        type="button"
        onClick={onOpenSearch}
        className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#575652] cursor-pointer"
      >
        <Search className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="text-[10px] font-medium tracking-tight">Search</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateSection('track')}
        className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
          activeMode === 'storefront' && activeTarget === 'track'
            ? 'text-[#1D4ED8]'
            : 'text-[#575652]'
        }`}
      >
        <PackageSearch className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="text-[10px] font-medium tracking-tight">Orders</span>
      </button>

      <button
        type="button"
        onClick={onOpenBag}
        aria-label={`Bag (${bagCount})`}
        className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#575652] cursor-pointer relative"
      >
        <div className="relative">
          <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
          {bagCount > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#1D4ED8] text-white font-mono text-[9px] font-semibold flex items-center justify-center">
              {bagCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-medium tracking-tight">Bag</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateSection('studio')}
        className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
          activeMode === 'studio' ? 'text-[#1D4ED8]' : 'text-[#575652]'
        }`}
      >
        <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="text-[10px] font-medium tracking-tight">Studio</span>
      </button>
    </nav>
  );
}
