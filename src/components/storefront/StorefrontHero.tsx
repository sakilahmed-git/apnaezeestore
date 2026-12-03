'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ShieldCheck, Truck, Undo2, Sparkles } from 'lucide-react';
import type { Campaign, Product } from '../../types/store';
import { HERO_CAMPAIGN_IMAGE } from '../../data/seed';
import { formatCurrency, getCampaignAdjustedPrice } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface StorefrontHeroProps {
  onExploreCollection: () => void;
  onViewOffers: () => void;
  onInspectProduct: (product: Product) => void;
  activeOffersCount: number;
  activeCampaign: Campaign | null;
  activeBrandsCount: number;
  products: Product[];
}

export function StorefrontHero({
  onExploreCollection,
  onViewOffers,
  onInspectProduct,
  activeOffersCount,
  activeCampaign,
  activeBrandsCount,
  products,
}: StorefrontHeroProps) {
  const [heroLoaded, setHeroLoaded] = useState(false);

  const featuredSpotlight = useMemo(() => {
    const campaignIds = activeCampaign?.productIds ?? [];
    const active = products.filter((p) => p.active);
    const priority = active.filter((p) => campaignIds.includes(p.id));
    const others = active.filter((p) => !campaignIds.includes(p.id) && p.featured);
    return [...priority, ...others].slice(0, 3);
  }, [products, activeCampaign]);

  return (
    <section className="bg-white border-b border-[#E6E4DD]">
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-8 md:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Clean Editorial Merchandising Story */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between bg-[#F8F7F4] border border-[#E6E4DD] rounded-2xl p-6 md:p-9"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B45309]">
                {activeCampaign ? activeCampaign.name : 'Flagship Seasonal Edit'}
              </p>

              <h1 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.08] tracking-tight text-[#111111] text-balance">
                Thoughtful objects for everyday rituals.
              </h1>

              <p className="mt-4 text-[15px] leading-relaxed text-[#52525B] max-w-[42ch]">
                {activeCampaign
                  ? `${activeCampaign.headline} across ${activeBrandsCount} vetted independent design houses.`
                  : `Acoustic instruments, volcanic stoneware, and machined workspace hardware across ${activeBrandsCount} independent design studios.`}
              </p>

              {/* Primary Shopping Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onExploreCollection}
                  className="btn-sheen inline-flex items-center gap-2 px-6 h-[46px] rounded-full bg-[#111111] text-white text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#27272A] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onViewOffers}
                  className="inline-flex items-center px-5 h-[46px] rounded-full bg-white border border-[#D4D2CA] text-[#111111] text-sm font-medium whitespace-nowrap shrink-0 hover:border-[#111111] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                >
                  Sets &amp; Offers ({activeOffersCount})
                </button>
              </div>
            </div>

            {/* Direct First-Fold Product Picks (Instant Merchandising Access) */}
            <div className="mt-8 pt-6 border-t border-[#E6E4DD]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717A]">
                  In the Lookbook
                </span>
                <button
                  type="button"
                  onClick={onExploreCollection}
                  className="text-xs font-medium text-[#111111] hover:underline cursor-pointer"
                >
                  View all →
                </button>
              </div>

              <div className="space-y-2">
                {featuredSpotlight.map((item) => {
                  const isCampaignItem =
                    activeCampaign && activeCampaign.productIds.includes(item.id);
                  const effectivePrice = isCampaignItem
                    ? getCampaignAdjustedPrice(item.price, activeCampaign)
                    : item.price;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onInspectProduct(item)}
                      className="w-full flex items-center gap-3 p-2 rounded-xl bg-white border border-[#E6E4DD] hover:border-[#111111]/40 transition-colors text-left cursor-pointer group"
                    >
                      <div className="w-14 h-11 rounded-lg overflow-hidden shrink-0 bg-[#F4F3EF]">
                        <ProductVisual
                          product={item}
                          zoomOnHover={false}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#111111] truncate group-hover:text-[#1D4ED8] transition-colors">
                          {item.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 font-mono text-[11px] tabular-nums">
                          <span className="font-semibold text-[#111111]">
                            {formatCurrency(effectivePrice)}
                          </span>
                          {isCampaignItem && (
                            <>
                              <span className="text-[#71717A] line-through">
                                {formatCurrency(item.price)}
                              </span>
                              <span className="text-[#B45309] font-sans font-semibold">
                                -{activeCampaign.discountValue}%
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <ArrowUpRight
                        className="w-4 h-4 text-[#71717A] group-hover:text-[#111111] shrink-0 mr-1 transition-colors"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right Column: Bright Sunlit Gallery Campaign Photography */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#E6E4DD] bg-[#F4F3EF] min-h-[380px] sm:min-h-[460px] lg:min-h-[540px]"
          >
            {!heroLoaded && (
              <div className="absolute inset-0 skeleton-shimmer" aria-hidden="true" />
            )}
            <img
              src={HERO_CAMPAIGN_IMAGE}
              alt="ApnaEzeeStore sunlit limestone gallery showcasing Auralis headphones, Solis cantilever lamp, and Kuro stoneware carafe"
              referrerPolicy="no-referrer"
              onLoad={() => setHeroLoaded(true)}
              className={`w-full h-full object-cover transition-opacity duration-500 ${
                heroLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Floating Editorial Lookbook Card (Light Glass) */}
            <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 bg-white/92 backdrop-blur-md border border-[#E6E4DD] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.14)]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B45309]">
                  Seasonal Store Privilege
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                  Use code <span className="font-mono">EZEE15</span> for 15% off orders over $150
                </p>
              </div>
              <button
                type="button"
                onClick={onViewOffers}
                className="inline-flex items-center gap-1.5 px-4 h-[38px] rounded-full bg-[#111111] text-white text-xs font-semibold hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View Privileges</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Clean Unboxed Retail Assurance Strip */}
        <div className="mt-7 pt-6 border-t border-[#E6E4DD] grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-[#52525B]">
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[#111111]">Free Express Delivery</strong> over $150
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[#111111]">Card &amp; Cash on Delivery</strong> supported
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Undo2 className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[#111111]">30-Day Returns</strong> on every order
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-[#111111]">{activeBrandsCount} Vetted Studios</strong> · 2–5 yr warranty
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
