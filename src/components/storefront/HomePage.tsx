import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Layers,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { Brand, Bundle, Campaign, Offer, Product } from '../../types/store';
import type { StorefrontRoute } from '../../types/navigation';
import { DEPARTMENT_CARDS, HERO_LOOKBOOK_SLIDES } from '../../data/catalogMeta';
import {
  calculateBundleSubtotal,
  formatMoney,
  getProductDisplayPricing,
} from '../../lib/pricing';
import { ProductCard } from './ProductCard';

interface HomePageProps {
  products: Product[];
  brands: Brand[];
  campaigns: Campaign[];
  bundles: Bundle[];
  offers: Offer[];
  wishlistProductIds: string[];
  onNavigate: (route: StorefrontRoute) => void;
  onOpenProduct: (product: Product, variantId?: string) => void;
  onQuickView: (product: Product, variantId?: string) => void;
  onQuickAdd: (product: Product, variantId?: string) => void;
  onToggleWishlist: (productId: string) => void;
  onAddBundleToBag: (bundle: Bundle) => void;
  onApplyOfferCode: (code: string) => void;
  onOpenPartnerModal: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  brands,
  campaigns,
  bundles,
  offers,
  wishlistProductIds,
  onNavigate,
  onOpenProduct,
  onQuickView,
  onQuickAdd,
  onToggleWishlist,
  onAddBundleToBag,
  onApplyOfferCode,
  onOpenPartnerModal,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    HERO_LOOKBOOK_SLIDES[0].hotspots[0]?.id ?? null
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const activeProducts = products.filter((p) => p.active);
  const activeBrands = brands.filter((b) => b.status === 'ACTIVE');
  const activeBundles = bundles.filter((b) => b.active);
  const heroOffer = offers.find((o) => o.active) ?? offers[0];

  const currentSlide = HERO_LOOKBOOK_SLIDES[slideIdx] ?? HERO_LOOKBOOK_SLIDES[0];

  // Pick 3 real discounted spotlight products for the Crimson Winter Sale showcase
  const nowIso = new Date().toISOString();
  const saleSpotlight = activeProducts
    .map((product) => {
      const pricing = getProductDisplayPricing(product, 0, campaigns, nowIso);
      const original =
        pricing.appliedCampaign
          ? pricing.regularUnitPrice
          : product.compareAtPrice && product.compareAtPrice > pricing.effectiveUnitPrice
            ? product.compareAtPrice
            : null;
      const savings = original ? original - pricing.effectiveUnitPrice : 0;
      return { product, pricing, original, savings };
    })
    .filter((entry) => entry.savings > 0)
    .slice(0, 3);

  // Pick 4 highlighted trending/new objects for the discovery showcase
  const trendingProducts = [
    ...activeProducts.filter((p) => p.statusTag === 'New Release'),
    ...activeProducts.filter((p) => p.featured && p.statusTag !== 'New Release'),
  ].slice(0, 4);

  const handleSlideChange = (nextIdx: number) => {
    const wrapped = (nextIdx + HERO_LOOKBOOK_SLIDES.length) % HERO_LOOKBOOK_SLIDES.length;
    setSlideIdx(wrapped);
    setActiveHotspotId(HERO_LOOKBOOK_SLIDES[wrapped].hotspots[0]?.id ?? null);
  };

  const handleCopyAndApply = (code: string) => {
    setCopiedCode(code);
    onApplyOfferCode(code);
    window.setTimeout(() => setCopiedCode(null), 2200);
  };

  const activeHotspot =
    currentSlide.hotspots.find((h) => h.id === activeHotspotId) ?? null;
  const hotspotProduct = activeHotspot
    ? activeProducts.find((p) => p.id === activeHotspot.productId) ?? null
    : null;

