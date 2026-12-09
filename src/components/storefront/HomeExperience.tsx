'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gift,
  LayoutGrid,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  calculateBundleSubtotal,
  formatCountdownParts,
  formatINR,
  getProductDisplayPricing,
} from '../../lib/pricing';
import { buildRotatingPromos } from '../../lib/offers';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

type AudienceTab = 'all' | 'men' | 'women' | 'tech' | 'living';
type QuickDiscoveryTab = 'deals' | 'trending' | 'under5k' | 'express' | 'bestsellers' | 'all';

const AUDIENCE_TABS: Array<{ id: AudienceTab; label: string }> = [
  { id: 'all', label: 'ALL' },
  { id: 'men', label: 'MEN' },
  { id: 'women', label: 'WOMEN' },
  { id: 'tech', label: 'TECH' },
  { id: 'living', label: 'LIVING' },
];

const QUICK_TABS: Array<{ id: QuickDiscoveryTab; label: string }> = [
  { id: 'deals', label: 'Top Deals' },
  { id: 'trending', label: 'Trending' },
  { id: 'under5k', label: 'Under ₹5,000' },
  { id: 'express', label: 'Express 48h' },
  { id: 'bestsellers', label: 'Bestsellers' },
  { id: 'all', label: 'All Items' },
];

