'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function TrendingPage() {
  return (
    <CatalogView
      eyebrow="High Velocity"
      title="Trending Across India"
      subtitle="Most added, shared, and rated pieces across Bengaluru, Mumbai, New Delhi, and Pune this week."
      bannerBg="#EFF4FF"
      initialCriteria={{ onlyTrending: true, sort: 'popular' }}
    />
  );
}
