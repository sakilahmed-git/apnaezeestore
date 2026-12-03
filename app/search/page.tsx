'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CatalogView } from '@/src/components/storefront/CatalogView';

function SearchPageInner() {
  const params = useSearchParams();
  const q = params.get('q') ?? '';

  return (
    <CatalogView
      eyebrow="Search Results"
      title={q ? `Results for "${q}"` : 'Search the Catalogue'}
      subtitle="Filter results by department, price in INR, brand studio, colour, size, or savings."
      bannerBg="#FAF9F6"
      initialCriteria={{ query: q }}
    />
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
      <SearchPageInner />
    </Suspense>
  );
}
