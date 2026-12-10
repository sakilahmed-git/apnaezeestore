'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function NewArrivalsPage() {
  return (
    <CatalogView
      title="New Arrivals"
      initialCriteria={{ onlyNew: true, sort: 'newest' }}
    />
  );
}
