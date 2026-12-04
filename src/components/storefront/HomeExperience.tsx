'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Gift,
  Heart,
  LayoutGrid,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  calculateBundleSubtotal,
  formatINR,
  getProductDisplayPricing,
} from '../../lib/pricing';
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
  tab: QuickDiscoveryTab;
  gradient: string;
  textColor: string;
  icon: typeof Heart;
}> = [
  {
    id: 'for-you',
    label: 'FOR YOU',
    tab: 'trending',
    gradient: 'from-[#7C3AED] via-[#9333EA] to-[#EC4899]',
    textColor: 'text-white',
    icon: Heart,
  },
  {
    id: 'new-drops',
    label: 'NEW DROPS',
    tab: 'all',
    gradient: 'from-[#FFE4E6] via-[#FECDD3] to-[#FDA4AF]',
    textColor: 'text-[#881337]',
    icon: Sparkles,
  },
  {
    id: 'price-crash',
    label: 'PRICE CRASH',
    tab: 'under5k',
    gradient: 'from-[#FEF3C7] via-[#FDE68A] to-[#FDBA74]',
    textColor: 'text-[#9A3412]',
    icon: Zap,
  },
  {
    id: 'min-off',
    label: 'MAX SAVINGS',
    tab: 'deals',
    gradient: 'from-[#FFE4E1] via-[#FBCFE8] to-[#F9A8D4]',
    textColor: 'text-[#9D174D]',
    icon: Tag,
  },
  {
    id: 'bestsellers',
    label: 'BESTSELLERS',
    tab: 'bestsellers',
    gradient: 'from-[#FDE68A] via-[#FCD34D] to-[#F59E0B]',
    textColor: 'text-[#78350F]',
    icon: Crown,
  },
];

function formatCountdownBoxes(endsAtIso: string, nowMs: number | null) {
  if (nowMs === null) return { h: '00', m: '12', s: '00' };
  const diff = Math.max(0, Date.parse(endsAtIso) - nowMs);
  if (diff <= 0) return { h: '00', m: '00', s: '00' };
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return {
    h: String(totalHours).padStart(2, '0'),
    m: String(mins).padStart(2, '0'),
    s: String(secs).padStart(2, '0'),
  };
}

