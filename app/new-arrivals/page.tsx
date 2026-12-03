'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function NewArrivalsPage() {
  return (
    <CatalogView
      eyebrow="Fresh Releases"
      title="New Arrivals"
      subtitle="Just landed across Jaipur handloom tailoring, calfskin footwear, beryllium acoustics, and Kannauj botanicals."
      bannerBg="#FFF4ED"
      initialCriteria={{ onlyNew: true, sort: 'newest' }}
    />
  );
}
