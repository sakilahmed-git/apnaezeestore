'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Minus, Plus, ShieldCheck, Truck, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { Brand, Campaign, Product } from '../../types/store';
import {
  formatCurrency,
  getActiveCampaignForProduct,
  getCampaignAdjustedPrice,
  getCampaignRemainingUnits,
  getEffectiveUnitPrice,
} from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface ProductInspectDrawerProps {
  product: Product | null;
  initialVariantId?: string;
  brands: Brand[];
  campaigns: Campaign[];
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onClose: () => void;
  onAddToBag: (productId: string, variantId: string, quantity: number) => void;
}

export function ProductInspectDrawer({
  product,
  initialVariantId,
  brands,
  campaigns,
  isWishlisted,
  onToggleWishlist,
  onClose,
  onAddToBag,
}: ProductInspectDrawerProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [detailTab, setDetailTab] = useState<'overview' | 'specs' | 'shipping'>('overview');
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (product) {
      const preferred =
        product.variants.find((v) => v.id === initialVariantId) ??
        product.variants.find((v) => v.stock > 0) ??
        product.variants[0];
      setSelectedVariantId(preferred?.id ?? '');
      setQuantity(1);
      setDetailTab('overview');
      setZoomed(false);
    }
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  const nowIso = new Date().toISOString();

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="product-inspect-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-product-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          {(() => {
            const activeVariant =
              product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
            const regularUnitPrice = activeVariant
              ? getEffectiveUnitPrice(product, activeVariant)
              : product.price;
            const activeCampaign = getActiveCampaignForProduct(product.id, campaigns, nowIso);
            const campaignUnitPrice = activeCampaign
              ? getCampaignAdjustedPrice(regularUnitPrice, activeCampaign)
              : null;
            const campaignRemaining = activeCampaign
              ? getCampaignRemainingUnits(activeCampaign)
              : null;
            const unitPrice = campaignUnitPrice ?? regularUnitPrice;
            const maxStock = Math.max(0, activeVariant?.stock ?? 0);
            const outOfStock = maxStock === 0;
            const brand = brands.find((b) => b.id === product.brandId);

            return (
              <motion.div
                key="product-inspect-panel"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[540px] bg-white border-l border-[#E6E4DD] h-full flex flex-col shadow-2xl overflow-hidden text-[#111111]"
              >
                {/* Drawer Header */}
                <div className="px-5 md:px-7 py-4 border-b border-[#E6E4DD] flex items-center justify-between gap-4 shrink-0">
                  <div className="text-xs text-[#71717A] truncate">
                    <span className="font-semibold text-[#111111]">
                      {brand?.name ?? 'ApnaEzee Atelier'}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{product.category}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-[#52525B]">{activeVariant?.sku}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                      aria-pressed={isWishlisted}
                      onClick={() => onToggleWishlist(product.id)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                        isWishlisted
                          ? 'text-[#B45309] bg-[#B45309]/10'
                          : 'text-[#52525B] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={isWishlisted ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close product details"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#52525B] hover:bg-[#F4F3EF] hover:text-[#111111] cursor-pointer"
                    >
                      <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto px-5 md:px-7 py-6 space-y-6">
                  {/* Studio Product Photography with Detail Zoom Toggle */}
                  <div className="relative aspect-[4/3] w-full shrink-0 rounded-2xl overflow-hidden border border-[#E6E4DD] bg-[#F4F3EF]">
                    <div
                      className={`w-full h-full transition-transform duration-300 ease-out ${
                        zoomed ? 'scale-[1.35] cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                      }`}
                      onClick={() => setZoomed((z) => !z)}
                    >
                      <ProductVisual
                        product={product}
                        zoomOnHover={false}
                        className="w-full h-full"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setZoomed((z) => !z)}
                      aria-label={zoomed ? 'Zoom out photo' : 'Zoom in for material detail'}
                      className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/92 backdrop-blur-sm border border-[#E6E4DD] text-[11px] font-medium text-[#111111] hover:bg-white shadow-sm cursor-pointer"
                    >
                      {zoomed ? (
                        <>
                          <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reset Zoom</span>
                        </>
                      ) : (
                        <>
                          <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect Detail</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Contiguous Purchase Header */}
                  <div>
                    <h2
                      id="inspect-product-title"
                      className="font-serif text-2xl font-semibold text-[#111111]"
                    >
                      {product.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#52525B]">{product.subtitle}</p>
                    <div className="mt-3 flex flex-wrap items-baseline gap-3">
                      <span
                        className={`font-mono text-xl font-semibold tabular-nums ${
                          campaignUnitPrice !== null ? 'text-[#B45309]' : 'text-[#111111]'
                        }`}
                      >
                        {formatCurrency(unitPrice)}
                      </span>
                      {(campaignUnitPrice !== null ||
                        (product.compareAtPrice && product.compareAtPrice > regularUnitPrice)) && (
                        <span className="font-mono text-sm text-[#71717A] line-through tabular-nums">
                          {formatCurrency(
                            campaignUnitPrice !== null
                              ? regularUnitPrice
                              : product.compareAtPrice!
                          )}
                        </span>
                      )}
                      <span className="text-xs font-medium text-[#15803D]">
                        {outOfStock
                          ? 'Currently Out of Stock'
                          : campaignRemaining !== null
                          ? `${activeCampaign?.name} · ${campaignRemaining} left at privilege price`
                          : maxStock <= 5
                          ? `Low stock · Only ${maxStock} left`
                          : `${maxStock} ready to dispatch`}
                      </span>
                    </div>
                  </div>

                  {/* Finish / Variant Selector */}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                      Select Finish
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {product.variants.map((variant) => {
                        const isSelected = variant.id === activeVariant?.id;
                        const variantRegular = getEffectiveUnitPrice(product, variant);
                        const variantPrice = activeCampaign
                          ? getCampaignAdjustedPrice(variantRegular, activeCampaign)
                          : variantRegular;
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
                                ? 'border-[#111111] bg-[#F8F7F4]'
                                : 'border-[#E6E4DD] bg-white hover:border-[#C5C2B8]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: variant.swatchHex }}
                              />
                              <span className="text-xs font-semibold text-[#111111] truncate">
                                {variant.label}
                              </span>
                            </div>
                            <span className="font-mono text-xs text-[#52525B] tabular-nums shrink-0">
                              {formatCurrency(variantPrice)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Progressive Disclosure Tabs */}
                  <div className="pt-4 border-t border-[#E6E4DD]">
                    <div className="flex gap-1.5 bg-[#F4F3EF] p-1 rounded-full">
                      {(
                        [
                          { id: 'overview', label: 'Overview' },
                          { id: 'specs', label: 'Specifications' },
                          { id: 'shipping', label: 'Dispatch & Returns' },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setDetailTab(t.id)}
                          className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                            detailTab === t.id
                              ? 'bg-white text-[#111111] shadow-sm'
                              : 'text-[#52525B] hover:text-[#111111]'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-4">
                      {detailTab === 'overview' && (
                        <div className="space-y-3 text-sm leading-relaxed text-[#52525B]">
                          <p>{product.editorialNote}</p>
                          {brand && (
                            <p className="text-xs text-[#71717A]">
                              Design House:{' '}
                              <strong className="text-[#111111]">{brand.name}</strong> ({brand.origin})
                            </p>
                          )}
                        </div>
                      )}

                      {detailTab === 'specs' && (
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F8F7F4] p-4 rounded-xl border border-[#E6E4DD]">
                          <div>
                            <dt className="text-[#71717A]">Dimensions &amp; Weight</dt>
                            <dd className="mt-0.5 font-medium text-[#111111]">
                              {product.dimensions}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#71717A]">Warranty Coverage</dt>
                            <dd className="mt-0.5 font-medium text-[#111111]">
                              {product.warranty}
                            </dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-[#71717A]">Materials</dt>
                            <dd className="mt-0.5 font-medium text-[#111111]">
                              {product.materials.join(' · ')}
                            </dd>
                          </div>
                        </dl>
                      )}

                      {detailTab === 'shipping' && (
                        <div className="space-y-2.5 text-xs text-[#52525B] bg-[#F8F7F4] p-4 rounded-xl border border-[#E6E4DD]">
                          <p className="flex items-center gap-2 text-[#111111] font-medium">
                            <Truck className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                            <span>
                              Same-day warehouse dispatch on orders placed before 4 PM
                            </span>
                          </p>
                          <p className="flex items-center gap-2 text-[#111111] font-medium">
                            <ShieldCheck
                              className="w-4 h-4 text-[#15803D] shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              30-day verified return window · Free express delivery over $150 · Card &amp; COD
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sticky Bottom Purchase Bar */}
                <div className="px-5 md:px-7 py-4 border-t border-[#E6E4DD] bg-[#FBFBF9] flex items-center gap-3 shrink-0">
                  <div className="flex items-center border border-[#D4D2CA] rounded-full h-[46px] bg-white px-1">
                    <button
                      type="button"
                      disabled={outOfStock || quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-10 h-full flex items-center justify-center text-[#111111] disabled:opacity-35 cursor-pointer"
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
                      className="w-10 h-full flex items-center justify-center text-[#111111] disabled:opacity-35 cursor-pointer"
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
                    className="btn-sheen flex-1 h-[46px] px-5 rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#71717A] disabled:pointer-events-none active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                  >
                    {outOfStock
                      ? 'Currently Sold Out'
                      : `Add to Bag · ${formatCurrency(unitPrice * quantity)}`}
                  </button>
                </div>
              </motion.div>
            );
          })()}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
