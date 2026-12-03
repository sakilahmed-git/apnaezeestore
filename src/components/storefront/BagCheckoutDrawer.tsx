'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

export function BagCheckoutDrawer() {
  const {
    store,
    isBagOpen,
    setIsBagOpen,
    cartCalculation,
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

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoInput);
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
          className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-sm flex justify-end"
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
            className="w-full max-w-[440px] bg-[#F3F5F9]/95 backdrop-blur-xl h-full flex flex-col border-l border-white/60 shadow-[0_24px_64px_rgba(15,23,42,0.28)] text-[#0F172A]"
          >
            {/* Sticky Frosted Glass Header */}
            <div className="px-5 py-4 glass-surface border-b border-white/70 shadow-[0_2px_12px_rgba(15,23,42,0.04)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center border border-[#1D4ED8]/15">
                  <ShoppingBag className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    Your Bag
                  </h2>
                  <p className="text-xs text-[#475569] font-mono tabular-nums">
                    {cartCalculation.itemCount} item{cartCalculation.itemCount === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={() => setIsBagOpen(false)}
                aria-label="Close shopping bag"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#475569] hover:bg-white/80 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>
            </div>

            {/* Spend & Save Progress Strip */}
            <div className="px-5 py-3 bg-[#EFF6FF]/90 backdrop-blur-md border-b border-[#BFDBFE]">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1E3A8A]">
                {cartCalculation.nextRewardTier ? (
                  <span>
                    Add{' '}
                    <strong className="font-mono tabular-nums">
                      {formatINR(
                        Math.max(0, cartCalculation.nextRewardTier.threshold - cartCalculation.subtotal)
                      )}
                    </strong>{' '}
                    for <strong>{cartCalculation.nextRewardTier.label}</strong>
                  </span>
                ) : (
                  <span className="text-[#059669]">All Spend &amp; Save tiers unlocked.</span>
                )}
                <span className="font-mono text-[11px] tabular-nums">{progressPercent}%</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-white/90 overflow-hidden shadow-inner">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className="btn-sheen h-full bg-[#1D4ED8] rounded-full"
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
              {cartCalculation.lineItems.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-white border border-[#E2E8F0] flex items-center justify-center text-[#475569]">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-[#0F172A]">
                      Your bag is empty
                    </p>
                    <p className="text-xs text-[#475569] mt-1">
                      Tap Add on any item to see live savings here.
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    onClick={() => setIsBagOpen(false)}
                    className="btn-sheen inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold"
                  >
                    <span>Browse Store</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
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
                      className="bg-white border border-[#E2E8F0] rounded-xl p-3 flex gap-3 shadow-xs hover:shadow-sm transition-shadow"
                    >
                      <Link
                        href={`/product/${li.product.slug}`}
                        onClick={() => setIsBagOpen(false)}
                        className="w-18 h-16 rounded-lg overflow-hidden bg-[#F8FAFC] shrink-0"
                      >
                        <ProductVisual product={li.product} zoomOnHover={false} className="w-full h-full" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${li.product.slug}`}
                            onClick={() => setIsBagOpen(false)}
                            className="font-display text-sm font-bold text-[#0F172A] truncate hover:text-[#1D4ED8]"
                          >
                            {li.product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeCartItem(li.product.id, li.variant.id)}
                            aria-label={`Remove ${li.product.name}`}
                            className="text-[#64748B] hover:text-[#BE123C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-xs text-[#475569] mt-0.5">{li.variant.label}</p>
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center h-8 rounded-lg bg-[#059669] text-white overflow-hidden">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() =>
                                updateCartQty(li.product.id, li.variant.id, li.cartItem.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="w-7 h-8 flex items-center justify-center hover:bg-black/15 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </motion.button>
                            <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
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
                              className="w-7 h-8 flex items-center justify-center hover:bg-black/15 disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </motion.button>
                          </div>
                          <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                            {formatINR(li.lineTotal)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Sticky Frosted Footer Totals & Actions */}
            {cartCalculation.lineItems.length > 0 && (
              <div className="glass-surface border-t border-white/75 shadow-[0_-8px_24px_rgba(15,23,42,0.06)] p-5 space-y-4">
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (e.g. EZEE15)"
                      className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#F3F5F9] border border-[#E2E8F0] font-mono text-xs uppercase focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-9 px-3.5 rounded-lg bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {promoFeedback && (
                  <p className="text-xs text-[#1D4ED8] font-medium">{promoFeedback}</p>
                )}

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#475569]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-[#0F172A]">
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
                  <div className="flex justify-between text-[#475569]">
                    <span>Shipping</span>
                    <span className="font-mono tabular-nums text-[#0F172A]">
                      {cartCalculation.shippingCost === 0
                        ? 'Complimentary'
                        : formatINR(cartCalculation.shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#0F172A] pt-2 border-t border-[#E2E8F0]">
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
                    className="h-11 rounded-xl border border-[#E2E8F0] hover:border-[#0F172A] text-xs font-bold flex items-center justify-center text-[#0F172A] transition-colors"
                  >
                    Full Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setIsBagOpen(false)}
                    className="btn-sheen h-11 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold flex items-center justify-center gap-1.5"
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
