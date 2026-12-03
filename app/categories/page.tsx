'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function CategoriesPage() {
  const { store } = useStore();

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-[#F3F1EC] border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D4ED8]">
            Store Directory
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#111113] mt-2">
            Seven Departments, Zero Noise
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#52525B] max-w-2xl">
            Navigate directly by craft discipline and subcategory—from Jaipur silk-linen tailoring
            to CNC-milled desktop instruments.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {store.departments.map((dept) => {
          const itemCount = store.products.filter(
            (p) => p.active && p.departmentSlug === dept.slug
          ).length;

          return (
            <div
              key={dept.slug}
              className="rounded-2xl border border-[#E5E1D8] bg-white overflow-hidden flex flex-col"
            >
              <Link
                href={`/category/${dept.slug}`}
                className="aspect-[16/10] w-full overflow-hidden bg-[#F3F1EC] block group"
              >
                <img
                  src={dept.heroImageUrl}
                  alt={dept.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <div className="p-6 flex-1 flex flex-col justify-between" style={{ backgroundColor: dept.paletteBg }}>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-semibold uppercase tracking-widest"
                      style={{ color: dept.paletteAccent }}
                    >
                      {dept.category}
                    </span>
                    <span className="font-mono text-xs text-[#52525B] tabular-nums">
                      {itemCount} piece{itemCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <Link
                    href={`/category/${dept.slug}`}
                    className="block mt-1.5 font-display text-2xl font-semibold text-[#111113] hover:text-[#1D4ED8]"
                  >
                    {dept.name}
                  </Link>
                  <p className="mt-1.5 text-xs text-[#52525B] leading-relaxed">
                    {dept.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-black/10 flex flex-wrap gap-2">
                  {dept.subcategories.map((sub) => {
                    const subSlug = sub
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '');
                    return (
                      <Link
                        key={sub}
                        href={`/category/${dept.slug}/${subSlug}`}
                        className="px-3 py-1 rounded-lg bg-white/90 border border-[#E5E1D8] hover:border-[#111113] text-xs font-medium text-[#141416]"
                      >
                        {sub}
                      </Link>
                    );
                  })}
                  <Link
                    href={`/category/${dept.slug}`}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#111113] hover:text-[#1D4ED8] py-1"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
