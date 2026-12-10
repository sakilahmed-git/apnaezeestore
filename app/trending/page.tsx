'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function TrendingPage() {
  return (
    <CatalogView
      title="Trending Now"
      initialCriteria={{ onlyTrending: true, sort: 'popular' }}
    />
  );
}
