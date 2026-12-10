'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CatalogView } from '@/src/components/storefront/CatalogView';

function SearchPageInner() {
  const params = useSearchParams();
  const q = params.get('q') ?? '';

  return (
    <CatalogView
      title={q ? `Results for "${q}"` : 'All Products'}
      initialCriteria={{ query: q }}
    />
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <SearchPageInner />
    </Suspense>
  );
}
