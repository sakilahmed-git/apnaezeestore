'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function BrandsPage() {
  const { store, setIsPartnerModalOpen } = useStore();
  const activeBrands = store.brands.filter((b) => b.status === 'ACTIVE');

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#282C3F]">
              {activeBrands.length} Partner Brands
            </h1>
            <p className="mt-1 text-sm text-[#535766] max-w-xl">
              Apparel, footwear, tech, home ceramics, and skincare studios.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPartnerModalOpen(true)}
            className="btn-sheen h-10 px-5 rounded-lg bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
          >
            Apply as a Brand Partner
          </button>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeBrands.map((brand) => {
          const productCount = store.products.filter(
            (p) => p.active && p.brandId === brand.id
          ).length;

          return (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="group bg-white border border-[#EDEBED] hover:border-[#EA580C] rounded-xl p-5 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider font-bold">
                  <span className="text-[#EA580C]">{brand.tier.replace('_', ' ')}</span>
                  <span className="inline-flex items-center gap-1 text-[#535766]">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    {brand.origin}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#282C3F] mt-2 group-hover:text-[#EA580C] transition-colors">
                  {brand.name}
                </h2>
                <p className="mt-1 text-sm font-semibold text-[#282C3F]">{brand.tagline}</p>
                <p className="mt-2.5 text-xs text-[#535766] leading-relaxed line-clamp-2">
                  {brand.story}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#EDEBED] flex items-center justify-between text-xs font-bold">
                <span className="font-mono text-[#535766] tabular-nums">
                  {productCount} product{productCount === 1 ? '' : 's'}
                </span>
                <span className="inline-flex items-center gap-1 text-[#282C3F] group-hover:text-[#EA580C]">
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
