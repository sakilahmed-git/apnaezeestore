'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, Tag, X } from 'lucide-react';
import type { Offer, Product } from '../../types/store';
import { formatCurrency } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface SearchOverlayProps {
  isOpen: boolean;
  products: Product[];
  offers: Offer[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onApplyOfferCode: (code: string) => void;
}

const QUICK_SEARCH_CHIPS = ['Headphones', 'Carafe', 'Task Lamp', 'Chronograph', 'Desk Dock'];

export function SearchOverlay({
  isOpen,
  products,
  offers,
  onClose,
  onSelectProduct,
  onApplyOfferCode,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const matchedProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    const q = query.trim().toLowerCase();
    if (!q) return active.slice(0, 5);
    return active.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
    );
  }, [products, query]);

  const matchedOffers = useMemo(() => {
    const active = offers.filter((o) => o.active);
    const q = query.trim().toLowerCase();
    if (!q) return active.slice(0, 2);
    return active.filter(
      (o) =>
        o.code.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q)
    );
  }, [offers, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-start justify-center p-4 md:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Search store catalog and offers"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[680px] bg-white border border-[#E6E4DD] rounded-2xl shadow-2xl overflow-hidden text-[#111111]">
        <div className="p-4 border-b border-[#E6E4DD] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#71717A] shrink-0" aria-hidden="true" />
          <label htmlFor="global-search-input" className="sr-only">
            Search ApnaEzeeStore
          </label>
          <input
            id="global-search-input"
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headphones, carafe, watch, SKU, or offer code..."
            className="flex-1 bg-transparent text-sm md:text-base text-[#111111] placeholder:text-[#71717A] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search overlay"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#52525B] hover:bg-[#F4F3EF] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Popular Search Suggestions */}
        {!query && (
          <div className="px-4 md:px-5 pt-3 pb-1 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#71717A] mr-1">Popular:</span>
            {QUICK_SEARCH_CHIPS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="px-2.5 py-1 rounded-full bg-[#F4F3EF] hover:bg-[#EAE8E1] text-xs font-medium text-[#111111] cursor-pointer transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        )}

        <div className="max-h-[65vh] overflow-y-auto p-4 md:p-5 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
              Objects ({matchedProducts.length})
            </p>
            {matchedProducts.length === 0 ? (
              <p className="mt-2 text-sm text-[#52525B]">
                No objects matched &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <ul className="mt-2.5 divide-y divide-[#ECEAE3]">
                {matchedProducts.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProduct(product);
                        onClose();
                      }}
                      className="w-full py-2.5 px-2.5 rounded-xl hover:bg-[#F8F7F4] flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-11 rounded-lg overflow-hidden shrink-0 border border-[#E6E4DD] bg-[#F4F3EF]">
                          <ProductVisual
                            product={product}
                            zoomOnHover={false}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#111111] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#71717A] truncate">
                            {product.category} · {product.variants[0]?.sku}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-sm font-semibold text-[#111111] tabular-nums">
                          {formatCurrency(product.price)}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#71717A]" aria-hidden="true" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {matchedOffers.length > 0 && (
            <div className="pt-4 border-t border-[#E6E4DD]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                Active Promo Codes
              </p>
              <div className="mt-2.5 space-y-2">
                {matchedOffers.map((offer) => (
                  <button
                    key={offer.id}
                    type="button"
                    onClick={() => {
                      onApplyOfferCode(offer.code);
                      onClose();
                    }}
                    className="w-full p-3 rounded-xl bg-[#F8F7F4] hover:bg-[#F1EFE9] border border-[#E6E4DD] flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Tag className="w-4 h-4 text-[#B45309] shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#111111]">
                          <span className="font-mono text-[#B45309]">{offer.code}</span> ·{' '}
                          {offer.title}
                        </p>
                        <p className="text-xs text-[#52525B] truncate">{offer.description}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#1D4ED8] shrink-0">Apply</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
