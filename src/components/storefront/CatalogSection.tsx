'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Heart, Plus, Search, X } from 'lucide-react';
import type { Brand, Campaign, Product, ProductCategory } from '../../types/store';
import {
  formatCurrency,
  getActiveCampaignForProduct,
  getCampaignAdjustedPrice,
  getEffectiveUnitPrice,
  getProductTotalStock,
} from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Audio & Tech',
  'Homeware',
  'Carry & Travel',
  'Workspace',
];

type SortMode = 'featured' | 'price-asc' | 'price-desc';

interface CatalogSectionProps {
  products: Product[];
  brands: Brand[];
  campaigns: Campaign[];
  wishlistProductIds: string[];
  onInspectProduct: (product: Product, variantId?: string) => void;
  onQuickAdd: (product: Product, variantId?: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export function CatalogSection({
  products,
  brands,
  campaigns,
  wishlistProductIds,
  onInspectProduct,
  onQuickAdd,
  onToggleWishlist,
}: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [selectedBrandId, setSelectedBrandId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [selectedVariantsByProduct, setSelectedVariantsByProduct] = useState<Record<string, string>>(
    {}
  );

  const activeBrands = useMemo(
    () => brands.filter((b) => b.status === 'ACTIVE'),
    [brands]
  );

  const brandNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of brands) map.set(b.id, b.name);
    return map;
  }, [brands]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.active && p.channels.includes('web')),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeProducts.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }
      if (selectedBrandId !== 'all' && product.brandId !== selectedBrandId) {
        return false;
      }
      if (!q) return true;
      const brandName = (brandNameById.get(product.brandId) ?? '').toLowerCase();
      return (
        product.name.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        brandName.includes(q) ||
        product.variants.some((v) => v.sku.toLowerCase().includes(q))
      );
    });

    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [activeProducts, selectedCategory, selectedBrandId, searchQuery, sortMode, brandNameById]);

  const nowIso = new Date().toISOString();

  return (
    <section
      id="collection"
      aria-labelledby="collection-heading"
      className="scroll-mt-20 max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16"
    >
      {/* Header & Search/Sort Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[#E6E4DD]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B45309]">
            Curated Catalog
          </p>
          <h2
            id="collection-heading"
            className="mt-1.5 font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#111111]"
          >
            Studio Collection
          </h2>
          <p className="mt-1.5 text-sm text-[#52525B]">
            {filteredProducts.length} objects available for immediate dispatch
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Search products
            </label>
            <input
              id="catalog-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product, studio, or SKU..."
              className="w-full h-[42px] pl-10 pr-9 rounded-full bg-white border border-[#D4D2CA] text-sm text-[#111111] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full text-[#71717A] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div>
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="w-full sm:w-auto h-[42px] px-4 rounded-full bg-white border border-[#D4D2CA] text-sm font-medium text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills + Studio Filter */}
      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`relative px-4 py-2 min-h-[38px] rounded-full text-xs md:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                  isActive
                    ? 'text-white'
                    : 'bg-[#F4F3EF] text-[#52525B] hover:text-[#111111] hover:bg-[#EAE8E1]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="catalog-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[#111111]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  {category === 'All' ? 'All Objects' : category}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="catalog-brand-filter" className="text-xs text-[#71717A] font-medium">
            Design House:
          </label>
          <select
            id="catalog-brand-filter"
            value={selectedBrandId}
            onChange={(e) => setSelectedBrandId(e.target.value)}
            className="h-[38px] px-3.5 rounded-full bg-white border border-[#D4D2CA] text-xs font-medium text-[#111111] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          >
            <option value="all">All Studios ({activeBrands.length})</option>
            {activeBrands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Clean Gallery Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E6E4DD] rounded-2xl p-12 text-center">
          <p className="font-serif text-xl font-semibold text-[#111111]">
            No matching objects found
          </p>
          <p className="mt-2 text-sm text-[#52525B]">
            Clear your search or studio filter to explore the complete catalog.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedBrandId('all');
              setSearchQuery('');
            }}
            className="mt-5 px-5 h-[42px] rounded-full bg-[#111111] text-white text-sm font-medium cursor-pointer hover:bg-[#27272A]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
          {filteredProducts.map((product) => {
            const totalStock = getProductTotalStock(product);
            const preferredDefaultVariant =
              product.variants.find((v) => v.stock > 0) ?? product.variants[0];
            const activeVariant =
              product.variants.find((v) => v.id === selectedVariantsByProduct[product.id]) ??
              preferredDefaultVariant;

            const isOutOfStock = totalStock <= 0 || (activeVariant ? activeVariant.stock <= 0 : true);
            const brandName = brandNameById.get(product.brandId) ?? 'ApnaEzee Atelier';
            const regularPrice = activeVariant
              ? getEffectiveUnitPrice(product, activeVariant)
              : product.price;
            const activeCampaign = getActiveCampaignForProduct(product.id, campaigns, nowIso);
            const campaignPrice = activeCampaign
              ? getCampaignAdjustedPrice(regularPrice, activeCampaign)
              : null;
            const isWishlisted = wishlistProductIds.includes(product.id);

            const singleBadge =
              totalStock <= 0
                ? 'Sold Out'
                : campaignPrice !== null && activeCampaign
                ? `${activeCampaign.discountValue}% Seasonal Offer`
                : product.statusTag === 'Limited Run' || product.statusTag === 'New Release'
                ? product.statusTag
                : null;

            return (
              <article
                key={product.id}
                className="group relative bg-white border border-[#E6E4DD] hover:border-[#C7C4BA] hover:shadow-[0_14px_34px_-14px_rgba(17,17,17,0.1)] transition-all duration-200 rounded-2xl overflow-hidden flex flex-col"
              >
                {/* Top-Left Minimal Merchandising Note (Max 1) */}
                {singleBadge && (
                  <span className="pointer-events-none absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-sm border border-[#E6E4DD] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#111111]">
                    {singleBadge}
                  </span>
                )}

                {/* Top-Right Wishlist Toggle */}
                <button
                  type="button"
                  aria-label={
                    isWishlisted
                      ? `Remove ${product.name} from wishlist`
                      : `Save ${product.name} to wishlist`
                  }
                  aria-pressed={isWishlisted}
                  onClick={() => onToggleWishlist(product.id)}
                  className={`absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/92 backdrop-blur-sm border border-[#E6E4DD] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                    isWishlisted
                      ? 'text-[#B45309] border-[#B45309]/40'
                      : 'text-[#52525B] hover:text-[#111111]'
                  }`}
                >
                  <Heart
                    className="w-4 h-4"
                    fill={isWishlisted ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>

                {/* Bright Studio Photography Frame */}
                <button
                  type="button"
                  onClick={() => onInspectProduct(product, activeVariant?.id)}
                  aria-label={`View details for ${product.name}`}
                  className="block w-full aspect-[4/3] overflow-hidden cursor-pointer text-left bg-[#F4F3EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]"
                >
                  <ProductVisual product={product} className="w-full h-full" />
                </button>

                {/* Crisp Product Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#71717A]">
                      <span className="font-medium text-[#52525B] truncate">
                        {brandName} · {product.category}
                      </span>
                      {totalStock > 0 && totalStock <= 5 && (
                        <span className="text-[11px] font-medium text-[#B45309] shrink-0">
                          Only {totalStock} left
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectProduct(product, activeVariant?.id)}
                      className="mt-1.5 text-left block w-full cursor-pointer group/title focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
                    >
                      <h3 className="font-display text-base md:text-[17px] font-semibold text-[#111111] group-hover/title:text-[#1D4ED8] transition-colors flex items-center justify-between gap-2">
                        <span className="truncate">{product.name}</span>
                        <ArrowUpRight
                          className="w-4 h-4 shrink-0 opacity-0 group-hover/title:opacity-100 transition-opacity"
                          aria-hidden="true"
                        />
                      </h3>
                    </button>

                    <p className="mt-1 text-[13px] text-[#52525B] line-clamp-2 leading-snug">
                      {product.subtitle}
                    </p>
                  </div>

                  {/* Finish Swatches, Pricing & Quick Add */}
                  <div className="pt-3.5 border-t border-[#ECEAE3] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`font-mono text-[15px] font-semibold tabular-nums ${
                            campaignPrice !== null ? 'text-[#B45309]' : 'text-[#111111]'
                          }`}
                        >
                          {formatCurrency(campaignPrice ?? regularPrice)}
                        </span>
                        {(campaignPrice !== null ||
                          (product.compareAtPrice && product.compareAtPrice > regularPrice)) && (
                          <span className="font-mono text-xs text-[#71717A] line-through tabular-nums">
                            {formatCurrency(
                              campaignPrice !== null ? regularPrice : product.compareAtPrice!
                            )}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex items-center gap-1.5">
                        {product.variants.map((variant) => {
                          const selected = variant.id === activeVariant?.id;
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              title={variant.label}
                              aria-label={`Select ${variant.label} finish for ${product.name}`}
                              aria-pressed={selected}
                              onClick={() =>
                                setSelectedVariantsByProduct((prev) => ({
                                  ...prev,
                                  [product.id]: variant.id,
                                }))
                              }
                              className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                                selected
                                  ? 'border-[#111111] ring-2 ring-[#111111]/25 scale-110'
                                  : 'border-[#D4D2CA] hover:scale-105'
                              }`}
                              style={{ backgroundColor: variant.swatchHex }}
                            />
                          );
                        })}
                        <span className="text-[11px] text-[#71717A] ml-1 truncate">
                          {activeVariant?.label}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock || !activeVariant}
                      onClick={() => onQuickAdd(product, activeVariant?.id)}
                      aria-label={`Quick add ${product.name} to bag`}
                      className="btn-sheen inline-flex items-center gap-1.5 px-3.5 h-[38px] rounded-full bg-[#F4F3EF] border border-[#E2DFD7] text-[#111111] text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#111111] hover:text-white hover:border-[#111111] disabled:opacity-45 disabled:pointer-events-none active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isOutOfStock ? 'Sold Out' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
