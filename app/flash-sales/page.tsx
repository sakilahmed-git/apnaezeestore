'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, Flame } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatCountdownParts } from '@/src/lib/pricing';
import { ProductCard } from '@/src/components/storefront/ProductCard';

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export default function FlashSalesPage() {
  const { store } = useStore();
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const activeCampaigns = store.campaigns.filter((c) => c.published);

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-[#FFF8F0] text-[#0B1936] border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-3xl font-bold flex items-center gap-2 text-[#0B1936]">
              <Flame className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              <span>Flash Sales</span>
            </h1>
            <p className="mt-0.5 text-xs text-[#4E5B73] hidden sm:block">
              Limited deal stock locks in automatically while units remain.
            </p>
          </div>
          <Link
            href="/deals"
            prefetch
            className="h-9 px-4 rounded-full bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-extrabold inline-flex items-center shrink-0 transition-colors"
          >
            All Coupons →
          </Link>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-7 space-y-5 sm:space-y-8">
        {activeCampaigns.length === 0 ? (
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-10 text-center space-y-3">
            <h2 className="font-display text-xl font-bold text-[#0B1936]">
              No flash drops active right now
            </h2>
            <Link
              href="/deals"
              className="inline-flex items-center h-10 px-6 rounded-full bg-[#EA580C] text-white text-xs font-bold"
            >
              View Deals &amp; Promos
            </Link>
          </div>
        ) : (
          activeCampaigns.map((camp) => {
            const cap = camp.dealStockCap ?? 50;
            const remaining = Math.max(0, cap - camp.dealSold);
            const pctClaimed = Math.min(100, Math.round((camp.dealSold / Math.max(1, cap)) * 100));
            const campaignProducts = store.products.filter(
              (p) => p.active && camp.productIds.includes(p.id)
            );
            const timer =
              nowMs !== null
                ? formatCountdownParts(camp.endsAt, nowMs)
                : { days: 4, hours: 12, minutes: 30, seconds: 0, expired: false };

            return (
              <section
                key={camp.id}
                className="bg-white border border-[#F1E2D0] rounded-2xl p-3.5 sm:p-6 space-y-4 shadow-xs"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-[#F7EAD9]">
                  <div>
                    <p className="text-[10.5px] font-extrabold uppercase tracking-widest text-[#EA580C]">
                      {camp.type} ·{' '}
                      {camp.discountType === 'percentage'
                        ? `${camp.discountValue}% OFF`
                        : `₹${camp.discountValue} OFF`}
                    </p>
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-[#0B1936] mt-0.5">
                      {camp.name}
                    </h2>
                    <p className="text-xs text-[#4E5B73] mt-0.5 line-clamp-1">{camp.headline}</p>
                  </div>

                  <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                    <div className="px-3 py-1.5 rounded-xl bg-[#FFF8F0] border border-[#FED7AA] text-[#0B1936] shrink-0">
                      <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#C2410C] flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        Ends In
                      </p>
                      <p className="font-mono text-xs sm:text-sm font-bold text-[#0B1936] tabular-nums">
                        {timer.expired
                          ? 'Ended'
                          : `${timer.days > 0 ? `${timer.days}d:` : ''}${pad2(timer.hours)}h:${pad2(timer.minutes)}m:${pad2(timer.seconds)}s`}
                      </p>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-[#FFF3E6] border border-[#FDBA74] min-w-[148px] shrink-0">
                      <div className="flex items-center justify-between text-[10.5px] font-bold text-[#C2410C]">
                        <span>{remaining} left</span>
                        <span className="font-mono">{pctClaimed}%</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#EA580C] to-[#FB7185]"
                          style={{ width: `${pctClaimed}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Horizontal Snap Rail on Mobile, Grid on Desktop */}
                <div className="flex overflow-x-auto lg:overflow-visible snap-x no-scrollbar gap-2.5 px-1 -mx-1 pt-2.5 pb-5 -mb-4 lg:mx-0 lg:px-0 lg:pt-0 lg:pb-1 lg:mb-0 lg:grid lg:grid-cols-4 lg:gap-4">
                  {campaignProducts.map((product) => (
                    <div key={product.id} className="w-[172px] sm:w-[215px] lg:w-auto shrink-0 snap-start">
                      <ProductCard product={product} compact />
                    </div>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </main>
  );
}
