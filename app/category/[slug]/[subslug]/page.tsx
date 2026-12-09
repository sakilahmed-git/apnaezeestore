'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useStore } from '@/src/context/StoreContext';
import { CatalogView } from '@/src/components/storefront/CatalogView';
import type { DepartmentSlug } from '@/src/types/store';

function toSlug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function SubcategoryDetailPage() {
  const params = useParams<{ slug: string; subslug: string }>();
  const { store } = useStore();
  const dept = store.departments.find((d) => d.slug === params.slug);
  const subName =
    dept?.subcategories.find((s) => toSlug(s) === params.subslug) ??
    params.subslug.replace(/-/g, ' ');

  if (!dept) {
    return (
      <main className="max-w-[1360px] mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#0B1936]">Subcategory not found</h1>
        <Link
          href="/categories"
          className="inline-flex items-center h-10 px-6 rounded-full bg-[#EA580C] text-white text-xs font-bold"
        >
          View All Categories
        </Link>
      </main>
    );
  }

  return (
    <CatalogView
      eyebrow={`${dept.name} · Subcategory`}
      title={subName}
      subtitle={dept.tagline}
      bannerBg={dept.paletteBg}
      lockDepartment={dept.slug as DepartmentSlug}
      initialCriteria={{ subcategory: subName }}
      showQuickDeptTabs={false}
    />
  );
}
