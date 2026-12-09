'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CatalogView } from '@/src/components/storefront/CatalogView';
import type { OccasionKey } from '@/src/types/store';

function ShopInner() {
  const params = useSearchParams();
  const occasionParam = params.get('occasion') as OccasionKey | null;
  const q = params.get('q') ?? '';

  return (
    <CatalogView
      eyebrow="Complete Catalogue"
      title="The ApnaEzee Bazaar"
      subtitle="Every architectural object, tailored garment, acoustic instrument, and botanical piece across 7 curated departments."
      initialCriteria={{
        query: q,
        occasion: occasionParam ?? 'all',
      }}
    />
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFBF5]" />}>
      <ShopInner />
    </Suspense>
  );
}
