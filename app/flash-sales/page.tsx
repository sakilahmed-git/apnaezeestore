'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, Flame } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ProductCard } from '@/src/components/storefront/ProductCard';

function formatCountdown(endsAtIso: string, nowMs: number | null): string {
  if (nowMs === null) return '--d --h --m --s';
  const diff = Math.max(0, Date.parse(endsAtIso) - nowMs);
  if (diff <= 0) return 'Window Ended';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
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
    <main className="min-h-screen pb-16">
      <section className="bg-cobalt-studio text-white border-b border-[#1E3A8A]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FED7AA] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            Authoritative Inventory Allocation
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mt-2">
            Timed Studio Flash Sales
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#DBEAFE] max-w-2xl">
            Allocation caps and end timestamps below are verified directly at checkout. Once
            deal units sell out, items revert automatically to standard pricing.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {activeCampaigns.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-2xl p-12 text-center space-y-3">
            <h2 className="font-display text-2xl font-semibold">No flash drops active right now</h2>
            <p className="text-sm text-[#52525B]">
              Check back soon or browse active promo codes and bundles on our Deals page.
            </p>
            <Link
              href="/deals"
              className="inline-flex items-center h-10 px-6 rounded-full bg-[#111113] text-white text-xs font-semibold"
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

            return (
              <section
                key={camp.id}
                className="bg-white border border-[#E5E1D8] rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#F3F1EC]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C2410C]">
                      {camp.type} CAMPAIGN ·{' '}
                      {camp.discountType === 'percentage'
                        ? `${camp.discountValue}% OFF`
                        : `₹${camp.discountValue} OFF`}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111113] mt-1">
                      {camp.name}
                    </h2>
                    <p className="text-sm text-[#52525B] mt-1">{camp.headline}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8]">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#52525B] flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        Ends In
                      </p>
                      <p className="font-mono text-sm font-semibold text-[#111113] tabular-nums mt-0.5">
                        {formatCountdown(camp.endsAt, nowMs)}
                      </p>
                    </div>
                    <div className="px-4 py-2.5 rounded-xl bg-[#FFF4ED] border border-[#FED7AA] min-w-[170px]">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#C2410C]">
                        <span>{remaining} units left</span>
                        <span className="font-mono">{pctClaimed}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full bg-[#C2410C]"
                          style={{ width: `${pctClaimed}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
