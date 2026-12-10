'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpDown, Check, Percent, RotateCcw, SlidersHorizontal, Tag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  computeExploreBarVisibility,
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
  { value: 'featured', label: 'Recommended' },
  { value: 'popular', label: 'Popularity' },
  { value: 'newest', label: 'What’s New' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount', label: 'Better Discount' },
  { value: 'rating', label: 'Customer Rating' },
];

export function CatalogView({
  title,
  initialCriteria,
  lockDepartment,
  lockBrandId,
  showQuickDeptTabs = true,
}: CatalogViewProps) {
  const { store, isBagOpen, isSearchOpen } = useStore();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileSortOpen, setMobileSortOpen] = useState(false);
  const [exploreBarVisible, setExploreBarVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    const isOverlayOpen = mobileFiltersOpen || mobileSortOpen || isBagOpen || isSearchOpen;

    const scheduleReveal = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        if (!isOverlayOpen && results.length > 0) {
          setExploreBarVisible(true);
        }
      }, 900);
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      setExploreBarVisible((prev) =>
        computeExploreBarVisibility({
          scrollY: currentY,
          prevScrollY: lastScrollYRef.current,
          currentVisible: prev,
          isOverlayOpen,
          itemCount: results.length,
        })
      );
      lastScrollYRef.current = currentY;
      scheduleReveal();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [isBagOpen, isSearchOpen, mobileFiltersOpen, mobileSortOpen, results.length]);

  useEffect(() => {
    if (!mobileFiltersOpen && !mobileSortOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileFiltersOpen(false);
        setMobileSortOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileFiltersOpen, mobileSortOpen]);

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
    <div className="divide-y divide-[#EDEBED]">
      <div className="pb-3.5 flex items-center justify-between">
        <span className="text-[13px] font-bold uppercase tracking-wider text-[#282C3F]">
          Filters
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold uppercase text-[#EA580C] hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Clear All
          </button>
        )}
      </div>

      {/* Keyword */}
      <div className="py-3.5">
        <label htmlFor="catalog-search-filter" className="block text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
          Search
        </label>
        <input
          id="catalog-search-filter"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Name, material, SKU..."
          className="w-full h-9 px-3 rounded-[4px] bg-[#F5F5F6] border border-transparent focus:bg-white focus:border-[#D4D5D9] text-xs text-[#282C3F] focus:outline-none"
        />
      </div>

      {/* Category */}
      {!lockDepartment && (
        <div className="py-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
            Categories
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setDepartmentSlug('all');
                setSubcategory('all');
              }}
              className={`w-full text-left py-1 text-[13px] cursor-pointer transition-colors ${
                departmentSlug === 'all'
                  ? 'font-bold text-[#EA580C]'
                  : 'text-[#535766] hover:text-[#282C3F]'
              }`}
            >
              All Categories
            </button>
            {store.departments.map((d) => (
              <button
                key={d.slug}
                type="button"
                onClick={() => {
                  setDepartmentSlug(d.slug);
                  setSubcategory('all');
                }}
                className={`w-full text-left py-1 text-[13px] cursor-pointer transition-colors ${
                  departmentSlug === d.slug
                    ? 'font-bold text-[#EA580C]'
                    : 'text-[#535766] hover:text-[#282C3F]'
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
        <div className="py-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
            Product Type
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSubcategory('all')}
              className={`px-2.5 py-1 rounded-[2px] text-xs border cursor-pointer transition-colors ${
                subcategory === 'all'
                  ? 'bg-[#282C3F] text-white border-[#282C3F] font-semibold'
                  : 'bg-white text-[#535766] border-[#EDEBED] hover:border-[#282C3F]'
              }`}
            >
              All
            </button>
            {facets.subcategories.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubcategory(sub)}
                className={`px-2.5 py-1 rounded-[2px] text-xs border cursor-pointer transition-colors ${
                  subcategory === sub
                    ? 'bg-[#282C3F] text-white border-[#282C3F] font-semibold'
                    : 'bg-white text-[#535766] border-[#EDEBED] hover:border-[#282C3F]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price */}
      <div className="py-3.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
          Price
        </p>
        <div className="space-y-1">
          {PRICE_BANDS.map((band) => (
            <button
              key={band.value}
              type="button"
              onClick={() => setPriceBand(band.value)}
              className={`w-full text-left py-1 text-[13px] cursor-pointer transition-colors ${
                priceBand === band.value
                  ? 'font-bold text-[#EA580C]'
                  : 'text-[#535766] hover:text-[#282C3F]'
              }`}
            >
              {band.label}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      {facets.colorSwatches.length > 0 && (
        <div className="py-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
            Color
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setColorName('all')}
              className={`px-2.5 py-1 rounded-[2px] text-xs border cursor-pointer ${
                colorName === 'all'
                  ? 'bg-[#282C3F] text-white border-[#282C3F] font-semibold'
                  : 'bg-white text-[#535766] border-[#EDEBED] hover:border-[#282C3F]'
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-xs border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#FFF7ED] text-[#EA580C] border-[#EA580C] font-bold'
                      : 'bg-white text-[#282C3F] border-[#EDEBED] hover:border-[#282C3F]'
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

      {/* Brand */}
      {!lockBrandId && (
        <div className="py-3.5">
          <label htmlFor="brand-filter" className="block text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
            Brand
          </label>
          <select
            id="brand-filter"
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="w-full h-9 px-2.5 rounded-[4px] bg-white border border-[#D4D5D9] text-xs font-semibold text-[#282C3F]"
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
        <div className="py-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
            Size / Option
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSize('all')}
              className={`px-2.5 py-1 rounded-[2px] text-xs font-mono border cursor-pointer ${
                size === 'all'
                  ? 'bg-[#282C3F] text-white border-[#282C3F]'
                  : 'bg-white text-[#535766] border-[#EDEBED]'
              }`}
            >
              All
            </button>
            {facets.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`px-2.5 py-1 rounded-[2px] text-xs font-mono border cursor-pointer ${
                  size === s
                    ? 'bg-[#282C3F] text-white border-[#282C3F]'
                    : 'bg-white text-[#535766] border-[#EDEBED]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Occasion */}
      <div className="py-3.5">
        <label htmlFor="occasion-filter" className="block text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
          Occasion
        </label>
        <select
          id="occasion-filter"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value as OccasionKey | 'all')}
          className="w-full h-9 px-2.5 rounded-[4px] bg-white border border-[#D4D5D9] text-xs font-semibold text-[#282C3F]"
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
      <div className="py-3.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#282C3F] mb-2">
          Discount Range
        </p>
        <div className="flex flex-wrap gap-1.5">
          {[0, 10, 15, 20].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setMinDiscount(pct)}
              className={`px-2.5 py-1 rounded-[2px] text-xs font-mono border cursor-pointer ${
                minDiscount === pct
                  ? 'bg-[#FFF7ED] text-[#EA580C] border-[#EA580C] font-bold'
                  : 'bg-white text-[#535766] border-[#EDEBED]'
              }`}
            >
              {pct === 0 ? 'Any' : `${pct}%+`}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-3.5">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#282C3F] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="rounded border-[#D4D5D9] text-[#EA580C] accent-[#EA580C]"
          />
          In-stock items only
        </label>
      </div>
    </div>
  );

  const showExplorePill =
    exploreBarVisible &&
    !mobileFiltersOpen &&
    !mobileSortOpen &&
    !isBagOpen &&
    !isSearchOpen &&
    results.length > 0;

  return (
    <div className="min-h-screen bg-white pb-24 lg:pb-12">
      {/* Crisp Myntra-Style White Header Strip */}
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 py-3.5 sm:py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-[18px] sm:text-[22px] font-bold text-[#282C3F] tracking-tight">
              {title}{' '}
              <span className="font-normal text-[#7E818C] text-[15px] sm:text-[18px]">
                - {results.length} item{results.length === 1 ? '' : 's'}
              </span>
            </h1>

            <div className="hidden lg:flex items-center gap-2 ml-auto">
              <label htmlFor="sort-mode" className="text-xs text-[#535766]">
                Sort by :
              </label>
              <select
                id="sort-mode"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortMode)}
                className="h-9 px-3 rounded-[2px] bg-white border border-[#D4D5D9] text-xs font-bold text-[#282C3F] cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {showQuickDeptTabs && !lockDepartment && (
            <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              <button
                type="button"
                onClick={() => {
                  setDepartmentSlug('all');
                  setSubcategory('all');
                }}
                className={`px-3 py-1 rounded-[2px] text-[12px] font-semibold shrink-0 cursor-pointer transition-colors border ${
                  departmentSlug === 'all'
                    ? 'bg-[#282C3F] text-white border-[#282C3F]'
                    : 'text-[#282C3F] bg-white border-[#EDEBED] hover:border-[#282C3F]'
                }`}
              >
                All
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
                    className={`px-3 py-1 rounded-[2px] text-[12px] font-semibold shrink-0 cursor-pointer transition-colors border ${
                      active
                        ? 'bg-[#282C3F] text-white border-[#282C3F]'
                        : 'text-[#282C3F] bg-white border-[#EDEBED] hover:border-[#282C3F]'
                    }`}
                  >
                    {d.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Crisp Single-Line Quick Filters */}
          <div className="mt-2 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <button
              type="button"
              onClick={() => setMinDiscount(minDiscount >= 15 ? 0 : 15)}
              className={`inline-flex items-center gap-1 h-7 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                minDiscount >= 15
                  ? 'bg-[#EA580C] text-white border-[#EA580C]'
                  : 'bg-[#F5F5F6] text-[#282C3F] border-transparent hover:border-[#D4D5D9]'
              }`}
            >
              <Percent className="w-3 h-3" aria-hidden="true" />
              <span>15%+ Off</span>
            </button>
            <button
              type="button"
              onClick={() => setSort(sort === 'price-asc' ? 'featured' : 'price-asc')}
              className={`inline-flex items-center gap-1 h-7 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                sort === 'price-asc'
                  ? 'bg-[#282C3F] text-white border-[#282C3F]'
                  : 'bg-[#F5F5F6] text-[#282C3F] border-transparent hover:border-[#D4D5D9]'
              }`}
            >
              <Tag className="w-3 h-3" aria-hidden="true" />
              <span>Lowest Price</span>
            </button>
            <button
              type="button"
              onClick={() => setSort(sort === 'rating' ? 'featured' : 'rating')}
              className={`inline-flex items-center gap-1 h-7 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                sort === 'rating'
                  ? 'bg-[#282C3F] text-white border-[#282C3F]'
                  : 'bg-[#F5F5F6] text-[#282C3F] border-transparent hover:border-[#D4D5D9]'
              }`}
            >
              <span>Top Rated</span>
            </button>
            <button
              type="button"
              onClick={() => setInStockOnly(!inStockOnly)}
              className={`inline-flex items-center gap-1 h-7 px-3 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                inStockOnly
                  ? 'bg-[#03A685] text-white border-[#03A685]'
                  : 'bg-[#F5F5F6] text-[#282C3F] border-transparent hover:border-[#D4D5D9]'
              }`}
            >
              <span>In Stock</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Left Filter Column + Visual Product Grid */}
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-8 pt-4 sm:pt-6">
        {activeChips.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3">
            {activeChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => applyClearPatch(chip.clearPatch)}
                className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[11px] font-bold text-[#C2410C] hover:bg-[#EA580C] hover:text-white hover:border-[#EA580C] transition-colors cursor-pointer shrink-0"
              >
                <span className="capitalize">{chip.label}</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="h-7 px-2.5 text-[11px] font-bold text-[#282C3F] hover:text-[#EA580C] underline cursor-pointer shrink-0"
            >
              Clear All
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Clean White Filter Rail */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 bg-white border border-[#EDEBED] rounded-md p-4">
            {filterRailContent}
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9 space-y-8">
            {results.length === 0 ? (
              <div className="bg-white border border-[#EDEBED] rounded-md p-10 text-center space-y-4">
                <h2 className="font-display text-xl font-bold text-[#282C3F]">
                  No items match these filters
                </h2>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="h-10 px-5 rounded-[4px] bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Clear Filters
                  </button>
                  <Link
                    href="/deals"
                    className="h-10 px-5 rounded-[4px] border border-[#D4D5D9] text-[#282C3F] text-xs font-bold inline-flex items-center hover:border-[#282C3F]"
                  >
                    Explore Deals
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Recently Viewed Horizontal Rail */}
            {recentlyViewedProducts.length > 0 && (
              <section className="pt-6 border-t border-[#EDEBED]">
                <h2 className="font-display text-base sm:text-lg font-bold text-[#282C3F] mb-3">
                  Recently Viewed
                </h2>
                <div className="flex overflow-x-auto sm:overflow-visible snap-x no-scrollbar gap-2.5 px-1 -mx-1 pb-2 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-4 sm:gap-4">
                  {recentlyViewedProducts.map((item) => (
                    <div key={item.id} className="w-[168px] sm:w-auto shrink-0 snap-start">
                      <ProductCard product={item} compact />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Floating Minimal Sort | Filter Bar */}
      <div
        aria-hidden={!showExplorePill}
        className={`lg:hidden fixed bottom-[58px] inset-x-0 z-30 flex justify-center px-4 pointer-events-none transition-all duration-200 ease-out will-change-transform ${
          showExplorePill ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <div
          role="group"
          aria-label="Sort and filter products"
          className={`inline-flex items-center h-10 p-1 rounded-full glass-surface border border-[#D4D5D9] shadow-[0_10px_24px_-8px_rgba(40,44,63,0.18)] ${
            showExplorePill ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <button
            type="button"
            tabIndex={showExplorePill ? 0 : -1}
            onClick={() => setMobileSortOpen(true)}
            aria-label="Sort products"
            className={`inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              sort !== 'featured' ? 'bg-[#FFF7ED] text-[#EA580C]' : 'text-[#282C3F]'
            }`}
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
            <span>Sort</span>
          </button>

          <span className="w-px h-4 bg-[#EDEBED] mx-0.5 shrink-0" aria-hidden="true" />

          <button
            type="button"
            tabIndex={showExplorePill ? 0 : -1}
            onClick={() => setMobileFiltersOpen(true)}
            aria-label="Filter products"
            className={`inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeFilterCount > 0 ? 'bg-[#FFF7ED] text-[#EA580C]' : 'text-[#282C3F]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="min-w-[17px] h-[17px] px-1 rounded-full bg-[#EA580C] text-white font-mono text-[10px] font-bold flex items-center justify-center leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sort Bottom Sheet */}
      <AnimatePresence>
        {mobileSortOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-[#282C3F]/45 backdrop-blur-[2px] flex items-end lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Sort products"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileSortOpen(false);
            }}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              className="w-full rounded-t-2xl bg-white border-t border-[#D4D5D9] pb-6 shadow-2xl"
            >
              <div className="px-5 py-3.5 border-b border-[#EDEBED] flex items-center justify-between">
                <span className="font-display font-bold text-sm uppercase tracking-wider text-[#282C3F]">
                  Sort By
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSortOpen(false)}
                  aria-label="Close sort options"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#535766] hover:bg-[#F5F5F6] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="p-3 space-y-1">
                {SORT_OPTIONS.map((opt) => {
                  const selected = sort === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSort(opt.value);
                        setMobileSortOpen(false);
                      }}
                      className={`w-full px-4 py-2.5 rounded-lg flex items-center justify-between text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#FFF7ED] text-[#EA580C] font-bold'
                          : 'text-[#282C3F] hover:bg-[#F5F5F6]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && <Check className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-[#282C3F]/55 backdrop-blur-[2px] flex justify-end lg:hidden"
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
              className="w-full max-w-[360px] bg-white h-full flex flex-col"
            >
              <div className="px-5 py-4 bg-white border-b border-[#EDEBED] flex items-center justify-between">
                <span className="font-display font-bold text-sm uppercase tracking-wider text-[#282C3F]">
                  Filters
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F5F5F6] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterRailContent}</div>
              <div className="p-4 bg-white border-t border-[#EDEBED]">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full h-11 rounded-[4px] bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Apply ({results.length} items)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
