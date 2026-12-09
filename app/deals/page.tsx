'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Flame, Layers, Tag } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { calculateBundleSubtotal, formatINR, getProductDisplayPricing } from '@/src/lib/pricing';
import { filterAndSortProducts, type SortMode } from '@/src/lib/catalog';
import { formatCompactOfferLabel } from '@/src/lib/offers';
import { ProductCard } from '@/src/components/storefront/ProductCard';

type DealFilterTab = 'all' | '20-plus' | 'under-7500';

export default function DealsPage() {
  const { store, applyPromo, addBundleToBag, showToast } = useStore();
  const [dealTab, setDealTab] = useState<DealFilterTab>('all');
  const [sortMode, setSortMode] = useState<SortMode>('discount');

  const activeOffers = useMemo(() => store.offers.filter((o) => o.active), [store.offers]);
  const activeBundles = useMemo(() => store.bundles.filter((b) => b.active), [store.bundles]);

  const displayedProducts = useMemo(() => {
    const base = filterAndSortProducts(store.products, store.brands, store.campaigns, {
      onlyDeals: true,
      minDiscount: dealTab === '20-plus' ? 20 : 0,
      sort: sortMode,
    });
    if (dealTab !== 'under-7500') return base;
    return base.filter(
      (p) => getProductDisplayPricing(p, 0, store.campaigns).effectiveUnitPrice <= 7500
    );
  }, [dealTab, sortMode, store.brands, store.campaigns, store.products]);

  const allDealCount = useMemo(
    () =>
      filterAndSortProducts(store.products, store.brands, store.campaigns, {
        onlyDeals: true,
      }).length,
    [store.brands, store.campaigns, store.products]
  );

  const handleCouponPillClick = (code: string) => {
    const isApplied = store.appliedPromoCode === code;
    if (isApplied) {
      applyPromo(null);
      showToast(`${code} removed`);
      return;
    }

    try {
      navigator.clipboard?.writeText(code)?.catch(() => {});
    } catch {
      // Clipboard optional
    }

    const res = applyPromo(code);
    if (!res.ok) {
      showToast(`${code} — ${res.message}`);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-24 lg:pb-16">
      {/* Compact Sunset Aura Strip — Zero Bloat Above Products */}
      <section className="bg-sunset-aura border-b border-[#F1E2D0]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-2.5 sm:py-4 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <h1 className="font-display text-lg sm:text-2xl lg:text-3xl font-bold text-[#0B1936] truncate">
              Deals &amp; Coupons
            </h1>
            <span className="font-mono text-[11px] font-bold text-[#EA580C] shrink-0">
              ({allDealCount})
            </span>
          </div>

          <Link
            href="/flash-sales"
            prefetch
            className="btn-sheen inline-flex items-center gap-1.5 h-8 sm:h-9 px-3.5 sm:px-4 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 shadow-xs"
          >
            <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Flash Drops</span>
          </Link>
        </div>

        {/* Tiny Single-Line Coupon Pills */}
        {activeOffers.length > 0 && (
          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-1 pb-2.5 flex items-center gap-1.5 overflow-x-auto sm:overflow-visible sm:flex-wrap no-scrollbar">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4E5B73] shrink-0 mr-0.5">
              <Tag className="w-3 h-3 text-[#EA580C]" aria-hidden="true" />
              <span>Coupons:</span>
            </span>
            {activeOffers.map((offer) => {
              const isApplied = store.appliedPromoCode === offer.code;
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => handleCouponPillClick(offer.code)}
                  title={`${offer.title} (Min ${formatINR(offer.minSubtotal)})`}
                  className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isApplied
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                      : 'bg-white border-[#F1E2D0] text-[#0B1936] hover:border-[#EA580C] hover:bg-[#FFF3E6]/60'
                  }`}
                >
                  {isApplied && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
                  <span className="font-mono font-bold text-[#EA580C]">{offer.code}</span>
                  <span className="text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span>{formatCompactOfferLabel(offer)}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Immediate Filter Bar + Discounted Products Grid */}
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-5 space-y-8">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar py-1 px-0.5 -mx-0.5">
              <button
                type="button"
                onClick={() => setDealTab('all')}
                className={`h-8 px-3 rounded-full text-[11px] sm:text-xs font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  dealTab === 'all'
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
                }`}
              >
                All Deals ({allDealCount})
              </button>
              <button
                type="button"
                onClick={() => setDealTab('20-plus')}
                className={`h-8 px-3 rounded-full text-[11px] sm:text-xs font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  dealTab === '20-plus'
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
                }`}
              >
                20%+ Off
              </button>
              <button
                type="button"
                onClick={() => setDealTab('under-7500')}
                className={`h-8 px-3 rounded-full text-[11px] sm:text-xs font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  dealTab === 'under-7500'
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
                }`}
              >
                Under ₹7,500
              </button>
              {activeBundles.length > 0 && (
                <a
                  href="#curated-sets"
                  className="h-8 px-3 rounded-full text-[11px] sm:text-xs font-bold border bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                >
                  <Layers className="w-3 h-3 text-[#EA580C]" aria-hidden="true" />
                  <span>Sets ({activeBundles.length})</span>
                </a>
              )}
            </div>

            <select
              aria-label="Sort deals"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="h-8 px-2.5 rounded-full bg-white border border-[#F1E2D0] text-[11px] sm:text-xs font-bold text-[#0B1936] shrink-0"
            >
              <option value="discount">Biggest Savings</option>
              <option value="price-asc">Price: Low-High</option>
              <option value="price-desc">Price: High-Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

        {/* Curated Sets Placed Compactly Below Products */}
        {activeBundles.length > 0 && (
          <section id="curated-sets" className="pt-6 border-t border-[#F1E2D0]">
            <div className="flex items-center gap-2 mb-3.5">
              <Layers className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              <h2 className="font-display text-base sm:text-xl font-bold text-[#0B1936]">
                Curated Value Sets
              </h2>
            </div>
            <div className="flex overflow-x-auto md:overflow-visible snap-x no-scrollbar gap-3 px-1 -mx-1 pt-1.5 pb-3 -mb-2 md:mx-0 md:px-0 md:pt-0 md:pb-1 md:mb-0 md:grid md:grid-cols-3 md:gap-4">
              {activeBundles.map((bundle) => {
                const totals = calculateBundleSubtotal(bundle, store.products, store.campaigns);
                return (
                  <div
                    key={bundle.id}
                    className="bg-white border border-[#F1E2D0] rounded-2xl p-4 flex flex-col justify-between w-[270px] md:w-auto shrink-0 snap-start"
                  >
                    <div>
                      <p className="font-mono text-[11px] font-bold text-[#EA580C]">
                        Save {bundle.discountPercent}% · {formatINR(totals.savings)} off
                      </p>
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#0B1936] mt-0.5">
                        {bundle.title}
                      </h3>
                      <p className="text-xs text-[#4E5B73] mt-1 line-clamp-2">{bundle.subtitle}</p>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-[#F7EAD9] flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-sm sm:text-base font-bold text-[#0B1936] tabular-nums">
                          {formatINR(totals.bundleTotal)}
                        </p>
                        <p className="font-mono text-[11px] text-[#94A3B8] line-through tabular-nums">
                          {formatINR(totals.regularTotal)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addBundleToBag(bundle)}
                        className="btn-sheen h-8 px-4 rounded-full bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Add Set
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
