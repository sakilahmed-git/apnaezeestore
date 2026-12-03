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
    <main className="min-h-screen pb-16">
      <section className="bg-festive-velvet text-white border-b border-[#27272A]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FED7AA]">
              Commercial Savings &amp; Promos
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold mt-2">
              Deals, Promo Codes &amp; Bundles
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#E4E4E7] max-w-2xl">
              Every promo code, bundle discount, and Spend &amp; Save threshold below is live and
              enforced identically in your shopping bag and server checkout.
            </p>
          </div>
          <Link
            href="/flash-sales"
            className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold shrink-0"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Open Timed Flash Sales</span>
          </Link>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        {/* Promo Codes */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Tag className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#111113]">
              Active Checkout Promo Codes
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activeOffers.map((offer) => {
              const isApplied = store.appliedPromoCode === offer.code;
              return (
                <div
                  key={offer.id}
                  className="bg-white border border-[#E5E1D8] rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-[#1D4ED8] tracking-wider">
                        {offer.code}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#047857]">
                        {offer.type === 'percentage'
                          ? `${offer.value}% OFF`
                          : `${formatINR(offer.value)} OFF`}
                      </span>
                    </div>
                    <h3 className="font-semibold text-base text-[#111113] mt-2">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-[#52525B] mt-1 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#F3F1EC] flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#52525B]">
                      Min {formatINR(offer.minSubtotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        applyPromo(offer.code);
                        setIsBagOpen(true);
                      }}
                      className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-semibold cursor-pointer ${
                        isApplied
                          ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                          : 'bg-[#111113] text-white hover:bg-[#27272A]'
                      }`}
                    >
                      {isApplied && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{isApplied ? 'Applied' : 'Apply to Bag'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Spend & Save Reward Tiers */}
        <section className="bg-[#EFF4FF] border border-[#BFDBFE] rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#111113]">
              Spend &amp; Save Milestone Rewards
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeTiers.map((tier, idx) => (
              <div key={tier.id} className="bg-white border border-[#DBEAFE] rounded-xl p-4">
                <p className="font-mono text-[11px] font-semibold uppercase text-[#1D4ED8]">
                  Tier 0{idx + 1} · Unlock at {formatINR(tier.threshold)}
                </p>
                <p className="font-semibold text-sm text-[#111113] mt-1">{tier.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Curated Bundles */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <Layers className="w-4 h-4 text-[#111113]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#111113]">
              Curated Studio Bundles
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activeBundles.map((bundle) => {
              const totals = calculateBundleSubtotal(bundle, store.products, store.campaigns);
              return (
                <div
                  key={bundle.id}
                  className="bg-white border border-[#E5E1D8] rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#C2410C] uppercase">
                      Save {bundle.discountPercent}% · {formatINR(totals.savings)} off
                    </p>
                    <h3 className="font-display text-xl font-semibold text-[#111113] mt-1.5">
                      {bundle.title}
                    </h3>
                    <p className="text-xs text-[#52525B] mt-1.5 leading-relaxed">
                      {bundle.subtitle}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-xs text-[#141416]">
                      {bundle.items.map((item) => {
                        const prod = store.products.find((p) => p.id === item.productId);
                        return (
                          <li key={`${item.productId}-${item.variantId}`} className="flex justify-between">
                            <span className="truncate">{prod?.name ?? item.productId}</span>
                            <span className="font-mono text-[#52525B]">×{item.quantity}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F3F1EC] flex items-center justify-between">
                    <div>
                      <p className="font-mono text-lg font-semibold text-[#111113] tabular-nums">
                        {formatINR(totals.bundleTotal)}
                      </p>
                      <p className="font-mono text-xs text-[#71717A] line-through tabular-nums">
                        {formatINR(totals.regularTotal)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addBundleToBag(bundle)}
                      className="btn-sheen h-10 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold hover:bg-[#27272A] cursor-pointer"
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
          <h2 className="font-display text-2xl font-semibold text-[#111113] mb-5">
            Active Campaign &amp; Markdown Objects ({dealProducts.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
