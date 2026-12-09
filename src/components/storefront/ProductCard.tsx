'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, Heart, Minus, Plus, Star, Zap } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing, getProductTotalStock } from '../../lib/pricing';
import type { Product } from '../../types/store';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const {
    store,
    addToBag,
    updateCartQty,
    toggleWishlist,
    setQuickViewProductId,
    deliveryEtaLabel,
  } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    () => product.variants.find((v) => v.stock > 0)?.id ?? product.variants[0]?.id ?? ''
  );
  const [hovered, setHovered] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const brand = store.brands.find((b) => b.id === product.brandId);
  const pricing = getProductDisplayPricing(
    product,
    selectedVariant?.priceDelta ?? 0,
    store.campaigns
  );
  const totalStock = getProductTotalStock(product);
  const variantStock = selectedVariant?.stock ?? 0;
  const isWishlisted = store.customerProfile.wishlistProductIds.includes(product.id);

  const bagItem = store.cart.find(
    (c) => c.productId === product.id && c.variantId === selectedVariant?.id
  );
  const qtyInBag = bagItem?.quantity ?? 0;

  const secondaryImage =
    product.galleryImages?.find((img) => img && img !== product.imageUrl) ?? null;

  const reviewCount =
    product.reviewCount ?? (product.rating ? Math.round(product.rating * 38) : 64);

  // Quick size / option pills revealed smoothly on hover when multi-variant exists
  const quickOptions = product.variants.length > 1 ? product.variants.slice(0, 4) : [];

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group bg-white border border-[#F1E2D0] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-[#F97316] hover:shadow-[0_18px_36px_-14px_rgba(234,88,12,0.22)] active:scale-[0.99]"
    >
      <div className="relative specular-card aspect-[4/4.1] sm:aspect-[4/3.2] w-full overflow-hidden bg-[#FFF7ED]">
        <Link href={`/product/${product.slug}`} prefetch className="block w-full h-full relative">
          <ProductVisual product={product} zoomOnHover={true} className="w-full h-full" />
          {secondaryImage && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate angle`}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 z-[2] w-full h-full object-cover transition-all duration-500 ease-out ${
                hovered ? 'opacity-100 scale-[1.03]' : 'opacity-0 scale-100 pointer-events-none'
              }`}
            />
          )}
        </Link>

        {/* Single Clean Top-Left Contextual Signal */}
        {qtyInBag > 0 ? (
          <span className="absolute top-2.5 left-2.5 z-[3] bg-[#0B1936]/92 backdrop-blur-sm text-[#FACC15] px-2 py-0.5 rounded-md text-[9.5px] font-bold tracking-wide shadow-sm">
            In bag
          </span>
        ) : pricing.discountPercent > 0 ? (
          <span className="absolute top-2.5 left-2.5 z-[3] bg-gradient-to-r from-[#EA580C] to-[#FB7185] text-white px-2 py-0.5 rounded-md font-mono text-[9.5px] font-bold tracking-wide shadow-sm">
            {pricing.discountPercent}% OFF
          </span>
        ) : product.bestseller ? (
          <span className="absolute top-2.5 left-2.5 z-[3] bg-[#0B1936]/90 backdrop-blur-sm text-[#FFFBF5] px-2 py-0.5 rounded-md text-[9.5px] font-bold uppercase tracking-wider shadow-sm">
            Bestseller
          </span>
        ) : null}

        {/* Bottom-Left Compact Rating Marker */}
        {product.rating && (
          <div className="glass-pill absolute bottom-2.5 left-2.5 z-[3] px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-[10px] font-bold text-[#0B1936] shadow-xs">
            <span className="font-mono tabular-nums">{product.rating.toFixed(1)}</span>
            <Star className="w-2.5 h-2.5 fill-[#FACC15] text-[#EA580C]" aria-hidden="true" />
            <span className="text-[#CBD5E1]">|</span>
            <span className="font-mono text-[#4E5B73] tabular-nums">{reviewCount}</span>
          </div>
        )}

        {/* Top-Right Quick Actions: Wishlist + Quick View */}
        <div className="absolute top-2.5 right-2.5 z-[4] flex flex-col gap-1.5">
          <motion.button
            whileTap={{ scale: 0.84 }}
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-sm ${
              isWishlisted
                ? 'bg-[#E11D48] text-white'
                : 'bg-white/92 text-[#0B1936] hover:bg-white hover:text-[#EA580C]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
          </motion.button>

          <button
            type="button"
            onClick={() => setQuickViewProductId(product.id)}
            aria-label={`Quick view ${product.name}`}
            title="Quick view"
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/92 hover:bg-[#0B1936] text-[#0B1936] hover:text-white flex items-center justify-center shadow-sm transition-all cursor-pointer ${
              hovered ? 'opacity-100 translate-y-0' : 'opacity-90 sm:opacity-0 sm:-translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Hover Quick-Size / Quick-Add Drawer (Desktop & Focus) */}
        {quickOptions.length > 0 && (
          <div
            className={`hidden sm:flex absolute inset-x-2 bottom-2.5 z-[4] items-center justify-end gap-1 transition-all duration-200 ${
              hovered
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
          >
            <div className="bg-white/95 backdrop-blur-md border border-[#FDBA74] rounded-xl p-1 flex items-center gap-1 shadow-md">
              {quickOptions.map((v) => {
                const labelText = v.size && v.size !== 'One Size' ? v.size : (v.colorName ?? v.label).slice(0, 4);
                const selected = v.id === selectedVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={v.stock <= 0}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedVariantId(v.id);
                      if (v.stock > 0) addToBag(product.id, v.id, 1);
                    }}
                    title={`Quick add ${v.label}`}
                    className={`h-6 px-2 rounded-lg text-[10px] font-bold transition-colors cursor-pointer disabled:opacity-35 ${
                      selected
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-[#FFF8F0] hover:bg-[#0B1936] text-[#0B1936] hover:text-white'
                    }`}
                  >
                    {labelText}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className={`flex-1 flex flex-col ${compact ? 'p-2.5' : 'p-3 sm:p-3.5'}`}>
        <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-[#4E5B73]">
          <span className="font-bold uppercase tracking-wide text-[#C2410C] truncate">
            {brand?.name ?? product.category}
          </span>
          <span className="text-[10px] font-semibold shrink-0 whitespace-nowrap">
            {totalStock <= 0 ? (
              <span className="text-[#E11D48]">Sold Out</span>
            ) : variantStock <= 4 ? (
              <span className="text-[#EA580C]">{variantStock} left</span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-[#059669]">
                <Zap className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                {deliveryEtaLabel.toLowerCase().includes('24') ? '48h' : '3–5d'}
              </span>
            )}
          </span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          prefetch
          className="mt-1 font-display font-semibold text-[13px] sm:text-[14px] leading-[1.3] text-[#0B1936] hover:text-[#EA580C] transition-colors line-clamp-2 min-h-[2.6em]"
        >
          {product.name}
        </Link>

        {/* Swatches */}
        {product.variants.length > 0 && (
          <div className="mt-1.5 flex items-center gap-1.5 min-w-0 py-0.5 pl-0.5">
            {product.variants.slice(0, 4).map((variant) => {
              const active = variant.id === selectedVariant?.id;
              return (
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  title={`${variant.label}${variant.stock === 0 ? ' (Out of stock)' : ''}`}
                  aria-label={`Select ${variant.label}`}
                  className={`w-3.5 h-3.5 rounded-full border shrink-0 transition-transform cursor-pointer ${
                    active
                      ? 'ring-2 ring-offset-1 ring-[#EA580C] scale-105 border-white'
                      : 'border-[#CBD5E1] hover:scale-105'
                  } ${variant.stock <= 0 ? 'opacity-35' : ''}`}
                  style={{ backgroundColor: variant.swatchHex }}
                />
              );
            })}
            <span className="hidden sm:inline ml-0.5 text-[11px] text-[#4E5B73] truncate">
              {selectedVariant?.colorName ?? selectedVariant?.label}
            </span>
          </div>
        )}

        {/* Price + Clean Add CTA */}
        <div className="mt-auto pt-2.5 flex items-end justify-between gap-1.5 border-t border-[#F7EAD9]">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="font-mono text-[14px] sm:text-[15px] font-bold text-[#0B1936] tabular-nums">
                {formatINR(pricing.effectiveUnitPrice)}
              </span>
              {pricing.compareAtPrice && (
                <span className="font-mono text-[10.5px] sm:text-[11px] text-[#94A3B8] line-through tabular-nums">
                  {formatINR(pricing.compareAtPrice)}
                </span>
              )}
            </div>
            {!compact && pricing.discountPercent > 0 && (
              <p className="text-[10px] font-bold text-[#EA580C] mt-0.5">
                Save {pricing.discountPercent}% today
              </p>
            )}
          </div>

          <AnimatePresence mode="popLayout" initial={false}>
            {selectedVariant && variantStock > 0 ? (
              qtyInBag > 0 ? (
                <motion.div
                  key="stepper"
                  initial={{ scale: 0.88, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.88, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                  className="inline-flex items-center h-8 rounded-xl bg-[#FFF3E6] border border-[#FDBA74] text-[#0B1936] overflow-hidden shrink-0 shadow-2xs"
                  aria-label="Bag quantity stepper"
                >
                  <motion.button
                    whileTap={{ scale: 0.86 }}
                    type="button"
                    onClick={() => updateCartQty(product.id, selectedVariant.id, qtyInBag - 1)}
                    aria-label={`Decrease quantity of ${product.name}`}
                    className="w-6 sm:w-7 h-8 flex items-center justify-center text-[#0B1936] hover:bg-[#EA580C] hover:text-white transition-colors cursor-pointer"
                  >
                    <Minus className="w-3 h-3" aria-hidden="true" />
                  </motion.button>
                  <motion.span
                    key={qtyInBag}
                    initial={{ scale: 0.8, y: -3 }}
                    animate={{ scale: 1, y: 0 }}
                    className="w-5 text-center font-mono text-[11px] font-bold tabular-nums text-[#C2410C]"
                  >
                    {qtyInBag}
                  </motion.span>
                  <motion.button
                    whileTap={{ scale: 0.86 }}
                    type="button"
                    onClick={() => updateCartQty(product.id, selectedVariant.id, qtyInBag + 1)}
                    disabled={qtyInBag >= variantStock}
                    aria-label={`Increase quantity of ${product.name}`}
                    className="w-6 sm:w-7 h-8 flex items-center justify-center text-[#0B1936] hover:bg-[#EA580C] hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                  </motion.button>
                </motion.div>
              ) : (
                <motion.button
                  key="add-btn"
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.92, opacity: 0 }}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => addToBag(product.id, selectedVariant.id, 1)}
                  className="inline-flex items-center justify-center h-8 px-3.5 rounded-xl bg-[#FFF3E6] hover:bg-gradient-to-r hover:from-[#F97316] hover:to-[#C2410C] text-[#C2410C] hover:text-white border border-[#FDBA74] hover:border-transparent text-[11px] font-bold uppercase tracking-wide transition-all shrink-0 cursor-pointer"
                >
                  Add
                </motion.button>
              )
            ) : (
              <Link
                href={`/product/${product.slug}`}
                className="inline-flex items-center h-8 px-2.5 rounded-xl bg-[#FFF8F0] text-[#4E5B73] text-[11px] font-semibold shrink-0"
              >
                View
              </Link>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
}