const KEEP_SHOPPING_TILES: Array<{
  id: string;
  label: string;
  caption: string;
  tab: QuickDiscoveryTab;
  image: string;
  tint: string;
}> = [
  {
    id: 'for-you',
    label: 'FOR YOU',
    caption: 'Trending Now',
    tab: 'trending',
    image: '/src/assets/images/hero_flagship_atelier_1796229090053.jpg',
    tint: 'from-[#0B1936]/85 via-[#0B1936]/35 to-transparent',
  },
  {
    id: 'new-drops',
    label: 'NEW DROPS',
    caption: 'Fresh Releases',
    tab: 'all',
    image: '/src/assets/images/product_poplin_shirt_1796748484487.jpg',
    tint: 'from-[#9A3412]/85 via-[#EA580C]/35 to-transparent',
  },
  {
    id: 'price-crash',
    label: 'UNDER ₹5,000',
    caption: 'Smart Buys',
    tab: 'under5k',
    image: '/src/assets/images/product_brass_rollerball_1796318044923.jpg',
    tint: 'from-[#C2410C]/85 via-[#F97316]/30 to-transparent',
  },
  {
    id: 'min-off',
    label: 'MAX SAVINGS',
    caption: 'Top Markdowns',
    tab: 'deals',
    image: '/src/assets/images/product_monolith_audio_1796229089738.jpg',
    tint: 'from-[#9F1239]/85 via-[#FB7185]/35 to-transparent',
  },
  {
    id: 'bestsellers',
    label: 'BESTSELLERS',
    caption: 'Top Rated',
    tab: 'bestsellers',
    image: '/src/assets/images/product_chronograph_watch_1796229092090.jpg',
    tint: 'from-[#0B1936]/85 via-[#15284E]/35 to-transparent',
  },
];

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export function HomeExperience() {
  const { store, addBundleToBag, addToBag, deliveryPin, deliveryEtaLabel } = useStore();
  const slides = store.homepage.heroSlides;
  const [audienceTab, setAudienceTab] = useState<AudienceTab>('all');
  const [slideIdx, setSlideIdx] = useState(0);
  const [promoIdx, setPromoIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<QuickDiscoveryTab>('deals');
  const [nowMs, setNowMs] = useState<number | null>(null);
  const gridRef = useRef<HTMLElement>(null);

  const rotatingOffers = useMemo(
    () =>
      buildRotatingPromos(
        store.offers,
        store.campaigns,
        store.shippingConfig.freeShippingThresholdInr
      ),
    [store.campaigns, store.offers, store.shippingConfig.freeShippingThresholdInr]
  );

  const activeBannerOffer =
    rotatingOffers[promoIdx % Math.max(1, rotatingOffers.length)];

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setPromoIdx((prev) => prev + 1);
    }, 3800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (carouselPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [carouselPaused, slides.length]);

  const currentSlide = slides[slideIdx] ?? slides[0];
  const activeCampaign = store.campaigns.find((c) => c.published) ?? store.campaigns[0];
  const timer =
    activeCampaign && nowMs !== null
      ? formatCountdownParts(activeCampaign.endsAt, nowMs)
      : { days: 4, hours: 12, minutes: 30, seconds: 0, expired: false };

  const categoryTiles = useMemo(() => {
    const allDepts = store.departments;
    const filteredDepts =
      audienceTab === 'men'
        ? allDepts.filter((d) =>
            ['mens-fashion', 'footwear-carry', 'grooming-fragrance'].includes(d.slug)
          )
        : audienceTab === 'women'
          ? allDepts.filter((d) =>
              ['womens-fashion', 'footwear-carry', 'grooming-fragrance', 'home-living'].includes(d.slug)
            )
          : audienceTab === 'tech'
            ? allDepts.filter((d) =>
                ['audio-tech', 'workspace-stationery'].includes(d.slug)
              )
            : audienceTab === 'living'
              ? allDepts.filter((d) =>
                  ['home-living', 'workspace-stationery', 'grooming-fragrance'].includes(d.slug)
                )
              : allDepts;

    const tiles: Array<{ label: string; href: string; image: string; badge?: string }> = [
      {
        label: 'New',
        href: '/new-arrivals',
        image: '/src/assets/images/hero_flagship_atelier_1796229090053.jpg',
        badge: 'FRESH',
      },
      ...filteredDepts.map((d) => ({
        label: d.name.split('&')[0].replace(/Fashion|Apparel/gi, '').trim(),
        href: `/category/${d.slug}`,
        image: d.heroImageUrl,
      })),
      {
        label: 'Flash',
        href: '/flash-sales',
        image: '/src/assets/images/product_chronograph_watch_1796229092090.jpg',
        badge: 'HOT',
      },
      {
        label: 'Gifts',
        href: '/gifts',
        image: '/src/assets/images/collection_gift_atelier_1796320652089.jpg',
      },
      {
        label: 'Brands',
        href: '/brands',
        image: '/src/assets/images/fashion_mens_overshirt_1796320650026.jpg',
      },
    ];
    return tiles;
  }, [audienceTab, store.departments]);

  const flashDeals = useMemo(() => {
    const campaignIds = activeCampaign?.productIds ?? [];
    const matched = store.products.filter((p) => p.active && campaignIds.includes(p.id));
    if (matched.length >= 2) return matched.slice(0, 2);
    return store.products
      .filter((p) => p.active && ((p.compareAtPrice ?? 0) > p.price || Boolean(p.trending)))
      .slice(0, 2);
  }, [activeCampaign, store.products]);

  const offerShowcaseCards = useMemo(() => {
    return [...store.products]
      .filter((p) => p.active)
      .sort((a, b) => {
        const da = getProductDisplayPricing(a, 0, store.campaigns).discountPercent;
        const db = getProductDisplayPricing(b, 0, store.campaigns).discountPercent;
        return db - da;
      })
      .slice(0, 6);
  }, [store.campaigns, store.products]);

  const tabProducts = useMemo(() => {
    let active = store.products.filter((p) => p.active);
    if (audienceTab === 'men') {
      active = active.filter((p) => ['Men', 'Footwear & Carry', 'Grooming & Fragrance'].includes(p.category));
    } else if (audienceTab === 'women') {
      active = active.filter((p) => ['Women', 'Footwear & Carry', 'Home & Living', 'Grooming & Fragrance'].includes(p.category));
    } else if (audienceTab === 'tech') {
      active = active.filter((p) => ['Audio & Tech', 'Workspace'].includes(p.category));
    } else if (audienceTab === 'living') {
      active = active.filter((p) => ['Home & Living', 'Workspace', 'Grooming & Fragrance'].includes(p.category));
    }

    if (activeTab === 'deals') {
      return [...active]
        .sort((a, b) => {
          const da = getProductDisplayPricing(a, 0, store.campaigns).discountPercent;
          const db = getProductDisplayPricing(b, 0, store.campaigns).discountPercent;
          return db - da;
        })
        .slice(0, 12);
    }
    if (activeTab === 'trending') {
      return active.filter((p) => p.trending || p.featured).slice(0, 12);
    }
    if (activeTab === 'bestsellers') {
      return active.filter((p) => p.bestseller || (p.rating ?? 0) >= 4.7).slice(0, 12);
    }
    if (activeTab === 'under5k') {
      return active
        .filter((p) => getProductDisplayPricing(p, 0, store.campaigns).effectiveUnitPrice <= 5000)
        .slice(0, 12);
    }
    if (activeTab === 'express') {
      return active.filter((p) => (p.deliveryDays ?? 3) <= 2).slice(0, 12);
    }
    return active;
  }, [activeTab, audienceTab, store.campaigns, store.products]);

  const activeBundles = useMemo(
    () => store.bundles.filter((b) => b.active),
    [store.bundles]
  );

  const activeBrands = useMemo(
    () => store.brands.filter((b) => b.status === 'ACTIVE'),
    [store.brands]
  );

  const handleTileSelect = (tab: QuickDiscoveryTab) => {
    setActiveTab(tab);
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="bg-[#FFFBF5] pb-16 lg:pb-12">
      {/* 1. Curved Sunset Audience Folder Tabs + Category Strip */}
      <section className="bg-sunset-aura border-b border-[#FDBA74]/40">
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-0.5 flex items-end justify-between gap-2">
          <div className="flex items-end gap-1 sm:gap-2 overflow-x-auto no-scrollbar pt-1.5 px-0.5 -mx-0.5">
            {AUDIENCE_TABS.map((tab) => {
              const isActive = audienceTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAudienceTab(tab.id)}
                  className={`relative px-3.5 sm:px-5 h-8 sm:h-9 text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[#0B1936]'
                      : 'text-[#4E5B73] hover:text-[#EA580C]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="audienceFolderTab"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 bg-white rounded-t-2xl border-t border-x border-[#F97316]/45 shadow-[0_-4px_12px_-4px_rgba(234,88,12,0.16)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href="/categories"
            prefetch
            aria-label="Browse all categories"
            className="mb-1.5 w-7 h-7 rounded-xl bg-white/90 border border-[#F1E2D0] hover:border-[#EA580C] flex items-center justify-center text-[#0B1936] hover:text-[#EA580C] shrink-0 transition-colors"
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Category Photography Shelf */}
        <div className="bg-white border-t border-[#FDBA74]/30">
          <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 py-0.5 sm:py-1">
            <div className="grid grid-flow-col auto-cols-[66px] sm:auto-cols-[80px] lg:grid-flow-row lg:grid-cols-10 gap-2 sm:gap-3 px-1 -mx-1 py-2.5 lg:mx-0 lg:px-0 lg:py-2 overflow-x-auto lg:overflow-visible no-scrollbar">
              {categoryTiles.slice(0, 10).map((tile) => (
                <Link
                  key={tile.label}
                  href={tile.href}
                  prefetch
                  className="flex flex-col items-center gap-1 group"
                >
                  <motion.div
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 440, damping: 26 }}
                    className="relative specular-card w-13 h-13 sm:w-15 sm:h-15 rounded-2xl overflow-hidden bg-[#FFF8F0] border border-[#F1E2D0] group-hover:border-[#EA580C] shadow-2xs"
                  >
                    <img
                      src={tile.image}
                      alt={tile.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {tile.badge && (
                      <span
                        className={`absolute bottom-0 inset-x-0 text-[8px] font-extrabold text-center py-0.5 tracking-wider ${
                          tile.badge === 'HOT'
                            ? 'bg-gradient-to-r from-[#EA580C] to-[#FB7185] text-white'
                            : 'bg-[#0B1936] text-[#FFFBF5]'
                        }`}
                      >
                        {tile.badge}
                      </span>
                    )}
                  </motion.div>
                  <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#0B1936] group-hover:text-[#EA580C] transition-colors text-center truncate w-full">
                    {tile.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Early Access Hero Showcase + Sunset Runway Flash Drop */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {currentSlide && (
            <div className="lg:col-span-8 flex flex-col">
              <div className="flex items-center justify-between px-1 pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#FB7185] text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0 shadow-xs">
                    Live Drop
                  </span>
                  <p className="font-display text-sm sm:text-base font-extrabold tracking-tight text-[#0B1936] truncate">
                    EARLY ACCESS IS LIVE
                  </p>
                </div>
                <Link
                  href="/flash-sales"
                  prefetch
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#EA580C] hover:text-[#C2410C] shrink-0"
                >
                  <span>Explore</span>
                  <span className="w-5 h-5 rounded-full bg-[#EA580C] text-white flex items-center justify-center">
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </Link>
              </div>

              <div
                className="relative flex-1 rounded-2xl overflow-hidden border border-[#F1E2D0] bg-[#0B1936] min-h-[218px] sm:min-h-[296px] lg:min-h-[336px] shadow-[0_14px_34px_-18px_rgba(11,25,54,0.28)]"
                onMouseEnter={() => setCarouselPaused(true)}
                onMouseLeave={() => setCarouselPaused(false)}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={currentSlide.imageUrl}
                      alt={currentSlide.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(11,25,54,0) 32%, rgba(11,25,54,0.48) 68%, rgba(11,25,54,0.86) 100%)',
                      }}
                    />
                  </motion.div>
                </AnimatePresence>

                {slides.length > 1 && (
                  <div className="absolute top-3 right-3 z-20 flex items-center gap-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 p-0.5">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                      aria-label="Previous campaign slide"
                      className="w-6 h-6 rounded-full hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.button>
                    <span className="font-mono text-[10px] font-semibold text-white/95 px-1 tabular-nums">
                      {slideIdx + 1}/{slides.length}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                      aria-label="Next campaign slide"
                      className="w-6 h-6 rounded-full hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.button>
                  </div>
                )}

                <div className="relative z-10 h-full flex flex-col justify-end p-3.5 sm:p-6">
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0.65, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4"
                  >
                    <div className="max-w-md space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#FED7AA]">
                        {currentSlide.eyebrow}
                      </p>
                      <h1 className="font-display text-base sm:text-2xl lg:text-[26px] font-bold leading-[1.18] text-white text-balance drop-shadow-xs">
                        {currentSlide.title}
                      </h1>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <Link
                        href={currentSlide.ctaHref}
                        prefetch
                        className="shrink-0 inline-flex items-center gap-1.5 h-8 sm:h-9 px-4 rounded-full bg-white hover:bg-[#FFF3E6] active:scale-95 text-[#0B1936] text-xs font-bold transition-all shadow-sm"
                      >
                        <span>Shop Now</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                      </Link>

                      <div className="flex items-center gap-1.5 sm:hidden">
                        {slides.map((s, idx) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSlideIdx(idx)}
                            aria-label={`Go to slide ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/45'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>

                  <div className="hidden sm:flex mt-3 items-center gap-1.5">
                    {slides.map((s, idx) => {
                      const isActive = idx === slideIdx;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSlideIdx(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                          className={`h-1 rounded-full overflow-hidden transition-all cursor-pointer ${
                            isActive ? 'w-7 bg-white/30' : 'w-1.5 bg-white/45 hover:bg-white/75'
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              key={`${currentSlide.id}-${carouselPaused ? 'paused' : 'play'}`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: carouselPaused ? 0.5 : 1 }}
                              transition={{
                                duration: carouselPaused ? 0.2 : 5.5,
                                ease: 'linear',
                              }}
                              style={{ transformOrigin: 'left' }}
                              className="block w-full h-full bg-white rounded-full"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Crisp Editorial Runway Flash Drop Panel */}
          <div className="lg:col-span-4 bg-white border border-[#F1E2D0] rounded-2xl flex flex-col justify-between overflow-hidden shadow-2xs">
            <div className="px-3.5 sm:px-4 py-2.5 bg-[#FFF8F0] border-b border-[#F1E2D0] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-xs sm:text-sm font-extrabold tracking-tight text-[#0B1936] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
                  <span>RUNWAY FLASH</span>
                </p>
                <p className="text-[11px] text-[#4E5B73] truncate mt-0.5">
                  Code <span className="font-mono font-bold text-[#C2410C]">EZEE15</span> · {deliveryEtaLabel} ({deliveryPin})
                </p>
              </div>
              <div className="flex items-center gap-0.5 font-mono text-[10px] font-bold tabular-nums shrink-0">
                {timer.days > 0 && (
                  <>
                    <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#FED7AA] text-[#0B1936]">
                      {timer.days}d
                    </span>
                    <span className="text-[#EA580C]">:</span>
                  </>
                )}
                <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#FED7AA] text-[#0B1936]">
                  {pad2(timer.hours)}h
                </span>
                <span className="text-[#EA580C]">:</span>
                <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#FED7AA] text-[#0B1936]">
                  {pad2(timer.minutes)}m
                </span>
                <span className="text-[#EA580C]">:</span>
                <span className="px-1.5 py-0.5 rounded-md bg-white border border-[#FED7AA] text-[#0B1936]">
                  {pad2(timer.seconds)}s
                </span>
              </div>
            </div>

            <div className="p-2.5 sm:p-3 space-y-2 flex-1 flex flex-col justify-center bg-white">
              {flashDeals.map((item) => {
                const pricing = getProductDisplayPricing(item, 0, store.campaigns);
                const firstVariant = item.variants[0];
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] hover:border-[#FDBA74] transition-colors"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      prefetch
                      className="specular-card w-15 h-15 rounded-xl overflow-hidden bg-white border border-[#F1E2D0] shrink-0"
                    >
                      <ProductVisual
                        product={item}
                        zoomOnHover={false}
                        className="w-full h-full"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-extrabold uppercase text-[#EA580C]">
                        MIN. {pricing.discountPercent}% OFF · Flash
                      </span>
                      <Link
                        href={`/product/${item.slug}`}
                        prefetch
                        className="text-xs sm:text-[13px] font-bold text-[#0B1936] truncate block hover:text-[#EA580C]"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="font-mono text-sm font-bold text-[#0B1936] tabular-nums">
                          {formatINR(pricing.effectiveUnitPrice)}
                        </span>
                        {pricing.compareAtPrice && (
                          <span className="font-mono text-[11px] text-[#94A3B8] line-through tabular-nums">
                            {formatINR(pricing.compareAtPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                    {firstVariant && firstVariant.stock > 0 && (
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        type="button"
                        onClick={() => addToBag(item.id, firstVariant.id, 1, false)}
                        className="h-8 px-3 rounded-lg bg-[#FFF3E6] hover:bg-[#EA580C] text-[#C2410C] hover:text-white border border-[#FDBA74] text-xs font-bold shrink-0 transition-colors cursor-pointer"
                      >
                        Add
                      </motion.button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="px-3.5 py-2 bg-[#FFFBF5] border-t border-[#F1E2D0] flex items-center justify-between text-xs font-bold">
              <Link href="/flash-sales" prefetch className="text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1">
                <span>View All Flash Deals</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link href="/deals" prefetch className="text-[#0B1936] hover:text-[#EA580C]">
                Coupons →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Partner Houses Strip + Sunset Promo Banner */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3">
        <div className="bg-white border border-[#F1E2D0] rounded-2xl p-3 space-y-2.5">
          <div className="grid grid-cols-3 divide-x divide-[#F1E2D0] text-center">
            {activeBrands.slice(0, 3).map((b, i) => (
              <Link
                key={b.id}
                href={`/brands/${b.slug}`}
                prefetch
                className="px-2 py-1 group"
              >
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#4E5B73]">
                  {i === 1 ? 'FEATURED HOUSE' : 'CO-CURATED BY'}
                </p>
                <p className="font-display text-xs sm:text-sm font-extrabold text-[#0B1936] group-hover:text-[#EA580C] truncate mt-0.5 transition-colors">
                  {b.name}
                </p>
              </Link>
            ))}
          </div>

          <Link
            href={activeBannerOffer?.href ?? '/deals'}
            prefetch
            className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FFF3E6] via-[#FFF8F0] to-[#FFE4E6]/60 border border-[#FDBA74]/80 text-[#0B1936] text-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-[#EA580C] text-white font-mono text-[10px] font-extrabold shrink-0">
                {activeBannerOffer?.badge ?? '15% OFF'}
              </span>
              <span className="font-semibold truncate">
                {activeBannerOffer?.bannerText ?? 'Limited festive privileges & express dispatch across India'}
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#C2410C] shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 4. KEEP SHOPPING — 5 Real-Photography Visual Quick Tiles */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-white border border-[#F1E2D0] rounded-2xl p-3 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#0B1936]">
              Keep Shopping
            </p>
            <Link href="/shop" className="text-xs font-bold text-[#EA580C] hover:underline">
              Full Store →
            </Link>
          </div>
          <div className="flex overflow-x-auto sm:overflow-visible snap-x no-scrollbar gap-2.5 px-1.5 -mx-1.5 py-2 -my-1 sm:mx-0 sm:my-0 sm:px-0 sm:py-1 sm:grid sm:grid-cols-5 sm:gap-3">
            {KEEP_SHOPPING_TILES.map((tile) => {
              const isSelected = activeTab === tile.tab;
              return (
                <motion.button
                  key={tile.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleTileSelect(tile.tab)}
                  className={`relative rounded-2xl overflow-hidden h-24 sm:h-28 w-[142px] sm:w-auto shrink-0 snap-start text-left cursor-pointer group border transition-all ${
                    isSelected
                      ? 'ring-2 ring-[#EA580C] ring-offset-2 border-[#EA580C]'
                      : 'border-[#F1E2D0] hover:border-[#F97316]'
                  }`}
                >
                  <img
                    src={tile.image}
                    alt={tile.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${tile.tint}`} />
                  <div className="absolute inset-x-2.5 bottom-2 text-white">
                    <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wide leading-tight">
                      {tile.label}
                    </p>
                    <p className="text-[10px] text-[#FEF9C3] font-medium truncate">
                      {tile.caption}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WELCOME OFFERS — Coral & Sunset Showcase Grid */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-coral-offers border border-[#FB7185]/35 rounded-2xl p-3 sm:p-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <span className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[#EA580C] to-[#E11D48] text-white font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-sm">
                Welcome Offers
              </span>
              <span className="text-xs font-semibold text-[#0B1936]">
                Ends in{' '}
                <span className="font-mono font-bold text-[#C2410C] tabular-nums">
                  {timer.days > 0 ? `${timer.days}d : ` : ''}
                  {pad2(timer.hours)}h : {pad2(timer.minutes)}m : {pad2(timer.seconds)}s
                </span>
              </span>
            </div>
            <Link
              href="/deals"
              prefetch
              className="text-xs font-bold text-[#C2410C] hover:text-[#9A3412] hover:underline"
            >
              Unlock All Coupons →
            </Link>
          </div>

          <div className="flex overflow-x-auto lg:overflow-visible snap-x no-scrollbar gap-2 px-1 -mx-1 pt-2 pb-4 -mb-3 lg:mx-0 lg:px-0 lg:pt-1 lg:pb-1 lg:mb-0 lg:grid lg:grid-cols-6 lg:gap-3">
            {offerShowcaseCards.map((prod) => {
              const pricing = getProductDisplayPricing(prod, 0, store.campaigns);
              const brandName = store.brands.find((b) => b.id === prod.brandId)?.name ?? prod.category;
              return (
                <Link
                  key={prod.id}
                  href={`/product/${prod.slug}`}
                  prefetch
                  className="group bg-white rounded-2xl overflow-hidden deal-card-glow flex flex-col w-[118px] sm:w-[140px] lg:w-auto shrink-0 snap-start hover:-translate-y-0.5 transition-transform"
                >
                  <div className="relative aspect-[4/4.4] w-full overflow-hidden bg-[#FFF8F0]">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1936]/85 via-[#0B1936]/30 to-transparent p-1.5 sm:p-2 text-center">
                      <p className="text-[10px] sm:text-xs font-extrabold text-[#FFFBF5] tracking-tight">
                        {pricing.discountPercent > 0
                          ? `MIN. ${pricing.discountPercent}% OFF`
                          : `AT ${formatINR(pricing.effectiveUnitPrice)}`}
                      </p>
                    </div>
                  </div>
                  <div className="px-1.5 py-2 bg-white text-center">
                    <p className="font-display text-[10.5px] sm:text-xs font-extrabold text-[#0B1936] truncate uppercase">
                      {brandName}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. EXPLORE MORE DEALS — Sunshine & Warm Cream Bundle Stage */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-sunshine-deals border border-[#FACC15]/50 rounded-2xl p-3 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-sm sm:text-lg font-extrabold uppercase tracking-wide text-[#0B1936]">
                Curated Sets &amp; Bundles
              </p>
              <p className="text-[11px] text-[#9A3412] font-medium">
                Paired essentials with extra automatic savings
              </p>
            </div>
            <Link href="/collections" prefetch className="text-xs font-bold text-[#C2410C] hover:underline shrink-0">
              Lookbooks →
            </Link>
          </div>

          <div className="flex overflow-x-auto md:overflow-visible snap-x no-scrollbar gap-2.5 px-1 -mx-1 pt-2 pb-4 -mb-3 md:mx-0 md:px-0 md:pt-1 md:pb-1 md:mb-0 md:grid md:grid-cols-3 md:gap-3">
            {activeBundles.map((bundle) => {
              const summary = calculateBundleSubtotal(bundle, store.products, store.campaigns);
              const firstProd = store.products.find((p) => p.id === bundle.items[0]?.productId);
              return (
                <div
                  key={bundle.id}
                  className="bg-white rounded-2xl p-3.5 deal-card-glow flex items-center gap-3 min-w-[285px] md:min-w-0 shrink-0 snap-start hover:-translate-y-0.5 transition-transform"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#FFF8F0] border border-[#F1E2D0] shrink-0">
                    {firstProd ? (
                      <img
                        src={firstProd.imageUrl}
                        alt={bundle.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Gift className="w-8 h-8 m-6 text-[#EA580C]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#EA580C]">
                      SAVE {bundle.discountPercent}% · {bundle.items.length} ITEMS
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#0B1936] truncate mt-0.5">
                      {bundle.title}
                    </h3>
                    <div className="flex items-center justify-between gap-2 mt-2">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#0B1936] tabular-nums">
                          {formatINR(summary.bundleTotal)}
                        </span>
                        <span className="ml-1.5 font-mono text-[11px] text-[#94A3B8] line-through tabular-nums">
                          {formatINR(summary.regularTotal)}
                        </span>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        type="button"
                        onClick={() => addBundleToBag(bundle)}
                        className="h-8 px-3.5 rounded-full bg-[#0B1936] hover:bg-[#EA580C] text-white text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                      >
                        Add Set
                      </motion.button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Live Shoppable Product Grid */}
      <section ref={gridRef} className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-white border border-[#F1E2D0] rounded-2xl p-3 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3.5 sm:mb-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#0B1936]">
                {audienceTab === 'all' ? 'Trending & Curated Picks' : `${audienceTab.toUpperCase()} Edit`}
              </h2>
              <Link
                href="/shop"
                prefetch
                className="sm:hidden text-xs font-bold text-[#EA580C]"
              >
                See all →
              </Link>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar py-1 -my-0.5 px-0.5 -mx-0.5">
              {QUICK_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white border-[#EA580C]'
                        : 'text-[#4E5B73] bg-white border-[#F1E2D0] hover:border-[#0B1936] hover:text-[#0B1936]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="homeDiscoveryTab"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F97316]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${audienceTab}-${activeTab}`}
              initial={{ opacity: 0.45, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4"
            >
              {tabProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 flex justify-center">
            <Link
              href="/shop"
              prefetch
              className="btn-sheen inline-flex items-center gap-2 h-10 sm:h-11 px-6 rounded-full bg-[#0B1936] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors"
            >
              <span>Browse All {store.products.length} Products</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
