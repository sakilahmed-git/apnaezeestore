'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function CollectionsPage() {
  const { store } = useStore();
  const activeCollections = store.collections.filter((c) => c.active);

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#282C3F]">
            Collections
          </h1>
          <span className="font-mono text-[11px] font-bold text-[#282C3F] bg-[#F5F5F6] border border-[#EDEBED] px-2.5 py-1 rounded-md shrink-0">
            {activeCollections.length} edits
          </span>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-7 space-y-4 sm:space-y-6">
        {activeCollections.map((col, idx) => (
          <div
            key={col.id}
            className="rounded-xl border border-[#EDEBED] overflow-hidden bg-white grid grid-cols-1 lg:grid-cols-12"
          >
            <Link
              href={`/collections/${col.slug}`}
              className={`lg:col-span-7 aspect-[16/9] sm:aspect-[16/10] bg-[#F5F5F6] overflow-hidden block group ${
                idx % 2 === 1 ? 'lg:order-2' : ''
              }`}
            >
              <img
                src={col.heroImageUrl}
                alt={col.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </Link>
            <div className="lg:col-span-5 p-4 sm:p-8 flex flex-col justify-between bg-white">
              <div>
                <h2 className="font-display text-xl sm:text-3xl font-bold text-[#282C3F]">
                  {col.title}
                </h2>
                <p className="text-xs sm:text-sm font-medium text-[#535766] mt-1.5">{col.subtitle}</p>
              </div>

              <div className="pt-3.5 sm:pt-5 mt-3.5 sm:mt-5 border-t border-[#EDEBED] flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#535766] tabular-nums">
                  {col.productIds.length} pieces
                </span>
                <Link
                  href={`/collections/${col.slug}`}
                  className="btn-sheen inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors"
                >
                  <span>Explore Lookbook</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
