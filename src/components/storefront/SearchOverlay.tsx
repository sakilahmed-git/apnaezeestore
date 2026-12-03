'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, TrendingUp, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

const TRENDING_TERMS = [
  'Overshirt',
  'Kurta',
  'Headphones',
  'Sneaker',
  'Keyboard',
  'Parfum',
  'Carafe',
  'Gift Box',
];

export function SearchOverlay() {
  const router = useRouter();
  const { store, isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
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
    if (!normalized) return [];
    return store.brands
      .filter(
        (b) =>
          b.status === 'ACTIVE' &&
          (b.name.toLowerCase().includes(normalized) ||
            b.tagline.toLowerCase().includes(normalized))
      )
      .slice(0, 3);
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
    const active = store.products.filter((p) => p.active);
    if (!normalized) return active.slice(0, 5);
    return active
      .filter((p) => {
        const brandName = store.brands.find((b) => b.id === p.brandId)?.name ?? '';
        const text = `${p.name} ${p.subtitle} ${p.category} ${p.subcategory} ${brandName}`.toLowerCase();
        return text.includes(normalized);
      })
      .slice(0, 6);
  }, [normalized, store.brands, store.products]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setIsSearchOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-sm flex items-start justify-center pt-8 sm:pt-14 px-3 sm:px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search store catalog"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsSearchOpen(false);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass-surface w-full max-w-[740px] border border-white/70 rounded-2xl shadow-[0_24px_64px_rgba(15,23,42,0.22)] overflow-hidden text-[#0F172A]"
          >
            <form onSubmit={handleSubmit} className="flex items-center gap-3 px-4 sm:px-5 py-3.5 bg-white/60 border-b border-[#E2E8F0]/80">
              <Search className="w-5 h-5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search electronics, fashion, footwear, gifts..."
                className="flex-1 bg-transparent text-sm sm:text-base text-[#0F172A] placeholder-[#64748B] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#475569] hover:bg-[#F3F5F9] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </form>

            <div className="p-4 sm:p-5 max-h-[68vh] overflow-y-auto space-y-5">
              {!normalized && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-2.5 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    Trending Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {TRENDING_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="h-8 px-3 rounded-lg bg-[#F3F5F9] border border-[#E2E8F0] hover:border-[#1D4ED8] text-xs font-semibold text-[#0F172A] cursor-pointer transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(matchingDepts.length > 0 || matchingBrands.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-[#F1F5F9]">
                  {matchingDepts.map((dept) => (
                    <Link
                      key={dept.slug}
                      href={`/category/${dept.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1D4ED8] flex items-center justify-between"
                    >
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                          Department
                        </p>
                        <p className="text-sm font-bold text-[#0F172A]">{dept.name}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                    </Link>
                  ))}
                  {matchingBrands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={`/brands/${brand.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#EA580C] flex items-center justify-between"
                    >
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C]">
                          Verified Brand
                        </p>
                        <p className="text-sm font-bold text-[#0F172A]">{brand.name}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                    {normalized ? `Results (${matchingProducts.length})` : 'Quick Picks'}
                  </p>
                  <Link
                    href={query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/shop'}
                    onClick={() => setIsSearchOpen(false)}
                    className="text-xs font-bold text-[#1D4ED8] hover:underline"
                  >
                    View all →
                  </Link>
                </div>

                {matchingProducts.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-sm font-semibold text-[#0F172A]">
                      No products found for &ldquo;{query}&rdquo;
                    </p>
                    <p className="text-xs text-[#475569] mt-1">
                      Try Overshirt, Headphones, Kurta, Sneakers, or Gifts.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0]/60">
                    {matchingProducts.map((product, idx) => {
                      const pricing = getProductDisplayPricing(product, 0, store.campaigns);
                      const brandName = store.brands.find((b) => b.id === product.brandId)?.name;
                      return (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.16, delay: Math.min(idx * 0.025, 0.12) }}
                        >
                          <Link
                            href={`/product/${product.slug}`}
                            onClick={() => setIsSearchOpen(false)}
                            className="flex items-center gap-3.5 py-2.5 hover:bg-white/75 rounded-xl px-2 transition-colors"
                          >
                            <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0 border border-[#E2E8F0] bg-white">
                              <ProductVisual product={product} zoomOnHover={false} className="w-full h-full" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#475569] truncate">
                                {brandName} · {product.subcategory}
                              </p>
                              <p className="font-display text-sm font-bold text-[#0F172A] truncate">
                                {product.name}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                                {formatINR(pricing.effectiveUnitPrice)}
                              </p>
                              {pricing.compareAtPrice && (
                                <p className="font-mono text-[11px] text-[#94A3B8] line-through tabular-nums">
                                  {formatINR(pricing.compareAtPrice)}
                                </p>
                              )}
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
