'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function BrandsPage() {
  const { store, setIsPartnerModalOpen } = useStore();
  const activeBrands = store.brands.filter((b) => b.status === 'ACTIVE');

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-[#EFF4FF] border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D4ED8]">
              Verified Houses &amp; Guilds
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#111113] mt-2">
              {activeBrands.length} Partner &amp; In-House Studios
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#52525B] max-w-2xl">
              Every brand on ApnaEzeeStore undergoes quality, warranty, and material provenance
              verification before onboarding.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPartnerModalOpen(true)}
            className="btn-sheen h-11 px-6 rounded-full bg-[#111113] text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Apply as a Brand Partner
          </button>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeBrands.map((brand) => {
          const productCount = store.products.filter(
            (p) => p.active && p.brandId === brand.id
          ).length;

          return (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="group bg-white border border-[#E5E1D8] hover:border-[#111113] rounded-2xl p-6 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider font-semibold">
                  <span className="text-[#1D4ED8]">{brand.tier.replace('_', ' ')}</span>
                  <span className="inline-flex items-center gap-1 text-[#52525B]">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    {brand.origin}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#111113] mt-2 group-hover:text-[#1D4ED8] transition-colors">
                  {brand.name}
                </h2>
                <p className="mt-1.5 text-sm font-medium text-[#141416]">{brand.tagline}</p>
                <p className="mt-3 text-xs text-[#52525B] leading-relaxed line-clamp-3">
                  {brand.story}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F3F1EC] flex items-center justify-between text-xs font-semibold">
                <span className="font-mono text-[#52525B] tabular-nums">
                  {productCount} active piece{productCount === 1 ? '' : 's'}
                </span>
                <span className="inline-flex items-center gap-1 text-[#111113] group-hover:text-[#1D4ED8]">
                  Visit House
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
