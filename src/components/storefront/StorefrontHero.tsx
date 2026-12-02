'use client';

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_CAMPAIGN_IMAGE } from '../../data/seed';

interface StorefrontHeroProps {
  onExploreCollection: () => void;
  onViewOffers: () => void;
  activeOffersCount: number;
}

export function StorefrontHero({
  onExploreCollection,
  onViewOffers,
  activeOffersCount,
}: StorefrontHeroProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Editorial Copy Column */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#E3E3DE] rounded-2xl p-6 md:p-10">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#575652]">
              Winter Architectural Edition
            </p>
            <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-[1.1] tracking-tight text-[#111110] text-balance">
              Objects built for quiet focus and enduring utility.
            </h1>
            <p className="mt-5 text-[15px] md:text-base leading-relaxed text-[#575652] max-w-[44ch]">
              Precision audio instruments, volcanic stoneware, and machined workspace hardware—backed by live warehouse dispatch and direct atelier support.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#ECECE7] flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreCollection}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-[#1D4ED8] text-white text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#1E40AF] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onViewOffers}
              className="inline-flex items-center px-4 py-3 min-h-[44px] rounded-xl border border-[#D8D8D2] text-[#111110] text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#F3F3EF] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              Seasonal Offers ({activeOffersCount})
            </button>
          </div>
        </div>

        {/* Flagship Visual Column */}
        <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#E3E3DE] bg-[#E8E8E3] aspect-[16/10] lg:aspect-auto lg:min-h-[440px]">
          {!imgFailed ? (
            <img
              src={HERO_CAMPAIGN_IMAGE}
              alt="ApnaEzeeStore curated objects on limestone plinth"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 bg-[#EAEAE4] text-[#575652] text-sm">
              ApnaEzeeStore Flagship Collection
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 p-5 md:p-7 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex flex-wrap items-end justify-between gap-4">
            <div className="text-white">
              <p className="text-xs font-medium text-white/80">
                Flagship Drop · Free Express Delivery Over $150
              </p>
              <p className="mt-1 font-display text-lg md:text-xl font-medium">
                Auralis M1, Solis Lamp &amp; Kuro Carafe
              </p>
            </div>
            <span className="font-mono text-xs text-white/90 tabular-nums">
              Use code EZEE15 at checkout
            </span>
          </div>
        </div>
      </div>

      {/* 4-column store trust strip placed full-width below hero split */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          { label: 'Dispatch Cadence', value: 'Same-Day Under 4 PM' },
          { label: 'Payment Flexibility', value: 'Card & Cash on Delivery' },
          { label: 'Coverage Guarantee', value: '2 to 5-Year Warranty' },
          { label: 'Return Window', value: '30-Day Hassle-Free' },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white border border-[#E3E3DE] rounded-xl px-4 py-3.5"
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#6E6D68]">
              {item.label}
            </p>
            <p className="mt-1 text-sm font-semibold text-[#111110]">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
