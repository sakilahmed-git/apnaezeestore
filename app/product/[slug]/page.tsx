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
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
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
        <h1 className="font-display text-3xl font-bold">Product not found</h1>
        <p className="text-sm text-[#475569]">This item may have been archived or moved.</p>
        <Link
          href="/shop"
          className="inline-flex items-center h-10 px-6 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold"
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

  return (
    <main className="min-h-screen pb-16">
      {/* Breadcrumbs */}
      <div className="bg-white border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-xs text-[#52525B] overflow-x-auto no-scrollbar">
          <Link href="/" className="hover:text-[#111113] shrink-0">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {dept && (
            <>
              <Link href={`/category/${dept.slug}`} className="hover:text-[#111113] shrink-0">
                {dept.name}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </>
          )}
          <span className="text-[#111113] font-medium truncate">{product.name}</span>
        </div>
      </div>

      {/* Main Split Workspace */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-3">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#E2E8F0] bg-white relative">
              <AnimatePresence mode="wait">
                {gallery[activePhotoIndex] ? (
                  <motion.img
                    key={gallery[activePhotoIndex]}
                    initial={{ opacity: 0.4, scale: 1.01 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.2 }}
                    src={gallery[activePhotoIndex]}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ProductVisual product={product} zoomOnHover={false} className="w-full h-full" />
                )}
              </AnimatePresence>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar">
                {gallery.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActivePhotoIndex(i)}
                    className={`w-24 h-18 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                      i === activePhotoIndex ? 'border-[#111113]' : 'border-[#E5E1D8] opacity-75'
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
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E5E1D8] rounded-2xl p-6 sm:p-7 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  {brand ? (
                    <Link
                      href={`/brands/${brand.slug}`}
                      className="font-semibold uppercase tracking-widest text-[#1D4ED8] hover:underline"
                    >
                      {brand.name}
                    </Link>
                  ) : (
                    <span className="font-semibold uppercase tracking-widest text-[#52525B]">
                      {product.category}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[#111113]">
                    <Star className="w-3.5 h-3.5 fill-[#B45309] text-[#B45309]" aria-hidden="true" />
                    {(product.rating ?? 4.8).toFixed(1)} ({product.reviewCount ?? reviews.length})
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-2 leading-tight">
                  {product.name}
                </h1>
                <p className="mt-1.5 text-sm text-[#52525B]">{product.subtitle}</p>
              </div>

              {/* Price Block */}
              <div className="py-4 border-y border-[#F3F1EC] flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-3xl font-semibold text-[#111113] tabular-nums">
                    {formatINR(pricing.effectiveUnitPrice)}
                  </span>
                  {pricing.compareAtPrice && (
                    <span className="font-mono text-base text-[#71717A] line-through tabular-nums">
                      {formatINR(pricing.compareAtPrice)}
                    </span>
                  )}
                </div>
                {pricing.discountPercent > 0 && (
                  <span className="font-mono text-xs font-semibold text-[#C2410C] uppercase">
                    Save {pricing.discountPercent}%
                  </span>
                )}
              </div>

              {/* Variant Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[#52525B]">
                    Finish / Size: <strong className="text-[#111113]">{variant?.label}</strong>
                  </span>
                  <span className="font-mono text-[11px] text-[#52525B]">{variant?.sku}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.variants.map((v) => {
                    const active = v.id === variant?.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          active
                            ? 'border-[#111113] bg-[#FAF9F6] ring-1 ring-[#111113]'
                            : 'border-[#E5E1D8] bg-white hover:border-[#111113]/40'
                        } ${v.stock <= 0 ? 'opacity-50' : ''}`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-[#D4D0C7] shrink-0"
                          style={{ backgroundColor: v.swatchHex }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#111113] truncate">
                            {v.label}
                          </p>
                          <p className="font-mono text-[10px] text-[#52525B]">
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
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center h-12 rounded-full border border-[#E5E1D8] bg-[#FAF9F6] px-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-9 h-10 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(variant?.stock ?? 1, q + 1))
                      }
                      disabled={!variant || quantity >= variant.stock}
                      aria-label="Increase quantity"
                      className="w-9 h-10 flex items-center justify-center disabled:opacity-40 cursor-pointer"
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
                    className="btn-sheen flex-1 h-12 rounded-xl bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-45 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>{variant && variant.stock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      isWishlisted
                        ? 'bg-[#BE123C] text-white border-[#BE123C]'
                        : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#0F172A]'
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
                    className="w-full h-11 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Express Buy Now →
                  </motion.button>
                )}
              </div>

              {/* Delivery PIN Code Checker */}
              <form onSubmit={handleCheckPin} className="pt-4 border-t border-[#F3F1EC] space-y-2">
                <label htmlFor="pin-check" className="text-xs font-semibold text-[#111113] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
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
                    className="flex-1 h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
                  />
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg border border-[#E5E1D8] hover:border-[#111113] text-xs font-semibold cursor-pointer"
                  >
                    Verify PIN
                  </button>
                </div>
                {pinEstimate && (
                  <p className="text-xs text-[#047857] font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{pinEstimate}</span>
                  </p>
                )}
              </form>

              {/* Editorial Note */}
              <p className="text-xs text-[#52525B] leading-relaxed bg-[#FAF9F6] p-4 rounded-xl border border-[#E5E1D8]">
                {product.editorialNote}
              </p>

              {/* Spec / Delivery / Warranty Gliding Tabs */}
              <div>
                <div className="flex border-b border-[#E2E8F0] gap-6 text-xs font-bold">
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
                          active ? 'text-[#1D4ED8]' : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {tab.label}
                        {active && (
                          <motion.span
                            layoutId="pdpSpecTab"
                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                            className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#1D4ED8]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-3.5 text-xs text-[#52525B] space-y-2">
                  {activeInfoTab === 'specs' && (
                    <>
                      <p>
                        <strong className="text-[#111113]">Dimensions:</strong> {product.dimensions}
                      </p>
                      <p>
                        <strong className="text-[#111113]">Materials:</strong>{' '}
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
                      <ShieldCheck className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{product.warranty}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Frequently Paired With */}
            {pairedProducts.length > 0 && (
              <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#111113]">
                    Complete the Pairing
                  </p>
                  <button
                    type="button"
                    onClick={handleAddPairings}
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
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
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#FAF9F6] border border-transparent hover:border-[#E5E1D8]"
                      >
                        <div className="w-12 h-10 rounded-lg overflow-hidden shrink-0 bg-[#F3F1EC]">
                          <ProductVisual product={p} zoomOnHover={false} className="w-full h-full" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#111113] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#52525B] truncate">{p.subcategory}</p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#111113] tabular-nums">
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
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <h2 className="font-display text-2xl font-semibold text-[#111113] mb-6">
          Verified Owner Reviews
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white border border-[#E5E1D8] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#111113]">
                  {rev.author} · {rev.location}
                </span>
                <span className="font-mono text-[#B45309] flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  {rev.rating}.0
                </span>
              </div>
              <p className="text-sm font-semibold text-[#111113]">{rev.title}</p>
              <p className="text-xs text-[#52525B] leading-relaxed">{rev.body}</p>
              <p className="font-mono text-[10px] text-[#71717A] pt-1">
                {rev.verifiedFinish} · {rev.date}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-16">
          <h2 className="font-display text-2xl font-semibold text-[#111113] mb-6">
            More from {dept?.name ?? product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-14">
          <h2 className="font-display text-2xl font-semibold text-[#111113] mb-6">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
