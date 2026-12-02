'use client';

import React from 'react';
import { Search, ShoppingBag } from 'lucide-react';

export type AppSectionTarget = 'collection' | 'offers' | 'track' | 'studio';

interface TopBarProps {
  activeMode: 'storefront' | 'studio';
  bagCount: number;
  onNavigateSection: (target: AppSectionTarget) => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
}

export function TopBar({
  activeMode,
  bagCount,
  onNavigateSection,
  onOpenSearch,
  onOpenBag,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 h-[52px] md:h-[68px] bg-[#F6F6F3]/92 backdrop-blur-md border-b border-[#E3E3DE]">
      <div className="max-w-[1280px] mx-auto h-full px-4 md:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigateSection('collection')}
          className="font-display text-lg md:text-xl font-bold tracking-tight text-[#111110] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
        >
          ApnaEzeeStore
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#575652]"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('collection')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111110] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
              activeMode === 'storefront'
                ? 'text-[#111110] underline underline-offset-8 decoration-[#1D4ED8] decoration-2'
                : ''
            }`}
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('offers')}
            className="whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111110] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
          >
            Offers
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('track')}
            className="whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111110] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className="whitespace-nowrap shrink-0 py-1 inline-flex items-center gap-1.5 transition-colors cursor-pointer hover:text-[#111110] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('studio')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer hover:text-[#111110] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
              activeMode === 'studio'
                ? 'text-[#1D4ED8] font-semibold underline underline-offset-8 decoration-[#1D4ED8] decoration-2'
                : ''
            }`}
          >
            Store Studio
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#111110] text-white text-xs md:text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#272724] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono tabular-nums text-xs opacity-90">({bagCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
