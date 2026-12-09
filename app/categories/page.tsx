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
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C]">
            Store Directory
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1936] mt-1">
            Shop by Department
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#4E5B73] max-w-xl">
            Explore seven curated departments across fashion, footwear, audio, workspace, and living.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {store.departments.map((dept) => {
          const itemCount = store.products.filter(
            (p) => p.active && p.departmentSlug === dept.slug
          ).length;

          return (
            <div
              key={dept.slug}
              className="rounded-2xl border border-[#F1E2D0] bg-white overflow-hidden flex flex-col shadow-xs hover:border-[#F97316] transition-colors"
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
              <div className="p-6 flex-1 flex flex-col justify-between" style={{ backgroundColor: dept.paletteBg }}>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-extrabold uppercase tracking-widest"
                      style={{ color: dept.paletteAccent }}
                    >
                      {dept.category}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#4E5B73] tabular-nums">
                      {itemCount} item{itemCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <Link
                    href={`/category/${dept.slug}`}
                    className="block mt-1.5 font-display text-2xl font-bold text-[#0B1936] hover:text-[#EA580C] transition-colors"
                  >
                    {dept.name}
                  </Link>
                  <p className="mt-1.5 text-xs text-[#4E5B73] leading-relaxed">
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
                        className="px-3 py-1 rounded-full bg-white/95 border border-[#F1E2D0] hover:border-[#EA580C] text-xs font-semibold text-[#0B1936]"
                      >
                        {sub}
                      </Link>
                    );
                  })}
                  <Link
                    href={`/category/${dept.slug}`}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-[#0B1936] hover:text-[#EA580C] py-1"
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
