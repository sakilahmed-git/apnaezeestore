'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function CategoriesPage() {
  const { store } = useStore();

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#282C3F]">
              Shop by Category
            </h1>
            <p className="mt-0.5 text-xs text-[#535766] hidden sm:block">
              Apparel, footwear, audio, workspace, home, and skincare.
            </p>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#282C3F] bg-[#F5F5F6] border border-[#EDEBED] px-2.5 py-1 rounded-md shrink-0">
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
              className="rounded-xl border border-[#EDEBED] bg-white overflow-hidden flex flex-col hover:border-[#EA580C] transition-colors"
            >
              <Link
                href={`/category/${dept.slug}`}
                className="aspect-[16/10] w-full overflow-hidden bg-[#F5F5F6] block group"
              >
                <img
                  src={dept.heroImageUrl}
                  alt={dept.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#EA580C] truncate">
                      {dept.category}
                    </span>
                    <span className="font-mono text-[10.5px] font-semibold text-[#535766] tabular-nums shrink-0">
                      {itemCount}
                    </span>
                  </div>
                  <Link
                    href={`/category/${dept.slug}`}
                    className="block mt-1 font-display text-sm sm:text-xl font-bold text-[#282C3F] hover:text-[#EA580C] transition-colors leading-tight"
                  >
                    {dept.name}
                  </Link>
                  <p className="mt-1 text-xs text-[#535766] leading-relaxed hidden sm:block line-clamp-2">
                    {dept.description}
                  </p>
                </div>

                <div className="mt-2.5 sm:mt-4 pt-2.5 sm:pt-3 border-t border-[#EDEBED] flex items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar sm:flex-wrap py-1 px-0.5 -mx-0.5">
                  {dept.subcategories.map((sub) => {
                    const subSlug = sub
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '');
                    return (
                      <Link
                        key={sub}
                        href={`/category/${dept.slug}/${subSlug}`}
                        className="px-2.5 py-0.5 rounded-md bg-[#F5F5F6] border border-[#EDEBED] hover:border-[#EA580C] text-[10.5px] sm:text-xs font-semibold text-[#282C3F] whitespace-nowrap shrink-0"
                      >
                        {sub}
                      </Link>
                    );
                  })}
                  <Link
                    href={`/category/${dept.slug}`}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-[#282C3F] hover:text-[#EA580C] py-0.5 whitespace-nowrap shrink-0"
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
