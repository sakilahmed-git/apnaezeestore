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
    <main className="min-h-screen pb-16">
      <section className="bg-[#FEF9EC] border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B45309] flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5" aria-hidden="true" />
              Gifting Concierge
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#111113]">
              Thoughtful Objects, Wrapped to Keep
            </h1>
            <p className="text-sm sm:text-base text-[#52525B] max-w-xl">
              Select recipient and INR budget below. Every gifting order supports complimentary
              cotton-paper gift messages at checkout.
            </p>

            {/* Interactive Gift Finder Controls */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap gap-2">
                {(['all', 'For Her', 'For Him', 'For Home', 'For Creators'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRecipient(r)}
                    className={`h-9 px-4 rounded-lg text-xs font-semibold border cursor-pointer ${
                      recipient === r
                        ? 'bg-[#111113] text-white border-[#111113]'
                        : 'bg-white text-[#141416] border-[#E5E1D8]'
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
                    className={`h-8 px-3 rounded-lg font-mono text-xs border cursor-pointer ${
                      budget === b.id
                        ? 'bg-[#FFF4ED] text-[#C2410C] border-[#FED7AA] font-semibold'
                        : 'bg-white text-[#52525B] border-[#E5E1D8]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#E5E1D8]">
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

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-semibold text-[#111113]">
            Curated Gift Recommendations ({giftProducts.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {giftProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
}
