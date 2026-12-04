import React, { useMemo, useState } from 'react';
import {
  Flame,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { Brand, Campaign, Product, ProductCategory } from '../../types/store';
import { getProductDisplayPricing } from '../../lib/pricing';
import { ProductCard } from './ProductCard';

interface CatalogPageProps {
  products: Product[];
  brands: Brand[];
  campaigns: Campaign[];
  wishlistProductIds: string[];
  initialCategory?: ProductCategory | 'All';
  initialBrandId?: string | 'All';
  initialOnlySale?: boolean;
  onOpenProduct: (product: Product, variantId?: string) => void;
  onQuickView: (product: Product, variantId?: string) => void;
  onQuickAdd: (product: Product, variantId?: string) => void;
  onToggleWishlist: (productId: string) => void;
}

const CATEGORIES: Array<ProductCategory | 'All'> = [
  'All',
  'Audio & Tech',
  'Workspace',
  'Home & Living',
  'Footwear & Carry',
];

type PriceBand = 'all' | 'under-150' | '150-300' | '300-plus';
type SortMode = 'featured' | 'savings' | 'price-asc' | 'price-desc';

const CATEGORY_THEMES: Record<
  ProductCategory | 'All',
  { bg: string; eyebrow: string; title: string; subtitle: string; accent: string }
> = {
  All: {
    bg: 'bg-[#F2EFE8]',
    eyebrow: 'Curated Studio Catalog',
    title: 'All Objects & Editions',
    subtitle:
      'Every small-batch workspace tool, acoustic instrument, ceramic vessel, and carry piece ready for immediate dispatch.',
    accent: 'text-[#0F3D33]',
  },
  'Audio & Tech': {
    bg: 'bg-[#EAEFF4]',
    eyebrow: 'Department · Audio & Tech',
    title: 'Acoustic & Precision Hardware',
    subtitle:
      'Neutral beryllium reference headphones, gasket-mounted 75% tactile keyboards, and solid brass GaN charging.',
    accent: 'text-[#1E3A5F]',
  },
  Workspace: {
    bg: 'bg-[#F3EFE6]',
    eyebrow: 'Department · Workspace',
    title: 'Architectural Desk Instruments',
    subtitle:
      'CRI 97 cantilever lighting, German merino felt mats, CNC valet plinths, and turned solid brass pens.',
    accent: 'text-[#6E471B]',
  },
  'Home & Living': {
    bg: 'bg-[#E7EFEA]',
    eyebrow: 'Department · Home & Living',
    title: 'Ceramics & Ritual Objects',
    subtitle:
      'Wheel-thrown volcanic stoneware from Gifu paired with 0.1g stabilized weighing instruments.',
    accent: 'text-[#0F3D33]',
  },
  'Footwear & Carry': {
    bg: 'bg-[#F4ECE8]',
    eyebrow: 'Department · Footwear & Carry',
    title: 'Expedition Carry & Horology',
    subtitle:
      'Scottish waxed-canvas weekenders, 1680D ballistic commuter packs, and 316L sapphire field chronographs.',
    accent: 'text-[#9A2B1F]',
  },
  Men: {
    bg: 'bg-[#EEF2F6]',
    eyebrow: 'Department · Men',
    title: 'Tailored Menswear',
    subtitle: 'Handloom overshirts, breathable weaves, and structured everyday silhouettes.',
    accent: 'text-[#1E3A8A]',
  },
  Women: {
    bg: 'bg-[#FDF2F8]',
    eyebrow: 'Department · Women',
    title: 'Womenswear & Festive',
    subtitle: 'Chanderi silk blends, fluid drapes, and contemporary craft tailoring.',
    accent: 'text-[#9D174D]',
  },
  'Grooming & Fragrance': {
    bg: 'bg-[#FEF3C7]',
    eyebrow: 'Department · Grooming & Fragrance',
    title: 'Botanical Apothecary',
    subtitle: 'Small-batch Kannauj attars, cold-pressed oils, and amber glass essentials.',
    accent: 'text-[#92400E]',
  },
};

export const CatalogPage: React.FC<CatalogPageProps> = ({
  products,
  brands,
  campaigns,
  wishlistProductIds,
  initialCategory = 'All',
  initialBrandId = 'All',
  initialOnlySale = false,
  onOpenProduct,
  onQuickView,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>(
    initialCategory
  );
  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>(
    initialBrandId && initialBrandId !== 'All' ? [initialBrandId] : []
  );
  const [onlySale, setOnlySale] = useState<boolean>(initialOnlySale);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('featured');
  const [gridCols, setGridCols] = useState<3 | 4>(3);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync incoming route filters when user selects from Mega-Menu or Department Strip
  React.useEffect(() => {
    setSelectedCategory(initialCategory ?? 'All');
    setSelectedBrandIds(
      initialBrandId && initialBrandId !== 'All' ? [initialBrandId] : []
    );
    setOnlySale(Boolean(initialOnlySale));
  }, [initialCategory, initialBrandId, initialOnlySale]);

  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);
  const activeBrands = useMemo(
    () => brands.filter((b) => b.status === 'ACTIVE'),
    [brands]
  );
  const nowIso = new Date().toISOString();

  const toggleBrand = (brandId: string) => {
    setSelectedBrandIds((prev) =>
      prev.includes(brandId) ? prev.filter((id) => id !== brandId) : [...prev, brandId]
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setSelectedBrandIds([]);
    setOnlySale(false);
    setInStockOnly(false);
    setPriceBand('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = activeProducts.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (
        selectedBrandIds.length > 0 &&
        !selectedBrandIds.includes(product.brandId)
      ) {
        return false;
      }

      const pricing = getProductDisplayPricing(product, 0, campaigns, nowIso);
      const hasDiscount =
        Boolean(pricing.appliedCampaign) ||
        Boolean(
          product.compareAtPrice && product.compareAtPrice > pricing.effectiveUnitPrice
        );
      if (onlySale && !hasDiscount) return false;

      const totalStock = product.variants.reduce((s, v) => s + v.stock, 0);
      if (inStockOnly && totalStock <= 0) return false;

      if (priceBand === 'under-150' && pricing.effectiveUnitPrice >= 150) return false;
      if (
        priceBand === '150-300' &&
        (pricing.effectiveUnitPrice < 150 || pricing.effectiveUnitPrice > 300)
      ) {
        return false;
      }
      if (priceBand === '300-plus' && pricing.effectiveUnitPrice <= 300) return false;

      if (q) {
        const brandName =
          brands.find((b) => b.id === product.brandId)?.name.toLowerCase() ?? '';
        const haystack = `${product.name} ${product.subtitle} ${product.category} ${brandName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const priceA = getProductDisplayPricing(a, 0, campaigns, nowIso).effectiveUnitPrice;
      const priceB = getProductDisplayPricing(b, 0, campaigns, nowIso).effectiveUnitPrice;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'savings') {
        const savA = (a.compareAtPrice ?? a.price) - priceA;
        const savB = (b.compareAtPrice ?? b.price) - priceB;
        return savB - savA;
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [
    activeProducts,
    brands,
    campaigns,
    inStockOnly,
    nowIso,
    onlySale,
    priceBand,
    searchQuery,
    selectedBrandIds,
    selectedCategory,
    sortBy,
  ]);

  const theme = CATEGORY_THEMES[selectedCategory];
  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedBrandIds.length > 0 ||
    onlySale ||
    inStockOnly ||
    priceBand !== 'all' ||
    searchQuery.trim().length > 0;

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Sale Toggle Highlight */}
      <div className="rounded-2xl bg-[#FAF2F0] border border-[#F2D5CF] p-4">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#9A2B1F]" />
            <div>
              <span className="block text-xs font-semibold text-[#9A2B1F]">
                On Sale &amp; Privileges
              </span>
              <span className="block text-[11px] text-[#78716C]">
                Show reduced items only
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={onlySale}
            onChange={(e) => setOnlySale(e.target.checked)}
            className="w-4 h-4 accent-[#9A2B1F] rounded cursor-pointer"
          />
        </label>
      </div>

      {/* Departments */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C] mb-3">
          Department
        </h3>
        <div className="space-y-1">
          {CATEGORIES.map((cat) => {
            const count =
              cat === 'All'
                ? activeProducts.length
                : activeProducts.filter((p) => p.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#141210] text-white font-semibold'
                    : 'text-[#57534E] hover:bg-[#F2EFE8] hover:text-[#141210]'
                }`}
              >
                <span>{cat === 'All' ? 'All Objects' : cat}</span>
                <span className={`font-mono ${active ? 'text-[#D6D3CD]' : 'text-[#A8A29E]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Design Houses */}
      <div className="pt-5 border-t border-[#E6E3DC]">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C] mb-3">
          Design House
        </h3>
        <div className="space-y-2.5">
          {activeBrands.map((brand) => {
            const count = activeProducts.filter((p) => p.brandId === brand.id).length;
            const checked = selectedBrandIds.includes(brand.id);
            return (
              <label
                key={brand.id}
                className="flex items-center justify-between gap-2 text-xs text-[#27272A] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBrand(brand.id)}
                    className="w-4 h-4 accent-[#0F3D33] rounded cursor-pointer"
                  />
                  <span className={checked ? 'font-semibold text-[#141210]' : ''}>
                    {brand.name}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-[#A8A29E]">{count}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Tiers */}
      <div className="pt-5 border-t border-[#E6E3DC]">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C] mb-3">
          Price Tier
        </h3>
        <div className="space-y-1.5">
          {(
            [
              { id: 'all', label: 'All Prices' },
              { id: 'under-150', label: 'Under $150' },
              { id: '150-300', label: '$150 – $300' },
              { id: '300-plus', label: '$300 & Above' },
            ] as const
          ).map((tier) => (
            <label
              key={tier.id}
              className="flex items-center gap-2.5 text-xs text-[#27272A] cursor-pointer"
            >
              <input
                type="radio"
                name="price-band"
                checked={priceBand === tier.id}
                onChange={() => setPriceBand(tier.id)}
                className="w-3.5 h-3.5 accent-[#0F3D33] cursor-pointer"
              />
              <span className={priceBand === tier.id ? 'font-semibold' : ''}>
                {tier.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* In-Stock Availability */}
      <div className="pt-5 border-t border-[#E6E3DC]">
        <label className="flex items-center justify-between text-xs text-[#27272A] cursor-pointer">
          <span className="font-medium">Ready to Dispatch Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#0F3D33] rounded cursor-pointer"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="bg-[#FAF9F6] min-h-screen">
      {/* Editorial Department Header Banner */}
      <section className={`${theme.bg} border-b border-[#E5E2DA]`}>
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-9 md:py-12">
          <p className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${theme.accent}`}>
            {theme.eyebrow}
          </p>
          <div className="mt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#141210]">
                {theme.title}
              </h1>
              <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                {theme.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#57534E] font-mono">
              <span>{filteredProducts.length} objects shown</span>
              <span aria-hidden="true">·</span>
              <span>Free express shipping $150+</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace: Left Sticky Facet Sidebar + Right Product Grid */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Sticky Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-[116px] bg-white border border-[#E5E2DA] rounded-2xl p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#EFECE5]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#141210]">
                Filter Objects
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[11px] font-semibold text-[#9A2B1F] hover:underline cursor-pointer"
                >
                  Reset All
                </button>
              )}
            </div>
            {filterSidebarContent}
          </aside>

          {/* Right Product Catalog Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Search, Sort & Mobile Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#E5E2DA] rounded-2xl p-3">
              <div className="flex items-center gap-2 flex-1">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F3EE] text-xs font-semibold text-[#141210] cursor-pointer shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>

                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by product, material, or studio..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#EAE6DC] text-xs text-[#141210] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#0F3D33]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5">
                <select
                  aria-label="Sort catalog objects"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                  className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#EAE6DC] text-xs font-medium text-[#141210] focus:outline-none focus:border-[#0F3D33] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="savings">Sort: Highest Savings</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>

                <div className="hidden xl:inline-flex items-center bg-[#FAF9F6] border border-[#EAE6DC] rounded-xl p-0.5">
                  <button
                    type="button"
                    onClick={() => setGridCols(3)}
                    aria-label="3 column grid"
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer ${
                      gridCols === 3
                        ? 'bg-white text-[#141210] shadow-xs'
                        : 'text-[#78716C]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridCols(4)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono cursor-pointer ${
                      gridCols === 4
                        ? 'bg-white text-[#141210] shadow-xs font-semibold'
                        : 'text-[#78716C]'
                    }`}
                  >
                    4×
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Removable Chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {selectedCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141210] text-white text-xs font-medium cursor-pointer"
                  >
                    <span>{selectedCategory}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {onlySale && (
                  <button
                    type="button"
                    onClick={() => setOnlySale(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9A2B1F] text-white text-xs font-medium cursor-pointer"
                  >
                    <span>On Sale</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedBrandIds.map((bid) => {
                  const b = brands.find((x) => x.id === bid);
                  return (
                    <button
                      key={bid}
                      type="button"
                      onClick={() => toggleBrand(bid)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F3D33] text-white text-xs font-medium cursor-pointer"
                    >
                      <span>{b?.name ?? bid}</span>
                      <X className="w-3 h-3" />
                    </button>
                  );
                })}
                {priceBand !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setPriceBand('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAE6DC] text-[#141210] text-xs font-medium cursor-pointer"
                  >
                    <span>Price: {priceBand}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-[#78716C] hover:text-[#141210] underline cursor-pointer ml-1"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Product Grid or Empty State */}
            {filteredProducts.length > 0 ? (
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 ${
                  gridCols === 4 ? 'xl:grid-cols-4 lg:grid-cols-3' : 'lg:grid-cols-3'
                } gap-6`}
              >
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    brands={brands}
                    campaigns={campaigns}
                    isWishlisted={wishlistProductIds.includes(product.id)}
                    nowIso={nowIso}
                    onOpenProduct={onOpenProduct}
                    onQuickView={onQuickView}
                    onQuickAdd={onQuickAdd}
                    onToggleWishlist={onToggleWishlist}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl bg-white border border-[#E5E2DA] p-12 text-center">
                <h3 className="font-serif text-2xl font-semibold text-[#141210]">
                  No objects match those exact filters
                </h3>
                <p className="mt-2 text-sm text-[#78716C]">
                  Try clearing one or more filters to browse all 12 curated studio releases.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 px-5 py-2.5 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] transition-colors cursor-pointer"
                >
                  Show All Objects
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filters Slide-Over Drawer */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter catalog"
          className="fixed inset-0 z-50 flex justify-start bg-black/40 backdrop-blur-[2px] lg:hidden"
        >
          <div
            className="fixed inset-0"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xs h-full bg-white flex flex-col justify-between p-5 overflow-y-auto shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E5E2DA]">
                <h2 className="font-serif text-xl font-semibold text-[#141210]">
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-8 h-8 rounded-full border border-[#E5E2DA] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {filterSidebarContent}
            </div>
            <div className="pt-4 mt-6 border-t border-[#E5E2DA] flex gap-2">
              <button
                type="button"
                onClick={resetAllFilters}
                className="flex-1 py-2.5 rounded-full border border-[#E5E2DA] text-xs font-semibold cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 py-2.5 rounded-full bg-[#141210] text-white text-xs font-semibold cursor-pointer"
              >
                Show ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
