'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function BrandsPage() {
  const { store, setIsPartnerModalOpen } = useStore();
  const activeBrands = store.brands.filter((b) => b.status === 'ACTIVE');

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-sunset-aura border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-11 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C]">
              Featured Houses &amp; Guilds
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1936] mt-1">
              {activeBrands.length} Partner Studios
            </h1>
            <p className="mt-1.5 text-sm text-[#4E5B73] max-w-xl">
              Explore signature houses across tailoring, footwear, consumer tech, ceramics, and skincare.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPartnerModalOpen(true)}
            className="btn-sheen h-11 px-6 rounded-full bg-[#0B1936] hover:bg-[#EA580C] text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
          >
            Apply as a Brand Partner
          </button>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeBrands.map((brand) => {
          const productCount = store.products.filter(
            (p) => p.active && p.brandId === brand.id
          ).length;

          return (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="group bg-white border border-[#F1E2D0] hover:border-[#EA580C] rounded-2xl p-6 flex flex-col justify-between transition-all shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider font-bold">
                  <span className="text-[#EA580C]">{brand.tier.replace('_', ' ')}</span>
                  <span className="inline-flex items-center gap-1 text-[#4E5B73]">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    {brand.origin}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0B1936] mt-2 group-hover:text-[#EA580C] transition-colors">
                  {brand.name}
                </h2>
                <p className="mt-1.5 text-sm font-semibold text-[#0B1936]">{brand.tagline}</p>
                <p className="mt-3 text-xs text-[#4E5B73] leading-relaxed line-clamp-3">
                  {brand.story}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F7EAD9] flex items-center justify-between text-xs font-bold">
                <span className="font-mono text-[#4E5B73] tabular-nums">
                  {productCount} product{productCount === 1 ? '' : 's'}
                </span>
                <span className="inline-flex items-center gap-1 text-[#0B1936] group-hover:text-[#EA580C]">
                  Visit Storefront
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
