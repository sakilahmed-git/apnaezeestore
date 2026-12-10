'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function BestsellersPage() {
  return (
    <CatalogView
      title="Bestsellers"
      initialCriteria={{ onlyBestseller: true, sort: 'rating' }}
    />
  );
}
