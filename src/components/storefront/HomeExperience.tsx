'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  calculateBundleSubtotal,
  formatINR,
  getProductDisplayPricing,
} from '../../lib/pricing';
import { ProductCard } from './ProductCard';

type QuickDiscoveryTab = 'deals' | 'trending' | 'new' | 'under5k' | 'fast' | 'all';

const QUICK_TABS: Array<{ id: QuickDiscoveryTab; label: string }> = [
  { id: 'deals', label: 'Top Deals' },
  { id: 'trending', label: 'Trending' },
  { id: 'new', label: 'New Arrivals' },
  { id: 'under5k', label: 'Under ₹5,000' },
  { id: 'fast', label: 'Quick Dispatch' },
  { id: 'all', label: 'All Items' },
];

const SHOPPABLE_SHORTCUTS: Array<{
  label: string;
  href: string;
  image: string;
}> = [
  {
    label: 'New In',
    href: '/new-arrivals',
    image: '/src/assets/images/hero_flagship_atelier_1796229090053.jpg',
  },
  {
    label: 'Flash',
    href: '/flash-sales',
    image: '/src/assets/images/product_chronograph_watch_1796229092090.jpg',
  },
  {
    label: 'Overshirts',
    href: '/category/mens-fashion/overshirts-jackets',
    image: '/src/assets/images/fashion_mens_overshirt_1796320650026.jpg',
  },
  {
    label: 'Kurtas',
    href: '/category/womens-fashion/indian-fusion-wear',
    image: '/src/assets/images/fashion_womens_kurta_1796320648737.jpg',
  },
  {
    label: 'Sneakers',
    href: '/category/footwear-carry/sneakers',
    image: '/src/assets/images/footwear_leather_sneaker_1796320649849.jpg',
  },
  {
    label: 'Audio',
    href: '/category/audio-tech/headphones',
    image: '/src/assets/images/product_monolith_audio_1796229089738.jpg',
  },
  {
    label: 'Keyboards',
    href: '/category/audio-tech/keyboards-power',
    image: '/src/assets/images/product_mechanical_keyboard_1796318043614.jpg',
  },
  {
    label: 'Ceramics',
    href: '/category/home-living/ceramics-brewing',
    image: '/src/assets/images/product_ceramic_carafe_1796229090352.jpg',
  },
  {
    label: 'Perfume',
    href: '/category/grooming-fragrance/fine-fragrance',
    image: '/src/assets/images/grooming_amber_parfum_1796320650166.jpg',
  },
  {
    label: 'Gifts',
    href: '/gifts',
    image: '/src/assets/images/collection_gift_atelier_1796320652089.jpg',
  },
];

