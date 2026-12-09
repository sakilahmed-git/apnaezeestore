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
      <section className="bg-sunset-runway text-white border-b border-[#FDBA74]/30">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-11">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#FACC15] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            Limited-Time Drops
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold mt-1.5">
            Timed Flash Sales
          </h1>
          <p className="mt-2 text-sm text-[#FFEDD5] max-w-xl">
            Limited deal stock locks in automatically at promotional prices while units remain.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-9 space-y-10">
        {activeCampaigns.length === 0 ? (
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-12 text-center space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#0B1936]">No flash drops active right now</h2>
            <p className="text-sm text-[#4E5B73]">
              Check back soon or browse active promo codes and bundles on our Deals page.
            </p>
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
                className="bg-white border border-[#F1E2D0] rounded-2xl p-5 sm:p-8 space-y-6 shadow-xs"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#F7EAD9]">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C]">
                      {camp.type} CAMPAIGN ·{' '}
                      {camp.discountType === 'percentage'
                        ? `${camp.discountValue}% OFF`
                        : `₹${camp.discountValue} OFF`}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1936] mt-1">
                      {camp.name}
                    </h2>
                    <p className="text-sm text-[#4E5B73] mt-1">{camp.headline}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="px-4 py-2.5 rounded-xl bg-[#0B1936] text-white">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#FDBA74] flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        Ends In
                      </p>
                      <p className="font-mono text-sm font-bold text-[#FACC15] tabular-nums mt-0.5">
                        {timer.expired
                          ? 'Window Ended'
                          : `${timer.days > 0 ? `${timer.days}d : ` : ''}${pad2(timer.hours)}h : ${pad2(timer.minutes)}m : ${pad2(timer.seconds)}s`}
                      </p>
                    </div>
                    <div className="px-4 py-2.5 rounded-xl bg-[#FFF3E6] border border-[#FDBA74] min-w-[175px]">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#C2410C]">
                        <span>{remaining} units left</span>
                        <span className="font-mono">{pctClaimed}% claimed</span>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#EA580C] to-[#FB7185]"
                          style={{ width: `${pctClaimed}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                  {campaignProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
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