  return (
    <div className="bg-[#FAF9F6]">
      {/* 1. FULL-BLEED INTERACTIVE LOOKBOOK HERO WITH SHOPPABLE HOTSPOTS */}
      <section aria-label="Featured seasonal campaigns" className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-3 sm:pt-5">
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#1D1A17] min-h-[500px] sm:min-h-[540px] lg:min-h-[600px] shadow-[0_24px_60px_-24px_rgba(20,18,16,0.3)]">
          {/* Background Campaign Photograph */}
          <img
            src={currentSlide.imageUrl}
            alt={currentSlide.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700"
          />

          {/* Calibrated Scrim for Editorial Legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#141210]/85 via-[#141210]/45 to-[#141210]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/70 via-transparent to-transparent sm:hidden" />

          {/* Interactive Shoppable Hotspots (Desktop & Tablet) */}
          <div className="hidden md:block">
            {currentSlide.hotspots.map((spot) => {
              const isSelected = spot.id === activeHotspotId;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveHotspotId(isSelected ? null : spot.id)}
                  aria-label={`Inspect ${spot.label} in lookbook`}
                  style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isSelected
                      ? 'bg-[#E5C17B] text-[#141210] scale-110 shadow-lg ring-4 ring-white/35'
                      : 'bg-white/90 text-[#141210] hover:scale-110 ring-4 ring-white/25'
                  }`}
                >
                  <Plus
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isSelected ? 'rotate-45' : ''
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Left Editorial Narrative */}
          <div className="relative z-10 h-full min-h-[500px] sm:min-h-[540px] lg:min-h-[600px] p-6 sm:p-10 lg:p-14 flex flex-col justify-between">
            <div className="max-w-xl pt-4 sm:pt-8">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5C17B]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentSlide.eyebrow}</span>
              </p>

              <h1 className="mt-3 font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.05] text-white text-balance">
                {currentSlide.title}
              </h1>

              <p className="mt-4 text-sm sm:text-base text-[#E7E3DA] leading-relaxed max-w-md">
                {currentSlide.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      currentSlide.ctaHref === 'deals'
                        ? { page: 'deals' }
                        : { page: 'catalog', category: currentSlide.ctaCategory ?? 'All' }
                    )
                  }
                  className="btn-sheen inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white text-[#141210] text-sm font-semibold hover:bg-[#E5C17B] transition-colors cursor-pointer whitespace-nowrap shadow-md"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'deals' })}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-4 h-4 text-[#E5C17B]" />
                  <span>Explore Offers &amp; Sets</span>
                </button>
              </div>
            </div>

            {/* Bottom Row: Numerical Slide Controls + Interactive Hotspot Preview Card */}
            <div className="mt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              {/* Slide Switcher */}
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 p-1">
                  <button
                    type="button"
                    onClick={() => handleSlideChange(slideIdx - 1)}
                    aria-label="Previous campaign slide"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-2.5 font-mono text-xs font-medium text-white tabular-nums">
                    0{slideIdx + 1} / 0{HERO_LOOKBOOK_SLIDES.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSlideChange(slideIdx + 1)}
                    aria-label="Next campaign slide"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="hidden lg:flex items-center gap-2">
                  {HERO_LOOKBOOK_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSlideChange(idx)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        idx === slideIdx
                          ? 'bg-white text-[#141210]'
                          : 'bg-black/25 text-white/80 hover:text-white border border-white/15'
                      }`}
                    >
                      {s.eyebrow.split('·')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shoppable Hotspot Card */}
              {hotspotProduct && (
                <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3.5 border border-white/60 shadow-xl flex items-center gap-3.5 max-w-sm">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(hotspotProduct)}
                    className="w-16 h-14 rounded-xl overflow-hidden bg-[#F3F1EC] shrink-0 cursor-pointer"
                  >
                    <img
                      src={hotspotProduct.imageUrl}
                      alt={hotspotProduct.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#0F3D33]">
                      Featured in Scene
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(hotspotProduct)}
                      className="text-left text-xs font-semibold text-[#141210] hover:text-[#0F3D33] truncate block w-full cursor-pointer"
                    >
                      {hotspotProduct.name}
                    </button>
                    <p className="mt-0.5 font-mono text-xs font-bold text-[#141210]">
                      {formatMoney(
                        getProductDisplayPricing(hotspotProduct, 0, campaigns, nowIso)
                          .effectiveUnitPrice
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(hotspotProduct)}
                    className="shrink-0 px-3 py-2 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] transition-colors cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Store Service Guarantees Strip */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-3 border-b border-[#E5E2DA] text-xs text-[#57534E]">
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[#0F3D33] shrink-0" />
            <span>
              <strong className="text-[#141210]">Free Express Delivery</strong> over $150
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#0F3D33] shrink-0" />
            <span>
              <strong className="text-[#141210]">Card &amp; Cash on Delivery</strong> supported
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <RotateCcw className="w-4 h-4 text-[#0F3D33] shrink-0" />
            <span>
              <strong className="text-[#141210]">30-Day Hassle-Free Returns</strong>
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Layers className="w-4 h-4 text-[#0F3D33] shrink-0" />
            <span>
              <strong className="text-[#141210]">{activeBrands.length} Vetted Houses</strong> · 2–5 yr warranty
            </span>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY DEPARTMENT — COLOR-TINTED ARCHITECTURAL CARDS */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F3D33]">
              Explore Departments
            </p>
            <h2 className="mt-1 font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141210]">
              Shop by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'catalog', category: 'All' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141210] hover:text-[#0F3D33] cursor-pointer"
          >
            <span>Browse Full Catalog ({activeProducts.length})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {DEPARTMENT_CARDS.map((dept) => {
            const deptProducts = activeProducts.filter((p) => p.category === dept.category);
            const minPrice = deptProducts.reduce(
              (min, p) => Math.min(min, p.price),
              deptProducts[0]?.price ?? 74
            );
            return (
              <button
                key={dept.category}
                type="button"
                onClick={() =>
                  onNavigate({ page: 'catalog', category: dept.category })
                }
                style={{ backgroundColor: dept.surfaceBg }}
                className="group rounded-2xl p-5 text-left border border-black/5 hover:border-black/15 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between cursor-pointer"
              >
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-white/60 mb-4">
                  <img
                    src={dept.imageUrl}
                    alt={dept.headline}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className="font-serif text-xl font-semibold"
                      style={{ color: dept.accentText }}
                    >
                      {dept.headline}
                    </h3>
                    <span className="font-mono text-[11px] font-medium text-[#57534E]">
                      {deptProducts.length} items
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                    {dept.tagline}
                  </p>
                  <div className="mt-3 pt-3 border-t border-black/8 flex items-center justify-between text-xs font-semibold text-[#141210]">
                    <span>From {formatMoney(minPrice)}</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Shop <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. WINTER SALE & FLASH PRIVILEGES — TERRACOTTA CRIMSON & CHAMPAGNE COLOR BLOCK */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-6">
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-[#9A2B1F] via-[#832319] to-[#651912] text-white p-6 sm:p-10 lg:p-12 shadow-[0_24px_60px_-20px_rgba(154,43,31,0.35)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left High-Energy Merchandising Copy */}
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6EE]/15 border border-[#FAF6EE]/25 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAD7C8]">
                <Flame className="w-3.5 h-3.5 text-[#FDE047]" />
                Seasonal Studio Sale
              </span>

              <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-[1.1] text-white text-balance">
                Limited reductions across flagship studio pieces.
              </h2>

              <p className="text-sm text-[#F5D6CE] leading-relaxed">
                Combine seasonal campaign pricing with{' '}
                <strong className="text-white">code {heroOffer?.code ?? 'EZEE15'}</strong> for{' '}
                {heroOffer?.type === 'percentage'
                  ? `${heroOffer.value}% additional savings`
                  : `${formatMoney(heroOffer?.value ?? 25)} off`}{' '}
                at checkout on orders over {formatMoney(heroOffer?.minSubtotal ?? 150)}.
              </p>

              {/* Interactive Coupon Copy / Apply Ticket */}
              {heroOffer && (
                <div className="rounded-2xl bg-[#FAF6EE] text-[#141210] p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9A2B1F]">
                      Instant Checkout Code
                    </p>
                    <p className="font-mono text-lg font-bold tracking-wide text-[#141210]">
                      {heroOffer.code}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyAndApply(heroOffer.code)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#9A2B1F] text-white text-xs font-semibold hover:bg-[#781E15] transition-colors cursor-pointer shrink-0"
                  >
                    {copiedCode === heroOffer.code ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Applied to Bag</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Apply {heroOffer.code}</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="pt-1 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'catalog', category: 'All', onlySale: true })
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#9A2B1F] text-xs font-semibold hover:bg-[#FAF6EE] transition-colors cursor-pointer"
                >
                  <span>Shop All Sale Pieces</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'deals' })}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/30 text-white text-xs font-semibold hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span>View All 3 Promo Codes</span>
                </button>
              </div>
            </div>

            {/* Right 3 Spotlight Sale Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {saleSpotlight.map(({ product, pricing, original, savings }) => (
                <div
                  key={product.id}
                  className="rounded-2xl bg-[#FAF8F4] text-[#141210] p-3.5 flex flex-col justify-between shadow-lg border border-white/60"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="relative block w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#F1EFE9] cursor-pointer group"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#9A2B1F] text-white text-[10px] font-semibold">
                        Save {formatMoney(savings)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="mt-3 text-left text-sm font-semibold text-[#141210] hover:text-[#9A2B1F] line-clamp-1 cursor-pointer block w-full"
                    >
                      {product.name}
                    </button>
                    <p className="text-[11px] text-[#78716C]">{product.category}</p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#E6E3DC] flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-sm font-bold text-[#9A2B1F] tabular-nums">
                        {formatMoney(pricing.effectiveUnitPrice)}
                      </span>
                      {original && (
                        <span className="block font-mono text-[10px] text-[#A8A29E] line-through tabular-nums">
                          {formatMoney(original)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(product)}
                      className="px-3 py-1.5 rounded-full bg-[#141210] text-white text-[11px] font-semibold hover:bg-[#9A2B1F] transition-colors cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. NEW RELEASES & TRENDING NOW DISCOVERY GRID */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A2B1F]">
              Just Arrived &amp; Bestsellers
            </p>
            <h2 className="mt-1 font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141210]">
              Trending in the Studio
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'catalog', category: 'All' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141210] hover:text-[#0F3D33] cursor-pointer"
          >
            <span>View All 12 Objects</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              brands={brands}
              campaigns={campaigns}
              isWishlisted={wishlistProductIds.includes(product.id)}
              nowIso={nowIso}
              onOpenProduct={onOpenProduct}
              onQuickView={onQuickView}
              onQuickAdd={onQuickAdd}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      </section>

      {/* 5. CURATED HARDWARE SETS — DEEP FOREST EMERALD EDITORIAL SHOWCASE */}
      {activeBundles.length > 0 && (
        <section className="bg-[#0F3D33] text-[#FAF8F4] py-14 md:py-18">
          <div className="max-w-[1280px] mx-auto px-4 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5C17B]">
                  Complete-The-Setup Pairings
                </p>
                <h2 className="mt-1 font-serif text-3xl md:text-4xl font-semibold text-white">
                  Curated Hardware Sets
                </h2>
                <p className="mt-2 text-sm text-[#C7DAD3] max-w-xl">
                  Thoughtfully matched instruments bundled with automatic 10%–14% set reductions inside your bag.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'deals' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E5C17B] text-[#141210] text-xs font-semibold hover:bg-white transition-colors cursor-pointer self-start md:self-auto"
              >
                <span>All Bundles &amp; Privileges</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {activeBundles.map((bundle) => {
                const stats = calculateBundleSubtotal(bundle, products);
                return (
                  <article
                    key={bundle.id}
                    className="rounded-2xl bg-[#FAF8F4] text-[#141210] p-6 flex flex-col justify-between gap-5 shadow-xl"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#0F3D33] uppercase tracking-wider text-[11px]">
                          Save {bundle.discountPercent}% Set
                        </span>
                        <span className="font-mono text-[#15803D] tabular-nums">
                          -{formatMoney(stats.savings)}
                        </span>
                      </div>

                      <h3 className="mt-2 font-serif text-2xl font-semibold text-[#141210]">
                        {bundle.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
                        {bundle.subtitle}
                      </p>

                      {/* Bundle Pieces Visual Strip */}
                      <div className="mt-4 space-y-2.5">
                        {bundle.items.map((bi) => {
                          const itemProd = products.find((p) => p.id === bi.productId);
                          if (!itemProd) return null;
                          return (
                            <button
                              key={bi.productId}
                              type="button"
                              onClick={() => onOpenProduct(itemProd, bi.variantId)}
                              className="w-full flex items-center gap-3 p-2 rounded-xl bg-white border border-[#E6E3DC] hover:border-[#0F3D33] text-left transition-colors cursor-pointer"
                            >
                              <img
                                src={itemProd.imageUrl}
                                alt={itemProd.name}
                                referrerPolicy="no-referrer"
                                className="w-12 h-10 rounded-lg object-cover bg-[#F3F1EC] shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-[#141210] truncate">
                                  {itemProd.name}
                                </p>
                                <p className="font-mono text-[11px] text-[#78716C]">
                                  {formatMoney(itemProd.price)}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E6E3DC] flex items-center justify-between gap-3">
                      <div>
                        <span className="font-mono text-xl font-bold text-[#141210] tabular-nums">
                          {formatMoney(stats.bundleTotal)}
                        </span>
                        <span className="ml-2 font-mono text-xs text-[#A8A29E] line-through tabular-nums">
                          {formatMoney(stats.regularTotal)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddBundleToBag(bundle)}
                        className="btn-sheen px-4 py-2.5 rounded-full bg-[#0F3D33] text-white text-xs font-semibold hover:bg-[#141210] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        + Add Set
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 6. DESIGN HOUSES & PARTNER STUDIO SPOTLIGHT */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-14 md:py-16">
        <div className="rounded-3xl bg-[#F2EFE8] border border-[#E4E0D6] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E471B]">
              Partner Brand House
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#141210] leading-tight">
              Four independent studios under one dispatch standard.
            </h2>
            <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
              Explore pieces crafted in San Francisco, Munich, Gifu, Copenhagen, and Biel—each inspected before dispatch and covered by 2–5 year warranties.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenPartnerModal}
                className="px-5 py-2.5 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] transition-colors cursor-pointer"
              >
                Apply as a Partner Studio
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'catalog', category: 'All' })}
                className="px-5 py-2.5 rounded-full bg-white border border-[#DCD7CC] text-[#141210] text-xs font-semibold hover:border-[#141210] transition-colors cursor-pointer"
              >
                Explore All Studios
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeBrands.map((brand) => {
              const count = activeProducts.filter((p) => p.brandId === brand.id).length;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'catalog', category: 'All', brandId: brand.id })
                  }
                  className="text-left p-5 rounded-2xl bg-white border border-[#E5E2DA] hover:border-[#0F3D33] transition-all hover:-translate-y-0.5 cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#78716C]">
                    <span className="font-mono uppercase">{brand.origin}</span>
                    <span className="font-semibold text-[#0F3D33]">
                      {brand.tier === 'IN_HOUSE' ? 'In-House' : 'Partner'}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-[#141210] group-hover:text-[#0F3D33] transition-colors">
                    {brand.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#57534E] line-clamp-2 leading-relaxed">
                    {brand.tagline}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[#141210] inline-flex items-center gap-1">
                    <span>Explore {count} Objects</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
