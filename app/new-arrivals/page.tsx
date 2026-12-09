'use client';

import React from 'react';
import { CatalogView } from '@/src/components/storefront/CatalogView';

export default function NewArrivalsPage() {
  return (
    <CatalogView
      eyebrow="Fresh Releases"
      title="New Arrivals"
      subtitle="Just landed across fashion, audio, workspace, and home."
      bannerBg="#FFF3E6"
      initialCriteria={{ onlyNew: true, sort: 'newest' }}
    />
  );
}
