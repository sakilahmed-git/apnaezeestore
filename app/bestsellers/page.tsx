'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function BestsellersPage() {
  return (
    <CatalogView
      eyebrow="Signature Icons"
      title="Bestsellers & Repeat Classics"
      subtitle="Our highest-rated perennial icons verified by hundreds of Indian households and studios."
      bannerBg="#ECFDF5"
      initialCriteria={{ onlyBestseller: true, sort: 'rating' }}
    />
  );
}
