'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useStore } from '@/src/context/StoreContext';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function BrandStorefrontPage() {
  const params = useParams<{ slug: string }>();
  const { store } = useStore();
  const brand = store.brands.find((b) => b.slug === params.slug);

  if (!brand) {
    return (
      <main className="max-w-[1360px] mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#0B1936]">Brand house not found</h1>
        <Link
          href="/brands"
          className="inline-flex items-center h-10 px-6 rounded-full bg-[#EA580C] text-white text-xs font-bold"
        >
          View All Brands
        </Link>
      </main>
    );
  }

  return (
    <CatalogView
      eyebrow={`${brand.tier.replace('_', ' ')} · ${brand.origin}`}
      title={brand.name}
      subtitle={brand.tagline}
      lockBrandId={brand.id}
    />
  );
}
