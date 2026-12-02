'use client';

import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import type { Product } from '../../types/store';
import { formatCurrency, getEffectiveUnitPrice } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface ProductInspectDrawerProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (productId: string, variantId: string, quantity: number) => void;
}

export function ProductInspectDrawer({
  product,
  onClose,
  onAddToBag,
}: ProductInspectDrawerProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      const preferred = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
      setSelectedVariantId(preferred?.id ?? '');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = activeVariant
    ? getEffectiveUnitPrice(product, activeVariant)
    : product.price;
  const maxStock = Math.max(0, activeVariant?.stock ?? 0);
  const outOfStock = maxStock === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspect-product-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[540px] bg-white h-full flex flex-col shadow-2xl overflow-hidden animate-in">
        {/* Drawer Header */}
        <div className="px-5 md:px-7 py-4 border-b border-[#E3E3DE] flex items-center justify-between gap-4 shrink-0">
          <div className="text-xs text-[#6E6D68]">
            <span>{product.category}</span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span className="font-mono">{activeVariant?.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product inspection"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#575652] hover:bg-[#F2F2EE] hover:text-[#111110] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 md:px-7 py-6 space-y-6">
          <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#E3E3DE]">
            <ProductVisual product={product} className="w-full h-full" />
          </div>

          {/* Contiguous Purchase Header */}
          <div>
            <h2
              id="inspect-product-title"
              className="font-display text-2xl font-semibold text-[#111110]"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-sm text-[#575652]">{product.subtitle}</p>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-mono text-xl font-semibold text-[#111110] tabular-nums">
                {formatCurrency(unitPrice)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="font-mono text-sm text-[#86857F] line-through tabular-nums">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs font-medium text-[#575652]">
                {outOfStock
                  ? 'Out of stock'
                  : maxStock <= 5
                  ? `Only ${maxStock} left`
                  : `${maxStock} ready to dispatch`}
              </span>
            </div>
          </div>

          {/* Finish / Variant Selector */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6D68]">
              Select Finish
            </p>
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {product.variants.map((variant) => {
                const isSelected = variant.id === activeVariant?.id;
                const variantPrice = getEffectiveUnitPrice(product, variant);
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(variant.id);
                      setQuantity(1);
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#1D4ED8] bg-[#F4F7FF]'
                        : 'border-[#E3E3DE] bg-white hover:border-[#B5B5AE]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: variant.swatchHex }}
                      />
                      <span className="text-xs font-semibold text-[#111110] truncate">
                        {variant.label}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#575652] tabular-nums shrink-0">
                      {formatCurrency(variantPrice)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial Note & Technical Specs */}
          <div className="pt-4 border-t border-[#ECECE7] space-y-4">
            <p className="text-sm leading-relaxed text-[#444340]">
              {product.editorialNote}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F6F6F3] p-4 rounded-xl border border-[#E6E6E1]">
              <div>
                <dt className="text-[#6E6D68]">Dimensions &amp; Mass</dt>
                <dd className="mt-0.5 font-medium text-[#111110]">{product.dimensions}</dd>
              </div>
              <div>
                <dt className="text-[#6E6D68]">Warranty Coverage</dt>
                <dd className="mt-0.5 font-medium text-[#111110]">{product.warranty}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[#6E6D68]">Materials</dt>
                <dd className="mt-0.5 font-medium text-[#111110]">
                  {product.materials.join(' · ')}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#575652]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                Free express shipping over $150
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                30-day verified returns
              </span>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Purchase Bar */}
        <div className="px-5 md:px-7 py-4 border-t border-[#E3E3DE] bg-white flex items-center gap-3 shrink-0">
          <div className="flex items-center border border-[#D8D8D2] rounded-xl h-[46px]">
            <button
              type="button"
              disabled={outOfStock || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-11 h-full flex items-center justify-center text-[#111110] disabled:opacity-35 cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              disabled={outOfStock || quantity >= maxStock}
              onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
              aria-label="Increase quantity"
              className="w-11 h-full flex items-center justify-center text-[#111110] disabled:opacity-35 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            disabled={outOfStock || !activeVariant}
            onClick={() => {
              if (!activeVariant) return;
              onAddToBag(product.id, activeVariant.id, quantity);
              onClose();
            }}
            className="flex-1 h-[46px] px-5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:bg-[#B5B5AE] disabled:pointer-events-none active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
          >
            {outOfStock
              ? 'Currently Sold Out'
              : `Add to Bag · ${formatCurrency(unitPrice * quantity)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
