'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Check, Flame, Layers, Tag } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { calculateBundleSubtotal, formatINR } from '@/src/lib/pricing';
import { filterAndSortProducts } from '@/src/lib/catalog';
import { ProductCard } from '@/src/components/storefront/ProductCard';

export default function DealsPage() {
  const { store, applyPromo, addBundleToBag, setIsBagOpen } = useStore();
  const activeOffers = store.offers.filter((o) => o.active);
  const activeBundles = store.bundles.filter((b) => b.active);
  const activeTiers = [...store.rewardTiers]
    .filter((t) => t.active)
    .sort((a, b) => a.threshold - b.threshold);

  const dealProducts = filterAndSortProducts(
    store.products,
    store.brands,
    store.campaigns,
    { onlyDeals: true, sort: 'discount' }
  );

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-sunset-runway text-white border-b border-[#FDBA74]/30">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-3xl font-bold">
              Deals &amp; Coupons
            </h1>
            <p className="text-xs text-[#FFEDD5] mt-0.5 hidden sm:block">
              Tap any coupon code to apply instant savings directly to your shopping bag.
            </p>
          </div>
          <Link
            href="/flash-sales"
            prefetch
            className="btn-sheen inline-flex items-center gap-1.5 h-9 sm:h-10 px-4 sm:px-5 rounded-full bg-gradient-to-r from-[#FACC15] to-[#F97316] text-[#0B1936] text-xs font-extrabold shrink-0 shadow-sm"
          >
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flash Drops</span>
          </Link>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-7 space-y-6 sm:space-y-9">
        {/* Horizontal Swipe Coupons on Mobile */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h2 className="font-display text-base sm:text-2xl font-bold text-[#0B1936]">
              Coupon Codes
            </h2>
          </div>
          <div className="flex overflow-x-auto snap-x no-scrollbar gap-3 pb-1 md:grid md:grid-cols-3 md:gap-4">
            {activeOffers.map((offer) => {
              const isApplied = store.appliedPromoCode === offer.code;
              return (
                <div
                  key={offer.id}
                  className="bg-white border border-[#F1E2D0] rounded-2xl p-4 sm:p-5 flex flex-col justify-between deal-card-glow min-w-[260px] md:min-w-0 shrink-0 snap-start"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-extrabold text-[#EA580C] tracking-wider">
                        {offer.code}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#059669]">
                        {offer.type === 'percentage'
                          ? `${offer.value}% OFF`
                          : `${formatINR(offer.value)} OFF`}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-[#0B1936] mt-1.5">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-[#4E5B73] mt-1 line-clamp-2">
                      {offer.description}
                    </p>
                  </div>
                  <div className="mt-3.5 pt-3 border-t border-[#F7EAD9] flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#4E5B73]">
                      Min {formatINR(offer.minSubtotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        applyPromo(offer.code);
                        setIsBagOpen(true);
                      }}
                      className={`inline-flex items-center gap-1 h-8 px-3.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                        isApplied
                          ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                          : 'bg-[#0B1936] text-white hover:bg-[#EA580C]'
                      }`}
                    >
                      {isApplied && <Check className="w-3 h-3" aria-hidden="true" />}
                      <span>{isApplied ? 'Applied' : 'Apply'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Reward Tiers Horizontal on Mobile */}
        <section className="bg-sunshine-deals border border-[#FACC15]/50 rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center gap-2 mb-2.5">
            <Award className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h2 className="font-display text-base sm:text-xl font-bold text-[#0B1936]">
              Spend &amp; Save Milestones
            </h2>
          </div>
          <div className="flex overflow-x-auto snap-x no-scrollbar gap-2.5 md:grid md:grid-cols-3 md:gap-3">
            {activeTiers.map((tier, idx) => (
              <div
                key={tier.id}
                className="bg-white border border-[#FDBA74]/50 rounded-xl p-3 sm:p-4 min-w-[210px] md:min-w-0 shrink-0 snap-start"
              >
                <p className="font-mono text-[10.5px] font-bold uppercase text-[#EA580C]">
                  Tier 0{idx + 1} · {formatINR(tier.threshold)}+
                </p>
                <p className="font-bold text-xs sm:text-sm text-[#0B1936] mt-0.5">{tier.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Curated Bundles Horizontal on Mobile */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h2 className="font-display text-base sm:text-2xl font-bold text-[#0B1936]">
              Curated Sets
            </h2>
          </div>
          <div className="flex overflow-x-auto snap-x no-scrollbar gap-3 pb-1 md:grid md:grid-cols-3 md:gap-4">
            {activeBundles.map((bundle) => {
              const totals = calculateBundleSubtotal(bundle, store.products, store.campaigns);
              return (
                <div
                  key={bundle.id}
                  className="bg-white border border-[#F1E2D0] rounded-2xl p-4 sm:p-5 flex flex-col justify-between w-[285px] md:w-auto shrink-0 snap-start"
                >
                  <div>
                    <p className="font-mono text-[11px] font-bold text-[#EA580C] uppercase">
                      Save {bundle.discountPercent}% · {formatINR(totals.savings)} off
                    </p>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1936] mt-1">
                      {bundle.title}
                    </h3>
                    <p className="text-xs text-[#4E5B73] mt-1 line-clamp-2">
                      {bundle.subtitle}
                    </p>
                    <ul className="mt-3 space-y-1 text-xs text-[#0B1936]">
                      {bundle.items.map((item) => {
                        const prod = store.products.find((p) => p.id === item.productId);
                        return (
                          <li key={`${item.productId}-${item.variantId}`} className="flex justify-between gap-2">
                            <span className="truncate">{prod?.name ?? item.productId}</span>
                            <span className="font-mono text-[#4E5B73]">×{item.quantity}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F7EAD9] flex items-center justify-between">
                    <div>
                      <p className="font-mono text-base font-bold text-[#0B1936] tabular-nums">
                        {formatINR(totals.bundleTotal)}
                      </p>
                      <p className="font-mono text-[11px] text-[#94A3B8] line-through tabular-nums">
                        {formatINR(totals.regularTotal)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addBundleToBag(bundle)}
                      className="btn-sheen h-9 px-4 rounded-full bg-[#0B1936] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Add Set
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Discounted Products Grid */}
        <section>
          <h2 className="font-display text-base sm:text-2xl font-bold text-[#0B1936] mb-3.5">
            Price Drops ({dealProducts.length})
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
