'use client';

import React, { useMemo, useState } from 'react';
import { Gift } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { getProductDisplayPricing } from '@/src/lib/pricing';
import { ProductCard } from '@/src/components/storefront/ProductCard';

type RecipientFilter = 'all' | 'For Her' | 'For Him' | 'For Home' | 'For Creators';
type BudgetFilter = 'all' | 'under-4000' | '4000-10000' | '10000-plus';

export default function GiftsPage() {
  const { store } = useStore();
  const [recipient, setRecipient] = useState<RecipientFilter>('all');
  const [budget, setBudget] = useState<BudgetFilter>('all');

  const giftProducts = useMemo(() => {
    return store.products.filter((p) => {
      if (!p.active || !p.giftable) return false;
      if (recipient !== 'all' && !(p.giftRecipients ?? []).includes(recipient)) {
        return false;
      }
      const price = getProductDisplayPricing(p, 0, store.campaigns).effectiveUnitPrice;
      if (budget === 'under-4000' && price >= 4000) return false;
      if (budget === '4000-10000' && (price < 4000 || price > 10000)) return false;
      if (budget === '10000-plus' && price <= 10000) return false;
      return true;
    });
  }, [budget, recipient, store.campaigns, store.products]);

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-sunshine-deals border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C] flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5" aria-hidden="true" />
              Gifting Edit
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0B1936]">
              Curated Gifts for Every Occasion
            </h1>
            <p className="text-sm text-[#4E5B73] max-w-xl">
              Filter by recipient and budget below. Complimentary gift notes included at checkout.
            </p>

            {/* Interactive Gift Finder Controls */}
            <div className="pt-1 space-y-3">
              <div className="flex flex-wrap gap-2">
                {(['all', 'For Her', 'For Him', 'For Home', 'For Creators'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRecipient(r)}
                    className={`h-9 px-4 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                      recipient === r
                        ? 'bg-[#0B1936] text-white border-[#0B1936]'
                        : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
                    }`}
                  >
                    {r === 'all' ? 'All Recipients' : r}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: 'Any Budget' },
                    { id: 'under-4000', label: 'Under ₹4,000' },
                    { id: '4000-10000', label: '₹4,000 – ₹10,000' },
                    { id: '10000-plus', label: 'Above ₹10,000' },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBudget(b.id)}
                    className={`h-8 px-3.5 rounded-full font-mono text-xs border cursor-pointer transition-colors ${
                      budget === b.id
                        ? 'bg-[#EA580C] text-white border-[#EA580C] font-bold'
                        : 'bg-white text-[#4E5B73] border-[#F1E2D0] hover:border-[#EA580C]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#F1E2D0]">
              <img
                src="/src/assets/images/collection_gift_atelier_1796320652089.jpg"
                alt="Curated Gifting Atelier"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-9">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold text-[#0B1936]">
            Gift Picks ({giftProducts.length})
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {giftProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
}
