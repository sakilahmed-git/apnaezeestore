'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import {
  Award,
  Banknote,
  Check,
  ChevronRight,
  CreditCard,
  Heart,
  HelpCircle,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  ThumbsUp,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { getProductReviews, PRODUCT_PAIRINGS, type ProductReview } from '@/src/data/catalogMeta';
import { formatINR, getProductDisplayPricing } from '@/src/lib/pricing';
import {
  computeBestOfferForUnitPrice,
  computeMonthlyEmiInr,
  computeRatingDistribution,
} from '@/src/lib/pdpHelpers';
import { ProductCard } from '@/src/components/storefront/ProductCard';
import { ProductVisual } from '@/src/components/storefront/ProductVisual';
import { SwipePinchGallery } from '@/src/components/storefront/SwipePinchGallery';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    store,
    addToBag,
    applyPromo,
    toggleWishlist,
    recordRecentlyViewed,
    showToast,
    deliveryPin,
    setDeliveryPin,
  } = useStore();

  const product = store.products.find(
    (p) => p.slug === params.slug || p.id === params.slug
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState<'specs' | 'qa' | 'warranty'>('specs');
  const [pinCode, setPinCode] = useState(deliveryPin);
  const [pinEstimate, setPinEstimate] = useState<string | null>(null);
  const [selectedPairingIds, setSelectedPairingIds] = useState<string[]>([]);

  // Track visibility of inline CTA buttons so sticky mobile dock NEVER doubles them
  const inlineCtaRef = useRef<HTMLDivElement | null>(null);
  const [isInlineCtaVisible, setIsInlineCtaVisible] = useState(true);

  // Interactive reviews state (helpful votes + inline new review)
  const [helpfulMap, setHelpfulMap] = useState<Record<string, boolean>>({});
  const [customReviews, setCustomReviews] = useState<ProductReview[]>([]);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');

  useEffect(() => {
    setPinCode(deliveryPin);
  }, [deliveryPin]);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(
        product.variants.find((v) => v.stock > 0)?.id ?? product.variants[0]?.id ?? ''
      );
      setQuantity(1);
      setSelectedPairingIds((PRODUCT_PAIRINGS[product.id] ?? []).slice(0, 2));
      setCustomReviews([]);
      setReviewFormOpen(false);
      recordRecentlyViewed(product.id);
    }
  }, [product, recordRecentlyViewed]);

  useEffect(() => {
    const el = inlineCtaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInlineCtaVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.1, rootMargin: '-96px 0px 0px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [product?.id]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [
      ...(product.imageUrl ? [product.imageUrl] : []),
      ...(product.galleryImages ?? []),
    ];
    return Array.from(new Set(list));
  }, [product]);

  if (!product) {
    return (
      <main className="max-w-[1400px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#282C3F]">
          Product not found
        </h1>
        <p className="text-sm text-[#535766]">This item may have been archived or moved.</p>
        <Link
          href="/shop"
          className="inline-flex items-center h-10 px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold"
        >
          Return to Store
        </Link>
      </main>
    );
  }

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const brand = store.brands.find((b) => b.id === product.brandId);
  const dept = store.departments.find((d) => d.slug === product.departmentSlug);
  const pricing = getProductDisplayPricing(
    product,
    variant?.priceDelta ?? 0,
    store.campaigns
  );
  const isWishlisted = store.customerProfile.wishlistProductIds.includes(product.id);
  const baseReviews = getProductReviews(product.id);
  const allReviews = [...customReviews, ...baseReviews];
  const activeOffers = store.offers.filter((o) => o.active);
  const bestOffer = computeBestOfferForUnitPrice(pricing.effectiveUnitPrice, store.offers);
  const emiInfo = computeMonthlyEmiInr(pricing.effectiveUnitPrice, 3);
  const ratingScore = product.rating ?? 4.8;
  const ratingCount = (product.reviewCount ?? baseReviews.length) + customReviews.length;
  const ratingBars = computeRatingDistribution(ratingScore);

  const pairedIds = PRODUCT_PAIRINGS[product.id] ?? [];
  const pairedProducts = pairedIds
    .map((id) => store.products.find((p) => p.id === id && p.active))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const selectedPairedProducts = pairedProducts.filter((p) =>
    selectedPairingIds.includes(p.id)
  );
  const pairingCombinedTotal =
    pricing.effectiveUnitPrice +
    selectedPairedProducts.reduce(
      (sum, p) => sum + getProductDisplayPricing(p, 0, store.campaigns).effectiveUnitPrice,
      0
    );

  const relatedProducts = store.products
    .filter((p) => p.active && p.id !== product.id && p.departmentSlug === product.departmentSlug)
    .slice(0, 6);

  const recentlyViewed = store.customerProfile.recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => store.products.find((p) => p.id === id && p.active))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 6);

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = setDeliveryPin(pinCode);
    if (!res.ok) {
      setPinEstimate(res.error ?? 'Enter a valid 6-digit Indian PIN code.');
      return;
    }
    const cleaned = pinCode.replace(/\D/g, '');
    setPinEstimate(`PIN ${cleaned}: Delivery in 3–5 business days · COD ready`);
  };

  const handleBuyNow = () => {
    if (!variant || variant.stock <= 0) return;
    addToBag(product.id, variant.id, quantity, false);
    router.push('/checkout');
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: product.subtitle, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast('Product link copied');
    } catch {
      showToast('Copy address bar URL to share');
    }
  };

  const togglePairingSelection = (id: string) => {
    setSelectedPairingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddPairings = () => {
    if (!variant || variant.stock <= 0) return;
    addToBag(product.id, variant.id, 1, false);
    for (const paired of selectedPairedProducts) {
      const firstAvail = paired.variants.find((v) => v.stock > 0);
      if (firstAvail) {
        addToBag(paired.id, firstAvail.id, 1, false);
      }
    }
    showToast(
      `Added ${1 + selectedPairedProducts.length} item${selectedPairedProducts.length > 0 ? 's' : ''} to bag`
    );
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewBody.trim()) return;
    const entry: ProductReview = {
      id: `rev-user-${Date.now()}`,
      author: store.customerProfile.name.split(' ')[0] || 'Verified Buyer',
      location: store.customerProfile.defaultAddress.city || 'India',
      rating: reviewRating,
      title: reviewTitle.trim(),
      body: reviewBody.trim(),
      verifiedFinish: variant?.label ?? 'Studio Edition',
      date: 'Just now',
    };
    setCustomReviews((prev) => [entry, ...prev]);
    setReviewTitle('');
    setReviewBody('');
    setReviewFormOpen(false);
    showToast('Review posted');
  };

  const hasSizedVariants = product.variants.some((v) => v.size && v.size !== 'One Size');
  const codAllowed =
    store.paymentConfig.codEnabled &&
    pricing.effectiveUnitPrice <= store.paymentConfig.codMaxOrderInr;

  const productFaqs = [
    {
      q: 'How do materials and finish hold up to daily use?',
      a: `Crafted using ${product.materials.join(', ')} in ${brand?.origin ?? 'India'}. Built under strict studio QC inspection.`,
    },
    {
      q: 'What are the exchange and return terms?',
      a: `Complimentary 14-day doorstep size swap or refund with pickup via ${store.shippingConfig.courierPartner}.`,
    },
    {
      q: 'Is manufacturer warranty covered?',
      a: product.warranty,
    },
  ];

  return (
    <main className="min-h-screen bg-white pb-20 lg:pb-12">
      {/* Slim Breadcrumbs */}
      <div className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 h-8 sm:h-9 flex items-center gap-1.5 text-[11px] text-[#535766] overflow-x-auto no-scrollbar">
          <Link href="/" prefetch className="hover:text-[#EA580C] shrink-0">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
          {dept && (
            <>
              <Link href={`/category/${dept.slug}`} prefetch className="hover:text-[#EA580C] shrink-0">
                {dept.name}
              </Link>
              <ChevronRight className="w-3 h-3 shrink-0" aria-hidden="true" />
            </>
          )}
          <span className="text-[#282C3F] font-semibold truncate">{product.name}</span>
        </div>
      </div>

      {/* Main Split Workspace — Compact Mobile First-Glance */}
      <section className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-10 items-start">
          {/* Gallery with Mobile Pinch-Zoom + Left/Right Swipe */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <SwipePinchGallery
              key={product.id}
              product={product}
              images={gallery}
              discountPercent={pricing.discountPercent}
              overlayTopRight={
                <>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                    className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm border transition-colors cursor-pointer ${
                      isWishlisted
                        ? 'bg-[#E11D48] text-white border-[#E11D48]'
                        : 'bg-white/95 text-[#282C3F] border-[#EDEBED] hover:border-[#EA580C]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share product"
                    className="w-9 h-9 rounded-full bg-white/95 border border-[#EDEBED] hover:border-[#EA580C] text-[#282C3F] flex items-center justify-center shadow-sm cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </>
              }
              mobileBottomLeftBadge={
                <div className="px-2 py-0.5 rounded-[2px] bg-white/92 backdrop-blur-xs border border-[#EDEBED] inline-flex items-center gap-1 text-[11px] font-bold text-[#282C3F]">
                  <span>{ratingScore.toFixed(1)}</span>
                  <Star className="w-3 h-3 fill-[#03A685] text-[#03A685]" aria-hidden="true" />
                  <span className="text-[#535766] font-semibold">| {ratingCount}</span>
                </div>
              }
            />
          </div>

          {/* Fast-Scan Professional Buy Card */}
          <div className="lg:col-span-5 space-y-3">
            <div className="bg-white border border-[#EDEBED] rounded-2xl p-3.5 sm:p-5 space-y-2.5 sm:space-y-3.5 shadow-xs">
              {/* Brand + Product-Grid Matching Emerald Rating */}
              <div className="flex items-center justify-between gap-2 text-[11px]">
                {brand ? (
                  <Link
                    href={`/brands/${brand.slug}`}
                    className="font-bold uppercase tracking-wider text-[#EA580C] hover:underline truncate"
                  >
                    {brand.name}
                  </Link>
                ) : (
                  <span className="font-bold uppercase tracking-wider text-[#535766] truncate">
                    {product.category}
                  </span>
                )}
                <div className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#F5F5F6] border border-[#EDEBED] text-[11px] font-bold text-[#282C3F] shrink-0">
                  <span>{ratingScore.toFixed(1)}</span>
                  <Star className="w-3 h-3 fill-[#03A685] text-[#03A685]" aria-hidden="true" />
                  <span className="text-[#535766] font-semibold">| {ratingCount}</span>
                </div>
              </div>

              {/* Concise Single-Focus Product Title */}
              <h1 className="font-display text-base sm:text-xl lg:text-[22px] font-bold text-[#282C3F] leading-snug">
                {product.name}
              </h1>

              {/* Proportional Price Row + Best Price / No-Cost EMI + Horizontal 1-Tap Offers */}
              <div className="py-2 sm:py-2.5 border-y border-[#EDEBED] space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-mono text-lg sm:text-2xl font-bold text-[#282C3F] tabular-nums">
                      {formatINR(pricing.effectiveUnitPrice)}
                    </span>
                    {pricing.compareAtPrice && (
                      <span className="font-mono text-xs text-[#94A3B8] line-through tabular-nums">
                        {formatINR(pricing.compareAtPrice)}
                      </span>
                    )}
                    {pricing.discountPercent > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-[#FFF7ED] text-[#EA580C] font-mono text-[10.5px] font-bold">
                        {pricing.discountPercent}% OFF
                      </span>
                    )}
                  </div>

                  <span
                    className={`font-mono text-[10.5px] font-bold shrink-0 ${
                      variant && variant.stock <= 5 && variant.stock > 0
                        ? 'text-[#EA580C]'
                        : variant && variant.stock > 0
                          ? 'text-[#03A685]'
                          : 'text-[#E11D48]'
                    }`}
                  >
                    {variant && variant.stock > 0
                      ? variant.stock <= 5
                        ? `Only ${variant.stock} left`
                        : 'In Stock'
                      : 'Sold Out'}
                  </span>
                </div>

                {/* Tax Note + Live Best Offer & EMI Line */}
                <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] text-[#535766]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-[#535766]">Incl. taxes</span>
                    {emiInfo.eligible && (
                      <>
                        <span className="text-[#CBD5E1]">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#282C3F]">
                          <CreditCard className="w-3 h-3 text-[#EA580C]" aria-hidden="true" />
                          EMI from <strong className="font-mono">{formatINR(emiInfo.monthlyAmount)}/mo</strong>
                        </span>
                      </>
                    )}
                  </div>
                  {bestOffer && bestOffer.unlocked && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = applyPromo(bestOffer.offer.code);
                        showToast(res.message);
                      }}
                      className="text-[11px] font-bold text-[#03A685] hover:underline cursor-pointer"
                    >
                      Best price {formatINR(bestOffer.netPrice)} ({bestOffer.offer.code})
                    </button>
                  )}
                </div>

                {/* Horizontal 1-Tap Coupon Selector (Wraps cleanly on desktop) */}
                {activeOffers.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible sm:flex-wrap no-scrollbar py-1 px-0.5 -mx-0.5">
                    {activeOffers.map((offer) => {
                      const applied = store.appliedPromoCode === offer.code;
                      const label =
                        offer.type === 'percentage'
                          ? `${offer.value}% off ₹${offer.minSubtotal.toLocaleString('en-IN')}+`
                          : `₹${offer.value} off ₹${offer.minSubtotal.toLocaleString('en-IN')}+`;
                      return (
                        <button
                          key={offer.id}
                          type="button"
                          onClick={() => {
                            const res = applyPromo(offer.code);
                            showToast(res.message);
                          }}
                          className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[10.5px] font-semibold border shrink-0 transition-colors cursor-pointer ${
                            applied
                              ? 'bg-[#03A685] text-white border-[#03A685]'
                              : 'bg-white text-[#282C3F] border-[#EDEBED] hover:border-[#EA580C] hover:text-[#EA580C]'
                          }`}
                        >
                          {applied ? (
                            <Check className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <Tag className="w-3 h-3 text-[#EA580C]" aria-hidden="true" />
                          )}
                          <span className="font-mono">{offer.code}</span>
                          <span>· {label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Variant Selector — Horizontal Scroll on Mobile, 2-Col Grid on Desktop */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-[#535766]">
                    Option: <strong className="text-[#282C3F]">{variant?.label}</strong>
                  </span>
                  <div className="flex items-center gap-2.5">
                    {hasSizedVariants && (
                      <button
                        type="button"
                        onClick={() => setSizeGuideOpen(true)}
                        className="inline-flex items-center gap-1 font-bold text-[#EA580C] hover:underline cursor-pointer"
                      >
                        <Ruler className="w-3 h-3" aria-hidden="true" />
                        <span>Size Guide</span>
                      </button>
                    )}
                    <span className="hidden sm:inline font-mono text-[10.5px] text-[#535766]">
                      {variant?.sku}
                    </span>
                  </div>
                </div>

                <div className="flex overflow-x-auto sm:overflow-visible no-scrollbar gap-2 py-1 px-0.5 -mx-0.5 sm:mx-0 sm:px-0 sm:py-0.5 sm:grid sm:grid-cols-2">
                  {product.variants.map((v) => {
                    const active = v.id === variant?.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`px-2.5 py-1.5 rounded-xl border text-left flex items-center gap-2 shrink-0 min-w-[136px] sm:min-w-0 transition-all cursor-pointer ${
                          active
                            ? 'border-[#EA580C] bg-[#FFF7ED] ring-1 ring-[#EA580C]'
                            : 'border-[#EDEBED] bg-white hover:border-[#94A3B8]'
                        } ${v.stock <= 0 ? 'opacity-50' : ''}`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: v.swatchHex }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11.5px] font-bold text-[#282C3F] truncate">
                            {v.label}
                          </p>
                          <p className="font-mono text-[9.5px] text-[#535766]">
                            {v.stock > 0 ? `${v.stock} left` : 'Sold out'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inline Primary Purchase Controls — Sticky bottom bar ONLY reveals when THIS leaves viewport */}
              <div ref={inlineCtaRef} data-testid="inline-buy-bar" className="pt-0.5">
                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center h-10 sm:h-11 rounded-xl border border-[#EDEBED] bg-[#F5F5F6] px-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-8 h-9 flex items-center justify-center text-[#282C3F] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-bold text-[#282C3F] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(variant?.stock ?? 1, q + 1))
                      }
                      disabled={!variant || quantity >= variant.stock}
                      aria-label="Increase quantity"
                      className="w-8 h-9 flex items-center justify-center text-[#282C3F] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    disabled={!variant || variant.stock <= 0}
                    onClick={() =>
                      variant && addToBag(product.id, variant.id, quantity, true)
                    }
                    className={`h-10 sm:h-11 rounded-xl bg-white hover:bg-[#F5F5F6] border border-[#282C3F] text-[#282C3F] disabled:opacity-45 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                      variant && variant.stock > 0 ? 'px-3.5 sm:px-5 shrink-0' : 'flex-1'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{variant && variant.stock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
                  </motion.button>

                  {variant && variant.stock > 0 && (
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={handleBuyNow}
                      className="btn-sheen flex-1 h-10 sm:h-11 px-4 sm:px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs sm:text-sm font-bold tracking-wide inline-flex items-center justify-center transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                    >
                      Buy Now
                    </motion.button>
                  )}
                </div>
              </div>

              {/* 4-Icon Marketplace Service Assurance Grid */}
              <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-[#EDEBED] text-center">
                <div className="rounded-xl bg-[#F5F5F6] border border-[#EDEBED] py-2 px-1 flex flex-col items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span className="text-[9.5px] font-bold text-[#282C3F] leading-tight">
                    Free {formatINR(store.shippingConfig.freeShippingThresholdInr)}+
                  </span>
                </div>
                <div className="rounded-xl bg-[#F5F5F6] border border-[#EDEBED] py-2 px-1 flex flex-col items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span className="text-[9.5px] font-bold text-[#282C3F] leading-tight">
                    14d Swap
                  </span>
                </div>
                <div className="rounded-xl bg-[#F5F5F6] border border-[#EDEBED] py-2 px-1 flex flex-col items-center gap-1">
                  <Banknote className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span className="text-[9.5px] font-bold text-[#282C3F] leading-tight">
                    {codAllowed ? 'COD Ready' : 'Prepaid'}
                  </span>
                </div>
                <div className="rounded-xl bg-[#F5F5F6] border border-[#EDEBED] py-2 px-1 flex flex-col items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span className="text-[9.5px] font-bold text-[#282C3F] leading-tight">
                    100% Genuine
                  </span>
                </div>
              </div>

              {/* Delivery Window & Slim PIN Code Check */}
              <form onSubmit={handleCheckPin} className="pt-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#535766]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#282C3F]">
                    <Truck className="w-3.5 h-3.5 text-[#03A685] shrink-0" aria-hidden="true" />
                    <span>Estimated delivery in 3–5 business days</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="pin-check"
                    type="text"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="Check delivery PIN (e.g. 400050)"
                    aria-label="Delivery PIN code"
                    className="flex-1 h-8 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs text-[#282C3F]"
                  />
                  <button
                    type="submit"
                    className="h-8 px-3 rounded-lg border border-[#EDEBED] hover:border-[#EA580C] text-[11px] font-bold text-[#282C3F] cursor-pointer shrink-0"
                  >
                    Check PIN
                  </button>
                </div>
                {pinEstimate && (
                  <p className="text-[11px] text-[#03A685] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{pinEstimate}</span>
                  </p>
                )}
              </form>

              {/* Spec / Q&A / Warranty Tabs */}
              <div className="pt-1">
                <div className="flex border-b border-[#EDEBED] gap-5 text-[11.5px] font-bold overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'specs', label: 'Specs & Highlights' },
                      { id: 'qa', label: 'Care & Q&A' },
                      { id: 'warranty', label: 'Warranty & Returns' },
                    ] as const
                  ).map((tab) => {
                    const active = activeInfoTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveInfoTab(tab.id)}
                        className={`relative pb-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active ? 'text-[#EA580C]' : 'text-[#535766] hover:text-[#282C3F]'
                        }`}
                      >
                        {tab.label}
                        {active && (
                          <motion.span
                            layoutId="pdpSpecTab"
                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                            className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#EA580C]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2.5 text-xs text-[#535766] space-y-2.5">
                  {activeInfoTab === 'specs' && (
                    <>
                      <p className="font-semibold text-[#282C3F] leading-snug">{product.subtitle}</p>
                      <p className="leading-relaxed">{product.editorialNote}</p>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-2 pt-1.5 border-t border-[#EDEBED] text-[11px]">
                        <div>
                          <span className="block text-[#535766]">Fit / Dimensions</span>
                          <span className="font-semibold text-[#282C3F]">{product.dimensions}</span>
                        </div>
                        <div>
                          <span className="block text-[#535766]">Studio Origin</span>
                          <span className="font-semibold text-[#282C3F]">{brand?.origin ?? 'India'}</span>
                        </div>
                        <div>
                          <span className="block text-[#535766]">Craft &amp; Material</span>
                          <span className="font-semibold text-[#282C3F]">{product.materials.join(' · ')}</span>
                        </div>
                        <div>
                          <span className="block text-[#535766]">SKU / Dispatch</span>
                          <span className="font-mono font-semibold text-[#282C3F]">{variant?.sku}</span>
                        </div>
                      </div>
                    </>
                  )}

                  {activeInfoTab === 'qa' && (
                    <div className="space-y-2.5">
                      {productFaqs.map((faq) => (
                        <div key={faq.q} className="rounded-xl bg-[#F5F5F6] border border-[#EDEBED] p-2.5">
                          <p className="font-bold text-[#282C3F] flex items-start gap-1.5 text-[11.5px]">
                            <HelpCircle className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{faq.q}</span>
                          </p>
                          <p className="mt-1 text-[11px] text-[#535766] pl-5">{faq.a}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeInfoTab === 'warranty' && (
                    <div className="space-y-1.5">
                      <p className="flex items-start gap-1.5 text-[#282C3F] font-medium">
                        <ShieldCheck className="w-4 h-4 text-[#03A685] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{product.warranty}</span>
                      </p>
                      <p>
                        Insured dispatch via {store.shippingConfig.courierPartner} across{' '}
                        {store.shippingConfig.serviceableRegionsLabel}. Complimentary 14-day size swap &amp; doorstep return.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive "Frequently Bought Together" — Toggleable Pairings */}
            {pairedProducts.length > 0 && (
              <div className="bg-white border border-[#EDEBED] rounded-2xl p-3.5 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#282C3F]">
                      Frequently Bought Together
                    </p>
                    <p className="font-mono text-[11px] font-bold text-[#EA580C] tabular-nums">
                      Bundle Total: {formatINR(pairingCombinedTotal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddPairings}
                    className="h-8 px-3 rounded-xl bg-[#282C3F] hover:bg-[#EA580C] text-white text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Add {1 + selectedPairedProducts.length} Items →
                  </button>
                </div>
                <div className="flex overflow-x-auto sm:overflow-visible snap-x no-scrollbar gap-2.5 py-1 px-0.5 -mx-0.5 sm:mx-0 sm:px-0 sm:py-0 sm:flex-col sm:gap-2">
                  {pairedProducts.slice(0, 3).map((p) => {
                    const pPricing = getProductDisplayPricing(p, 0, store.campaigns);
                    const checked = selectedPairingIds.includes(p.id);
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border min-w-[235px] sm:min-w-0 shrink-0 snap-start transition-colors ${
                          checked
                            ? 'bg-[#FFF7ED] border-[#FDBA74]'
                            : 'bg-[#F5F5F6] border-[#EDEBED] opacity-75'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => togglePairingSelection(p.id)}
                          aria-label={checked ? `Unselect ${p.name}` : `Include ${p.name}`}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#EA580C] border-[#EA580C] text-white'
                              : 'bg-white border-[#CBD5E1]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" aria-hidden="true" />}
                        </button>
                        <Link
                          href={`/product/${p.slug}`}
                          className="flex items-center gap-2 flex-1 min-w-0"
                        >
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#F5F5F6]">
                            <ProductVisual product={p} zoomOnHover={false} className="w-full h-full" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#282C3F] truncate">{p.name}</p>
                            <p className="font-mono text-[11px] font-bold text-[#EA580C] tabular-nums">
                              {formatINR(pPricing.effectiveUnitPrice)}
                            </p>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reviews with Rating Breakdown Bars, Helpful Votes & Write Review */}
      <section className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="font-display text-base sm:text-2xl font-bold text-[#282C3F] truncate">
              Ratings &amp; Reviews
            </h2>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#F5F5F6] border border-[#EDEBED] text-[11px] font-bold text-[#282C3F] whitespace-nowrap shrink-0">
              <span>{ratingScore.toFixed(1)}</span>
              <Star className="w-3 h-3 fill-[#03A685] text-[#03A685]" aria-hidden="true" />
              <span className="text-[#535766] font-semibold">| {ratingCount}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReviewFormOpen((v) => !v)}
            className="h-8 px-3 rounded-xl border border-[#EDEBED] hover:border-[#EA580C] bg-white text-xs font-bold text-[#282C3F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {reviewFormOpen ? 'Close' : '+ Write Review'}
          </button>
        </div>

        {/* Inline Review Composer */}
        {reviewFormOpen && (
          <form
            onSubmit={handleReviewSubmit}
            className="mb-4 bg-white border border-[#EDEBED] rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#282C3F] mr-1">Your Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-0.5 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= reviewRating
                        ? 'fill-[#03A685] text-[#03A685]'
                        : 'text-[#CBD5E1]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Headline (e.g. Crisp comfort right out of the box)"
                className="h-9 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] text-xs text-[#282C3F]"
              />
              <input
                type="text"
                required
                value={reviewBody}
                onChange={(e) => setReviewBody(e.target.value)}
                placeholder="Share sizing fit, finish or delivery experience..."
                className="h-9 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] text-xs text-[#282C3F]"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-5 rounded-xl bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
            >
              Submit Verified Review
            </button>
          </form>
        )}

        {/* Rating Breakdown Summary + Horizontal Review Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          <div className="lg:col-span-3 bg-white border border-[#EDEBED] rounded-2xl p-3.5 flex items-center lg:flex-col lg:items-stretch justify-between gap-4">
            <div className="shrink-0">
              <p className="font-mono text-2xl sm:text-3xl font-extrabold text-[#282C3F] tabular-nums">
                {ratingScore.toFixed(1)}
                <span className="text-sm text-[#535766] font-normal"> / 5</span>
              </p>
              <p className="text-[11px] font-semibold text-[#03A685] mt-0.5">
                {ratingCount} Verified Buyers
              </p>
            </div>
            <div className="flex-1 space-y-1">
              {ratingBars.slice(0, 4).map((bar) => (
                <div key={bar.stars} className="flex items-center gap-2 text-[10.5px]">
                  <span className="font-mono font-bold text-[#535766] w-4">{bar.stars}★</span>
                  <div className="flex-1 h-1.5 rounded-full bg-[#EDEBED] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#EA580C]"
                      style={{ width: `${bar.percent}%` }}
                    />
                  </div>
                  <span className="font-mono text-[#535766] w-7 text-right tabular-nums">
                    {bar.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-9 flex overflow-x-auto md:overflow-visible snap-x no-scrollbar gap-3 pt-1 pb-2 -mb-1 md:mb-0 md:pt-0 md:pb-1 md:grid md:grid-cols-3 md:gap-3.5">
            {allReviews.map((rev, idx) => {
              const voted = Boolean(helpfulMap[rev.id]);
              const baseVotes = ((idx + 1) * 7) % 19 + 3;
              return (
                <div
                  key={rev.id}
                  className="bg-white border border-[#EDEBED] rounded-2xl p-3.5 space-y-2 w-[265px] md:w-auto shrink-0 snap-start flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-bold text-[#282C3F] truncate">
                        {rev.author} · {rev.location}
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] bg-[#F5F5F6] text-[11px] font-bold text-[#282C3F] shrink-0">
                        <span>{rev.rating}.0</span>
                        <Star className="w-3 h-3 fill-[#03A685] text-[#03A685]" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#282C3F] line-clamp-1">{rev.title}</p>
                    <p className="text-[11.5px] text-[#535766] leading-relaxed line-clamp-3">
                      {rev.body}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#EDEBED] flex items-center justify-between gap-2 text-[10px] text-[#535766]">
                    <span className="font-mono truncate">{rev.verifiedFinish}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setHelpfulMap((prev) => ({ ...prev, [rev.id]: !prev[rev.id] }))
                      }
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-semibold shrink-0 cursor-pointer transition-colors ${
                        voted
                          ? 'bg-[#FFF7ED] border-[#FDBA74] text-[#EA580C]'
                          : 'bg-[#F5F5F6] border-[#EDEBED] text-[#535766]'
                      }`}
                    >
                      <ThumbsUp className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Helpful ({baseVotes + (voted ? 1 : 0)})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Related Products — Horizontal Scroll Rail on Mobile */}
      {relatedProducts.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-7 sm:pt-10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#282C3F]">
              More in {dept?.name ?? product.category}
            </h2>
            {dept && (
              <Link href={`/category/${dept.slug}`} className="text-xs font-bold text-[#EA580C]">
                See all →
              </Link>
            )}
          </div>
          <div className="flex overflow-x-auto lg:overflow-visible snap-x no-scrollbar gap-2.5 px-1 -mx-1 pt-2.5 pb-5 -mb-4 lg:mx-0 lg:px-0 lg:pt-0 lg:pb-1 lg:mb-0 lg:grid lg:grid-cols-4 lg:gap-4">
            {relatedProducts.map((p) => (
              <div key={p.id} className="w-[172px] sm:w-[210px] lg:w-auto shrink-0 snap-start">
                <ProductCard product={p} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed — Horizontal Scroll Rail on Mobile */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-7 sm:pt-10">
          <h2 className="font-display text-lg sm:text-2xl font-bold text-[#282C3F] mb-3">
            Recently Viewed
          </h2>
          <div className="flex overflow-x-auto lg:overflow-visible snap-x no-scrollbar gap-2.5 px-1 -mx-1 pt-2.5 pb-5 -mb-4 lg:mx-0 lg:px-0 lg:pt-0 lg:pb-1 lg:mb-0 lg:grid lg:grid-cols-4 lg:gap-4">
            {recentlyViewed.map((p) => (
              <div key={p.id} className="w-[172px] sm:w-[210px] lg:w-auto shrink-0 snap-start">
                <ProductCard product={p} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Dock — ONLY Visible When Inline Buy Buttons Scroll Out of View */}
      <AnimatePresence>
        {!isInlineCtaVisible && (
          <motion.div
            data-testid="mobile-sticky-buy-bar"
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 72, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-surface border-t border-[#EDEBED] h-[56px] px-3 flex items-center gap-2 shadow-[0_-10px_28px_-14px_rgba(15,23,42,0.12)]"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
              className={`w-11 h-10 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                isWishlisted
                  ? 'bg-[#E11D48] text-white border-[#E11D48]'
                  : 'bg-white text-[#282C3F] border-[#EDEBED]'
              }`}
            >
              <Heart className={`w-4.5 h-4.5 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>

            <button
              type="button"
              disabled={!variant || variant.stock <= 0}
              onClick={() => variant && addToBag(product.id, variant.id, quantity, true)}
              className={`h-10 rounded-xl bg-white hover:bg-[#F5F5F6] border border-[#282C3F] text-[#282C3F] disabled:opacity-45 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                variant && variant.stock > 0 ? 'px-3.5 shrink-0' : 'flex-1'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{variant && variant.stock > 0 ? `Add · ${formatINR(pricing.effectiveUnitPrice)}` : 'Out of Stock'}</span>
            </button>

            {variant && variant.stock > 0 && (
              <button
                type="button"
                onClick={handleBuyNow}
                className="btn-sheen flex-1 h-10 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold tracking-wide cursor-pointer shadow-xs whitespace-nowrap"
              >
                Buy Now
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Size & Fit Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#282C3F]/50 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Size and Fit Guide"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSizeGuideOpen(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-white border border-[#EDEBED] rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EDEBED] pb-3">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#EA580C]">
                    Measurements &amp; Care
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#282C3F]">
                    Size &amp; Fit Guide
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                  className="w-8 h-8 rounded-full bg-white border border-[#EDEBED] hover:border-[#EA580C] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="bg-white rounded-xl border border-[#EDEBED] overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F5F5F6] text-[#282C3F] font-bold uppercase text-[10px]">
                    <tr>
                      <th className="px-3 py-2">Size</th>
                      <th className="px-3 py-2">Chest / Foot</th>
                      <th className="px-3 py-2">Shoulder / EU</th>
                      <th className="px-3 py-2">Fit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDEBED] font-mono text-[#282C3F]">
                    <tr>
                      <td className="px-3 py-2 font-bold">S / UK 7</td>
                      <td className="px-3 py-2">38&quot; / 25.4 cm</td>
                      <td className="px-3 py-2">17.5&quot; / EU 41</td>
                      <td className="px-3 py-2 font-sans text-[#535766]">Tailored</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-bold">M / UK 8</td>
                      <td className="px-3 py-2">40&quot; / 26.2 cm</td>
                      <td className="px-3 py-2">18.2&quot; / EU 42</td>
                      <td className="px-3 py-2 font-sans text-[#535766]">Standard</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-bold">L / UK 9</td>
                      <td className="px-3 py-2">42&quot; / 27.1 cm</td>
                      <td className="px-3 py-2">19.0&quot; / EU 43</td>
                      <td className="px-3 py-2 font-sans text-[#535766]">Relaxed</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-bold">XL / UK 10</td>
                      <td className="px-3 py-2">44&quot; / 28.0 cm</td>
                      <td className="px-3 py-2">19.8&quot; / EU 44</td>
                      <td className="px-3 py-2 font-sans text-[#535766]">Generous</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] text-xs text-[#535766]">
                <strong className="text-[#282C3F]">Free 14-Day Exchange:</strong> Between sizes? Pick your regular Indian fit.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
