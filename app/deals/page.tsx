'use client';

import React from 'react';
import Link from 'next/link';
import { Award, Check, Layers, Sparkles, Tag } from 'lucide-react';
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
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-11 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#FACC15]">
              Offers, Codes &amp; Bundles
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold mt-1.5">
              Deals &amp; Promo Codes
            </h1>
            <p className="mt-2 text-sm text-[#FFEDD5] max-w-xl">
              Tap any coupon code below to apply instant savings directly to your shopping bag.
            </p>
          </div>
          <Link
            href="/flash-sales"
            className="btn-sheen inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#FACC15] to-[#F97316] text-[#0B1936] text-xs font-extrabold shrink-0 shadow-sm"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Open Timed Flash Sales</span>
          </Link>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-9 space-y-12">
        {/* Promo Codes */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Tag className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#0B1936]">
              Active Coupon Codes
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activeOffers.map((offer) => {
              const isApplied = store.appliedPromoCode === offer.code;
              return (
                <div
                  key={offer.id}
                  className="bg-white border border-[#F1E2D0] rounded-2xl p-5 flex flex-col justify-between deal-card-glow"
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
                    <h3 className="font-bold text-base text-[#0B1936] mt-2">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-[#4E5B73] mt-1 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#F7EAD9] flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#4E5B73]">
                      Min {formatINR(offer.minSubtotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        applyPromo(offer.code);
                        setIsBagOpen(true);
                      }}
                      className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                        isApplied
                          ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                          : 'bg-[#0B1936] text-white hover:bg-[#EA580C]'
                      }`}
                    >
                      {isApplied && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{isApplied ? 'Applied' : 'Apply Code'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Spend & Save Reward Tiers */}
        <section className="bg-sunshine-deals border border-[#FACC15]/50 rounded-2xl p-6 sm:p-7">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#0B1936]">
              Spend &amp; Save Milestone Rewards
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeTiers.map((tier, idx) => (
              <div key={tier.id} className="bg-white border border-[#FDBA74]/50 rounded-xl p-4">
                <p className="font-mono text-[11px] font-bold uppercase text-[#EA580C]">
                  Tier 0{idx + 1} · Unlock at {formatINR(tier.threshold)}
                </p>
                <p className="font-bold text-sm text-[#0B1936] mt-1">{tier.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Curated Bundles */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Layers className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#0B1936]">
              Curated Product Sets
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activeBundles.map((bundle) => {
              const totals = calculateBundleSubtotal(bundle, store.products, store.campaigns);
              return (
                <div
                  key={bundle.id}
                  className="bg-white border border-[#F1E2D0] rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#EA580C] uppercase">
                      Save {bundle.discountPercent}% · {formatINR(totals.savings)} off
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#0B1936] mt-1.5">
                      {bundle.title}
                    </h3>
                    <p className="text-xs text-[#4E5B73] mt-1.5 leading-relaxed">
                      {bundle.subtitle}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-xs text-[#0B1936]">
                      {bundle.items.map((item) => {
                        const prod = store.products.find((p) => p.id === item.productId);
                        return (
                          <li key={`${item.productId}-${item.variantId}`} className="flex justify-between">
                            <span className="truncate">{prod?.name ?? item.productId}</span>
                            <span className="font-mono text-[#4E5B73]">×{item.quantity}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F7EAD9] flex items-center justify-between">
                    <div>
                      <p className="font-mono text-lg font-bold text-[#0B1936] tabular-nums">
                        {formatINR(totals.bundleTotal)}
                      </p>
                      <p className="font-mono text-xs text-[#94A3B8] line-through tabular-nums">
                        {formatINR(totals.regularTotal)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addBundleToBag(bundle)}
                      className="btn-sheen h-10 px-5 rounded-full bg-[#0B1936] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Add Complete Set
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Discounted Products */}
        <section>
          <h2 className="font-display text-2xl font-bold text-[#0B1936] mb-5">
            Active Price Drops ({dealProducts.length})
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
