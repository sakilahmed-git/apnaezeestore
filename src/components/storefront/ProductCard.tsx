'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Eye, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing, getProductTotalStock } from '../../lib/pricing';
import type { Product } from '../../types/store';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product }: ProductCardProps) {
  const {
    store,
    addToBag,
    updateCartQty,
    toggleWishlist,
    setQuickViewProductId,
  } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    () => product.variants.find((v) => v.stock > 0)?.id ?? product.variants[0]?.id ?? ''
  );
  const [hovered, setHovered] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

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

  const images = useMemo(() => {
    const raw = [product.imageUrl, ...(product.galleryImages ?? [])].filter(
      (u): u is string => Boolean(u)
    );
    return Array.from(new Set(raw));
  }, [product.galleryImages, product.imageUrl]);

  const activeImg = images[slideIdx] ?? product.imageUrl;
  const desktopHoverImg = images.length > 1 ? images[1] : null;

  const sizeOptions = product.variants
    .map((v) => v.size)
    .filter((s): s is string => Boolean(s && s !== 'One Size'));

  const handleTouchStart = (e: React.TouchEvent) => {
    if (images.length <= 1 || e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || images.length <= 1 || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      setSlideIdx((prev) =>
        dx < 0 ? (prev + 1) % images.length : (prev - 1 + images.length) % images.length
      );
    }
  };

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group bg-white flex flex-col transition-shadow duration-200 hover:shadow-[0_4px_18px_rgba(40,44,63,0.1)]"
    >
      {/* Edge-to-Edge Tall Visual Stage — Clean Uncluttered Photo */}
      <div
        className="relative aspect-[3/3.55] w-full overflow-hidden bg-[#F5F5F6]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Link href={`/product/${product.slug}`} prefetch className="block w-full h-full relative">
          {activeImg ? (
            <img
              src={activeImg}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full bg-[#F5F5F6]" />
          )}

          {desktopHoverImg && (
            <img
              src={desktopHoverImg}
              alt={`${product.name} alternate view`}
              referrerPolicy="no-referrer"
              className={`hidden md:block absolute inset-0 z-[2] w-full h-full object-cover transition-all duration-300 ease-out ${
                hovered ? 'opacity-100 scale-[1.03]' : 'opacity-0 scale-100 pointer-events-none'
              }`}
            />
          )}
        </Link>

        {/* Bottom-Left Frosted Rating Chip (Myntra Pattern) */}
        {product.rating && (
          <div className="absolute bottom-2.5 left-2.5 z-[3] inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-white/88 backdrop-blur-xs text-[11px] font-bold text-[#282C3F] pointer-events-none">
            <span>{product.rating.toFixed(1)}</span>
            <Star className="w-3 h-3 fill-[#03A685] text-[#03A685]" aria-hidden="true" />
            {product.reviewCount ? (
              <span className="text-[#535766] font-semibold">| {product.reviewCount}</span>
            ) : null}
          </div>
        )}

        {/* Bottom-Right Subtle Dots (Touch / Multi-Image) */}
        {images.length > 1 && (
          <div className="md:hidden absolute bottom-2.5 right-2.5 z-[3] flex items-center gap-1 px-1.5 py-1 rounded-full bg-black/25 backdrop-blur-xs">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View photo ${idx + 1} of ${product.name}`}
                onClick={(e) => {
                  e.preventDefault();
                  setSlideIdx(idx);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === slideIdx ? 'w-3 bg-white' : 'w-1.5 bg-white/60'
                }`}
              />
            ))}
          </div>
        )}

        {/* Quick View Icon Button Only on Hover (Desktop) */}
        <button
          type="button"
          onClick={() => setQuickViewProductId(product.id)}
          aria-label={`Quick view ${product.name}`}
          title="Quick view"
          className={`hidden md:flex absolute top-2.5 right-2.5 z-[4] w-8 h-8 rounded-full bg-white/95 border border-[#EDEBED] hover:border-[#EA580C] text-[#282C3F] hover:text-[#EA580C] items-center justify-center transition-all cursor-pointer ${
            hovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        {/* Mobile Subtle Top-Right Wishlist Icon */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="md:hidden absolute top-2 right-2 z-[4] w-7 h-7 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-[#282C3F] cursor-pointer"
        >
          <Heart
            className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#E11D48] text-[#E11D48]' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Info Pane: Myntra Brand + Title + Price (Desktop Hover Actions via CSS Grid Stack -> Zero Overlap!) */}
      <div className="flex-1 flex flex-col px-2.5 pt-2.5 pb-3 bg-white">
        <div className="grid grid-cols-1 items-start">
          {/* Resting Brand + Product Title */}
          <div
            className={`col-start-1 row-start-1 transition-opacity duration-150 ${
              hovered ? 'md:opacity-0 md:pointer-events-none' : 'opacity-100'
            }`}
          >
            <p className="text-[14px] sm:text-[15px] font-bold leading-snug text-[#282C3F] truncate">
              {brand?.name ?? product.category}
            </p>
            <Link
              href={`/product/${product.slug}`}
              prefetch
              className="block mt-0.5 text-[13px] font-normal leading-snug text-[#535766] hover:text-[#EA580C] truncate transition-colors"
            >
              {product.name}
            </Link>
          </div>

          {/* Desktop Hover Wishlist + Add + Sizes in Same Grid Track (Never Overlaps Price Row) */}
          <div
            className={`hidden md:flex col-start-1 row-start-1 flex-col gap-1.5 transition-opacity duration-150 ${
              hovered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                className={`flex-1 h-8 px-2 rounded-[2px] border text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  isWishlisted
                    ? 'border-[#E11D48] text-[#E11D48] bg-[#FFF1F2]'
                    : 'border-[#D4D5D9] text-[#282C3F] hover:border-[#282C3F]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
              </button>

              {selectedVariant && variantStock > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (qtyInBag > 0) {
                      updateCartQty(product.id, selectedVariant.id, qtyInBag + 1);
                    } else {
                      addToBag(product.id, selectedVariant.id, 1);
                    }
                  }}
                  aria-label={`Add ${product.name} to bag`}
                  className="h-8 px-3 rounded-[2px] bg-[#EA580C] hover:bg-[#C2410C] text-white text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                >
                  <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                  <span>{qtyInBag > 0 ? `In Bag (${qtyInBag})` : 'Add'}</span>
                </button>
              )}
            </div>

            {sizeOptions.length > 0 && (
              <p className="text-[11.5px] text-[#535766] truncate">
                <span className="text-[#7E818C]">Sizes:</span> {sizeOptions.join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Crisp Tabular Price Row + Mobile Compact Action */}
        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <div className="min-w-0 flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[14px] font-bold text-[#282C3F] tabular-nums">
              {formatINR(pricing.effectiveUnitPrice)}
            </span>
            {pricing.compareAtPrice && (
              <span className="text-[11.5px] text-[#7E818C] line-through tabular-nums">
                {formatINR(pricing.compareAtPrice)}
              </span>
            )}
            {pricing.discountPercent > 0 && (
              <span className="text-[11px] font-bold text-[#EA580C]">
                ({pricing.discountPercent}% OFF)
              </span>
            )}
          </div>

          {/* Mobile 1-Tap Add / Quantity Stepper */}
          <div className="md:hidden shrink-0">
            {totalStock <= 0 ? (
              <span className="text-[10.5px] font-bold text-[#E11D48]">Sold Out</span>
            ) : selectedVariant && variantStock > 0 ? (
              qtyInBag > 0 ? (
                <div className="inline-flex items-center h-6 rounded-[2px] bg-[#FFF7ED] border border-[#FDBA74] text-[#282C3F]">
                  <button
                    type="button"
                    onClick={() => updateCartQty(product.id, selectedVariant.id, qtyInBag - 1)}
                    aria-label={`Decrease quantity of ${product.name}`}
                    className="w-5 h-6 flex items-center justify-center text-[#EA580C]"
                  >
                    <Minus className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <span className="px-1 font-mono text-[10.5px] font-bold tabular-nums text-[#C2410C]">
                    {qtyInBag}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(product.id, selectedVariant.id, qtyInBag + 1)}
                    disabled={qtyInBag >= variantStock}
                    aria-label={`Increase quantity of ${product.name}`}
                    className="w-5 h-6 flex items-center justify-center text-[#EA580C] disabled:opacity-40"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => addToBag(product.id, selectedVariant.id, 1)}
                  className="h-6 px-2.5 rounded-[2px] border border-[#D4D5D9] hover:border-[#EA580C] text-[10.5px] font-bold text-[#282C3F] uppercase tracking-wide"
                >
                  Add
                </button>
              )
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
