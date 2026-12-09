'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Heart, ShieldCheck, ShoppingBag, Star, Truck, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

export function StoreQuickViewModal() {
  const {
    store,
    quickViewProductId,
    setQuickViewProductId,
    addToBag,
    toggleWishlist,
    recordRecentlyViewed,
    deliveryEtaLabel,
  } = useStore();

  const product = store.products.find((p) => p.id === quickViewProductId && p.active) ?? null;

  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [activeImage, setActiveImage] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    setSelectedVariantId(firstAvailable?.id ?? '');
    setActiveImage(product.imageUrl ?? '');
    setQty(1);
    recordRecentlyViewed(product.id);
  }, [product, recordRecentlyViewed]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProductId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, setQuickViewProductId]);

  const brand = product ? store.brands.find((b) => b.id === product.brandId) : null;
  const variant =
    product?.variants.find((v) => v.id === selectedVariantId) ?? product?.variants[0] ?? null;

  const pricing = product
    ? getProductDisplayPricing(product, variant?.priceDelta ?? 0, store.campaigns)
    : null;
  const isWishlisted = product
    ? store.customerProfile.wishlistProductIds.includes(product.id)
    : false;

  const gallery = product
    ? Array.from(
        new Set([product.imageUrl, ...(product.galleryImages ?? [])].filter((u): u is string => Boolean(u)))
      )
    : [];

  return (
    <AnimatePresence>
      {product && pricing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
          className="fixed inset-0 z-[65] bg-[#0B1936]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickViewProductId(null);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="w-full max-w-[880px] bg-[#FFFBF5] border border-[#F1E2D0] rounded-3xl shadow-[0_30px_80px_rgba(11,25,54,0.34)] overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90vh]"
          >
            {/* Left Gallery Column */}
            <div className="md:col-span-6 bg-[#FFF4E6] p-4 sm:p-5 flex flex-col gap-3">
              <div className="relative aspect-[4/3.6] rounded-2xl overflow-hidden bg-white border border-[#F1E2D0]">
                <ProductVisual
                  product={{ ...product, imageUrl: activeImage || product.imageUrl }}
                  zoomOnHover={false}
                  className="w-full h-full"
                />
                {pricing.discountPercent > 0 && (
                  <span className="absolute top-3 left-3 z-[3] px-2.5 py-1 rounded-full bg-gradient-to-r from-[#EA580C] to-[#FB7185] text-white font-mono text-[11px] font-bold shadow-sm">
                    {pricing.discountPercent}% OFF
                  </span>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5 -mx-0.5">
                  {gallery.map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActiveImage(src)}
                      className={`w-16 h-14 rounded-xl overflow-hidden border shrink-0 cursor-pointer transition-all ${
                        (activeImage || product.imageUrl) === src
                          ? 'border-[#EA580C] ring-2 ring-[#FDBA74]'
                          : 'border-[#F1E2D0] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={src}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Spec & Purchase Column */}
            <div className="md:col-span-6 p-5 sm:p-6 overflow-y-auto flex flex-col justify-between gap-4 bg-white">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
                      <span>{brand?.name ?? product.category}</span>
                      {product.rating && (
                        <>
                          <span className="text-[#CBD5E1]">·</span>
                          <span className="inline-flex items-center gap-1 text-[#0B1936] font-mono">
                            <Star className="w-3 h-3 fill-[#FACC15] text-[#EA580C]" aria-hidden="true" />
                            {product.rating.toFixed(1)}
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1936] mt-1 leading-tight">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#4E5B73] mt-1">{product.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickViewProductId(null)}
                    aria-label="Close quick view"
                    className="w-8 h-8 rounded-full bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#0B1936] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Price Block */}
                <div className="p-3.5 rounded-2xl bg-[#FFF8F0] border border-[#FED7AA] flex items-baseline justify-between gap-2 flex-wrap">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-2xl font-bold text-[#0B1936] tabular-nums">
                      {formatINR(pricing.effectiveUnitPrice)}
                    </span>
                    {pricing.compareAtPrice && (
                      <span className="font-mono text-sm text-[#94A3B8] line-through tabular-nums">
                        {formatINR(pricing.compareAtPrice)}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-semibold text-[#059669]">
                    Code EZEE15 eligible
                  </span>
                </div>

                {/* Variant / Size Pills */}
                {product.variants.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0B1936]">
                        Option: <span className="text-[#C2410C]">{variant?.label}</span>
                      </span>
                      {variant && variant.stock <= 5 && variant.stock > 0 && (
                        <span className="font-mono text-[11px] font-semibold text-[#E11D48]">
                          Only {variant.stock} left
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {product.variants.map((v) => {
                        const active = v.id === variant?.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            disabled={v.stock <= 0}
                            onClick={() => setSelectedVariantId(v.id)}
                            className={`inline-flex items-center gap-2 h-9 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer disabled:opacity-40 ${
                              active
                                ? 'bg-[#0B1936] text-white border-[#0B1936] shadow-xs'
                                : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: v.swatchHex }}
                            />
                            <span>{v.size && v.size !== 'One Size' ? `${v.colorName ?? v.label} · ${v.size}` : v.label}</span>
                            {active && <Check className="w-3 h-3 text-[#FACC15]" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quick Trust Notes */}
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#4E5B73]">
                  <div className="flex items-center gap-1.5 bg-[#FFFBF5] border border-[#F1E2D0] rounded-xl px-3 py-2">
                    <Truck className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
                    <span className="truncate">{deliveryEtaLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#FFFBF5] border border-[#F1E2D0] rounded-xl px-3 py-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
                    <span className="truncate">{product.warranty}</span>
                  </div>
                </div>
              </div>

              {/* Action Row */}
              <div className="space-y-2.5 pt-2 border-t border-[#F1E2D0]">
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center h-11 rounded-xl border border-[#F1E2D0] bg-[#FFFBF5] px-1">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="w-8 h-9 text-sm font-bold text-[#0B1936] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-7 text-center font-mono text-xs font-bold tabular-nums text-[#0B1936]">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(variant?.stock ?? 10, q + 1))}
                      className="w-8 h-9 text-sm font-bold text-[#0B1936] cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!variant || variant.stock <= 0}
                    onClick={() => {
                      if (!variant) return;
                      addToBag(product.id, variant.id, qty, true);
                      setQuickViewProductId(null);
                    }}
                    className="btn-sheen flex-1 h-11 rounded-xl bg-gradient-to-r from-[#F97316] to-[#C2410C] hover:from-[#EA580C] hover:to-[#9A3412] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm disabled:opacity-45 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>{variant && variant.stock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      isWishlisted
                        ? 'bg-[#FFE4E6] border-[#FB7185] text-[#E11D48]'
                        : 'bg-white border-[#F1E2D0] text-[#0B1936] hover:border-[#EA580C]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                  </button>
                </div>

                <Link
                  href={`/product/${product.slug}`}
                  onClick={() => setQuickViewProductId(null)}
                  className="inline-flex items-center justify-center gap-1.5 w-full h-9 text-xs font-semibold text-[#0B1936] hover:text-[#C2410C] transition-colors"
                >
                  <span>View Full Specifications &amp; Reviews</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
