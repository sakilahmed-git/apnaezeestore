'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  calculateBundleSubtotal,
  formatINR,
  getProductDisplayPricing,
} from '../../lib/pricing';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

type QuickDiscoveryTab = 'deals' | 'trending' | 'under5k' | 'express' | 'all';

const QUICK_TABS: Array<{ id: QuickDiscoveryTab; label: string }> = [
  { id: 'deals', label: 'Top Deals' },
  { id: 'trending', label: 'Trending' },
  { id: 'under5k', label: 'Under ₹5,000' },
  { id: 'express', label: 'Express 48h' },
  { id: 'all', label: 'All Items' },
];

function formatCountdownShort(endsAtIso: string, nowMs: number | null): string {
  if (nowMs === null) return 'Live Drop';
  const diff = Math.max(0, Date.parse(endsAtIso) - nowMs);
  if (diff <= 0) return 'Ended';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return `${days}d : ${String(hours).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(secs).padStart(2, '0')}s`;
}

export function HomeExperience() {
  const router = useRouter();
  const { store, addBundleToBag, addToBag, deliveryPin, deliveryEtaLabel } = useStore();
  const slides = store.homepage.heroSlides;
  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<QuickDiscoveryTab>('deals');
  const [mobileQuery, setMobileQuery] = useState('');
  const [nowMs, setNowMs] = useState<number | null>(null);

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

  const flashDeals = useMemo(() => {
    const campaignIds = activeCampaign?.productIds ?? [];
    const matched = store.products.filter((p) => p.active && campaignIds.includes(p.id));
    if (matched.length >= 2) return matched.slice(0, 2);
    return store.products
      .filter((p) => p.active && ((p.compareAtPrice ?? 0) > p.price || Boolean(p.trending)))
      .slice(0, 2);
  }, [activeCampaign, store.products]);

  const tabProducts = useMemo(() => {
    const active = store.products.filter((p) => p.active);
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
    if (activeTab === 'under5k') {
      return active
        .filter((p) => getProductDisplayPricing(p, 0, store.campaigns).effectiveUnitPrice <= 5000)
        .slice(0, 12);
    }
    if (activeTab === 'express') {
      return active.filter((p) => (p.deliveryDays ?? 3) <= 2).slice(0, 12);
    }
    return active;
  }, [activeTab, store.campaigns, store.products]);

  const newArrivalsShelf = useMemo(() => {
    const active = store.products.filter((p) => p.active);
    const arrivals = active.filter((p) => p.newArrival || p.bestseller);
    return arrivals.length >= 4 ? arrivals.slice(0, 8) : active.slice(4, 12);
  }, [store.products]);

  const activeBundles = useMemo(
    () => store.bundles.filter((b) => b.active),
    [store.bundles]
  );

  const activeBrands = useMemo(
    () => store.brands.filter((b) => b.status === 'ACTIVE'),
    [store.brands]
  );

  const handleMobileSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = mobileQuery.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <main className="bg-[#F1F3F6] pb-12">
      {/* Mobile-Only Instant Search Bar (Flipkart / Blinkit native app top bar feel) */}
      <div className="md:hidden bg-white px-3 pt-2 pb-2.5 border-b border-[#E2E8F0]">
        <form onSubmit={handleMobileSearchSubmit} className="relative flex items-center">
          <Search
            className="w-4 h-4 text-[#475569] absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="search"
            suppressHydrationWarning
            value={mobileQuery}
            onChange={(e) => setMobileQuery(e.target.value)}
            placeholder="Search headphones, kurtas, sneakers..."
            aria-label="Search store"
            className="w-full h-10 pl-9 pr-16 rounded-xl bg-[#F1F3F6] border border-[#E2E8F0] focus:bg-white focus:border-[#1D4ED8] focus:outline-none text-xs text-[#0F172A] placeholder-[#64748B]"
          />
          <button
            type="submit"
            className="absolute right-1.5 h-7 px-2.5 rounded-lg bg-[#1D4ED8] text-white text-[11px] font-semibold cursor-pointer"
          >
            Go
          </button>
        </form>
      </div>

      {/* 1. Full-Width Visual Category Bar (Zero Gap Desktop Distribution, Smooth Mobile Strip) */}
      <section className="bg-white/90 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-2.5 sm:py-3 flex items-center lg:justify-between gap-3 sm:gap-4 overflow-x-auto no-scrollbar">
          <Link
            href="/shop"
            className="flex flex-col items-center gap-1 shrink-0 w-[64px] sm:w-[76px] group"
          >
            <motion.div
              whileHover={{ y: -3, scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              className="specular-card w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-[#1D4ED8]/25 bg-[#EFF4FB] group-hover:border-[#1D4ED8] group-hover:shadow-md flex items-center justify-center"
            >
              <img
                src="/src/assets/images/hero_flagship_atelier_1796229090053.jpg"
                alt="All Bazaar"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <span className="text-[11px] font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors text-center whitespace-nowrap">
              All
            </span>
          </Link>

          {store.departments.map((dept) => {
            const shortLabel = dept.name
              .split('&')[0]
              .replace(/Fashion|Apparel/gi, '')
              .trim();
            return (
              <Link
                key={dept.slug}
                href={`/category/${dept.slug}`}
                className="flex flex-col items-center gap-1 shrink-0 w-[64px] sm:w-[76px] group"
              >
                <motion.div
                  whileHover={{ y: -3, scale: 1.05 }}
                  whileTap={{ scale: 0.93 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  className="specular-card w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] group-hover:border-[#1D4ED8] group-hover:shadow-md"
                >
                  <img
                    src={dept.heroImageUrl}
                    alt={dept.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <span className="text-[11px] font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors text-center whitespace-nowrap">
                  {shortLabel}
                </span>
              </Link>
            );
          })}

          <Link
            href="/flash-sales"
            className="flex flex-col items-center gap-1 shrink-0 w-[64px] sm:w-[76px] group"
          >
            <motion.div
              whileHover={{ y: -3, scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              className="specular-card w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-[#F59E0B]/40 bg-[#FFFBEB] group-hover:border-[#EA580C] group-hover:shadow-md"
            >
              <img
                src="/src/assets/images/product_chronograph_watch_1796229092090.jpg"
                alt="Flash Deals"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <span className="text-[11px] font-semibold text-[#EA580C] text-center whitespace-nowrap">
              Flash Deals
            </span>
          </Link>

          <Link
            href="/gifts"
            className="flex flex-col items-center gap-1 shrink-0 w-[64px] sm:w-[76px] group"
          >
            <motion.div
              whileHover={{ y: -3, scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
              className="specular-card w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] group-hover:border-[#1D4ED8] group-hover:shadow-md"
            >
              <img
                src="/src/assets/images/collection_gift_atelier_1796320652089.jpg"
                alt="Gift Sets"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <span className="text-[11px] font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors text-center whitespace-nowrap">
              Gift Sets
            </span>
          </Link>
        </div>
      </section>

      {/* 2. Gap-Free Hero Carousel + Crisp White Flash Deals Module (Frosted Glass Dock & Cinematic Crossfade) */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {currentSlide && (
            <div
              className="lg:col-span-8 relative rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#0F172A] h-[220px] sm:h-[320px] lg:h-[360px] shadow-sm"
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0, scale: 1.045 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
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

              {/* Top-Right Compact Frosted Glass Controls */}
              {slides.length > 1 && (
                <div className="glass-dark absolute top-3 right-3 z-20 flex items-center gap-1 rounded-full p-1 shadow-lg">
                  <motion.button
                    whileTap={{ scale: 0.86 }}
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                    aria-label="Previous campaign slide"
                    className="w-7 h-7 rounded-full hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                  <span className="font-mono text-[11px] font-semibold text-white/95 px-1 tabular-nums">
                    {slideIdx + 1}/{slides.length}
                  </span>
                  <motion.button
                    whileTap={{ scale: 0.86 }}
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                    aria-label="Next campaign slide"
                    className="w-7 h-7 rounded-full hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </div>
              )}

              {/* Frosted Dark Glass Bottom Caption Dock */}
              <div className="relative z-10 h-full flex flex-col justify-end p-2.5 sm:p-4">
                <div className="glass-dark rounded-xl p-3 sm:p-4 shadow-xl">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={currentSlide.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#FACC15]">
                        {currentSlide.eyebrow}
                      </p>
                      <div className="flex items-end justify-between gap-3 mt-1">
                        <h1 className="font-display text-[17px] sm:text-2xl lg:text-[32px] font-bold leading-[1.15] text-white max-w-xl text-balance line-clamp-2">
                          {currentSlide.title}
                        </h1>
                        <Link
                          href={currentSlide.ctaHref}
                          className="btn-sheen shrink-0 inline-flex items-center gap-1.5 h-9 sm:h-10 px-3.5 sm:px-5 rounded-lg bg-[#FACC15] hover:bg-[#FDE047] active:scale-95 text-[#0F172A] text-xs font-bold transition-all shadow-sm"
                        >
                          <span>Shop Now</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Animated 5.5s Slide Progress Dots */}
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
                              className="block w-full h-full bg-[#FACC15] rounded-full"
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

          {/* Crisp White Structured Flash Deals Panel (Balanced 2-Item Deal Stack, Zero AI Gradient) */}
          <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl flex flex-col justify-between overflow-hidden shadow-sm">
            <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 bg-[#0F2359] text-white flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-bold leading-tight">
                  Flash Drop Deals
                </p>
                <p className="text-[11px] text-white/75 truncate">
                  Code <span className="font-mono font-bold text-[#FACC15]">EZEE15</span> ·{' '}
                  <span className="hidden sm:inline">{deliveryEtaLabel} ({deliveryPin})</span>
                  <span className="sm:hidden">48h · {deliveryPin}</span>
                </p>
              </div>
              <span className="px-2 py-1 rounded bg-white/15 backdrop-blur-sm border border-white/15 font-mono text-[10.5px] sm:text-[11px] font-semibold text-[#FACC15] tabular-nums shrink-0">
                {activeCampaign ? formatCountdownShort(activeCampaign.endsAt, nowMs) : 'Active'}
              </span>
            </div>

            <div className="p-3 sm:p-3.5 space-y-2.5 flex-1 flex flex-col justify-center">
              {flashDeals.map((item) => {
                const pricing = getProductDisplayPricing(item, 0, store.campaigns);
                const firstVariant = item.variants[0];
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1D4ED8]/45 hover:bg-white hover:shadow-sm transition-all"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      className="specular-card w-16 h-16 rounded-lg overflow-hidden bg-white border border-[#E2E8F0] shrink-0"
                    >
                      <ProductVisual
                        product={item}
                        zoomOnHover={false}
                        className="w-full h-full"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase text-[#059669]">
                        {pricing.discountPercent}% OFF · Limited Units
                      </span>
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-xs sm:text-[13px] font-bold text-[#0F172A] truncate block hover:text-[#1D4ED8]"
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
                        whileTap={{ scale: 0.92 }}
                        type="button"
                        onClick={() => addToBag(item.id, firstVariant.id, 1, false)}
                        className="h-8 px-3 rounded-lg bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white border border-[#1D4ED8]/30 text-xs font-bold uppercase shrink-0 transition-colors cursor-pointer"
                      >
                        Add
                      </motion.button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold">
              <Link href="/flash-sales" className="text-[#1D4ED8] hover:underline inline-flex items-center gap-1">
                <span>View All Flash Deals</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link href="/deals" className="text-[#475569] hover:text-[#0F172A]">
                Promo Codes →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. White Card Section: Live Shoppable Bazaar Grid with Gliding Filter Tabs */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3.5 sm:mb-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg sm:text-2xl font-bold text-[#0F172A]">
                Best Deals &amp; Trending
              </h2>
              <Link
                href="/shop"
                className="sm:hidden text-xs font-bold text-[#1D4ED8]"
              >
                See all →
              </Link>
            </div>

            {/* Segmented Gliding Tab Bar */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F1F3F6] border border-[#E2E8F0] overflow-x-auto no-scrollbar">
              {QUICK_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="homeDiscoveryTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#1D4ED8]"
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
              key={activeTab}
              initial={{ opacity: 0.35, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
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
              className="btn-sheen inline-flex items-center gap-2 h-10 sm:h-11 px-6 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors"
            >
              <span>Browse All {store.products.length} Products</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3B. Horizontal Mobile-First New Arrivals & Bestsellers Shelf */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
              New Arrivals &amp; Bestsellers
            </h2>
            <Link
              href="/new-arrivals"
              className="text-xs font-bold text-[#1D4ED8] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>See all</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="flex items-stretch gap-2.5 sm:gap-4 overflow-x-auto no-scrollbar snap-x pb-1">
            {newArrivalsShelf.map((product) => (
              <div key={product.id} className="w-[168px] sm:w-[235px] shrink-0 snap-start flex flex-col [&>article]:flex-1">
                <ProductCard product={product} compact />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Crisp White Combo Value Sets & Verified Brands Shelves (Zero Dark Rainbow Gradients) */}
      <section className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4 space-y-3 sm:space-y-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
                Combo Value Sets
              </h2>
            </div>
            <Link
              href="/deals"
              className="text-xs font-bold text-[#1D4ED8] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>All Deals</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeBundles.map((bundle) => {
              const summary = calculateBundleSubtotal(bundle, store.products, store.campaigns);
              return (
                <div
                  key={bundle.id}
                  className="specular-card bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between hover:bg-white hover:border-[#1D4ED8]/40 hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[#059669]">
                        SAVE {bundle.discountPercent}%
                      </span>
                      <span className="font-mono text-[#64748B]">
                        {bundle.items.length} items
                      </span>
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold mt-1 text-[#0F172A]">
                      {bundle.title}
                    </h3>
                    <p className="hidden sm:block text-xs text-[#475569] mt-1 line-clamp-1">
                      {bundle.subtitle}
                    </p>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                    <div>
                      <p className="font-mono text-base font-bold text-[#0F172A] tabular-nums">
                        {formatINR(summary.bundleTotal)}
                      </p>
                      <p className="font-mono text-xs text-[#94A3B8] line-through tabular-nums">
                        {formatINR(summary.regularTotal)}
                      </p>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={() => addBundleToBag(bundle)}
                      className="btn-sheen h-9 px-4 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Add Set
                    </motion.button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Verified Brands Directory Strip */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
              Shop by Verified Brands
            </h2>
            <Link href="/brands" className="text-xs font-bold text-[#1D4ED8] hover:underline">
              All {activeBrands.length} Brands →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {activeBrands.slice(0, 8).map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="specular-card p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-white hover:border-[#1D4ED8] hover:shadow-sm hover:-translate-y-0.5 transition-all"
              >
                <p className="font-display font-bold text-xs sm:text-sm text-[#0F172A] truncate">
                  {brand.name}
                </p>
                <p className="text-[11px] text-[#475569] truncate mt-0.5">
                  {brand.origin.split('&')[0].trim()}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
