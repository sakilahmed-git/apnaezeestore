'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

export function BagCheckoutDrawer() {
  const {
    store,
    isBagOpen,
    setIsBagOpen,
    cartCalculation,
    addToBag,
    updateCartQty,
    removeCartItem,
    applyPromo,
  } = useStore();

  const [promoInput, setPromoInput] = useState(store.appliedPromoCode ?? '');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  useEffect(() => {
    setPromoInput(store.appliedPromoCode ?? '');
  }, [store.appliedPromoCode]);

  useEffect(() => {
    if (!isBagOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsBagOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isBagOpen, setIsBagOpen]);

  const activeTiers = [...store.rewardTiers]
    .filter((t) => t.active)
    .sort((a, b) => a.threshold - b.threshold);
  const topThreshold =
    activeTiers[activeTiers.length - 1]?.threshold ??
    store.shippingConfig.freeShippingThresholdInr;
  const progressPercent = Math.min(
    100,
    Math.round((cartCalculation.subtotal / Math.max(1, topThreshold)) * 100)
  );

  const activeOffers = store.offers.filter((o) => o.active).slice(0, 3);
  const recentlyViewedProducts = store.customerProfile.recentlyViewedIds
    .map((id) => store.products.find((p) => p.id === id && p.active))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 3);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoInput);
    setPromoFeedback(res.message);
  };

  const handleOneTapCoupon = (code: string) => {
    if (store.appliedPromoCode === code) {
      const res = applyPromo(null);
      setPromoFeedback(res.message);
      return;
    }
    setPromoInput(code);
    const res = applyPromo(code);
    setPromoFeedback(res.message);
  };

  return (
    <AnimatePresence>
      {isBagOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#0B1936]/50 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag Drawer"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsBagOpen(false);
          }}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="w-full max-w-[440px] bg-[#FFFBF5] h-full flex flex-col border-l border-[#F1E2D0] shadow-[0_24px_64px_rgba(11,25,54,0.32)] text-[#0B1936]"
          >
            {/* Sticky Header */}
            <div className="px-5 py-4 bg-white border-b border-[#F1E2D0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#EA580C] flex items-center justify-center border border-[#FDBA74]">
                  <ShoppingBag className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1936]">
                    Your Bag
                  </h2>
                  <p className="text-xs text-[#4E5B73] font-mono tabular-nums">
                    {cartCalculation.itemCount} item{cartCalculation.itemCount === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={() => setIsBagOpen(false)}
                aria-label="Close shopping bag"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4E5B73] hover:bg-[#FFF3E6] hover:text-[#0B1936] cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>
            </div>

            {/* Spend & Save Progress Strip */}
            <div className="px-5 py-3 bg-gradient-to-r from-[#FFF3E6] to-[#FEF9C3]/75 border-b border-[#FED7AA]">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0B1936]">
                {cartCalculation.nextRewardTier ? (
                  <span>
                    Add{' '}
                    <strong className="font-mono text-[#C2410C] tabular-nums">
                      {formatINR(
                        Math.max(0, cartCalculation.nextRewardTier.threshold - cartCalculation.subtotal)
                      )}
                    </strong>{' '}
                    for <strong>{cartCalculation.nextRewardTier.label}</strong>
                  </span>
                ) : (
                  <span className="text-[#059669]">All Spend &amp; Save rewards unlocked.</span>
                )}
                <span className="font-mono text-[11px] text-[#C2410C] tabular-nums">{progressPercent}%</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-white overflow-hidden border border-[#FED7AA]/70">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="btn-sheen h-full bg-gradient-to-r from-[#F97316] to-[#C2410C] rounded-full"
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
              {cartCalculation.lineItems.length === 0 ? (
                <div className="py-10 space-y-6">
                  <div className="text-center space-y-3">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF3E6] border border-[#FED7AA] flex items-center justify-center text-[#EA580C]">
                      <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold text-[#0B1936]">
                        Your bag is empty
                      </p>
                      <p className="text-xs text-[#4E5B73] mt-1">
                        Explore the catalog or quick-add from your recent views below.
                      </p>
                    </div>
                    <Link
                      href="/shop"
                      onClick={() => setIsBagOpen(false)}
                      className="btn-sheen inline-flex items-center gap-2 h-10 px-5 rounded-full bg-gradient-to-r from-[#F97316] to-[#C2410C] text-white text-xs font-bold shadow-sm"
                    >
                      <span>Browse Store</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  {recentlyViewedProducts.length > 0 && (
                    <div className="pt-5 border-t border-[#F1E2D0] space-y-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73]">
                        Recently Viewed
                      </p>
                      {recentlyViewedProducts.map((item) => {
                        const firstVar = item.variants.find((v) => v.stock > 0) ?? item.variants[0];
                        const p = getProductDisplayPricing(item, firstVar?.priceDelta ?? 0, store.campaigns);
                        return (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#F1E2D0]"
                          >
                            <div className="w-12 h-11 rounded-lg overflow-hidden bg-[#FFF8F0] shrink-0">
                              <ProductVisual product={item} zoomOnHover={false} className="w-full h-full" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <Link
                                href={`/product/${item.slug}`}
                                onClick={() => setIsBagOpen(false)}
                                className="text-xs font-bold text-[#0B1936] hover:text-[#EA580C] truncate block"
                              >
                                {item.name}
                              </Link>
                              <span className="font-mono text-[11px] font-semibold text-[#C2410C]">
                                {formatINR(p.effectiveUnitPrice)}
                              </span>
                            </div>
                            {firstVar && firstVar.stock > 0 && (
                              <button
                                type="button"
                                onClick={() => addToBag(item.id, firstVar.id, 1)}
                                className="h-7 px-2.5 rounded-lg bg-[#FFF3E6] hover:bg-[#EA580C] text-[#C2410C] hover:text-white border border-[#FDBA74] text-[10.5px] font-bold cursor-pointer shrink-0 transition-colors"
                              >
                                + Add
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {cartCalculation.lineItems.map((li, idx) => (
                    <motion.div
                      layout
                      key={`${li.product.id}-${li.variant.id}`}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.12) }}
                      className="bg-white border border-[#F1E2D0] rounded-2xl p-3 flex gap-3 shadow-2xs"
                    >
                      <Link
                        href={`/product/${li.product.slug}`}
                        onClick={() => setIsBagOpen(false)}
                        className="w-18 h-16 rounded-xl overflow-hidden bg-[#FFF8F0] shrink-0"
                      >
                        <ProductVisual product={li.product} zoomOnHover={false} className="w-full h-full" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${li.product.slug}`}
                            onClick={() => setIsBagOpen(false)}
                            className="font-display text-sm font-bold text-[#0B1936] truncate hover:text-[#EA580C]"
                          >
                            {li.product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeCartItem(li.product.id, li.variant.id)}
                            aria-label={`Remove ${li.product.name}`}
                            className="text-[#4E5B73] hover:text-[#E11D48] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-xs text-[#4E5B73] mt-0.5">{li.variant.label}</p>
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center h-8 rounded-lg bg-[#0B1936] text-white overflow-hidden">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() =>
                                updateCartQty(li.product.id, li.variant.id, li.cartItem.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="w-7 h-8 flex items-center justify-center hover:bg-white/15 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </motion.button>
                            <span className="w-7 text-center font-mono text-xs font-bold text-[#FACC15] tabular-nums">
                              {li.cartItem.quantity}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() =>
                                updateCartQty(li.product.id, li.variant.id, li.cartItem.quantity + 1)
                              }
                              disabled={li.cartItem.quantity >= li.availableStock}
                              aria-label="Increase quantity"
                              className="w-7 h-8 flex items-center justify-center hover:bg-white/15 disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </motion.button>
                          </div>
                          <span className="font-mono text-sm font-bold text-[#0B1936] tabular-nums">
                            {formatINR(li.lineTotal)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Sticky Footer Totals & 1-Tap Coupons */}
            {cartCalculation.lineItems.length > 0 && (
              <div className="bg-white border-t border-[#F1E2D0] shadow-[0_-8px_24px_rgba(11,25,54,0.06)] p-5 space-y-3.5">
                {/* 1-Tap Coupon Selector Chips */}
                {activeOffers.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#4E5B73] flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#EA580C]" aria-hidden="true" />
                      <span>1-Tap Offers</span>
                    </p>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {activeOffers.map((offer) => {
                        const applied = store.appliedPromoCode === offer.code;
                        const unlocked = cartCalculation.subtotal >= offer.minSubtotal;
                        return (
                          <button
                            key={offer.id}
                            type="button"
                            onClick={() => handleOneTapCoupon(offer.code)}
                            className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full font-mono text-[10.5px] font-bold border shrink-0 transition-all cursor-pointer ${
                              applied
                                ? 'bg-[#0B1936] text-[#FACC15] border-[#0B1936]'
                                : unlocked
                                  ? 'bg-[#FFF3E6] text-[#C2410C] border-[#FDBA74] hover:border-[#EA580C]'
                                  : 'bg-[#FFFBF5] text-[#4E5B73] border-[#F1E2D0]'
                            }`}
                          >
                            {applied && <Check className="w-3 h-3" aria-hidden="true" />}
                            <span>{offer.code}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#4E5B73] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (e.g. EZEE15)"
                      className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#FFFBF5] border border-[#F1E2D0] font-mono text-xs uppercase focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-9 px-3.5 rounded-lg bg-[#FFF3E6] hover:bg-[#EA580C] text-[#C2410C] hover:text-white border border-[#FDBA74] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoFeedback && (
                  <p className="text-xs text-[#C2410C] font-medium">{promoFeedback}</p>
                )}

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#4E5B73]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-[#0B1936]">
                      {formatINR(cartCalculation.subtotal)}
                    </span>
                  </div>
                  {cartCalculation.bundleDiscountAmount > 0 && (
                    <div className="flex justify-between text-[#059669] font-medium">
                      <span>Bundle Savings</span>
                      <span className="font-mono tabular-nums">
                        -{formatINR(cartCalculation.bundleDiscountAmount)}
                      </span>
                    </div>
                  )}
                  {cartCalculation.discountAmount > 0 && (
                    <div className="flex justify-between text-[#059669] font-medium">
                      <span>Promo ({cartCalculation.appliedOffer?.code})</span>
                      <span className="font-mono tabular-nums">
                        -{formatINR(cartCalculation.discountAmount)}
                      </span>
                    </div>
                  )}
                  {cartCalculation.tierDiscountAmount > 0 && (
                    <div className="flex justify-between text-[#059669] font-medium">
                      <span>Reward Tier Bonus</span>
                      <span className="font-mono tabular-nums">
                        -{formatINR(cartCalculation.tierDiscountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#4E5B73]">
                    <span>Shipping</span>
                    <span className="font-mono tabular-nums text-[#0B1936]">
                      {cartCalculation.shippingCost === 0
                        ? 'Complimentary'
                        : formatINR(cartCalculation.shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#0B1936] pt-2 border-t border-[#F1E2D0]">
                    <span>Estimated Total</span>
                    <span className="font-mono tabular-nums">
                      {formatINR(cartCalculation.total)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setIsBagOpen(false)}
                    className="h-11 rounded-xl border border-[#F1E2D0] hover:border-[#0B1936] text-xs font-bold flex items-center justify-center text-[#0B1936] transition-colors"
                  >
                    Full Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setIsBagOpen(false)}
                    className="btn-sheen h-11 rounded-xl bg-gradient-to-r from-[#F97316] to-[#C2410C] hover:from-[#EA580C] hover:to-[#9A3412] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