export function HomeExperience() {
  const { store, addBundleToBag, addToBag, deliveryPin, deliveryEtaLabel } = useStore();
  const slides = store.homepage.heroSlides;
  const [audienceTab, setAudienceTab] = useState<AudienceTab>('all');
  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<QuickDiscoveryTab>('deals');
  const [nowMs, setNowMs] = useState<number | null>(null);
  const gridRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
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
  const timer = activeCampaign ? formatCountdownBoxes(activeCampaign.endsAt, nowMs) : { h: '04', m: '28', s: '15' };

  // Build dynamic visual shortcut tiles filtered by Audience folder tab (Screenshot 7)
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

  // 3x3 Showcase Offer Cards (Screenshot 6)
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
    <main className="bg-[#F5F6FA] pb-16 lg:pb-12">
      {/* 1. Curved Audience Folder Tabs + 2-Row Shortcut Icon Shelf (Screenshot 7) */}
      <section className="bg-sunrise-aura border-b border-[#FBCFE8]/50">
        {/* Curved Folder Tabs Row */}
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-2 flex items-end justify-between gap-2">
          <div className="flex items-end gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
            {AUDIENCE_TABS.map((tab) => {
              const isActive = audienceTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAudienceTab(tab.id)}
                  className={`relative px-3.5 sm:px-5 h-8 sm:h-9 text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[#0F172A]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="audienceFolderTab"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 bg-white rounded-t-2xl border-t border-x border-[#FF3F6C]/35 shadow-[0_-4px_12px_-4px_rgba(255,63,108,0.14)]"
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
            className="mb-1.5 w-7 h-7 rounded-lg bg-white/85 border border-[#E2E8F0] hover:border-[#FF3F6C] flex items-center justify-center text-[#0F172A] shrink-0 transition-colors"
          >
            <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Crisp White Icon Tile Strip Seamlessly Connected to Active Folder Tab */}
        <div className="bg-white border-t border-[#FF3F6C]/20">
          <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 py-2.5 sm:py-3">
            <div className="grid grid-flow-col auto-cols-[66px] sm:auto-cols-[80px] lg:grid-flow-row lg:grid-cols-10 gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
              {categoryTiles.slice(0, 10).map((tile) => (
                <Link
                  key={tile.label}
                  href={tile.href}
                  prefetch
                  className="flex flex-col items-center gap-1 group"
                >
                  <motion.div
                    whileHover={{ y: -2, scale: 1.04 }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 440, damping: 26 }}
                    className="relative specular-card w-13 h-13 sm:w-15 sm:h-15 rounded-2xl overflow-hidden bg-[#FFF1F5] border border-[#E2E8F0] group-hover:border-[#FF3F6C] shadow-2xs"
                  >
                    <img
                      src={tile.image}
                      alt={tile.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {tile.badge && (
                      <span className="absolute bottom-0 inset-x-0 bg-[#FF3F6C]/92 text-white text-[8px] font-extrabold text-center py-0.5 tracking-wider">
                        {tile.badge}
                      </span>
                    )}
                  </motion.div>
                  <span className="text-[10.5px] sm:text-[11px] font-semibold text-[#0F172A] group-hover:text-[#FF3F6C] transition-colors text-center truncate w-full">
                    {tile.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Early Access / Spotlight Hero Stage + Crimson Runway Flash Drop */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {currentSlide && (
            <div className="lg:col-span-8 flex flex-col">
              {/* Spotlight Event Header Strip (Screenshot 7) */}
              <div className="flex items-center justify-between px-1 pb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#FF3F6C] to-[#EA580C] text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                    Live Drop
                  </span>
                  <p className="font-display text-sm sm:text-base font-extrabold tracking-tight text-[#0F172A] truncate">
                    EARLY ACCESS IS LIVE
                  </p>
                </div>
                <Link
                  href="/flash-sales"
                  prefetch
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#FF3F6C] hover:underline shrink-0"
                >
                  <span>Explore</span>
                  <span className="w-5 h-5 rounded-full bg-[#FF3F6C] text-white flex items-center justify-center">
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </Link>
              </div>

              <div
                className="relative flex-1 rounded-2xl overflow-hidden border border-[#FBCFE8] bg-[#4C0519] min-h-[224px] sm:min-h-[300px] lg:min-h-[330px] shadow-md"
                onMouseEnter={() => setCarouselPaused(true)}
                onMouseLeave={() => setCarouselPaused(false)}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0, scale: 1.04 }}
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
                    <div className="absolute inset-0 media-scrim" />
                  </motion.div>
                </AnimatePresence>

                {slides.length > 1 && (
                  <div className="glass-dark absolute top-3 right-3 z-20 flex items-center gap-1 rounded-full p-1 shadow-lg">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                      aria-label="Previous campaign slide"
                      className="w-7 h-7 rounded-full hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                    <span className="font-mono text-[10.5px] font-semibold text-white/95 px-1 tabular-nums">
                      {slideIdx + 1}/{slides.length}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                      aria-label="Next campaign slide"
                      className="w-7 h-7 rounded-full hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                  </div>
                )}

                <div className="relative z-10 h-full flex flex-col justify-end p-3 sm:p-4">
                  <div className="glass-dark rounded-2xl p-3 sm:p-4 shadow-xl">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={currentSlide.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#34D399]" aria-hidden="true" />
                          <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                            {currentSlide.eyebrow}
                          </p>
                        </div>
                        <div className="flex items-end justify-between gap-3 mt-1">
                          <h1 className="font-display text-[17px] sm:text-2xl lg:text-[30px] font-bold leading-[1.15] text-white max-w-xl text-balance line-clamp-2">
                            {currentSlide.title}
                          </h1>
                          <Link
                            href={currentSlide.ctaHref}
                            prefetch
                            className="btn-sheen shrink-0 inline-flex items-center gap-1.5 h-9 sm:h-10 px-4 sm:px-5 rounded-full bg-white hover:bg-[#FFF1F2] active:scale-95 text-[#0F172A] text-xs font-extrabold transition-all shadow-sm"
                          >
                            <span>Shop Now</span>
                            <span className="w-4 h-4 rounded-full bg-[#0F172A] text-white flex items-center justify-center">
                              <ArrowRight className="w-2.5 h-2.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    <div className="mt-2.5 flex items-center gap-1.5">
                      {slides.map((s, idx) => {
                        const isActive = idx === slideIdx;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSlideIdx(idx)}
                            aria-label={`Go to slide ${idx + 1}`}
                            className={`h-1.5 rounded-full overflow-hidden transition-all cursor-pointer ${
                              isActive ? 'w-8 sm:w-10 bg-white/30' : 'w-2 bg-white/40 hover:bg-white/75'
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
                                className="block w-full h-full bg-[#FDE68A] rounded-full"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Crimson Runway / Flash Drop Panel (Screenshot 2 & 6) */}
          <div className="lg:col-span-4 bg-white border border-[#FECDD3] rounded-2xl flex flex-col justify-between overflow-hidden shadow-sm">
            <div className="px-3.5 sm:px-4 py-3 bg-crimson-runway text-white flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-extrabold flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-[#FDE68A]" aria-hidden="true" />
                  <span>RUNWAY FLASH DROP</span>
                </p>
                <p className="text-[11px] text-white/85 truncate mt-0.5">
                  Code <span className="font-mono font-bold text-[#FDE68A]">EZEE15</span> · {deliveryEtaLabel} ({deliveryPin})
                </p>
              </div>
              <div className="flex items-center gap-1 font-mono text-[11px] font-bold tabular-nums shrink-0">
                <span className="px-1.5 py-0.5 rounded bg-black/35 text-[#FDE68A]">{timer.h}h</span>
                <span>:</span>
                <span className="px-1.5 py-0.5 rounded bg-black/35 text-[#FDE68A]">{timer.m}m</span>
                <span>:</span>
                <span className="px-1.5 py-0.5 rounded bg-black/35 text-[#FDE68A]">{timer.s}s</span>
              </div>
            </div>

            <div className="p-3 sm:p-3.5 space-y-2.5 flex-1 flex flex-col justify-center bg-coral-offers">
              {flashDeals.map((item) => {
                const pricing = getProductDisplayPricing(item, 0, store.campaigns);
                const firstVariant = item.variants[0];
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-white deal-card-glow transition-all"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      prefetch
                      className="specular-card w-16 h-16 rounded-xl overflow-hidden bg-[#FFF1F5] border border-[#FECDD3]/60 shrink-0"
                    >
                      <ProductVisual
                        product={item}
                        zoomOnHover={false}
                        className="w-full h-full"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-extrabold uppercase text-[#FF3F6C]">
                        MIN. {pricing.discountPercent}% OFF · Limited Drop
                      </span>
                      <Link
                        href={`/product/${item.slug}`}
                        prefetch
                        className="text-xs sm:text-[13px] font-bold text-[#0F172A] truncate block hover:text-[#FF3F6C]"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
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
                        className="h-8 px-3 rounded-xl bg-[#FF3F6C] hover:bg-[#E11D48] text-white text-xs font-bold uppercase shrink-0 transition-colors cursor-pointer shadow-xs"
                      >
                        Add
                      </motion.button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="px-4 py-2.5 bg-white border-t border-[#FECDD3]/60 flex items-center justify-between text-xs font-bold">
              <Link href="/flash-sales" prefetch className="text-[#FF3F6C] hover:underline inline-flex items-center gap-1">
                <span>View All Flash Deals</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link href="/deals" prefetch className="text-[#475569] hover:text-[#0F172A]">
                Promo Codes →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Co-Powered Brands Strip + Instant UPI/Card Savings Banner (Screenshots 6 & 7) */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3 space-y-2.5">
          <div className="grid grid-cols-3 divide-x divide-[#E2E8F0] text-center">
            {activeBrands.slice(0, 3).map((b, i) => (
              <Link
                key={b.id}
                href={`/brands/${b.slug}`}
                prefetch
                className="px-2 py-1 group"
              >
                <p className="text-[9px] font-bold uppercase tracking-widest text-[#64748B]">
                  {i === 1 ? 'POWERED BY' : 'CO-POWERED BY'}
                </p>
                <p className="font-display text-xs sm:text-sm font-extrabold text-[#0F172A] group-hover:text-[#FF3F6C] truncate mt-0.5 transition-colors">
                  {b.name}
                </p>
              </Link>
            ))}
          </div>

          <Link
            href="/deals"
            prefetch
            className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#312E81] text-white text-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded bg-[#FACC15] text-[#0F172A] font-mono text-[10px] font-extrabold shrink-0">
                15% OFF
              </span>
              <span className="font-semibold truncate">
                Instant Savings with code <span className="font-mono text-[#FDE68A]">EZEE15</span> &amp; UPI AutoPay
              </span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 4. KEEP SHOPPING — 5 Vibrant Gradient Quick-Action Tiles (Screenshot 3) */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3 sm:p-5">
          <p className="font-display text-center text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#881337] mb-3">
            Keep Shopping
          </p>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
            {KEEP_SHOPPING_TILES.map((tile) => {
              const Icon = tile.icon;
              const isSelected = activeTab === tile.tab;
              return (
                <motion.button
                  key={tile.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleTileSelect(tile.tab)}
                  className={`relative rounded-xl sm:rounded-2xl p-2 sm:p-3.5 bg-gradient-to-br ${tile.gradient} ${tile.textColor} flex flex-col items-center justify-between gap-1.5 min-h-[76px] sm:min-h-[96px] cursor-pointer shadow-xs transition-all ${
                    isSelected ? 'ring-2 ring-offset-2 ring-[#FF3F6C]' : ''
                  }`}
                >
                  <span className="text-[9px] sm:text-[11px] font-extrabold uppercase tracking-tight text-center leading-tight">
                    {tile.label}
                  </span>
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/35 backdrop-blur-xs flex items-center justify-center shadow-inner">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WELCOME / FLASH OFFERS — 3-Column Coral Stage Grid with Live Countdown (Screenshot 6) */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-coral-offers border border-[#FECDD3] rounded-2xl p-3 sm:p-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#E11D48] to-[#EA580C] text-white font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-sm">
                Welcome Offers
              </span>
              <span className="text-xs font-semibold text-[#881337]">
                Deal Ends In <span className="font-mono font-bold tabular-nums">{timer.h}h : {timer.m}m : {timer.s}s</span>
              </span>
            </div>
            <Link
              href="/deals"
              prefetch
              className="text-xs font-bold text-[#BE123C] hover:underline"
            >
              Unlock All Coupons →
            </Link>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
            {offerShowcaseCards.map((prod) => {
              const pricing = getProductDisplayPricing(prod, 0, store.campaigns);
              const brandName = store.brands.find((b) => b.id === prod.brandId)?.name ?? prod.category;
              return (
                <Link
                  key={prod.id}
                  href={`/product/${prod.slug}`}
                  prefetch
                  className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden deal-card-glow flex flex-col hover:-translate-y-0.5 transition-transform"
                >
                  <div className="relative aspect-[4/4.4] w-full overflow-hidden bg-[#FFF1F5]">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-1.5 sm:p-2 text-center">
                      <p className="text-[10px] sm:text-xs font-extrabold text-white tracking-tight">
                        {pricing.discountPercent > 0
                          ? `MIN. ${pricing.discountPercent}% OFF`
                          : `AT ${formatINR(pricing.effectiveUnitPrice)}`}
                      </p>
                    </div>
                  </div>
                  <div className="px-1.5 py-1.5 sm:py-2 bg-white text-center">
                    <p className="font-display text-[10.5px] sm:text-xs font-extrabold text-[#0F172A] truncate uppercase">
                      {brandName}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. EXPLORE MORE DEALS — Radiant Lavender Dual-Spotlight Shelf (Screenshot 5) */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-lavender-deals border border-[#E9D5FF] rounded-2xl p-3 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-sm sm:text-lg font-extrabold uppercase tracking-wide text-[#581C87]">
                Explore More Deals
              </p>
              <p className="text-[11px] text-[#6B21A8]">
                Curated Studio Combos &amp; Guild Exclusives
              </p>
            </div>
            <Link href="/collections" prefetch className="text-xs font-bold text-[#7E22CE] hover:underline shrink-0">
              Lookbooks →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3">
            {activeBundles.map((bundle) => {
              const summary = calculateBundleSubtotal(bundle, store.products, store.campaigns);
              const firstProd = store.products.find((p) => p.id === bundle.items[0]?.productId);
              return (
                <div
                  key={bundle.id}
                  className="bg-white rounded-2xl p-3.5 lavender-card-glow flex items-center gap-3 hover:-translate-y-0.5 transition-transform"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#FAF5FF] border border-[#E9D5FF] shrink-0">
                    {firstProd ? (
                      <img
                        src={firstProd.imageUrl}
                        alt={bundle.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Gift className="w-8 h-8 m-6 text-[#9333EA]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9333EA]">
                      SAVE {bundle.discountPercent}% · {bundle.items.length} ITEMS
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#0F172A] truncate mt-0.5">
                      {bundle.title}
                    </h3>
                    <div className="flex items-center justify-between gap-2 mt-2">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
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
                        className="h-8 px-3 rounded-full bg-[#7E22CE] hover:bg-[#6B21A8] text-white text-[11px] font-bold cursor-pointer shrink-0"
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

      {/* 7. Live Shoppable Bazaar Grid with Gliding Filter Chips (Screenshots 3 & 4) */}
      <section ref={gridRef} className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3.5 sm:mb-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#0F172A]">
                {audienceTab === 'all' ? 'Trending & Curated Picks' : `${audienceTab.toUpperCase()} Edit`}
              </h2>
              <Link
                href="/shop"
                prefetch
                className="sm:hidden text-xs font-bold text-[#FF3F6C]"
              >
                See all →
              </Link>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {QUICK_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white border-[#FF3F6C]'
                        : 'text-[#475569] bg-white border-[#E2E8F0] hover:border-[#0F172A] hover:text-[#0F172A]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="homeDiscoveryTab"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#FF3F6C]"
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
              className="btn-sheen inline-flex items-center gap-2 h-10 sm:h-11 px-6 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors"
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
