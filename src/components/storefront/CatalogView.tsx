'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpDown, Filter, RotateCcw, SlidersHorizontal, Sparkles, Tag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  extractCatalogFacets,
  filterAndSortProducts,
  type CatalogFilterCriteria,
  type PriceBand,
  type SortMode,
} from '../../lib/catalog';
import type { DepartmentSlug, OccasionKey } from '../../types/store';
import { OCCASION_META } from '../../data/catalogMeta';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  accentHex?: string;
  bannerBg?: string;
  initialCriteria?: CatalogFilterCriteria;
  lockDepartment?: DepartmentSlug;
  lockBrandId?: string;
  showQuickDeptTabs?: boolean;
}

const PRICE_BANDS: Array<{ value: PriceBand; label: string }> = [
  { value: 'all', label: 'Any Price' },
  { value: 'under-2500', label: 'Under ₹2,500' },
  { value: '2500-7500', label: '₹2,500 – ₹7,500' },
  { value: '7500-15000', label: '₹7,500 – ₹15,000' },
  { value: '15000-plus', label: 'Above ₹15,000' },
];

const SORT_OPTIONS: Array<{ value: SortMode; label: string }> = [
  { value: 'featured', label: 'Featured Curations' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Highest Discount' },
  { value: 'rating', label: 'Customer Rating' },
];

export function CatalogView({
  title,
  eyebrow = 'Curated Catalogue',
  subtitle,
  bannerBg = '#F3F1EC',
  initialCriteria,
  lockDepartment,
  lockBrandId,
  showQuickDeptTabs = true,
}: CatalogViewProps) {
  const { store } = useStore();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [floatingBarHidden, setFloatingBarHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    const scheduleReveal = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => setFloatingBarHidden(false), 420);
    };
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollYRef.current;
      if (y < 48) {
        setFloatingBarHidden(false);
      } else if (delta > 6) {
        setFloatingBarHidden(true);
      } else if (delta < -4) {
        setFloatingBarHidden(false);
      }
      lastScrollYRef.current = y;
      scheduleReveal();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  const [query, setQuery] = useState(initialCriteria?.query ?? '');
  const [departmentSlug, setDepartmentSlug] = useState<DepartmentSlug | 'all'>(
    lockDepartment ?? initialCriteria?.departmentSlug ?? 'all'
  );
  const [subcategory, setSubcategory] = useState<string | 'all'>(
    initialCriteria?.subcategory ?? 'all'
  );
  const [brandId, setBrandId] = useState<string | 'all'>(
    lockBrandId ?? initialCriteria?.brandId ?? 'all'
  );
  const [priceBand, setPriceBand] = useState<PriceBand>(initialCriteria?.priceBand ?? 'all');
  const [colorName, setColorName] = useState<string | 'all'>(initialCriteria?.colorName ?? 'all');
  const [size, setSize] = useState<string | 'all'>(initialCriteria?.size ?? 'all');
  const [minDiscount, setMinDiscount] = useState<number>(initialCriteria?.minDiscount ?? 0);
  const [occasion, setOccasion] = useState<OccasionKey | 'all'>(
    initialCriteria?.occasion ?? 'all'
  );
  const [inStockOnly, setInStockOnly] = useState<boolean>(
    initialCriteria?.inStockOnly ?? false
  );
  const [sort, setSort] = useState<SortMode>(initialCriteria?.sort ?? 'featured');

  const facets = useMemo(() => {
    const scopeProducts =
      departmentSlug !== 'all'
        ? store.products.filter((p) => p.departmentSlug === departmentSlug)
        : store.products;
    return extractCatalogFacets(scopeProducts);
  }, [departmentSlug, store.products]);

  const results = useMemo(
    () =>
      filterAndSortProducts(store.products, store.brands, store.campaigns, {
        ...initialCriteria,
        query,
        departmentSlug: lockDepartment ?? departmentSlug,
        subcategory,
        brandId: lockBrandId ?? brandId,
        priceBand,
        colorName,
        size,
        minDiscount,
        occasion,
        inStockOnly,
        sort,
      }),
    [
      brandId,
      colorName,
      departmentSlug,
      inStockOnly,
      initialCriteria,
      lockBrandId,
      lockDepartment,
      minDiscount,
      occasion,
      priceBand,
      query,
      size,
      sort,
      store.brands,
      store.campaigns,
      store.products,
      subcategory,
    ]
  );

  const activeFilterCount =
    (departmentSlug !== 'all' && !lockDepartment ? 1 : 0) +
    (subcategory !== 'all' ? 1 : 0) +
    (brandId !== 'all' && !lockBrandId ? 1 : 0) +
    (priceBand !== 'all' ? 1 : 0) +
    (colorName !== 'all' ? 1 : 0) +
    (size !== 'all' ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (occasion !== 'all' ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const resetFilters = () => {
    setQuery('');
    if (!lockDepartment) setDepartmentSlug('all');
    setSubcategory('all');
    if (!lockBrandId) setBrandId('all');
    setPriceBand('all');
    setColorName('all');
    setSize('all');
    setMinDiscount(0);
    setOccasion('all');
    setInStockOnly(false);
    setSort('featured');
  };

  const activeBrands = store.brands.filter((b) => b.status === 'ACTIVE');

  const filterRailContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#111113] flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5" aria-hidden="true" />
          Refine Results
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Search within view */}
      <div>
        <label htmlFor="catalog-search-filter" className="block text-[11px] font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
          Filter Keyword
        </label>
        <input
          id="catalog-search-filter"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Material, SKU, piece..."
          className="w-full h-9 px-3 rounded-lg bg-white border border-[#E5E1D8] text-xs focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
        />
      </div>

      {/* Department */}
      {!lockDepartment && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] mb-2">
            Department
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setDepartmentSlug('all');
                setSubcategory('all');
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                departmentSlug === 'all'
                  ? 'bg-[#111113] text-white'
                  : 'text-[#141416] hover:bg-[#F3F1EC]'
              }`}
            >
              All 7 Departments
            </button>
            {store.departments.map((d) => (
              <button
                key={d.slug}
                type="button"
                onClick={() => {
                  setDepartmentSlug(d.slug);
                  setSubcategory('all');
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  departmentSlug === d.slug
                    ? 'bg-[#111113] text-white'
                    : 'text-[#141416] hover:bg-[#F3F1EC]'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subcategories */}
      {facets.subcategories.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] mb-2">
            Subcategory
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSubcategory('all')}
              className={`px-2.5 py-1 rounded text-xs font-medium border cursor-pointer ${
                subcategory === 'all'
                  ? 'bg-[#111113] text-white border-[#111113]'
                  : 'bg-white text-[#52525B] border-[#E5E1D8] hover:border-[#111113]'
              }`}
            >
              All
            </button>
            {facets.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubcategory(sub)}
                className={`px-2.5 py-1 rounded text-xs font-medium border cursor-pointer ${
                  subcategory === sub
                    ? 'bg-[#111113] text-white border-[#111113]'
                    : 'bg-white text-[#52525B] border-[#E5E1D8] hover:border-[#111113]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Band */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] mb-2">
          Price Range (INR)
        </p>
        <div className="space-y-1">
          {PRICE_BANDS.map((band) => (
            <button
              key={band.value}
              type="button"
              onClick={() => setPriceBand(band.value)}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                priceBand === band.value
                  ? 'bg-[#EFF4FF] text-[#1D4ED8] font-semibold'
                  : 'text-[#141416] hover:bg-[#F3F1EC]'
              }`}
            >
              {band.label}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      {!lockBrandId && (
        <div>
          <label htmlFor="brand-filter" className="block text-[11px] font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
            Verified Studio / Brand
          </label>
          <select
            id="brand-filter"
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#E5E1D8] text-xs"
          >
            <option value="all">All Brands ({activeBrands.length})</option>
            {activeBrands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Size & Colour */}
      {facets.sizes.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] mb-2">
            Size / Spec
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSize('all')}
              className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                size === 'all'
                  ? 'bg-[#111113] text-white border-[#111113]'
                  : 'bg-white text-[#52525B] border-[#E5E1D8]'
              }`}
            >
              All
            </button>
            {facets.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                  size === s
                    ? 'bg-[#111113] text-white border-[#111113]'
                    : 'bg-white text-[#52525B] border-[#E5E1D8]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Occasion */}
      <div>
        <label htmlFor="occasion-filter" className="block text-[11px] font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
          Occasion Edit
        </label>
        <select
          id="occasion-filter"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value as OccasionKey | 'all')}
          className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#E5E1D8] text-xs"
        >
          <option value="all">All Occasions</option>
          {OCCASION_META.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Discount */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] mb-2">
          Minimum Savings
        </p>
        <div className="flex flex-wrap gap-1.5">
          {[0, 10, 15, 20].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setMinDiscount(pct)}
              className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                minDiscount === pct
                  ? 'bg-[#FFF4ED] text-[#C2410C] border-[#FED7AA] font-semibold'
                  : 'bg-white text-[#52525B] border-[#E5E1D8]'
              }`}
            >
              {pct === 0 ? 'Any' : `${pct}%+`}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs font-medium text-[#141416] cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="rounded border-[#E5E1D8] text-[#1D4ED8]"
        />
        In-stock pieces only
      </label>
    </div>
  );

  return (
    <div className="min-h-screen pb-16 lg:pb-10">
      {/* Crisp Sunrise / Tinted Banner Header */}
      <section
        className={`border-b border-[#E2E8F0] ${
          bannerBg === '#F3F1EC' ? 'bg-sunrise-aura' : ''
        }`}
        style={bannerBg !== '#F3F1EC' ? { backgroundColor: bannerBg } : undefined}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF3F6C]">
            {eyebrow}
          </p>
          <div className="mt-1 flex flex-col md:flex-row md:items-end justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block mt-1 text-xs sm:text-sm text-[#475569] max-w-xl">
                  {subtitle}
                </p>
              )}
            </div>
            <p className="font-mono text-xs font-semibold text-[#475569] shrink-0 tabular-nums">
              {results.length} item{results.length === 1 ? '' : 's'}
            </p>
          </div>

          {showQuickDeptTabs && !lockDepartment && (
            <div className="mt-3.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => {
                  setDepartmentSlug('all');
                  setSubcategory('all');
                }}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors border ${
                  departmentSlug === 'all'
                    ? 'text-white border-[#FF3F6C]'
                    : 'text-[#0F172A] bg-white/90 border-[#E2E8F0] hover:border-[#FF3F6C]'
                }`}
              >
                {departmentSlug === 'all' && (
                  <motion.span
                    layoutId="catalogDeptPill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#FF3F6C]"
                  />
                )}
                <span className="relative z-10">All Departments</span>
              </button>
              {store.departments.map((d) => {
                const active = departmentSlug === d.slug;
                return (
                  <button
                    key={d.slug}
                    type="button"
                    onClick={() => {
                      setDepartmentSlug(d.slug);
                      setSubcategory('all');
                    }}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors border ${
                      active
                        ? 'text-white border-[#FF3F6C]'
                        : 'text-[#0F172A] bg-white/90 border-[#E2E8F0] hover:border-[#FF3F6C]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="catalogDeptPill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#FF3F6C]"
                      />
                    )}
                    <span className="relative z-10">{d.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Screenshot 4 Compact Quick Filter Strip */}
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSort(sort === 'price-asc' ? 'featured' : 'price-asc')}
              className={`inline-flex items-center gap-1 h-8 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                sort === 'price-asc'
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-[#0F172A] border-[#E2E8F0]'
              }`}
            >
              <Tag className="w-3 h-3" aria-hidden="true" />
              <span>Lowest Price</span>
            </button>
            <button
              type="button"
              onClick={() => setMinDiscount(minDiscount >= 15 ? 0 : 15)}
              className={`inline-flex items-center gap-1 h-8 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                minDiscount >= 15
                  ? 'bg-[#FF3F6C] text-white border-[#FF3F6C]'
                  : 'bg-white text-[#0F172A] border-[#E2E8F0]'
              }`}
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Price Crash (15%+)</span>
            </button>
            <button
              type="button"
              onClick={() => setSort(sort === 'rating' ? 'featured' : 'rating')}
              className={`inline-flex items-center gap-1 h-8 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                sort === 'rating'
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-[#0F172A] border-[#E2E8F0]'
              }`}
            >
              <span>Top Rated</span>
            </button>
            <button
              type="button"
              onClick={() => setInStockOnly(!inStockOnly)}
              className={`inline-flex items-center gap-1 h-8 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                inStockOnly
                  ? 'bg-[#059669] text-white border-[#059669]'
                  : 'bg-white text-[#0F172A] border-[#E2E8F0]'
              }`}
            >
              <span>In Stock Only</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Sticky Rail + Grid */}
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 py-4 sm:py-6">
        {/* Mobile Controls + Desktop Sort Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4 pb-3 border-b border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-white border border-[#E5E1D8] text-xs font-semibold cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </button>

          <div className="hidden lg:flex items-center gap-2 text-xs text-[#52525B]">
            <span>Showing {results.length} verified studio products</span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                · Clear {activeFilterCount} filter{activeFilterCount === 1 ? '' : 's'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <label htmlFor="sort-mode" className="text-xs font-medium text-[#52525B]">
              Sort:
            </label>
            <select
              id="sort-mode"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="h-9 px-3 rounded-lg bg-white border border-[#E5E1D8] text-xs font-semibold text-[#111113]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sticky Filter Rail */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-20 bg-white border border-[#E2E8F0] rounded-xl p-5">
            {filterRailContent}
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {results.length === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                  No pieces match your current filters
                </h2>
                <p className="text-sm text-[#475569] max-w-md mx-auto">
                  Adjust your price band, department, or keyword—or explore active deals.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="h-10 px-5 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                  <Link
                    href="/deals"
                    className="h-10 px-5 rounded-xl border border-[#E2E8F0] text-xs font-semibold inline-flex items-center"
                  >
                    Explore Active Deals
                  </Link>
                </div>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-4"
              >
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Mobile Sort & Filter Pill (Hides on scroll down, pops back on idle — Screenshot 4) */}
      <motion.div
        initial={false}
        animate={{
          y: floatingBarHidden ? '180%' : 0,
          opacity: floatingBarHidden ? 0 : 1,
        }}
        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
        className="lg:hidden fixed bottom-[62px] left-1/2 -translate-x-1/2 z-20 glass-surface border border-[#E2E8F0] rounded-full shadow-[0_12px_32px_rgba(15,23,42,0.18)] px-2 h-10 flex items-center divide-x divide-[#E2E8F0]"
      >
        <button
          type="button"
          onClick={() =>
            setSort(
              sort === 'featured'
                ? 'price-asc'
                : sort === 'price-asc'
                  ? 'discount'
                  : 'featured'
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-bold text-[#0F172A] whitespace-nowrap cursor-pointer"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-[#FF3F6C]" aria-hidden="true" />
          <span>Sort</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-bold text-[#0F172A] whitespace-nowrap cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF3F6C]" aria-hidden="true" />
          <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
        </button>
      </motion.div>

      {/* Animated Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[2px] flex justify-end lg:hidden"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileFiltersOpen(false);
            }}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="w-full max-w-[360px] bg-[#F5F6FA] h-full flex flex-col"
            >
              <div className="px-5 py-4 bg-white border-b border-[#E2E8F0] flex items-center justify-between">
                <span className="font-display font-bold text-sm text-[#0F172A]">Filter Catalogue</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F3F5F9] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterRailContent}</div>
              <div className="p-4 bg-white border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full h-11 rounded-full bg-[#FF3F6C] hover:bg-[#E11D48] text-white text-xs font-bold cursor-pointer"
                >
                  Show {results.length} Products
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
