'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpDown, Filter, RotateCcw, SlidersHorizontal, Sparkles, Tag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  extractCatalogFacets,
  filterAndSortProducts,
  getActiveFilterChips,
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
  bannerBg,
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

  const activeCriteria: CatalogFilterCriteria = useMemo(
    () => ({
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
      subcategory,
    ]
  );

  const results = useMemo(
    () => filterAndSortProducts(store.products, store.brands, store.campaigns, activeCriteria),
    [activeCriteria, store.brands, store.campaigns, store.products]
  );

  const rawChips = useMemo(
    () => getActiveFilterChips(activeCriteria, store.brands),
    [activeCriteria, store.brands]
  );

  const activeChips = useMemo(
    () =>
      rawChips.filter((chip) => {
        if (chip.id === 'dept' && lockDepartment) return false;
        if (chip.id === 'brand' && lockBrandId) return false;
        return true;
      }),
    [lockBrandId, lockDepartment, rawChips]
  );

  const applyClearPatch = (patch: Partial<CatalogFilterCriteria>) => {
    if ('query' in patch) setQuery(patch.query ?? '');
    if ('departmentSlug' in patch && !lockDepartment) {
      setDepartmentSlug(patch.departmentSlug ?? 'all');
    }
    if ('subcategory' in patch) setSubcategory(patch.subcategory ?? 'all');
    if ('brandId' in patch && !lockBrandId) setBrandId(patch.brandId ?? 'all');
    if ('priceBand' in patch) setPriceBand(patch.priceBand ?? 'all');
    if ('colorName' in patch) setColorName(patch.colorName ?? 'all');
    if ('size' in patch) setSize(patch.size ?? 'all');
    if ('minDiscount' in patch) setMinDiscount(patch.minDiscount ?? 0);
    if ('inStockOnly' in patch) setInStockOnly(Boolean(patch.inStockOnly));
    if ('occasion' in patch) setOccasion(patch.occasion ?? 'all');
  };

  const activeFilterCount = activeChips.length;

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

  const recentlyViewedProducts = useMemo(() => {
    const shownIds = new Set(results.map((r) => r.id));
    return store.customerProfile.recentlyViewedIds
      .filter((id) => !shownIds.has(id))
      .map((id) => store.products.find((p) => p.id === id && p.active))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [results, store.customerProfile.recentlyViewedIds, store.products]);

  const filterRailContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B1936] flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
          Refine Results
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#EA580C] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Keyword Search */}
      <div>
        <label htmlFor="catalog-search-filter" className="block text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-1.5">
          Filter Keyword
        </label>
        <input
          id="catalog-search-filter"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Material, SKU, piece..."
          className="w-full h-9 px-3 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] text-xs text-[#0B1936] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
        />
      </div>

      {/* Department */}
      {!lockDepartment && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-2">
            Department
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setDepartmentSlug('all');
                setSubcategory('all');
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                departmentSlug === 'all'
                  ? 'bg-[#0B1936] text-white'
                  : 'text-[#0B1936] hover:bg-[#FFF3E6]'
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
                className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  departmentSlug === d.slug
                    ? 'bg-[#0B1936] text-white'
                    : 'text-[#0B1936] hover:bg-[#FFF3E6]'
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
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-2">
            Subcategory
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSubcategory('all')}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                subcategory === 'all'
                  ? 'bg-[#0B1936] text-white border-[#0B1936]'
                  : 'bg-white text-[#4E5B73] border-[#F1E2D0] hover:border-[#EA580C]'
              }`}
            >
              All
            </button>
            {facets.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubcategory(sub)}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  subcategory === sub
                    ? 'bg-[#0B1936] text-white border-[#0B1936]'
                    : 'bg-white text-[#4E5B73] border-[#F1E2D0] hover:border-[#EA580C]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color Swatch Filter */}
      {facets.colorSwatches.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-2">
            Color
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setColorName('all')}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer ${
                colorName === 'all'
                  ? 'bg-[#0B1936] text-white border-[#0B1936]'
                  : 'bg-white text-[#4E5B73] border-[#F1E2D0] hover:border-[#EA580C]'
              }`}
            >
              All
            </button>
            {facets.colorSwatches.slice(0, 10).map((swatch) => {
              const active = colorName.toLowerCase() === swatch.name.toLowerCase();
              return (
                <button
                  key={swatch.name}
                  type="button"
                  onClick={() => setColorName(active ? 'all' : swatch.name)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FFF3E6] text-[#C2410C] border-[#F97316]'
                      : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span>{swatch.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Band */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-2">
          Price Range (INR)
        </p>
        <div className="space-y-1">
          {PRICE_BANDS.map((band) => (
            <button
              key={band.value}
              type="button"
              onClick={() => setPriceBand(band.value)}
              className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                priceBand === band.value
                  ? 'bg-[#FFF3E6] text-[#C2410C]'
                  : 'text-[#0B1936] hover:bg-[#FFFBF5]'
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
          <label htmlFor="brand-filter" className="block text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-1.5">
            Partner Brand
          </label>
          <select
            id="brand-filter"
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="w-full h-9 px-2.5 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] text-xs font-medium text-[#0B1936]"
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

      {/* Size & Spec */}
      {facets.sizes.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-2">
            Size / Option
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSize('all')}
              className={`px-2.5 py-1 rounded-xl text-xs font-mono border cursor-pointer ${
                size === 'all'
                  ? 'bg-[#0B1936] text-white border-[#0B1936]'
                  : 'bg-white text-[#4E5B73] border-[#F1E2D0]'
              }`}
            >
              All
            </button>
            {facets.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`px-2.5 py-1 rounded-xl text-xs font-mono border cursor-pointer ${
                  size === s
                    ? 'bg-[#0B1936] text-white border-[#0B1936]'
                    : 'bg-white text-[#4E5B73] border-[#F1E2D0]'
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
        <label htmlFor="occasion-filter" className="block text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-1.5">
          Occasion Edit
        </label>
        <select
          id="occasion-filter"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value as OccasionKey | 'all')}
          className="w-full h-9 px-2.5 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] text-xs font-medium text-[#0B1936]"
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
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-2">
          Minimum Savings
        </p>
        <div className="flex flex-wrap gap-1.5">
          {[0, 10, 15, 20].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setMinDiscount(pct)}
              className={`px-2.5 py-1 rounded-xl text-xs font-mono border cursor-pointer ${
                minDiscount === pct
                  ? 'bg-[#FFF3E6] text-[#C2410C] border-[#FDBA74] font-bold'
                  : 'bg-white text-[#4E5B73] border-[#F1E2D0]'
              }`}
            >
              {pct === 0 ? 'Any' : `${pct}%+`}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs font-semibold text-[#0B1936] cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="rounded border-[#F1E2D0] text-[#EA580C] accent-[#EA580C]"
        />
        In-stock items only
      </label>
    </div>
  );

  const useCustomBg = bannerBg && !['#F3F1EC', '#FAF9F6', '#F5F6FA'].includes(bannerBg);

  return (
    <div className="min-h-screen bg-[#FFFBF5] pb-16 lg:pb-12">
      {/* Compact Sunset Aura Header Strip */}
      <section
        className={`border-b border-[#F1E2D0] ${!useCustomBg ? 'bg-sunset-aura' : ''}`}
        style={useCustomBg ? { backgroundColor: bannerBg } : undefined}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-3.5 sm:py-5">
          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#EA580C]">
            {eyebrow}
          </p>
          <div className="mt-0.5 flex items-baseline justify-between gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1936] tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden lg:block text-xs text-[#4E5B73] max-w-md ml-auto text-right leading-snug">
                {subtitle}
              </p>
            )}
          </div>

          {showQuickDeptTabs && !lockDepartment && (
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => {
                  setDepartmentSlug('all');
                  setSubcategory('all');
                }}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors border ${
                  departmentSlug === 'all'
                    ? 'text-white border-[#EA580C]'
                    : 'text-[#0B1936] bg-white/95 border-[#F1E2D0] hover:border-[#EA580C]'
                }`}
              >
                {departmentSlug === 'all' && (
                  <motion.span
                    layoutId="catalogDeptPill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F97316]"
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
                        ? 'text-white border-[#EA580C]'
                        : 'text-[#0B1936] bg-white/95 border-[#F1E2D0] hover:border-[#EA580C]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="catalogDeptPill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F97316]"
                      />
                    )}
                    <span className="relative z-10">{d.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Quick Action Filter Pills */}
          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSort(sort === 'price-asc' ? 'featured' : 'price-asc')}
              className={`inline-flex items-center gap-1 h-8 px-3.5 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer transition-colors ${
                sort === 'price-asc'
                  ? 'bg-[#0B1936] text-white border-[#0B1936]'
                  : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
              }`}
            >
              <Tag className="w-3 h-3" aria-hidden="true" />
              <span>Lowest Price</span>
            </button>
            <button
              type="button"
              onClick={() => setMinDiscount(minDiscount >= 15 ? 0 : 15)}
              className={`inline-flex items-center gap-1 h-8 px-3.5 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer transition-colors ${
                minDiscount >= 15
                  ? 'bg-[#EA580C] text-white border-[#EA580C]'
                  : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
              }`}
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Price Crash (15%+)</span>
            </button>
            <button
              type="button"
              onClick={() => setSort(sort === 'rating' ? 'featured' : 'rating')}
              className={`inline-flex items-center gap-1 h-8 px-3.5 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer transition-colors ${
                sort === 'rating'
                  ? 'bg-[#0B1936] text-white border-[#0B1936]'
                  : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
              }`}
            >
              <span>Top Rated</span>
            </button>
            <button
              type="button"
              onClick={() => setInStockOnly(!inStockOnly)}
              className={`inline-flex items-center gap-1 h-8 px-3.5 rounded-full text-[11px] font-bold border shrink-0 cursor-pointer transition-colors ${
                inStockOnly
                  ? 'bg-[#059669] text-white border-[#059669]'
                  : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
              }`}
            >
              <span>In Stock Only</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Sticky Rail + Product Grid */}
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 py-4 sm:py-6">
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5 pb-3 border-b border-[#F1E2D0]">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white border border-[#F1E2D0] text-xs font-bold text-[#0B1936] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </button>

          <p className="text-xs font-medium text-[#4E5B73]">
            Showing <span className="font-mono font-bold text-[#0B1936]">{results.length}</span> product{results.length === 1 ? '' : 's'}
          </p>

          <div className="flex items-center gap-2 ml-auto">
            <label htmlFor="sort-mode" className="text-xs font-semibold text-[#4E5B73]">
              Sort:
            </label>
            <select
              id="sort-mode"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="h-9 px-3 rounded-xl bg-white border border-[#F1E2D0] text-xs font-bold text-[#0B1936]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Chips Bar */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-4">
            {activeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => applyClearPatch(chip.clearPatch)}
                className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-[#FFF3E6] border border-[#FDBA74] text-[11px] font-bold text-[#C2410C] hover:bg-[#EA580C] hover:text-white hover:border-[#EA580C] transition-colors cursor-pointer"
              >
                <span className="capitalize">{chip.label}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="h-7 px-2.5 text-[11px] font-bold text-[#0B1936] hover:text-[#EA580C] underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sticky Filter Rail */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-20 bg-white border border-[#F1E2D0] rounded-2xl p-5">
            {filterRailContent}
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9 space-y-10">
            {results.length === 0 ? (
              <div className="bg-white border border-[#F1E2D0] rounded-2xl p-12 text-center space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#0B1936]">
                  No pieces match your current filters
                </h2>
                <p className="text-sm text-[#4E5B73] max-w-md mx-auto">
                  Adjust your price band, color, or keyword—or explore active deals.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="h-10 px-5 rounded-full bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                  <Link
                    href="/deals"
                    className="h-10 px-5 rounded-full border border-[#F1E2D0] text-[#0B1936] text-xs font-bold inline-flex items-center hover:border-[#EA580C]"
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

            {/* Persistent Recently Viewed Rail */}
            {recentlyViewedProducts.length > 0 && (
              <section className="pt-6 border-t border-[#F1E2D0]">
                <h2 className="font-display text-lg font-bold text-[#0B1936] mb-3.5">
                  Recently Viewed
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {recentlyViewedProducts.map((item) => (
                    <ProductCard key={item.id} product={item} compact />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Floating Mobile Sort & Filter Bar */}
      <motion.div
        initial={false}
        animate={{
          y: floatingBarHidden ? '180%' : 0,
          opacity: floatingBarHidden ? 0 : 1,
        }}
        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
        className="lg:hidden fixed bottom-[62px] left-1/2 -translate-x-1/2 z-20 glass-surface border border-[#F1E2D0] rounded-full shadow-[0_12px_32px_rgba(11,25,54,0.18)] px-2 h-10 flex items-center divide-x divide-[#F1E2D0]"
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
          className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-bold text-[#0B1936] whitespace-nowrap cursor-pointer"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
          <span>Sort</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-bold text-[#0B1936] whitespace-nowrap cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
          <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
        </button>
      </motion.div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-[#0B1936]/55 backdrop-blur-[2px] flex justify-end lg:hidden"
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
              className="w-full max-w-[360px] bg-[#FFFBF5] h-full flex flex-col"
            >
              <div className="px-5 py-4 bg-white border-b border-[#F1E2D0] flex items-center justify-between">
                <span className="font-display font-bold text-sm text-[#0B1936]">Filter Catalogue</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-[#FFF3E6] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterRailContent}</div>
              <div className="p-4 bg-white border-t border-[#F1E2D0]">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full h-11 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs font-bold cursor-pointer"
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
