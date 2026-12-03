import React, { useState } from 'react';
import { Check, Copy, Flame, PackagePlus, Sparkles, Tag } from 'lucide-react';
import type { Brand, Bundle, Campaign, Offer, Product } from '../../types/store';
import {
  calculateBundleSubtotal,
  formatMoney,
  getProductDisplayPricing,
} from '../../lib/pricing';
import { ProductCard } from './ProductCard';

interface DealsPageProps {
  products: Product[];
  brands: Brand[];
  campaigns: Campaign[];
  bundles: Bundle[];
  offers: Offer[];
  cartSubtotal: number;
  appliedPromoCode: string | null;
  wishlistProductIds: string[];
  onApplyOfferCode: (code: string) => void;
  onAddBundleToBag: (bundle: Bundle) => void;
  onOpenProduct: (product: Product, variantId?: string) => void;
  onQuickView: (product: Product, variantId?: string) => void;
  onQuickAdd: (product: Product, variantId?: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export const DealsPage: React.FC<DealsPageProps> = ({
  products,
  brands,
  campaigns,
  bundles,
  offers,
  cartSubtotal,
  appliedPromoCode,
  wishlistProductIds,
  onApplyOfferCode,
  onAddBundleToBag,
  onOpenProduct,
  onQuickView,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const nowIso = new Date().toISOString();

  const activeOffers = offers.filter((o) => o.active);
  const activeBundles = bundles.filter((b) => b.active);
  const activeProducts = products.filter((p) => p.active);

  const saleProducts = activeProducts.filter((product) => {
    const pricing = getProductDisplayPricing(product, 0, campaigns, nowIso);
    return (
      Boolean(pricing.appliedCampaign) ||
      Boolean(product.compareAtPrice && product.compareAtPrice > pricing.effectiveUnitPrice)
    );
  });

  const handleApplyCode = (code: string) => {
    setCopiedCode(code);
    onApplyOfferCode(code);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-16">
      {/* Bold Terracotta & Champagne Sale Hero */}
      <section className="bg-gradient-to-br from-[#9A2B1F] via-[#7E2117] to-[#56140E] text-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAD7C8]">
            <Flame className="w-3.5 h-3.5 text-[#FDE047]" />
            Seasonal Privilege Vault
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-white">
            Atelier Offers, Coupons &amp; Sets
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#F5D6CE] max-w-2xl leading-relaxed">
            Stack seasonal studio reductions with instant promo codes or pair hardware sets inside your shopping bag. Collector tier automatically unlocks an extra 10% privilege at $420+.
          </p>
        </div>
      </section>

      {/* Promo Codes Vault */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-10">
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A2B1F]">
            Checkout Codes
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#141210]">
            One-Tap Promo Privileges
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {activeOffers.map((offer) => {
            const isApplied = appliedPromoCode === offer.code;
            const eligibleNow = cartSubtotal >= offer.minSubtotal;
            const shortfall = Math.max(0, offer.minSubtotal - cartSubtotal);

            return (
              <div
                key={offer.id}
                className={`rounded-2xl p-6 border flex flex-col justify-between gap-5 transition-all ${
                  isApplied
                    ? 'bg-[#F5F9F7] border-[#0F3D33] ring-1 ring-[#0F3D33]'
                    : 'bg-white border-[#E5E2DA]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-lg font-bold text-[#9A2B1F]">
                      {offer.code}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D33]">
                      <Tag className="w-3.5 h-3.5" />
                      {offer.type === 'percentage'
                        ? `${offer.value}% Off`
                        : `${formatMoney(offer.value)} Off`}
                    </span>
                  </div>

                  <h3 className="mt-2 font-serif text-xl font-semibold text-[#141210]">
                    {offer.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#EFECE5] space-y-3">
                  <p className="text-[11px] font-medium text-[#78716C]">
                    Minimum spend: {formatMoney(offer.minSubtotal)} ·{' '}
                    {cartSubtotal === 0 ? (
                      <span>Add items to apply</span>
                    ) : eligibleNow ? (
                      <span className="text-[#15803D] font-semibold">
                        Unlocked for your current bag
                      </span>
                    ) : (
                      <span className="text-[#B45309]">
                        Add {formatMoney(shortfall)} more to unlock
                      </span>
                    )}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleApplyCode(offer.code)}
                    className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      isApplied || copiedCode === offer.code
                        ? 'bg-[#0F3D33] text-white'
                        : 'bg-[#141210] text-white hover:bg-[#9A2B1F]'
                    }`}
                  >
                    {isApplied || copiedCode === offer.code ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Applied to Bag</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Apply {offer.code}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Curated Sets */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-14">
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F3D33]">
            Automatic Bundle Savings
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#141210]">
            Curated Hardware Sets
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {activeBundles.map((bundle) => {
            const stats = calculateBundleSubtotal(bundle, products);
            return (
              <article
                key={bundle.id}
                className="rounded-2xl bg-[#0F3D33] text-white p-6 flex flex-col justify-between gap-5 shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-[#E5C17B]">
                      <Sparkles className="w-3.5 h-3.5" />
                      Save {bundle.discountPercent}%
                    </span>
                    <span className="font-mono text-[#A7F3D0]">
                      -{formatMoney(stats.savings)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl font-semibold">
                    {bundle.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#C7DAD3] leading-relaxed">
                    {bundle.subtitle}
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {bundle.items.map((bi) => {
                      const prod = products.find((p) => p.id === bi.productId);
                      if (!prod) return null;
                      return (
                        <button
                          key={bi.productId}
                          type="button"
                          onClick={() => onOpenProduct(prod, bi.variantId)}
                          className="w-full flex items-center gap-3 p-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left cursor-pointer"
                        >
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-10 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {prod.name}
                            </p>
                            <p className="font-mono text-[11px] text-[#C7DAD3]">
                              {formatMoney(prod.price)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-xl font-bold text-white">
                      {formatMoney(stats.bundleTotal)}
                    </span>
                    <span className="ml-2 font-mono text-xs text-[#9BB7AD] line-through">
                      {formatMoney(stats.regularTotal)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddBundleToBag(bundle)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E5C17B] text-[#141210] text-xs font-semibold hover:bg-white transition-colors cursor-pointer"
                  >
                    <PackagePlus className="w-3.5 h-3.5" />
                    <span>Add Set</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* All Marked-Down Objects */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-14">
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A2B1F]">
            Limited-Time Reductions
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#141210]">
            All Seasonal Offers ({saleProducts.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {saleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              brands={brands}
              campaigns={campaigns}
              isWishlisted={wishlistProductIds.includes(product.id)}
              nowIso={nowIso}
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
