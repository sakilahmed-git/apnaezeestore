'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function CollectionsPage() {
  const { store } = useStore();
  const activeCollections = store.collections.filter((c) => c.active);

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-hero-ambient border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C2410C]">
            Editorial Lookbooks
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#111113] mt-2">
            Story-Led Capsules &amp; Living Edits
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#52525B] max-w-2xl">
            Cross-category curations uniting apparel, acoustics, ceramics, and apothecary into
            cohesive environments.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {activeCollections.map((col, idx) => (
          <div
            key={col.id}
            className="rounded-2xl border border-[#E5E1D8] overflow-hidden bg-white grid grid-cols-1 lg:grid-cols-12"
          >
            <Link
              href={`/collections/${col.slug}`}
              className={`lg:col-span-7 aspect-[16/10] bg-[#F3F1EC] overflow-hidden block group ${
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
                  className="text-[11px] font-semibold uppercase tracking-widest"
                  style={{ color: col.paletteAccent }}
                >
                  {col.eyebrow}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#111113] mt-2">
                  {col.title}
                </h2>
                <p className="text-sm font-medium text-[#141416] mt-2">{col.subtitle}</p>
                <p className="text-xs text-[#52525B] mt-3 leading-relaxed">{col.essay}</p>
              </div>

              <div className="pt-6 mt-6 border-t border-black/10 flex items-center justify-between">
                <span className="font-mono text-xs text-[#52525B] tabular-nums">
                  {col.productIds.length} curated pieces
                </span>
                <Link
                  href={`/collections/${col.slug}`}
                  className="btn-sheen inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold hover:bg-[#27272A]"
                >
                  <span>Enter Lookbook</span>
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
