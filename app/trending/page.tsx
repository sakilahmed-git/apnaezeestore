'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function TrendingPage() {
  return (
    <CatalogView
      eyebrow="High Velocity"
      title="Trending Now"
      subtitle="Most popular pieces across India this week."
      bannerBg="#FFE8EC"
      initialCriteria={{ onlyTrending: true, sort: 'popular' }}
    />
  );
}
