'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function BestsellersPage() {
  return (
    <CatalogView
      eyebrow="Signature Icons"
      title="Bestsellers"
      subtitle="Highest-rated customer favorites across every department."
      bannerBg="#FEF9C3"
      initialCriteria={{ onlyBestseller: true, sort: 'rating' }}
    />
  );
}
