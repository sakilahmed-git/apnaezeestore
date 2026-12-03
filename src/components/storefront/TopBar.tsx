'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Search, ShoppingBag, User } from 'lucide-react';

export type AppSectionTarget = 'collection' | 'offers' | 'track' | 'account' | 'studio';

interface TopBarProps {
  activeMode: 'storefront' | 'studio';
  activeTarget: AppSectionTarget;
  bagCount: number;
  wishlistCount: number;
  onNavigateSection: (target: AppSectionTarget) => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
}

export function TopBar({
  activeMode,
  activeTarget,
  bagCount,
  wishlistCount,
  onNavigateSection,
  onOpenSearch,
  onOpenBag,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6E4DD]">
      <div className="max-w-[1280px] mx-auto h-[58px] md:h-[68px] px-4 md:px-8 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Editorial Retail Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateSection('collection')}
          className="font-serif text-xl md:text-2xl font-semibold tracking-tight text-[#111111] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
        >
          ApnaEzeeStore
        </button>

        {/* Zone 2: Clean Single-Line Storefront Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-[13px] font-medium text-[#52525B]"
        >
          {(
            [
              { id: 'collection', label: 'Collection' },
              { id: 'offers', label: 'Sets & Offers' },
              { id: 'track', label: 'Track Order' },
              { id: 'studio', label: 'Store Studio' },
            ] as const
          ).map((item) => {
            const isCurrent =
              item.id === 'studio'
                ? activeMode === 'studio'
                : activeMode === 'storefront' && activeTarget === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateSection(item.id)}
                className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer hover:text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded ${
                  isCurrent ? 'text-[#111111] font-semibold' : ''
                }`}
              >
                {item.label}
                {isCurrent && (
                  <motion.span
                    layoutId="topbar-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#111111] rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Quick Search, Account & Bag Actions */}
        <div className="flex items-center gap-2 md:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search catalog and offers"
            className="hidden sm:inline-flex items-center gap-2 h-[38px] px-3 rounded-full bg-[#F4F3EF] hover:bg-[#ECEAE3] text-xs font-medium text-[#52525B] hover:text-[#111111] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Search</span>
            <kbd className="hidden lg:inline-block font-mono text-[10px] text-[#71717A] bg-white px-1.5 py-0.5 rounded border border-[#E6E4DD]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('account')}
            aria-label={`Account and saved items (${wishlistCount})`}
            className="hidden md:inline-flex items-center gap-1.5 h-[38px] px-3 rounded-full hover:bg-[#F4F3EF] text-xs font-medium text-[#52525B] hover:text-[#111111] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Account{wishlistCount > 0 ? ` (${wishlistCount})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className={`btn-sheen inline-flex items-center gap-2 px-4 h-[38px] rounded-full text-xs md:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
              bagCount > 0
                ? 'bg-[#111111] text-white hover:bg-[#27272A]'
                : 'bg-[#F4F3EF] text-[#111111] hover:bg-[#E7E5DE] border border-[#E6E4DD]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono tabular-nums text-xs">({bagCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
