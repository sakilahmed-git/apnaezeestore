'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, Tag, X, Zap } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

type SearchQuickFilter = 'all' | 'under5k' | 'deals' | 'express';

export function SearchOverlay() {
  const router = useRouter();
  const {
    store,
    isSearchOpen,
    setIsSearchOpen,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
  } = useStore();
  const [query, setQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<SearchQuickFilter>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
      setQuickFilter('all');
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  const normalized = query.trim().toLowerCase();

  const matchingBrands = useMemo(() => {
    const active = store.brands.filter((b) => b.status === 'ACTIVE');
    if (!normalized) return active.slice(0, 4);
    return active
      .filter(
        (b) =>
          b.name.toLowerCase().includes(normalized) ||
          b.tagline.toLowerCase().includes(normalized)
      )
      .slice(0, 4);
  }, [normalized, store.brands]);

  const matchingDepts = useMemo(() => {
    if (!normalized) return [];
    return store.departments
      .filter(
        (d) =>
          d.name.toLowerCase().includes(normalized) ||
          d.subcategories.some((s) => s.toLowerCase().includes(normalized))
      )
      .slice(0, 3);
  }, [normalized, store.departments]);

  const matchingProducts = useMemo(() => {
    let pool = store.products.filter((p) => p.active);

    if (quickFilter === 'under5k') {
      pool = pool.filter(
        (p) => getProductDisplayPricing(p, 0, store.campaigns).effectiveUnitPrice <= 5000
      );
    } else if (quickFilter === 'deals') {
      pool = pool.filter(
        (p) => getProductDisplayPricing(p, 0, store.campaigns).discountPercent > 0
      );
    } else if (quickFilter === 'express') {
      pool = pool.filter((p) => (p.deliveryDays ?? 3) <= 2);
    }

    if (!normalized) return pool.slice(0, 6);

    return pool
      .filter((p) => {
        const brandName = store.brands.find((b) => b.id === p.brandId)?.name ?? '';
        const text = `${p.name} ${p.subtitle} ${p.category} ${p.subcategory} ${brandName}`.toLowerCase();
        return text.includes(normalized);
      })
      .slice(0, 8);
  }, [normalized, quickFilter, store.brands, store.campaigns, store.products]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) addRecentSearch(trimmed);
    setIsSearchOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-sm flex items-start justify-center sm:pt-10 sm:px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search store catalog"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsSearchOpen(false);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:max-w-[780px] h-full sm:h-auto sm:max-h-[86vh] bg-white sm:rounded-3xl shadow-[0_28px_72px_rgba(15,23,42,0.28)] overflow-hidden flex flex-col text-[#0F172A]"
          >
            {/* Sunrise Aura Top Search Bar (Screenshot 1) */}
            <div className="bg-sunrise-header px-3 sm:px-5 pt-3 pb-3 border-b border-[#FBCFE8]/60">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 bg-white border border-[#FBCFE8] rounded-full px-3 h-11 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="w-8 h-8 -ml-1 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-[#FFF1F2] cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search "Kurtas", "Sneakers", "Headphones"...'
                  className="flex-1 bg-transparent text-sm text-[#0F172A] placeholder-[#64748B] focus:outline-none min-w-0"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <Search className="w-4 h-4 text-[#FF3F6C] shrink-0 mr-1" aria-hidden="true" />
                )}
              </form>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-white">
              {/* Recent Searches with Thumbnail Chips (Screenshot 1) */}
              {!normalized && recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-xs font-bold text-[#0F172A]">Recent searches</p>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-xs font-semibold text-[#64748B] hover:text-[#FF3F6C] underline underline-offset-2 cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
                    {recentSearches.map((term) => {
                      const sample = store.products.find(
                        (p) =>
                          p.active &&
                          `${p.name} ${p.subcategory} ${p.category}`
                            .toLowerCase()
                            .includes(term.toLowerCase())
                      );
                      return (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="inline-flex items-center gap-2 h-9 pl-1.5 pr-3.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#FF3F6C] text-xs font-medium text-[#0F172A] shrink-0 cursor-pointer transition-colors"
                        >
                          <span className="w-6 h-6 rounded-full overflow-hidden bg-white border border-[#E2E8F0] shrink-0">
                            {sample ? (
                              <img
                                src={sample.imageUrl}
                                alt={term}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Search className="w-3 h-3 m-1.5 text-[#64748B]" aria-hidden="true" />
                            )}
                          </span>
                          <span className="whitespace-nowrap">{term}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Continue Browsing These Brands (Screenshot 1 Tall Cards) */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-sm font-display font-bold text-[#0F172A]">
                    {normalized ? 'Matching brand houses' : 'Continue browsing these brands'}
                  </p>
                  <Link
                    href="/brands"
                    onClick={() => setIsSearchOpen(false)}
                    className="text-xs font-semibold text-[#FF3F6C] hover:underline"
                  >
                    All Brands →
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {matchingBrands.map((brand) => {
                    const brandProduct = store.products.find(
                      (p) => p.active && p.brandId === brand.id
                    );
                    return (
                      <Link
                        key={brand.id}
                        href={`/brands/${brand.slug}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="group rounded-2xl border border-[#E2E8F0] hover:border-[#FF3F6C] bg-white overflow-hidden flex flex-col shadow-2xs transition-all"
                      >
                        <div className="aspect-[4/4.2] w-full bg-[#F8FAFC] overflow-hidden">
                          {brandProduct ? (
                            <img
                              src={brandProduct.imageUrl}
                              alt={brand.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full bg-sunrise-aura" />
                          )}
                        </div>
                        <div className="p-2.5 text-center">
                          <p className="font-display text-xs font-bold uppercase tracking-wide text-[#0F172A] truncate">
                            {brand.name}
                          </p>
                          <p className="text-[10.5px] text-[#64748B] truncate mt-0.5">
                            {brandProduct?.subcategory ?? brand.origin}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Matching Departments when searching */}
              {matchingDepts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {matchingDepts.map((dept) => (
                    <Link
                      key={dept.slug}
                      href={`/category/${dept.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="p-2.5 rounded-xl bg-[#FFF1F5] border border-[#FBCFE8] hover:border-[#FF3F6C] flex items-center justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase text-[#FF3F6C]">Department</p>
                        <p className="text-xs font-bold text-[#0F172A] truncate">{dept.name}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FF3F6C] shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}

              {/* Quick Interactive Filter Chips (Screenshot 1) */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {(
                  [
                    { id: 'all', label: 'All Matches', icon: SlidersHorizontal },
                    { id: 'deals', label: 'On Deal', icon: Tag },
                    { id: 'under5k', label: 'Under ₹5,000', icon: Tag },
                    { id: 'express', label: 'Express 48h', icon: Zap },
                  ] as const
                ).map((chip) => {
                  const active = quickFilter === chip.id;
                  const Icon = chip.icon;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setQuickFilter(chip.id)}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold border shrink-0 cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#0F172A]'
                      }`}
                    >
                      <Icon className="w-3 h-3" aria-hidden="true" />
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Matching Product Results */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                    {normalized ? `Results (${matchingProducts.length})` : 'Instant Picks'}
                  </p>
                  <Link
                    href={query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/shop'}
                    onClick={() => {
                      if (query.trim()) addRecentSearch(query.trim());
                      setIsSearchOpen(false);
                    }}
                    className="text-xs font-bold text-[#FF3F6C] hover:underline"
                  >
                    See all results →
                  </Link>
                </div>

                {matchingProducts.length === 0 ? (
                  <div className="py-8 text-center bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0]">
                    <p className="text-sm font-semibold text-[#0F172A]">
                      No products found for &ldquo;{query}&rdquo;
                    </p>
                    <p className="text-xs text-[#475569] mt-1">
                      Try Overshirt, Headphones, Kurta, Sneakers, or Gifts.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchingProducts.map((product, idx) => {
                      const pricing = getProductDisplayPricing(product, 0, store.campaigns);
                      const brandName = store.brands.find((b) => b.id === product.brandId)?.name;
                      const inBag = store.cart.some((c) => c.productId === product.id);
                      return (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.14, delay: Math.min(idx * 0.02, 0.1) }}
                        >
                          <Link
                            href={`/product/${product.slug}`}
                            onClick={() => {
                              if (query.trim()) addRecentSearch(query.trim());
                              setIsSearchOpen(false);
                            }}
                            className="flex items-center gap-3 p-2.5 rounded-2xl border border-[#E2E8F0] hover:border-[#FF3F6C] bg-white transition-all"
                          >
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#F8FAFC]">
                              <ProductVisual product={product} zoomOnHover={false} className="w-full h-full" />
                              {inBag && (
                                <span className="absolute bottom-0.5 left-0.5 right-0.5 bg-[#7C3AED]/90 text-white text-[8.5px] font-bold text-center rounded">
                                  In bag
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] truncate">
                                {brandName} · {product.subcategory}
                              </p>
                              <p className="font-display text-xs sm:text-sm font-bold text-[#0F172A] truncate mt-0.5">
                                {product.name}
                              </p>
                              <div className="flex items-baseline gap-1.5 mt-1">
                                <span className="font-mono text-xs sm:text-sm font-bold text-[#0F172A] tabular-nums">
                                  {formatINR(pricing.effectiveUnitPrice)}
                                </span>
                                {pricing.compareAtPrice && (
                                  <span className="font-mono text-[10.5px] text-[#94A3B8] line-through tabular-nums">
                                    {formatINR(pricing.compareAtPrice)}
                                  </span>
                                )}
                                {pricing.discountPercent > 0 && (
                                  <span className="text-[10px] font-bold text-[#EA580C]">
                                    {pricing.discountPercent}% OFF
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
