'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Minus, Plus, Star, Zap } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing, getProductTotalStock } from '../../lib/pricing';
import type { Product } from '../../types/store';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { store, addToBag, updateCartQty, toggleWishlist, deliveryEtaLabel } = useStore();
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

  const bestPriceWithPromo = Math.round(pricing.effectiveUnitPrice * 0.85);
  const reviewCount = product.reviewCount ?? (product.rating ? Math.round(product.rating * 38) : 64);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:border-[#FF3F6C]/45 hover:shadow-[0_18px_34px_-14px_rgba(255,63,108,0.16)] active:scale-[0.99]"
    >
      <div className="relative specular-card aspect-[4/4.2] sm:aspect-[4/3.2] w-full overflow-hidden bg-[#F8FAFC]">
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

        {/* Top-Left Contextual Signal Tag */}
        {qtyInBag > 0 ? (
          <span className="absolute top-2 left-2 z-[3] bg-[#7C3AED]/92 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-[9.5px] font-bold tracking-wide shadow-sm">
            In your bag
          </span>
        ) : product.bestseller ? (
          <span className="absolute top-2 left-2 z-[3] bg-[#4F46E5]/90 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-[9.5px] font-bold uppercase tracking-wider shadow-sm">
            Bestseller
          </span>
        ) : pricing.discountPercent > 0 ? (
          <span className="absolute top-2 left-2 z-[3] bg-[#FF3F6C]/92 backdrop-blur-sm text-white px-2 py-0.5 rounded-md font-mono text-[9.5px] font-bold tracking-wide shadow-sm">
            {pricing.discountPercent}% OFF
          </span>
        ) : product.statusTag && product.statusTag !== 'In Stock' ? (
          <span className="absolute top-2 left-2 z-[3] glass-dark text-white px-2 py-0.5 rounded-md text-[9.5px] font-semibold tracking-wide">
            {product.statusTag}
          </span>
        ) : null}

        {/* Bottom-Left Floating Glass Rating Pill (Screenshot 3 & 4 Style) */}
        {product.rating && (
          <div className="glass-pill absolute bottom-2 left-2 z-[3] px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-[10px] font-bold text-[#0F172A] shadow-xs">
            <span className="font-mono tabular-nums">{product.rating.toFixed(1)}</span>
            <Star className="w-2.5 h-2.5 fill-[#059669] text-[#059669]" aria-hidden="true" />
            <span className="text-[#94A3B8]">|</span>
            <span className="font-mono text-[#475569] tabular-nums">{reviewCount}</span>
          </div>
        )}

        {/* Top-Right Wishlist Button */}
        <motion.button
          whileTap={{ scale: 0.8 }}
          whileHover={{ scale: 1.08 }}
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2 right-2 z-[3] w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-sm ${
            isWishlisted
              ? 'bg-[#FF3F6C] text-white'
              : 'glass-pill text-[#0F172A] hover:bg-white'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
        </motion.button>
      </div>

      <div className={`flex-1 flex flex-col ${compact ? 'p-2.5' : 'p-2.5 sm:p-3.5'}`}>
        <div className="flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-[#475569]">
          <span className="font-bold uppercase tracking-wide text-[#0F172A] truncate">
            {brand?.name ?? product.category}
          </span>
          <span className="text-[10px] font-semibold shrink-0 whitespace-nowrap">
            {totalStock <= 0 ? (
              <span className="text-[#BE123C]">Sold Out</span>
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
          className="mt-0.5 font-display font-medium text-[12px] sm:text-[13.5px] leading-[1.3] text-[#334155] hover:text-[#FF3F6C] transition-colors line-clamp-2 min-h-[2.6em]"
        >
          {product.name}
        </Link>

        {/* Swatches */}
        {product.variants.length > 0 && (
          <div className="mt-1.5 flex items-center gap-1 min-w-0">
            {product.variants.slice(0, 3).map((variant) => {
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
                      ? 'ring-2 ring-offset-1 ring-[#FF3F6C] scale-105 border-white'
                      : 'border-[#CBD5E1] hover:scale-105'
                  } ${variant.stock <= 0 ? 'opacity-35' : ''}`}
                  style={{ backgroundColor: variant.swatchHex }}
                />
              );
            })}
            <span className="hidden sm:inline ml-0.5 text-[11px] text-[#64748B] truncate">
              {selectedVariant?.colorName ?? selectedVariant?.label}
            </span>
          </div>
        )}

        {/* Price + Best Price + Action */}
        <div className="mt-auto pt-2 flex items-end justify-between gap-1.5 border-t border-[#F1F5F9]">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="font-mono text-[13.5px] sm:text-[15px] font-bold text-[#0F172A] tabular-nums">
                {formatINR(pricing.effectiveUnitPrice)}
              </span>
              {pricing.compareAtPrice && (
                <span className="font-mono text-[10px] sm:text-[11px] text-[#94A3B8] line-through tabular-nums">
                  {formatINR(pricing.compareAtPrice)}
                </span>
              )}
              {pricing.discountPercent > 0 && (
                <span className="text-[10px] font-bold text-[#EA580C]">
                  {pricing.discountPercent}% OFF
                </span>
              )}
            </div>
            {!compact && pricing.effectiveUnitPrice >= 2000 && (
              <p className="text-[10px] font-semibold text-[#059669] truncate mt-0.5">
                Best Price {formatINR(bestPriceWithPromo)} w/ EZEE15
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
                  className="inline-flex items-center h-8 rounded-xl bg-[#059669] text-white overflow-hidden shrink-0 shadow-sm"
                  aria-label="Bag quantity stepper"
                >
                  <motion.button
                    whileTap={{ scale: 0.86 }}
                    type="button"
                    onClick={() => updateCartQty(product.id, selectedVariant.id, qtyInBag - 1)}
                    aria-label={`Decrease quantity of ${product.name}`}
                    className="w-6 sm:w-7 h-8 flex items-center justify-center hover:bg-black/15 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" aria-hidden="true" />
                  </motion.button>
                  <motion.span
                    key={qtyInBag}
                    initial={{ scale: 0.8, y: -3 }}
                    animate={{ scale: 1, y: 0 }}
                    className="w-5 text-center font-mono text-[11px] font-bold tabular-nums"
                  >
                    {qtyInBag}
                  </motion.span>
                  <motion.button
                    whileTap={{ scale: 0.86 }}
                    type="button"
                    onClick={() => updateCartQty(product.id, selectedVariant.id, qtyInBag + 1)}
                    disabled={qtyInBag >= variantStock}
                    aria-label={`Increase quantity of ${product.name}`}
                    className="w-6 sm:w-7 h-8 flex items-center justify-center hover:bg-black/15 disabled:opacity-40 cursor-pointer"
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
                  className="inline-flex items-center justify-center h-8 px-3 rounded-xl bg-[#FFF1F2] hover:bg-[#FF3F6C] text-[#BE123C] hover:text-white border border-[#FECDD3] hover:border-[#FF3F6C] text-[11px] font-bold uppercase tracking-wide transition-colors shrink-0 cursor-pointer"
                >
                  Add
                </motion.button>
              )
            ) : (
              <Link
                href={`/product/${product.slug}`}
                className="inline-flex items-center h-8 px-2.5 rounded-xl bg-[#F1F5F9] text-[#475569] text-[11px] font-semibold shrink-0"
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