export function HomeExperience() {
  const { store, addToBag, addBundleToBag } = useStore();
  const slides = store.homepage.heroSlides;
  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<QuickDiscoveryTab>('deals');
  const gridRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (carouselPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [carouselPaused, slides.length]);

  const currentSlide = slides[slideIdx] ?? slides[0];

  const topFlashProduct = useMemo(() => {
    const active = store.products.filter((p) => p.active);
    return [...active].sort((a, b) => {
      const da = getProductDisplayPricing(a, 0, store.campaigns).discountPercent;
      const db = getProductDisplayPricing(b, 0, store.campaigns).discountPercent;
      return db - da;
    })[0];
  }, [store.campaigns, store.products]);

  const topFlashPricing = useMemo(
    () =>
      topFlashProduct
        ? getProductDisplayPricing(topFlashProduct, 0, store.campaigns)
        : null,
    [store.campaigns, topFlashProduct]
  );

  const activeBundles = useMemo(
    () => store.bundles.filter((b) => b.active).slice(0, 3),
    [store.bundles]
  );

  const tabProducts = useMemo(() => {
    const active = store.products.filter((p) => p.active);
    if (activeTab === 'deals') {
      return [...active]
        .sort((a, b) => {
          const da = getProductDisplayPricing(a, 0, store.campaigns).discountPercent;
          const db = getProductDisplayPricing(b, 0, store.campaigns).discountPercent;
          return db - da;
        })
        .slice(0, 15);
    }
    if (activeTab === 'trending') {
      return active.filter((p) => p.trending || p.featured).slice(0, 15);
    }
    if (activeTab === 'new') {
      return active.filter((p) => p.newArrival || p.featured).slice(0, 15);
    }
    if (activeTab === 'under5k') {
      return active
        .filter((p) => getProductDisplayPricing(p, 0, store.campaigns).effectiveUnitPrice <= 5000)
        .slice(0, 15);
    }
    if (activeTab === 'fast') {
      return active.filter((p) => (p.deliveryDays ?? 4) <= 4).slice(0, 15);
    }
    return active;
  }, [activeTab, store.campaigns, store.products]);

  return (
    <main className="bg-white pb-16 lg:pb-12 flex flex-col">
      {/* 1. Shoppable Category Story Row (Top on Mobile, Integrated Below Hero on Desktop) */}
      <section className="order-1 lg:order-2 max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-8 pt-2.5 lg:pt-5 pb-1 lg:pb-2">
        <div className="grid grid-flow-col auto-cols-[64px] sm:auto-cols-[80px] lg:grid-flow-row lg:grid-cols-10 gap-2.5 sm:gap-3.5 px-1 -mx-1 py-1.5 lg:mx-0 lg:px-0 overflow-x-auto lg:overflow-visible no-scrollbar">
          {SHOPPABLE_SHORTCUTS.map((tile) => (
            <Link
              key={tile.label}
              href={tile.href}
              prefetch
              className="flex flex-col items-center gap-1 group"
            >
              <div className="w-[58px] h-[58px] sm:w-[70px] sm:h-[70px] rounded-xl bg-white border border-[#EDEBED] group-hover:border-[#EA580C] group-hover:-translate-y-0.5 p-0.5 transition-all duration-200">
                <div className="w-full h-full rounded-[10px] overflow-hidden bg-[#F5F5F6]">
                  <img
                    src={tile.image}
                    alt={tile.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#282C3F] group-hover:text-[#EA580C] transition-colors text-center truncate w-full">
                {tile.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Single Crisp Editorial Hero + Desktop Flash Spotlight (Compact on Mobile so Products Show Immediately) */}
      <section className="order-2 lg:order-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-8 pt-2 lg:pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {currentSlide && (
            <div
              className="lg:col-span-8 relative rounded-xl overflow-hidden bg-[#282C3F] h-[152px] sm:h-[240px] lg:h-[296px] group"
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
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
                        'linear-gradient(90deg, rgba(40,44,63,0.86) 0%, rgba(40,44,63,0.44) 55%, rgba(40,44,63,0.08) 100%)',
                    }}
                  />
                </motion.div>
              </AnimatePresence>

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                    aria-label="Previous slide"
                    className="opacity-0 group-hover:opacity-100 absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/65 text-white flex items-center justify-center transition-opacity cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                    aria-label="Next slide"
                    className="opacity-0 group-hover:opacity-100 absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/65 text-white flex items-center justify-center transition-opacity cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </>
              )}

              <div className="relative z-10 h-full flex flex-col justify-between p-4 sm:p-7">
                <div className="my-auto max-w-[340px] space-y-1.5 sm:space-y-2.5">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-white/85">
                    {currentSlide.eyebrow}
                  </p>
                  <h1 className="font-display text-lg sm:text-2xl lg:text-3xl font-bold leading-[1.15] text-white text-balance">
                    {currentSlide.title}
                  </h1>
                  <div className="pt-0.5 sm:pt-1">
                    <Link
                      href={currentSlide.ctaHref}
                      prefetch
                      className="inline-flex items-center gap-1.5 h-8 sm:h-10 px-3.5 sm:px-5 rounded-[4px] bg-[#EA580C] hover:bg-[#C2410C] text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      <span>Shop Now</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {slides.length > 1 && (
                  <div className="flex items-center justify-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Desktop Real-Product Flash Deal Spotlight (Pure White Surface, No Muddy Gradients) */}
          {topFlashProduct && topFlashPricing && (
            <div className="hidden lg:flex lg:col-span-4 bg-white border border-[#EDEBED] rounded-xl p-5 flex-col justify-between">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F5F5F6]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                  Flash Drop · {topFlashPricing.discountPercent}% OFF
                </span>
                <Link
                  href="/flash-sales"
                  prefetch
                  className="text-xs font-bold text-[#282C3F] hover:text-[#EA580C] transition-colors"
                >
                  All Flash Deals →
                </Link>
              </div>

              <div className="flex items-center gap-4 my-auto py-3">
                <Link
                  href={`/product/${topFlashProduct.slug}`}
                  prefetch
                  className="w-36 h-40 rounded-lg overflow-hidden bg-[#F5F5F6] border border-[#EDEBED] shrink-0 group"
                >
                  <img
                    src={topFlashProduct.imageUrl}
                    alt={topFlashProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#282C3F]">
                    <span>{(topFlashProduct.rating ?? 4.8).toFixed(1)}</span>
                    <Star className="w-3 h-3 fill-[#03A685] text-[#03A685]" aria-hidden="true" />
                    <span className="text-[#7E818C] font-normal">
                      ({topFlashProduct.reviewCount ?? 42})
                    </span>
                  </div>
                  <Link
                    href={`/product/${topFlashProduct.slug}`}
                    prefetch
                    className="block font-display text-[15px] font-bold text-[#282C3F] hover:text-[#EA580C] leading-snug line-clamp-2 transition-colors"
                  >
                    {topFlashProduct.name}
                  </Link>
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="font-mono text-base font-bold text-[#282C3F] tabular-nums">
                      {formatINR(topFlashPricing.effectiveUnitPrice)}
                    </span>
                    {topFlashPricing.compareAtPrice &&
                      topFlashPricing.compareAtPrice > topFlashPricing.effectiveUnitPrice && (
                        <span className="font-mono text-xs text-[#7E818C] line-through tabular-nums">
                          {formatINR(topFlashPricing.compareAtPrice)}
                        </span>
                      )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#F5F5F6]">
                <button
                  type="button"
                  onClick={() =>
                    addToBag(topFlashProduct.id, topFlashProduct.variants[0]?.id ?? '', 1)
                  }
                  className="flex-1 h-9 rounded-[4px] bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add to Bag</span>
                </button>
                <Link
                  href={`/product/${topFlashProduct.slug}`}
                  prefetch
                  className="h-9 px-3.5 rounded-[4px] border border-[#EDEBED] hover:border-[#282C3F] text-xs font-bold text-[#282C3F] inline-flex items-center justify-center transition-colors"
                >
                  View
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Immediate Shoppable Product Discovery Grid (Appears Right Above/At First Mobile Fold) */}
      <section ref={gridRef} className="order-3 max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-8 pt-4 sm:pt-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 mb-4 border-b border-[#EDEBED]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base sm:text-[21px] font-bold uppercase tracking-wide text-[#282C3F]">
              Trending &amp; Top Deals
            </h2>
            <Link
              href="/shop"
              prefetch
              className="sm:hidden text-xs font-bold text-[#EA580C]"
            >
              See all →
            </Link>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar py-0.5">
            {QUICK_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3 py-1.5 rounded-[4px] text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white border-[#EA580C] bg-[#EA580C]'
                      : 'text-[#535766] bg-white border-[#EDEBED] hover:border-[#282C3F] hover:text-[#282C3F]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
          {tabProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-7 flex justify-center">
          <Link
            href="/shop"
            prefetch
            className="btn-sheen inline-flex items-center gap-2 h-11 px-7 rounded-[4px] bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
          >
            <span>View All {store.products.length} Items</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 4. Value Sets Strip Below Primary Grid */}
      {activeBundles.length > 0 && (
        <section className="order-4 max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-8 pt-8 sm:pt-10">
          <div className="bg-white border border-[#EDEBED] rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-base sm:text-[18px] font-bold uppercase tracking-wide text-[#282C3F]">
                Value Sets
              </h2>
              <Link
                href="/deals"
                prefetch
                className="text-xs font-bold text-[#EA580C] hover:underline whitespace-nowrap shrink-0"
              >
                Deals &amp; Coupons →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
              {activeBundles.map((bundle) => {
                const summary = calculateBundleSubtotal(bundle, store.products, store.campaigns);
                const firstProd = store.products.find((p) => p.id === bundle.items[0]?.productId);
                return (
                  <button
                    key={bundle.id}
                    type="button"
                    onClick={() => addBundleToBag(bundle)}
                    className="group flex items-center gap-3.5 p-2.5 rounded-lg border border-[#EDEBED] hover:border-[#EA580C] bg-white text-left transition-colors cursor-pointer"
                  >
                    <div className="relative w-20 h-22 rounded-md overflow-hidden bg-[#F5F5F6] shrink-0">
                      {firstProd && (
                        <img
                          src={firstProd.imageUrl}
                          alt={bundle.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="font-mono text-[10.5px] font-bold text-[#03A685]">
                        Save {bundle.discountPercent}% · {formatINR(summary.savings)} off
                      </span>
                      <p className="text-sm font-bold text-[#282C3F] group-hover:text-[#EA580C] truncate transition-colors">
                        {bundle.title}
                      </p>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono text-xs font-bold text-[#282C3F] tabular-nums">
                          {formatINR(summary.bundleTotal)}
                        </span>
                        <span className="font-mono text-[11px] text-[#7E818C] line-through tabular-nums">
                          {formatINR(summary.regularTotal)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
