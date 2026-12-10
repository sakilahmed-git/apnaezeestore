import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Brand, Campaign, Offer, Product } from '../../types/store';
import type { StorefrontRoute } from '../../types/navigation';
import {
  getProductReviews,
  PRODUCT_PAIRINGS,
  PRODUCT_RATINGS,
} from '../../data/catalogMeta';
import { formatMoney, getProductDisplayPricing } from '../../lib/pricing';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface ProductDetailPageProps {
  product: Product;
  initialVariantId?: string;
  allProducts: Product[];
  brands: Brand[];
  campaigns: Campaign[];
  offers: Offer[];
  wishlistProductIds: string[];
  onNavigate: (route: StorefrontRoute) => void;
  onOpenProduct: (product: Product, variantId?: string) => void;
  onQuickView: (product: Product, variantId?: string) => void;
  onQuickAdd: (product: Product, variantId?: string) => void;
  onAddToBag: (productId: string, variantId: string, quantity: number) => void;
  onBuyNow: (productId: string, variantId: string, quantity: number) => void;
  onToggleWishlist: (productId: string) => void;
  onApplyOfferCode: (code: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  initialVariantId,
  allProducts,
  brands,
  campaigns,
  offers,
  wishlistProductIds,
  onNavigate,
  onOpenProduct,
  onQuickView,
  onQuickAdd,
  onAddToBag,
  onBuyNow,
  onToggleWishlist,
  onApplyOfferCode,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariantId ?? product.variants[0]?.id ?? ''
  );
  const [quantity, setQuantity] = useState(1);
  const [zoomMode, setZoomMode] = useState<'studio' | 'macro' | 'angle'>('studio');
  const [isZoomed, setIsZoomed] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'reviews'>('overview');

  const pairingIds = useMemo(() => PRODUCT_PAIRINGS[product.id] ?? [], [product.id]);
  const pairedProducts = useMemo(
    () =>
      pairingIds
        .map((id) => allProducts.find((p) => p.id === id && p.active))
        .filter((p): p is Product => Boolean(p)),
    [allProducts, pairingIds]
  );

  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(() =>
    pairedProducts.slice(0, 1).map((p) => p.id)
  );

  useEffect(() => {
    setSelectedVariantId(initialVariantId ?? product.variants[0]?.id ?? '');
    setQuantity(1);
    setZoomMode('studio');
    setIsZoomed(false);
    setActiveTab('overview');
    const firstPaired = (PRODUCT_PAIRINGS[product.id] ?? [])[0];
    setSelectedAddonIds(firstPaired ? [firstPaired] : []);
  }, [product, initialVariantId]);

  const brand = brands.find((b) => b.id === product.brandId);
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const pricing = getProductDisplayPricing(
    product,
    selectedVariant?.priceDelta ?? 0,
    campaigns
  );
  const rating = PRODUCT_RATINGS[product.id] ?? { score: 4.8, count: 48 };
  const reviews = getProductReviews(product.id);
  const isWishlisted = wishlistProductIds.includes(product.id);
  const maxStock = selectedVariant?.stock ?? 0;

  const ezeeOffer = offers.find((o) => o.code === 'EZEE15' && o.active);
  const promoPreviewPrice =
    ezeeOffer && pricing.effectiveUnitPrice >= ezeeOffer.minSubtotal
      ? Math.round(pricing.effectiveUnitPrice * (1 - ezeeOffer.value / 100) * 100) / 100
      : null;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const fbtItems = [
    product,
    ...selectedAddonIds
      .map((id) => allProducts.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p)),
  ];
  const fbtTotal = fbtItems.reduce(
    (sum, item) => sum + getProductDisplayPricing(item, 0, campaigns).effectiveUnitPrice,
    0
  );

  const handleAddFrequentlyBought = () => {
    if (selectedVariant) {
      onAddToBag(product.id, selectedVariant.id, 1);
    }
    for (const addonId of selectedAddonIds) {
      const addon = allProducts.find((p) => p.id === addonId);
      const firstInStock = addon?.variants.find((v) => v.stock > 0);
      if (addon && firstInStock) {
        onAddToBag(addon.id, firstInStock.id, 1);
      }
    }
  };

  const crossSellRecommendations = useMemo(() => {
    const picked = new Set([product.id, ...pairingIds]);
    const rest = allProducts.filter((p) => p.active && !picked.has(p.id));
    return [...pairedProducts, ...rest].slice(0, 4);
  }, [allProducts, pairedProducts, pairingIds, product.id]);

  const imageTransformClass =
    isZoomed || zoomMode === 'macro'
      ? 'scale-[1.35]'
      : zoomMode === 'angle'
        ? 'scale-[1.12] -translate-x-2'
        : 'scale-100';

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E5E2DA]">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between gap-4 text-xs text-[#78716C]">
          <div className="flex items-center gap-2 truncate">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-[#141210] cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() =>
                onNavigate({ page: 'catalog', category: product.category })
              }
              className="hover:text-[#141210] cursor-pointer"
            >
              {product.category}
            </button>
            <span>/</span>
            <span className="text-[#141210] font-medium truncate">{product.name}</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'catalog', category: product.category })}
            className="inline-flex items-center gap-1.5 font-semibold text-[#141210] hover:text-[#0F3D33] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {product.category}</span>
          </button>
        </div>
      </div>

      {/* Main Split PDP: Sticky Gallery Left + Contiguous Purchase Configurator Right */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-8 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Gallery Column */}
          <div className="lg:col-span-7 lg:sticky lg:top-[116px] space-y-4">
            <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden bg-[#F2EFE8] border border-[#E5E2DA]">
              <div
                onClick={() => setIsZoomed((z) => !z)}
                className="w-full h-full cursor-zoom-in"
              >
                <ProductVisual
                  product={product}
                  className={`w-full h-full transition-transform duration-500 ease-out ${imageTransformClass}`}
                />
              </div>

              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-sm border border-[#E5E2DA] text-xs font-medium text-[#141210] shadow-sm absolute bottom-4 right-4 cursor-pointer hover:bg-[#141210] hover:text-white transition-colors"
              >
                {isZoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5" />
                    <span>Reset View</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Inspect Craft</span>
                  </>
                )}
              </button>
            </div>

            {/* Perspective Thumbnail Strip */}
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  { id: 'studio', label: 'Studio View', crop: 'scale-100' },
                  { id: 'macro', label: 'Finish Macro', crop: 'scale-150 origin-center' },
                  { id: 'angle', label: 'Profile Crop', crop: 'scale-125 origin-left' },
                ] as const
              ).map((thumb) => (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => {
                    setZoomMode(thumb.id);
                    setIsZoomed(thumb.id === 'macro');
                  }}
                  className={`group rounded-2xl overflow-hidden border text-left transition-all cursor-pointer bg-white ${
                    zoomMode === thumb.id
                      ? 'border-[#0F3D33] ring-2 ring-[#0F3D33]/20'
                      : 'border-[#E5E2DA] hover:border-[#A8A29E]'
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F2EFE8]">
                    <img
                      src={product.imageUrl}
                      alt={`${product.name} ${thumb.label}`}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${thumb.crop}`}
                    />
                  </div>
                  <p className="px-3 py-1.5 text-[11px] font-medium text-[#57534E]">
                    {thumb.label}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: Sticky Purchase Configurator */}
          <div className="lg:col-span-5 bg-white border border-[#E5E2DA] rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_12px_32px_-16px_rgba(20,18,16,0.08)]">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({
                      page: 'catalog',
                      category: 'All',
                      brandId: product.brandId,
                    })
                  }
                  className="font-semibold text-[#0F3D33] hover:underline cursor-pointer"
                >
                  {brand?.name ?? 'ApnaEzee'} · {brand?.origin}
                </button>
                <span className="inline-flex items-center gap-1 font-medium text-[#141210]">
                  <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                  <span>{rating.score.toFixed(1)}</span>
                  <span className="text-[#78716C]">({rating.count} reviews)</span>
                </span>
              </div>

              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#141210]">
                {product.name}
              </h1>
              <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
                {product.subtitle}
              </p>

              {/* Pricing + Instant Coupon Preview */}
              <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-3xl font-bold text-[#141210] tabular-nums">
                  {formatMoney(pricing.effectiveUnitPrice)}
                </span>
                {(pricing.appliedCampaign || product.compareAtPrice) && (
                  <span className="font-mono text-base text-[#A8A29E] line-through tabular-nums">
                    {formatMoney(
                      pricing.appliedCampaign
                        ? pricing.regularUnitPrice
                        : product.compareAtPrice!
                    )}
                  </span>
                )}
                <span
                  className={`text-xs font-semibold ${
                    maxStock <= 5 && maxStock > 0
                      ? 'text-[#B45309]'
                      : maxStock > 0
                        ? 'text-[#15803D]'
                        : 'text-[#9A2B1F]'
                  }`}
                >
                  {maxStock <= 0
                    ? 'Out of stock'
                    : maxStock <= 5
                      ? `Only ${maxStock} left in this finish`
                      : `${maxStock} ready to dispatch`}
                </span>
              </div>

              {promoPreviewPrice && ezeeOffer && (
                <div className="mt-3 rounded-xl bg-[#FAF2F0] border border-[#F2D5CF] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[#9A2B1F]">
                    <Tag className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      With <strong className="font-mono">{ezeeOffer.code}</strong>:{' '}
                      <strong className="font-mono">
                        {formatMoney(promoPreviewPrice)}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyOfferCode(ezeeOffer.code)}
                    className="font-semibold text-[#9A2B1F] underline hover:text-[#781E15] cursor-pointer shrink-0"
                  >
                    Apply Code
                  </button>
                </div>
              )}
            </div>

            {/* Finish Selector Cards */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C] mb-2.5">
                Select Finish · <span className="text-[#141210]">{selectedVariant?.label}</span>
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {product.variants.map((v) => {
                  const active = v.id === selectedVariant?.id;
                  const vPrice = getProductDisplayPricing(
                    product,
                    v.priceDelta,
                    campaigns
                  ).effectiveUnitPrice;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQuantity(1);
                      }}
                      className={`flex items-center justify-between gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#0F3D33] bg-[#F5F9F7] ring-1 ring-[#0F3D33]'
                          : 'border-[#E5E2DA] hover:border-[#A8A29E] bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: v.swatchHex }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#141210] truncate">
                            {v.label}
                          </p>
                          <p className="font-mono text-[10px] text-[#78716C]">
                            {v.stock > 0 ? `${v.stock} avail.` : 'Sold out'}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#141210] shrink-0">
                        {formatMoney(vPrice)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Primary Purchase Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#DCD7CC] rounded-full bg-[#FAF9F6] h-12 px-1.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={maxStock <= 0}
                  onClick={() => {
                    if (selectedVariant) {
                      onAddToBag(product.id, selectedVariant.id, quantity);
                    }
                  }}
                  className="flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-full bg-[#F7F5F0] border border-[#0F3D33]/35 text-[#0F3D33] text-sm font-semibold hover:bg-[#EFECE5] hover:border-[#0F3D33] disabled:opacity-45 cursor-pointer transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    Add to Bag · {formatMoney(pricing.effectiveUnitPrice * quantity)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Save to wishlist"
                  className={`w-12 h-12 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                    isWishlisted
                      ? 'border-[#F2C6C0] bg-[#FAF2F0] text-[#9A2B1F]'
                      : 'border-[#DCD7CC] text-[#57534E] hover:text-[#141210]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#9A2B1F]' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                disabled={maxStock <= 0}
                onClick={() => {
                  if (selectedVariant) {
                    onBuyNow(product.id, selectedVariant.id, quantity);
                  }
                }}
                className="btn-sheen w-full h-11 rounded-full bg-[#0F3D33] text-white text-xs font-semibold hover:bg-[#165245] disabled:bg-[#E7E5E0] transition-colors cursor-pointer shadow-sm"
              >
                Buy Now — Express Card or Cash on Delivery
              </button>
            </div>

            {/* Fulfillment & Warranty Guarantees */}
            <div className="pt-4 border-t border-[#EFECE5] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#57534E]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#0F3D33] shrink-0" />
                <span>Free Express over $150</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0F3D33] shrink-0" />
                <span>{product.warranty}</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#0F3D33] shrink-0" />
                <span>30-Day Hassle-Free Return</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F3D33] shrink-0" />
                <span>SKU: {selectedVariant?.sku}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Bought Together Strip */}
      {pairedProducts.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-12">
          <div className="rounded-3xl bg-[#F2EFE8] border border-[#E4E0D6] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F3D33]">
                Recommended Pairing
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#141210]">
                Frequently Bought Together
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5 bg-white border border-[#E5E2DA] rounded-2xl p-2.5 pr-4">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-10 rounded-lg object-cover"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#141210]">
                      This Object
                    </p>
                    <p className="font-mono text-[11px] text-[#57534E]">
                      {formatMoney(pricing.effectiveUnitPrice)}
                    </p>
                  </div>
                </div>

                {pairedProducts.slice(0, 2).map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  const addonPrice = getProductDisplayPricing(
                    addon,
                    0,
                    campaigns
                  ).effectiveUnitPrice;
                  return (
                    <label
                      key={addon.id}
                      className={`flex items-center gap-2.5 rounded-2xl p-2.5 pr-4 border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-white border-[#0F3D33]'
                          : 'bg-white/60 border-[#E5E2DA] opacity-80'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="w-4 h-4 accent-[#0F3D33] cursor-pointer"
                      />
                      <img
                        src={addon.imageUrl}
                        alt={addon.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#141210]">
                          {addon.name}
                        </p>
                        <p className="font-mono text-[11px] text-[#57534E]">
                          {formatMoney(addonPrice)}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="lg:text-right shrink-0 space-y-2">
              <p className="text-xs text-[#57534E]">
                Combined Total ({fbtItems.length} objects)
              </p>
              <p className="font-mono text-2xl font-bold text-[#141210] tabular-nums">
                {formatMoney(fbtTotal)}
              </p>
              <button
                type="button"
                onClick={handleAddFrequentlyBought}
                className="btn-sheen px-6 py-3 rounded-full bg-[#0F3D33] text-white text-xs font-semibold hover:bg-[#141210] transition-colors cursor-pointer"
              >
                Add Selected to Bag
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Tabbed Editorial Story, Specs & Verified Reviews */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-12">
        <div className="bg-white border border-[#E5E2DA] rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-6 border-b border-[#EFECE5] pb-3 pt-1 overflow-x-auto sm:overflow-visible no-scrollbar">
            {(
              [
                { id: 'overview', label: 'Craft & Editorial Story' },
                { id: 'specs', label: 'Materials & Dimensions' },
                { id: 'reviews', label: `Customer Reviews (${rating.count})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-2 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-[#0F3D33] text-[#141210]'
                    : 'border-transparent text-[#78716C] hover:text-[#141210]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="pt-6">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-3">
                  <h3 className="font-serif text-2xl font-semibold text-[#141210]">
                    Engineered for tactile permanence
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {product.editorialNote}
                  </p>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {brand?.story}
                  </p>
                </div>
                <div className="md:col-span-5 rounded-2xl bg-[#FAF9F6] border border-[#EFECE5] p-5 space-y-2.5 text-xs">
                  <p className="font-semibold uppercase tracking-wider text-[#0F3D33]">
                    Studio Quality Check
                  </p>
                  <p className="text-[#57534E]">
                    Dimensions: <strong className="text-[#141210]">{product.dimensions}</strong>
                  </p>
                  <p className="text-[#57534E]">
                    Coverage: <strong className="text-[#141210]">{product.warranty}</strong>
                  </p>
                  <p className="text-[#57534E]">
                    Studio Origin: <strong className="text-[#141210]">{brand?.origin}</strong>
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-2xl bg-[#FAF9F6] border border-[#EFECE5] p-5">
                  <p className="font-semibold uppercase tracking-wider text-[#78716C] mb-2">
                    Materials
                  </p>
                  <ul className="space-y-1.5 text-[#141210] font-medium">
                    {product.materials.map((m) => (
                      <li key={m}>· {m}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-[#FAF9F6] border border-[#EFECE5] p-5">
                  <p className="font-semibold uppercase tracking-wider text-[#78716C] mb-2">
                    Dimensions &amp; Mass
                  </p>
                  <p className="font-mono text-[#141210] font-semibold">
                    {product.dimensions}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FAF9F6] border border-[#EFECE5] p-5">
                  <p className="font-semibold uppercase tracking-wider text-[#78716C] mb-2">
                    Warranty &amp; Care
                  </p>
                  <p className="text-[#141210] font-semibold">{product.warranty}</p>
                  <p className="mt-1 text-[#57534E]">
                    Wipe with dry microfiber cloth; keep out of prolonged dampness.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="rounded-2xl bg-[#FAF9F6] border border-[#EFECE5] p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-0.5 text-[#D97706]">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-[#D97706]" />
                        ))}
                      </div>
                      <span className="text-[#78716C]">{rev.date}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-[#141210]">
                      {rev.title}
                    </h4>
                    <p className="text-xs text-[#57534E] leading-relaxed">{rev.body}</p>
                    <p className="text-[11px] font-medium text-[#0F3D33] pt-1">
                      {rev.author} · {rev.location}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Complete Your Setup Cross-Sell Grid */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-14">
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F3D33]">
            Complete Your Setup
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#141210]">
            Curated Companions
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {crossSellRecommendations.map((rec) => (
            <ProductCard
              key={rec.id}
              product={rec}
              brands={brands}
              campaigns={campaigns}
              isWishlisted={wishlistProductIds.includes(rec.id)}
              onOpenProduct={onOpenProduct}
              onQuickView={onQuickView}
              onQuickAdd={onQuickAdd}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
