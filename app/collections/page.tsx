'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function CollectionsPage() {
  const { store } = useStore();
  const activeCollections = store.collections.filter((c) => c.active);

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-sunset-aura border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C]">
            Curated Lookbooks
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1936] mt-1">
            Featured Collections
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#4E5B73] max-w-xl">
            Seasonal edits pairing tailored fashion, audio craftsmanship, and warm living essentials.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {activeCollections.map((col, idx) => (
          <div
            key={col.id}
            className="rounded-2xl border border-[#F1E2D0] overflow-hidden bg-white grid grid-cols-1 lg:grid-cols-12 shadow-xs"
          >
            <Link
              href={`/collections/${col.slug}`}
              className={`lg:col-span-7 aspect-[16/10] bg-[#FFF8F0] overflow-hidden block group ${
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
            <div
              className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between"
              style={{ backgroundColor: col.paletteBg }}
            >
              <div>
                <p
                  className="text-[11px] font-extrabold uppercase tracking-widest"
                  style={{ color: col.paletteAccent }}
                >
                  {col.eyebrow}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1936] mt-2">
                  {col.title}
                </h2>
                <p className="text-sm font-semibold text-[#0B1936] mt-2">{col.subtitle}</p>
                <p className="text-xs text-[#4E5B73] mt-3 leading-relaxed">{col.essay}</p>
              </div>

              <div className="pt-6 mt-6 border-t border-black/10 flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#4E5B73] tabular-nums">
                  {col.productIds.length} pieces
                </span>
                <Link
                  href={`/collections/${col.slug}`}
                  className="btn-sheen inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#0B1936] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors"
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
