'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function CategoriesPage() {
  const { store } = useStore();

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-sunset-aura border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1936]">
              Shop by Department
            </h1>
            <p className="mt-0.5 text-xs text-[#4E5B73] hidden sm:block">
              Seven curated departments across fashion, footwear, audio, workspace, and living.
            </p>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#C2410C] bg-white/90 border border-[#FDBA74] px-2.5 py-1 rounded-full shrink-0">
            {store.departments.length} Depts
          </span>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-7 grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
        {store.departments.map((dept) => {
          const itemCount = store.products.filter(
            (p) => p.active && p.departmentSlug === dept.slug
          ).length;

          return (
            <div
              key={dept.slug}
              className="rounded-xl sm:rounded-2xl border border-[#F1E2D0] bg-white overflow-hidden flex flex-col shadow-xs hover:border-[#F97316] transition-colors"
            >
              <Link
                href={`/category/${dept.slug}`}
                className="aspect-[16/10] w-full overflow-hidden bg-[#FFF8F0] block group"
              >
                <img
                  src={dept.heroImageUrl}
                  alt={dept.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between" style={{ backgroundColor: dept.paletteBg }}>
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider truncate"
                      style={{ color: dept.paletteAccent }}
                    >
                      {dept.category}
                    </span>
                    <span className="font-mono text-[10.5px] font-semibold text-[#4E5B73] tabular-nums shrink-0">
                      {itemCount}
                    </span>
                  </div>
                  <Link
                    href={`/category/${dept.slug}`}
                    className="block mt-1 font-display text-sm sm:text-xl font-bold text-[#0B1936] hover:text-[#EA580C] transition-colors leading-tight"
                  >
                    {dept.name}
                  </Link>
                  <p className="mt-1 text-xs text-[#4E5B73] leading-relaxed hidden sm:block line-clamp-2">
                    {dept.description}
                  </p>
                </div>

                <div className="mt-2.5 sm:mt-4 pt-2.5 sm:pt-3 border-t border-black/10 flex items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar sm:flex-wrap py-1 px-0.5 -mx-0.5">
                  {dept.subcategories.map((sub) => {
                    const subSlug = sub
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '');
                    return (
                      <Link
                        key={sub}
                        href={`/category/${dept.slug}/${subSlug}`}
                        className="px-2.5 py-0.5 rounded-full bg-white/95 border border-[#F1E2D0] hover:border-[#EA580C] text-[10.5px] sm:text-xs font-semibold text-[#0B1936] whitespace-nowrap shrink-0"
                      >
                        {sub}
                      </Link>
                    );
                  })}
                  <Link
                    href={`/category/${dept.slug}`}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-[#0B1936] hover:text-[#EA580C] py-0.5 whitespace-nowrap shrink-0"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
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
