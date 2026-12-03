import React, { useEffect, useState } from 'react';
import { ArrowRight, Heart, ShoppingBag, Star, X } from 'lucide-react';
import type { Brand, Campaign, Product } from '../../types/store';
import { PRODUCT_RATINGS } from '../../data/catalogMeta';
import { formatMoney, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface QuickViewModalProps {
  product: Product | null;
  initialVariantId?: string;
  brands: Brand[];
  campaigns: Campaign[];
  isWishlisted: boolean;
  onClose: () => void;
  onAddToBag: (productId: string, variantId: string, qty: number) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenFullPage: (product: Product, variantId?: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  initialVariantId,
  brands,
  campaigns,
  isWishlisted,
  onClose,
  onAddToBag,
  onToggleWishlist,
  onOpenFullPage,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');

  useEffect(() => {
    if (!product) return;
    setSelectedVariantId(initialVariantId ?? product.variants[0]?.id ?? '');
  }, [product, initialVariantId]);

  if (!product) return null;

  const brand = brands.find((b) => b.id === product.brandId);
  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const pricing = getProductDisplayPricing(product, variant?.priceDelta ?? 0, campaigns);
  const rating = PRODUCT_RATINGS[product.id] ?? { score: 4.8, count: 48 };
  const inStock = (variant?.stock ?? 0) > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
    >
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#E5E2DA] grid grid-cols-1 md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick look"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 border border-[#E5E2DA] flex items-center justify-center text-[#57534E] hover:text-[#141210] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Photography */}
        <div className="md:col-span-6 bg-[#F3F1EC] aspect-[4/3] md:aspect-auto md:min-h-[380px]">
          <ProductVisual
            product={product}
            className="w-full h-full"
          />
        </div>

        {/* Right Quick Summary */}
        <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] pr-8">
              <span className="font-semibold text-[#0F3D33]">
                {brand?.name ?? 'ApnaEzee'} · {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[#141210] font-medium">
                <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                {rating.score.toFixed(1)} ({rating.count})
              </span>
            </div>

            <h2
              id="quick-view-title"
              className="mt-2 font-serif text-2xl font-semibold text-[#141210]"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-xs text-[#78716C] leading-relaxed">
              {product.subtitle}
            </p>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold text-[#141210]">
                {formatMoney(pricing.effectiveUnitPrice)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > pricing.effectiveUnitPrice && (
                <span className="font-mono text-sm text-[#A8A29E] line-through">
                  {formatMoney(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs text-[#15803D] font-medium">
                {variant?.stock ? `${variant.stock} in stock` : 'Sold out'}
              </span>
            </div>

            {/* Finish Picker */}
            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-2">
                Finish: <span className="text-[#141210]">{variant?.label}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer transition-colors ${
                      v.id === variant?.id
                        ? 'border-[#141210] bg-[#FAF9F6] text-[#141210] font-semibold'
                        : 'border-[#E5E2DA] text-[#57534E] hover:border-[#A8A29E]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: v.swatchHex }}
                    />
                    <span>{v.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 text-xs text-[#57534E] leading-relaxed line-clamp-3">
              {product.editorialNote}
            </p>
          </div>

          <div className="pt-4 border-t border-[#EFECE5] space-y-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => {
                  if (variant) onAddToBag(product.id, variant.id, 1);
                  onClose();
                }}
                className="btn-sheen flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] disabled:bg-[#E7E5E0] cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag · {formatMoney(pricing.effectiveUnitPrice)}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="w-11 h-11 rounded-full border border-[#E5E2DA] flex items-center justify-center text-[#57534E] hover:text-[#9A2B1F] cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? 'fill-[#9A2B1F] text-[#9A2B1F]' : ''}`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullPage(product, variant?.id);
              }}
              className="w-full py-2 text-xs font-semibold text-[#0F3D33] hover:text-[#141210] inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>View Full Details, Specs &amp; Reviews</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
