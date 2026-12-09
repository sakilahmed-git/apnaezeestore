'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { getProductReviews, PRODUCT_PAIRINGS } from '@/src/data/catalogMeta';
import { formatINR, getProductDisplayPricing } from '@/src/lib/pricing';
import { ProductCard } from '@/src/components/storefront/ProductCard';
import { ProductVisual } from '@/src/components/storefront/ProductVisual';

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
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState<'specs' | 'delivery' | 'warranty'>('specs');
  const [pinCode, setPinCode] = useState(deliveryPin);
  const [pinEstimate, setPinEstimate] = useState<string | null>(null);

  useEffect(() => {
    setPinCode(deliveryPin);
  }, [deliveryPin]);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(
        product.variants.find((v) => v.stock > 0)?.id ?? product.variants[0]?.id ?? ''
      );
      setQuantity(1);
      setActivePhotoIndex(0);
      setZoomed(false);
      recordRecentlyViewed(product.id);
    }
  }, [product, recordRecentlyViewed]);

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
      <main className="max-w-[1400px] mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#0B1936]">Product not found</h1>
        <p className="text-sm text-[#4E5B73]">This item may have been archived or moved.</p>
        <Link
          href="/shop"
          className="inline-flex items-center h-10 px-6 rounded-full bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold"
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
  const reviews = getProductReviews(product.id);

  const pairedIds = PRODUCT_PAIRINGS[product.id] ?? [];
  const pairedProducts = pairedIds
    .map((id) => store.products.find((p) => p.id === id && p.active))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const relatedProducts = store.products
    .filter((p) => p.active && p.id !== product.id && p.departmentSlug === product.departmentSlug)
    .slice(0, 4);

  const recentlyViewed = store.customerProfile.recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => store.products.find((p) => p.id === id && p.active))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = setDeliveryPin(pinCode);
    if (!res.ok) {
      setPinEstimate(res.error ?? 'Enter a valid 6-digit Indian PIN code.');
      return;
    }
    const cleaned = pinCode.replace(/\D/g, '');
    const metro = /^[145]/.test(cleaned);
    setPinEstimate(
      metro
        ? `PIN ${cleaned}: Express Dispatch (${store.shippingConfig.expressEtaDays}) & Cash on Delivery available.`
        : `PIN ${cleaned}: Standard Insured Delivery (${store.shippingConfig.standardEtaDays}) available.`
    );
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
      showToast('Product link copied to clipboard');
    } catch {
      showToast('Ready to share: copy the address bar URL');
    }
  };

  const handleAddPairings = () => {
    if (!variant || variant.stock <= 0) return;
    addToBag(product.id, variant.id, 1, false);
    for (const paired of pairedProducts.slice(0, 2)) {
      const firstAvail = paired.variants.find((v) => v.stock > 0);
      if (firstAvail) {
        addToBag(paired.id, firstAvail.id, 1, false);
      }
    }
    showToast('Added complete pairing set to your bag');
  };

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const hasSizedVariants = product.variants.some((v) => v.size && v.size !== 'One Size');

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      {/* Breadcrumbs */}
      <div className="bg-white border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-xs text-[#4E5B73] overflow-x-auto no-scrollbar">
          <Link href="/" className="hover:text-[#EA580C] shrink-0">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {dept && (
            <>
              <Link href={`/category/${dept.slug}`} className="hover:text-[#EA580C] shrink-0">
                {dept.name}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </>
          )}
          <span className="text-[#0B1936] font-semibold truncate">{product.name}</span>
        </div>
      </div>

      {/* Main Split Workspace */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-11 items-start">
          {/* Sticky Gallery with Click-to-Zoom */}
          <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-3">
            <div
              onClick={() => setZoomed((z) => !z)}
              onMouseMove={handleImageMouseMove}
              onMouseLeave={() => setZoomed(false)}
              className={`aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#F1E2D0] bg-[#FFF8F0] relative shadow-sm ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <AnimatePresence mode="wait">
                {gallery[activePhotoIndex] ? (
                  <motion.img
                    key={gallery[activePhotoIndex]}
                    initial={{ opacity: 0.4, scale: 1.01 }}
                    animate={{ opacity: 1, scale: zoomed ? 1.85 : 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.25 }}
                    style={{
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }}
                    src={gallery[activePhotoIndex]}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ProductVisual product={product} zoomOnHover={false} className="w-full h-full" />
                )}
              </AnimatePresence>

              {pricing.discountPercent > 0 && (
                <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#EA580C] to-[#FB7185] text-white font-mono text-[11px] font-extrabold shadow-sm">
                  {pricing.discountPercent}% OFF
                </span>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
                className="absolute bottom-3 right-3 z-10 h-9 px-3 rounded-full bg-white/92 backdrop-blur-sm border border-[#F1E2D0] text-[#0B1936] hover:border-[#EA580C] text-[11px] font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    <span>Reset Zoom</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    <span>Click to Zoom</span>
                  </>
                )}
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar">
                {gallery.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => {
                      setActivePhotoIndex(i);
                      setZoomed(false);
                    }}
                    className={`w-24 h-18 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                      i === activePhotoIndex
                        ? 'border-[#EA580C] ring-2 ring-[#FDBA74]'
                        : 'border-[#F1E2D0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${product.name} view ${i + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase & Spec Panel */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#F1E2D0] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_14px_34px_-18px_rgba(11,25,54,0.12)]">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  {brand ? (
                    <Link
                      href={`/brands/${brand.slug}`}
                      className="font-bold uppercase tracking-widest text-[#EA580C] hover:underline"
                    >
                      {brand.name}
                    </Link>
                  ) : (
                    <span className="font-bold uppercase tracking-widest text-[#4E5B73]">
                      {product.category}
                    </span>
                  )}

                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#0B1936]">
                      <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#EA580C]" aria-hidden="true" />
                      {(product.rating ?? 4.8).toFixed(1)} ({product.reviewCount ?? reviews.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleShare}
                      aria-label="Share product"
                      className="w-7 h-7 rounded-full border border-[#F1E2D0] hover:border-[#EA580C] text-[#0B1936] hover:text-[#EA580C] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1936] mt-2 leading-tight">
                  {product.name}
                </h1>
                <p className="mt-1.5 text-sm text-[#4E5B73]">{product.subtitle}</p>
              </div>

              {/* Price & Quick Promo Block */}
              <div className="py-4 border-y border-[#F7EAD9] space-y-2.5">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-3xl font-bold text-[#0B1936] tabular-nums">
                      {formatINR(pricing.effectiveUnitPrice)}
                    </span>
                    {pricing.compareAtPrice && (
                      <span className="font-mono text-base text-[#94A3B8] line-through tabular-nums">
                        {formatINR(pricing.compareAtPrice)}
                      </span>
                    )}
                  </div>
                  {pricing.discountPercent > 0 && (
                    <span className="font-mono text-xs font-bold text-[#EA580C] uppercase">
                      Save {pricing.discountPercent}%
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const res = applyPromo('EZEE15');
                    showToast(res.message);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3E6] border border-[#FDBA74] text-[11px] font-bold text-[#C2410C] hover:bg-[#EA580C] hover:text-white transition-colors cursor-pointer"
                >
                  <Tag className="w-3 h-3" aria-hidden="true" />
                  <span>Tap to apply EZEE15 for extra 15% off over ₹3,500</span>
                </button>
              </div>

              {/* Variant Selector + Size Guide */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#4E5B73]">
                    Option: <strong className="text-[#0B1936]">{variant?.label}</strong>
                  </span>
                  <div className="flex items-center gap-3">
                    {hasSizedVariants && (
                      <button
                        type="button"
                        onClick={() => setSizeGuideOpen(true)}
                        className="inline-flex items-center gap-1 font-bold text-[#EA580C] hover:underline cursor-pointer"
                      >
                        <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Size Guide</span>
                      </button>
                    )}
                    <span className="font-mono text-[11px] text-[#4E5B73]">{variant?.sku}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.variants.map((v) => {
                    const active = v.id === variant?.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                          active
                            ? 'border-[#EA580C] bg-[#FFF8F0] ring-1 ring-[#EA580C]'
                            : 'border-[#F1E2D0] bg-white hover:border-[#F97316]'
                        } ${v.stock <= 0 ? 'opacity-50' : ''}`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: v.swatchHex }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#0B1936] truncate">
                            {v.label}
                          </p>
                          <p className="font-mono text-[10px] text-[#4E5B73]">
                            {v.stock > 0 ? `${v.stock} in stock` : 'Out of stock'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & Primary Purchase Actions */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-2.5">
                  <div className="inline-flex items-center h-12 rounded-full border border-[#F1E2D0] bg-[#FFFBF5] px-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-9 h-10 flex items-center justify-center text-[#0B1936] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center font-mono text-sm font-bold text-[#0B1936] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(variant?.stock ?? 1, q + 1))
                      }
                      disabled={!variant || quantity >= variant.stock}
                      aria-label="Increase quantity"
                      className="w-9 h-10 flex items-center justify-center text-[#0B1936] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    disabled={!variant || variant.stock <= 0}
                    onClick={() =>
                      variant && addToBag(product.id, variant.id, quantity, true)
                    }
                    className="btn-sheen flex-1 h-12 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] hover:from-[#C2410C] hover:to-[#9A3412] text-white disabled:opacity-45 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>{variant && variant.stock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                    className={`w-12 h-12 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      isWishlisted
                        ? 'bg-[#E11D48] text-white border-[#E11D48]'
                        : 'bg-white text-[#0B1936] border-[#F1E2D0] hover:border-[#EA580C]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                  </motion.button>
                </div>

                {variant && variant.stock > 0 && (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full h-11 rounded-full bg-[#0B1936] hover:bg-[#15284E] text-[#FACC15] text-xs font-extrabold tracking-wide transition-colors cursor-pointer"
                  >
                    Express Buy Now →
                  </motion.button>
                )}
              </div>

              {/* Delivery PIN Code Checker */}
              <form onSubmit={handleCheckPin} className="pt-4 border-t border-[#F7EAD9] space-y-2">
                <label htmlFor="pin-check" className="text-xs font-bold text-[#0B1936] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  Check Delivery Speed &amp; COD Availability
                </label>
                <div className="flex gap-2">
                  <input
                    id="pin-check"
                    type="text"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="Enter 6-digit PIN"
                    className="flex-1 h-9 px-3 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] font-mono text-xs text-[#0B1936]"
                  />
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-xl border border-[#F1E2D0] hover:border-[#EA580C] text-xs font-bold text-[#0B1936] cursor-pointer"
                  >
                    Verify PIN
                  </button>
                </div>
                {pinEstimate && (
                  <p className="text-xs text-[#059669] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{pinEstimate}</span>
                  </p>
                )}
              </form>

              {/* Story Note */}
              <p className="text-xs text-[#4E5B73] leading-relaxed bg-[#FFF8F0] p-4 rounded-xl border border-[#F1E2D0]">
                {product.editorialNote}
              </p>

              {/* Spec / Delivery / Warranty Tabs */}
              <div>
                <div className="flex border-b border-[#F1E2D0] gap-6 text-xs font-bold">
                  {(
                    [
                      { id: 'specs', label: 'Materials & Specs' },
                      { id: 'delivery', label: 'Dispatch & Returns' },
                      { id: 'warranty', label: 'Care & Warranty' },
                    ] as const
                  ).map((tab) => {
                    const active = activeInfoTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveInfoTab(tab.id)}
                        className={`relative pb-2.5 transition-colors cursor-pointer ${
                          active ? 'text-[#EA580C]' : 'text-[#4E5B73] hover:text-[#0B1936]'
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
                <div className="pt-3.5 text-xs text-[#4E5B73] space-y-2">
                  {activeInfoTab === 'specs' && (
                    <>
                      <p>
                        <strong className="text-[#0B1936]">Dimensions:</strong> {product.dimensions}
                      </p>
                      <p>
                        <strong className="text-[#0B1936]">Materials:</strong>{' '}
                        {product.materials.join(' · ')}
                      </p>
                    </>
                  )}
                  {activeInfoTab === 'delivery' && (
                    <>
                      <p>
                        Insured dispatch via {store.shippingConfig.courierPartner} across{' '}
                        {store.shippingConfig.serviceableRegionsLabel}.
                      </p>
                      <p>14-day hassle-free doorstep return or size exchange.</p>
                    </>
                  )}
                  {activeInfoTab === 'warranty' && (
                    <p className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{product.warranty}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Frequently Paired With */}
            {pairedProducts.length > 0 && (
              <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0B1936]">
                    Complete the Pairing
                  </p>
                  <button
                    type="button"
                    onClick={handleAddPairings}
                    className="text-xs font-bold text-[#EA580C] hover:underline cursor-pointer"
                  >
                    Add All ({1 + Math.min(2, pairedProducts.length)}) →
                  </button>
                </div>
                <div className="space-y-2">
                  {pairedProducts.slice(0, 2).map((p) => {
                    const pPricing = getProductDisplayPricing(p, 0, store.campaigns);
                    return (
                      <Link
                        key={p.id}
                        href={`/product/${p.slug}`}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#FFF8F0] border border-transparent hover:border-[#F1E2D0]"
                      >
                        <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0 bg-[#FFF8F0]">
                          <ProductVisual product={p} zoomOnHover={false} className="w-full h-full" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[#0B1936] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#4E5B73] truncate">{p.subcategory}</p>
                        </div>
                        <span className="font-mono text-xs font-bold text-[#0B1936] tabular-nums">
                          {formatINR(pPricing.effectiveUnitPrice)}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <h2 className="font-display text-2xl font-bold text-[#0B1936] mb-5">
          Customer Reviews
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#0B1936]">
                  {rev.author} · {rev.location}
                </span>
                <span className="font-mono font-bold text-[#EA580C] flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-[#FACC15] text-[#EA580C]" aria-hidden="true" />
                  {rev.rating}.0
                </span>
              </div>
              <p className="text-sm font-bold text-[#0B1936]">{rev.title}</p>
              <p className="text-xs text-[#4E5B73] leading-relaxed">{rev.body}</p>
              <p className="font-mono text-[10px] text-[#4E5B73] pt-1">
                {rev.verifiedFinish} · {rev.date}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-14">
          <h2 className="font-display text-2xl font-bold text-[#0B1936] mb-5">
            More from {dept?.name ?? product.category}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-14">
          <h2 className="font-display text-2xl font-bold text-[#0B1936] mb-5">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        </section>
      )}

      {/* Interactive Size & Fit Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0B1936]/55 backdrop-blur-xs flex items-center justify-center p-4"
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
              className="w-full max-w-lg bg-[#FFFBF5] border border-[#F1E2D0] rounded-2xl p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#F1E2D0] pb-3.5">
                <div>
                  <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#EA580C]">
                    Measurements &amp; Care
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#0B1936]">
                    Size &amp; Fit Guide
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                  className="w-8 h-8 rounded-full bg-white border border-[#F1E2D0] hover:border-[#EA580C] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="bg-white rounded-xl border border-[#F1E2D0] overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#FFF3E6] text-[#C2410C] font-bold uppercase text-[10px]">
                    <tr>
                      <th className="px-3.5 py-2.5">Size</th>
                      <th className="px-3.5 py-2.5">Chest / Foot (in)</th>
                      <th className="px-3.5 py-2.5">Shoulder / EU</th>
                      <th className="px-3.5 py-2.5">Fit Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F7EAD9] font-mono text-[#0B1936]">
                    <tr>
                      <td className="px-3.5 py-2 font-bold">S / UK 7</td>
                      <td className="px-3.5 py-2">38&quot; / 25.4 cm</td>
                      <td className="px-3.5 py-2">17.5&quot; / EU 41</td>
                      <td className="px-3.5 py-2 font-sans text-[#4E5B73]">Tailored</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-bold">M / UK 8</td>
                      <td className="px-3.5 py-2">40&quot; / 26.2 cm</td>
                      <td className="px-3.5 py-2">18.2&quot; / EU 42</td>
                      <td className="px-3.5 py-2 font-sans text-[#4E5B73]">Standard</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-bold">L / UK 9</td>
                      <td className="px-3.5 py-2">42&quot; / 27.1 cm</td>
                      <td className="px-3.5 py-2">19.0&quot; / EU 43</td>
                      <td className="px-3.5 py-2 font-sans text-[#4E5B73]">Relaxed</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-bold">XL / UK 10</td>
                      <td className="px-3.5 py-2">44&quot; / 28.0 cm</td>
                      <td className="px-3.5 py-2">19.8&quot; / EU 44</td>
                      <td className="px-3.5 py-2 font-sans text-[#4E5B73]">Generous</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FFF8F0] border border-[#F1E2D0] text-xs text-[#4E5B73] space-y-1">
                <p className="font-bold text-[#0B1936]">Free 14-Day Size Exchange</p>
                <p>Between sizes? Pick your regular Indian fit—doorstep swaps are complimentary.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
