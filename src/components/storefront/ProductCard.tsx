import React, { useState } from 'react';
import { Eye, Heart, Plus, Star } from 'lucide-react';
import type { Brand, Campaign, Product } from '../../types/store';
import { PRODUCT_RATINGS } from '../../data/catalogMeta';
import { formatMoney, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  brands: Brand[];
  campaigns: Campaign[];
  isWishlisted: boolean;
  nowIso?: string;
  onOpenProduct: (product: Product, variantId?: string) => void;
  onQuickView?: (product: Product, variantId?: string) => void;
  onQuickAdd: (product: Product, variantId?: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  brands,
  campaigns,
  isWishlisted,
  nowIso,
  onOpenProduct,
  onQuickView,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const variants = product.variants.length > 0 ? product.variants : [];
  const activeVariant = variants[selectedVariantIdx] ?? variants[0];
  const brand = brands.find((b) => b.id === product.brandId);
  const rating = PRODUCT_RATINGS[product.id] ?? { score: 4.8, count: 48 };

  const pricing = getProductDisplayPricing(
    product,
    activeVariant?.priceDelta ?? 0,
    campaigns,
    nowIso
  );

  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);
  const inStock = (activeVariant?.stock ?? 0) > 0;
  const referenceOriginal =
    pricing.appliedCampaign
      ? pricing.regularUnitPrice
      : product.compareAtPrice && product.compareAtPrice > pricing.effectiveUnitPrice
        ? product.compareAtPrice + (activeVariant?.priceDelta ?? 0)
        : null;

  const percentOff =
    referenceOriginal && referenceOriginal > pricing.effectiveUnitPrice
      ? Math.round(((referenceOriginal - pricing.effectiveUnitPrice) / referenceOriginal) * 100)
      : null;

  const badgeLabel = pricing.appliedCampaign
    ? pricing.appliedCampaign.discountType === 'percentage'
      ? `${pricing.appliedCampaign.discountValue}% Off`
      : `$${pricing.appliedCampaign.discountValue} Off`
    : percentOff && percentOff >= 8
      ? `Save ${percentOff}%`
      : product.statusTag !== 'In Stock'
        ? product.statusTag
        : null;

  const isPromoBadge = Boolean(pricing.appliedCampaign || (percentOff && percentOff >= 8));

  return (
    <article className="group relative flex flex-col bg-white border border-[#E6E3DC] rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-16px_rgba(20,18,16,0.16)] hover:border-[#D4CFC5]">
      {/* Top-Left Single Tag */}
      {badgeLabel && (
        <span
          className={`pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide uppercase ${
            isPromoBadge
              ? 'bg-[#9A2B1F] text-white shadow-xs'
              : 'bg-[#0F3D33] text-[#FAF8F4]'
          }`}
        >
          {badgeLabel}
        </span>
      )}

      {/* Top-Right Wishlist Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(product.id);
        }}
        aria-label={
          isWishlisted
            ? `Remove ${product.name} from wishlist`
            : `Save ${product.name} to wishlist`
        }
        aria-pressed={isWishlisted}
        className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D33] ${
          isWishlisted
            ? 'bg-white border-[#F2C6C0] text-[#9A2B1F] shadow-sm'
            : 'bg-white/90 border-[#E6E3DC] text-[#57534E] hover:text-[#141210] hover:bg-white'
        }`}
      >
        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#9A2B1F]' : ''}`} />
      </button>

      {/* Studio Photography Stage */}
      <div className="relative aspect-[4/3] w-full bg-[#F3F1EC] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenProduct(product, activeVariant?.id)}
          aria-label={`Inspect ${product.name}`}
          className="w-full h-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F3D33]"
        >
          <ProductVisual
            product={product}
            className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </button>

        {/* Quick Look Action on Hover (Desktop) */}
        {onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product, activeVariant?.id);
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm border border-[#E5E2DA] text-[#141210] text-xs font-medium shadow-sm absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 cursor-pointer hover:bg-[#141210] hover:text-white focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D33]"
          >
            <Eye className="w-3.5 h-3.5" />
            Quick Look
          </button>
        )}
      </div>

      {/* Product Details & Swatches */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#78716C]">
            <span className="truncate font-medium">
              {brand?.name ?? 'ApnaEzee'} · {product.category}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[#141210] shrink-0">
              <Star className="w-3 h-3 fill-[#D97706] text-[#D97706]" />
              <span className="tabular-nums">{rating.score.toFixed(1)}</span>
              <span className="text-[#A8A29E] tabular-nums">({rating.count})</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenProduct(product, activeVariant?.id)}
            className="mt-1.5 text-left w-full cursor-pointer group/title focus-visible:outline-none"
          >
            <h3 className="text-[15px] font-semibold tracking-tight text-[#141210] group-hover/title:text-[#0F3D33] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </button>

          <p className="mt-1 text-xs text-[#78716C] line-clamp-2 leading-relaxed">
            {product.subtitle}
          </p>
        </div>

        {/* Bottom Price + Swatch + Add Row */}
        <div className="pt-3.5 border-t border-[#F1EFE9] flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-bold text-[#141210] tabular-nums">
                {formatMoney(pricing.effectiveUnitPrice)}
              </span>
              {referenceOriginal && (
                <span className="font-mono text-xs text-[#A8A29E] line-through tabular-nums">
                  {formatMoney(referenceOriginal)}
                </span>
              )}
            </div>

            {/* Interactive Swatches */}
            {variants.length > 0 && (
              <div className="mt-2 flex items-center gap-1.5">
                {variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    aria-label={`Select ${v.label} finish for ${product.name}`}
                    aria-pressed={idx === selectedVariantIdx}
                    title={v.label}
                    className={`w-4 h-4 rounded-full border transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D33] ${
                      idx === selectedVariantIdx
                        ? 'scale-110 ring-2 ring-[#141210] ring-offset-2 border-transparent'
                        : 'border-[#D6D3CD] hover:scale-105'
                    }`}
                    style={{ backgroundColor: v.swatchHex }}
                  />
                ))}
                <span className="ml-1 text-[11px] text-[#78716C] truncate max-w-[115px]">
                  {totalStock <= 5 ? `${totalStock} left` : activeVariant?.label}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={() => onQuickAdd(product, activeVariant?.id)}
            aria-label={`Add ${product.name} to bag`}
            className="btn-sheen shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] disabled:bg-[#E7E5E0] disabled:text-[#A8A29E] disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D33]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{inStock ? 'Add' : 'Sold Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
