'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ProductCard } from '@/src/components/storefront/ProductCard';

export default function CollectionDetailPage() {
  const params = useParams<{ slug: string }>();
  const { store } = useStore();
  const collection = store.collections.find((c) => c.slug === params.slug);

  if (!collection) {
    return (
      <main className="max-w-[1360px] mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#0B1936]">Collection not found</h1>
        <Link
          href="/collections"
          className="inline-flex items-center h-10 px-6 rounded-full bg-[#EA580C] text-white text-xs font-bold"
        >
          View All Collections
        </Link>
      </main>
    );
  }

  const products = store.products.filter(
    (p) => p.active && collection.productIds.includes(p.id)
  );

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section
        className="border-b border-[#F1E2D0]"
        style={{ backgroundColor: collection.paletteBg }}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-3.5">
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4E5B73] hover:text-[#EA580C]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Collections</span>
            </Link>
            <p
              className="text-[11px] font-extrabold uppercase tracking-widest"
              style={{ color: collection.paletteAccent }}
            >
              {collection.eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1936]">
              {collection.title}
            </h1>
            <p className="text-sm sm:text-base font-semibold text-[#0B1936]">{collection.subtitle}</p>
            <p className="text-xs sm:text-sm text-[#4E5B73] leading-relaxed">{collection.essay}</p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#F1E2D0] bg-[#FFF8F0]">
              <img
                src={collection.heroImageUrl}
                alt={collection.title}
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
            In This Collection ({products.length})
          </h2>
          <Link href="/shop" className="text-xs font-bold text-[#EA580C] hover:underline">
            Browse Full Store →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
}
