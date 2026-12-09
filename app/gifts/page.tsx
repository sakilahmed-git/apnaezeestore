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
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B1936] flex items-center gap-2">
                <Gift className="w-5 h-5 text-[#EA580C] shrink-0" aria-hidden="true" />
                <span>Curated Gifts</span>
              </h1>
              <span className="font-mono text-[11px] font-bold text-[#C2410C] bg-white/90 border border-[#FDBA74] px-2.5 py-0.5 rounded-full shrink-0">
                {giftProducts.length} picks
              </span>
            </div>

            {/* Interactive Gift Finder Controls (horizontal scroll on mobile) */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar sm:flex-wrap py-1 px-0.5 -mx-0.5">
                {(['all', 'For Her', 'For Him', 'For Home', 'For Creators'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRecipient(r)}
                    className={`h-8 px-3.5 rounded-full text-xs font-bold border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      recipient === r
                        ? 'bg-[#0B1936] text-white border-[#0B1936]'
                        : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
                    }`}
                  >
                    {r === 'all' ? 'All Recipients' : r}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar sm:flex-wrap py-1 px-0.5 -mx-0.5">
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
                    className={`h-7 px-3 rounded-full font-mono text-[11px] border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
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

          <div className="hidden lg:block lg:col-span-5">
            <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-[#F1E2D0]">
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

      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-7">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {giftProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
}
