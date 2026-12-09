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
      title="Shop All"
      initialCriteria={{
        query: q,
        occasion: occasionParam ?? 'all',
      }}
    />
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<CatalogView title="Shop All" />}>
      <ShopInner />
    </Suspense>
  );
}
