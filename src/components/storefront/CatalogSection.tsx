'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Plus, Search, X } from 'lucide-react';
import type { Product, ProductCategory } from '../../types/store';
import { formatCurrency, getProductTotalStock } from '../../lib/pricing';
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
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function CatalogSection({
  products,
  onInspectProduct,
  onQuickAdd,
}: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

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
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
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
  }, [activeProducts, selectedCategory, searchQuery, sortMode]);

  return (
    <section
      id="collection"
      aria-labelledby="collection-heading"
      className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 md:py-14"
    >
      {/* Header & Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E3E3DE]">
        <div>
          <h2
            id="collection-heading"
            className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#111110]"
          >
            Curated Collection
          </h2>
          <p className="mt-1.5 text-sm text-[#575652]">
            {filteredProducts.length} objects available for immediate dispatch
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[#6E6D68] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
              placeholder="Search object or SKU..."
              className="w-full h-[44px] pl-10 pr-9 rounded-xl bg-white border border-[#D8D8D2] text-sm text-[#111110] placeholder:text-[#86857F] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-md text-[#6E6D68] hover:text-[#111110] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Sort Select */}
          <div>
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="w-full sm:w-auto h-[44px] px-3.5 rounded-xl bg-white border border-[#D8D8D2] text-sm font-medium text-[#111110] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Interactive Category Tabs */}
      <div
        role="tablist"
        aria-label="Filter by category"
        className="mt-6 flex flex-wrap items-center gap-2 pb-1"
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
              className={`px-3.5 md:px-4 py-2 min-h-[40px] rounded-lg text-xs md:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                isActive
                  ? 'bg-[#111110] text-white'
                  : 'bg-[#ECECE8] text-[#575652] hover:bg-[#E2E2DC] hover:text-[#111110]'
              }`}
            >
              {category === 'All' ? 'All Objects' : category}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E3E3DE] rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-medium text-[#111110]">
            No matching objects found
          </p>
          <p className="mt-2 text-sm text-[#575652]">
            Try clearing your search filter or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-5 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#111110] text-white text-sm font-medium cursor-pointer hover:bg-[#2A2A27]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredProducts.map((product) => {
            const totalStock = getProductTotalStock(product);
            const firstAvailableVariant =
              product.variants.find((v) => v.stock > 0) ?? product.variants[0];
            const isOutOfStock = totalStock <= 0;

            return (
              <article
                key={product.id}
                className="group bg-white border border-[#E3E3DE] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                {/* 4:3 Image Frame */}
                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  aria-label={`Inspect ${product.name}`}
                  className="block w-full aspect-[4/3] overflow-hidden cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]"
                >
                  <ProductVisual product={product} className="w-full h-full" />
                </button>

                {/* Uniform Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    {/* Zero-pill unboxed metadata */}
                    <div className="flex items-center gap-2 text-xs text-[#6E6D68]">
                      <span className="uppercase tracking-wider font-medium">
                        {product.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isOutOfStock
                          ? 'Sold Out'
                          : totalStock <= 5
                          ? `Low Stock (${totalStock})`
                          : product.statusTag ?? 'In Stock'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="mt-2 text-left block w-full cursor-pointer group/title focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded"
                    >
                      <h3 className="font-display text-base md:text-lg font-semibold text-[#111110] group-hover/title:text-[#1D4ED8] transition-colors flex items-center justify-between gap-2">
                        <span className="truncate">{product.name}</span>
                        <ArrowUpRight
                          className="w-4 h-4 shrink-0 opacity-0 group-hover/title:opacity-100 transition-opacity"
                          aria-hidden="true"
                        />
                      </h3>
                    </button>

                    <p className="mt-1 text-sm text-[#575652] line-clamp-2">
                      {product.subtitle}
                    </p>
                  </div>

                  {/* Finish Swatches + Price + Quick Add */}
                  <div className="pt-4 border-t border-[#EFEFEA] flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-[15px] font-semibold text-[#111110] tabular-nums">
                          {formatCurrency(product.price)}
                        </span>
                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <span className="font-mono text-xs text-[#86857F] line-through tabular-nums">
                            {formatCurrency(product.compareAtPrice)}
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        {product.variants.map((variant) => (
                          <span
                            key={variant.id}
                            title={variant.label}
                            className="w-3 h-3 rounded-full border border-black/15 inline-block"
                            style={{ backgroundColor: variant.swatchHex }}
                          />
                        ))}
                        <span className="text-[11px] text-[#6E6D68] ml-1">
                          {product.variants.length}{' '}
                          {product.variants.length === 1 ? 'finish' : 'finishes'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isOutOfStock || !firstAvailableVariant}
                      onClick={() => onQuickAdd(product)}
                      aria-label={`Quick add ${product.name} to bag`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#F2F2EE] text-[#111110] text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#111110] hover:text-white disabled:opacity-45 disabled:pointer-events-none active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isOutOfStock ? 'Unavailable' : 'Add'}</span>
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
