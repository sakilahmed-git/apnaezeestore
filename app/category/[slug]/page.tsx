'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useStore } from '@/src/context/StoreContext';
import { CatalogView } from '@/src/components/storefront/CatalogView';
import type { DepartmentSlug } from '@/src/types/store';

export default function DepartmentDetailPage() {
  const params = useParams<{ slug: string }>();
  const { store } = useStore();
  const dept = store.departments.find((d) => d.slug === params.slug);

  if (!dept) {
    return (
      <main className="max-w-[1360px] mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#0F172A]">Department not found</h1>
        <p className="text-sm text-[#64748B]">
          Browse all seven curated departments in our directory.
        </p>
        <Link
          href="/categories"
          className="inline-flex items-center h-10 px-6 rounded-xl bg-[#EA580C] text-white text-xs font-bold"
        >
          Back to Categories
        </Link>
      </main>
    );
  }

  return (
    <CatalogView
      title={dept.name}
      lockDepartment={dept.slug as DepartmentSlug}
      showQuickDeptTabs={false}
    />
  );
}
