'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, Tag, Truck, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';
import { useIsMobile } from '@/hooks/use-mobile';

type SearchQuickFilter = 'all' | 'under5k' | 'deals' | 'express';

const SEARCH_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 36,
  mass: 0.85,
};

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
  const isMobile = useIsMobile();
  const [query, setQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<SearchQuickFilter>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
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
          initial={{ opacity: isMobile ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-white sm:bg-[#0F172A]/45 sm:backdrop-blur-xs flex items-start justify-center sm:pt-10 sm:px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search store catalog"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsSearchOpen(false);
          }}
        >
          <motion.div
            initial={isMobile ? false : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={isMobile ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:max-w-[780px] h-full sm:h-auto sm:max-h-[86vh] bg-white sm:rounded-2xl sm:shadow-[0_28px_72px_rgba(11,25,54,0.3)] overflow-hidden flex flex-col text-[#282C3F]"
          >
            {/* Top Search Bar — shared layoutId on mobile connects directly from TopBar pill */}
            <div className="bg-white px-3 sm:px-5 h-[56px] sm:h-auto sm:py-3 border-b border-[#EDEBED] flex items-center shrink-0">
              <motion.form
                layoutId={isMobile ? 'mobile-search-bar' : undefined}
                transition={SEARCH_SPRING}
                onSubmit={handleSubmit}
                className="w-full flex items-center gap-2 bg-white border border-[#EDEBED] focus-within:border-[#EA580C]/55 shadow-[0_2px_10px_rgba(40,44,63,0.05)] rounded-full px-3 h-10 sm:h-11"
              >
                <motion.button
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15 }}
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="w-7 h-7 -ml-1 rounded-full flex items-center justify-center text-[#282C3F] hover:bg-[#F5F5F6] cursor-pointer shrink-0 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </motion.button>
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search "Kurtas", "Sneakers", "Headphones"...'
                  className="flex-1 bg-transparent text-sm text-[#282C3F] placeholder-[#696E79] focus:outline-none min-w-0"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[#535766] hover:text-[#282C3F] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <Search className="w-4 h-4 text-[#EA580C] shrink-0 mr-0.5" aria-hidden="true" />
                )}
              </motion.form>
            </div>

            {/* Results & Suggestions Body — smooth rising reveal */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.18, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-5 bg-white"
            >
              {!normalized && recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#535766]">
                      Recent searches
                    </p>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-xs font-semibold text-[#535766] hover:text-[#EA580C] cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 sm:flex-wrap">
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
                          className="inline-flex items-center gap-2 h-8 pl-1.5 pr-3 rounded-lg bg-[#F5F5F6] hover:bg-[#FFF7ED] border border-transparent hover:border-[#EA580C]/40 text-xs font-semibold text-[#282C3F] shrink-0 cursor-pointer transition-colors"
                        >
                          <span className="w-5 h-5 rounded-md overflow-hidden bg-white shrink-0">
                            {sample ? (
                              <img
                                src={sample.imageUrl}
                                alt={term}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Search className="w-3 h-3 m-1 text-[#535766]" aria-hidden="true" />
                            )}
                          </span>
                          <span className="whitespace-nowrap">{term}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-display font-bold text-[#282C3F]">
                    {normalized ? 'Matching brand houses' : 'Browse curated houses'}
                  </p>
                  <Link
                    href="/brands"
                    onClick={() => setIsSearchOpen(false)}
                    className="text-xs font-bold text-[#EA580C] hover:underline"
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
                        className="group rounded-xl border border-[#EDEBED] hover:border-[#EA580C] bg-white overflow-hidden flex flex-col transition-colors"
                      >
                        <div className="aspect-[4/3.6] w-full bg-[#F5F5F6] overflow-hidden">
                          {brandProduct ? (
                            <img
                              src={brandProduct.imageUrl}
                              alt={brand.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full bg-[#F5F5F6]" />
                          )}
                        </div>
                        <div className="p-2 text-center">
                          <p className="font-display text-xs font-bold uppercase tracking-wide text-[#282C3F] truncate">
                            {brand.name}
                          </p>
                          <p className="text-[10.5px] text-[#535766] truncate">
                            {brandProduct?.subcategory ?? brand.origin}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {matchingDepts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {matchingDepts.map((dept) => (
                    <Link
                      key={dept.slug}
                      href={`/category/${dept.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="p-2.5 rounded-xl bg-[#F5F5F6] hover:bg-[#FFF7ED] border border-[#EDEBED] hover:border-[#EA580C] flex items-center justify-between transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase text-[#EA580C]">Department</p>
                        <p className="text-xs font-bold text-[#282C3F] truncate">{dept.name}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                {(
                  [
                    { id: 'all', label: 'All Matches', icon: SlidersHorizontal },
                    { id: 'deals', label: 'On Deal', icon: Tag },
                    { id: 'under5k', label: 'Under ₹5,000', icon: Tag },
                    { id: 'express', label: 'Quick Dispatch', icon: Truck },
                  ] as const
                ).map((chip) => {
                  const active = quickFilter === chip.id;
                  const Icon = chip.icon;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setQuickFilter(chip.id)}
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#282C3F] text-white'
                          : 'bg-[#F5F5F6] text-[#282C3F] hover:bg-[#EDEBED]'
                      }`}
                    >
                      <Icon className="w-3 h-3" aria-hidden="true" />
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#535766]">
                    {normalized ? `Results (${matchingProducts.length})` : 'Instant Picks'}
                  </p>
                  <Link
                    href={query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/shop'}
                    onClick={() => {
                      if (query.trim()) addRecentSearch(query.trim());
                      setIsSearchOpen(false);
                    }}
                    className="text-xs font-bold text-[#EA580C] hover:underline"
                  >
                    See all results →
                  </Link>
                </div>

                {matchingProducts.length === 0 ? (
                  <div className="py-8 text-center bg-[#F5F5F6] rounded-xl">
                    <p className="text-sm font-semibold text-[#282C3F]">
                      No products found for &ldquo;{query}&rdquo;
                    </p>
                    <p className="text-xs text-[#535766] mt-1">
                      Try Overshirt, Headphones, Kurta, Sneakers, or Gifts.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {matchingProducts.map((product) => {
                      const pricing = getProductDisplayPricing(product, 0, store.campaigns);
                      const brandName = store.brands.find((b) => b.id === product.brandId)?.name;
                      const inBag = store.cart.some((c) => c.productId === product.id);
                      return (
                        <Link
                          key={product.id}
                          href={`/product/${product.slug}`}
                          onClick={() => {
                            if (query.trim()) addRecentSearch(query.trim());
                            setIsSearchOpen(false);
                          }}
                          className="flex items-center gap-3 p-2.5 rounded-xl border border-[#EDEBED] hover:border-[#EA580C] bg-white transition-colors"
                        >
                          <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-[#F5F5F6]">
                            <ProductVisual product={product} zoomOnHover={false} className="w-full h-full" />
                            {inBag && (
                              <span className="absolute bottom-0.5 left-0.5 right-0.5 bg-[#282C3F]/92 text-white text-[8.5px] font-bold text-center rounded">
                                In bag
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C] truncate">
                              {brandName} · {product.subcategory}
                            </p>
                            <p className="font-display text-xs sm:text-sm font-bold text-[#282C3F] truncate mt-0.5">
                              {product.name}
                            </p>
                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className="font-mono text-xs sm:text-sm font-bold text-[#282C3F] tabular-nums">
                                {formatINR(pricing.effectiveUnitPrice)}
                              </span>
                              {pricing.compareAtPrice && (
                                <span className="font-mono text-[10.5px] text-[#94A3B8] line-through tabular-nums">
                                  {formatINR(pricing.compareAtPrice)}
                                </span>
                              )}
                              {pricing.discountPercent > 0 && (
                                <span className="text-[10px] font-bold text-[#EA580C]">
                                  {pricing.discountPercent}% off
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
