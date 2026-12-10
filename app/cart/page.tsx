'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';
import { ProductVisual } from '@/src/components/storefront/ProductVisual';

export default function CartPage() {
  const {
    store,
    cartCalculation,
    updateCartQty,
    removeCartItem,
    applyPromo,
    shippingSpeed,
    setShippingSpeed,
  } = useStore();

  const [promoCode, setPromoCode] = useState(store.appliedPromoCode ?? '');
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const activeOffers = store.offers.filter((o) => o.active);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoCode);
    setPromoMessage(res.message);
  };

  const handleTapChip = (code: string) => {
    setPromoCode(code);
    const res = applyPromo(code);
    setPromoMessage(res.message);
  };

  return (
    <main className="min-h-screen bg-white pb-24 lg:pb-14">
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h1 className="font-display text-lg sm:text-3xl font-bold text-[#0F172A]">
              Shopping Bag
            </h1>
            <span className="font-mono text-xs font-bold text-[#EA580C]">
              ({cartCalculation.itemCount})
            </span>
          </div>
          <Link href="/shop" className="text-xs font-bold text-[#EA580C] hover:underline">
            + Add more
          </Link>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {cartCalculation.lineItems.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 sm:p-12 text-center space-y-3.5">
            <ShoppingBag className="w-9 h-9 text-[#EA580C] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
              Your bag is empty
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Explore active drops, curated sets, or your saved wishlist.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <Link
                href="/shop"
                className="h-10 px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold inline-flex items-center"
              >
                Explore Store
              </Link>
              <Link
                href="/wishlist"
                className="h-10 px-5 rounded-xl border border-[#E5E7EB] text-[#0F172A] text-xs font-bold inline-flex items-center hover:border-[#EA580C]"
              >
                Wishlist
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
            <div className="lg:col-span-8 space-y-2.5 sm:space-y-3.5">
              {cartCalculation.lineItems.map((li) => (
                <div
                  key={`${li.product.id}-${li.variant.id}`}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-3 sm:p-4 flex gap-3 items-center"
                >
                  <Link
                    href={`/product/${li.product.slug}`}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#F8FAFC] shrink-0"
                  >
                    <ProductVisual product={li.product} zoomOnHover={false} className="w-full h-full" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${li.product.slug}`}
                        className="font-bold text-sm sm:text-base text-[#0F172A] hover:text-[#EA580C] line-clamp-1"
                      >
                        {li.product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeCartItem(li.product.id, li.variant.id)}
                        aria-label={`Remove ${li.product.name}`}
                        className="text-[#64748B] hover:text-[#E11D48] cursor-pointer shrink-0 p-1"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#64748B] truncate">{li.variant.label}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center h-8 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(li.product.id, li.variant.id, li.cartItem.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-8 flex items-center justify-center text-[#0F172A] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-bold tabular-nums text-[#0F172A]">
                          {li.cartItem.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQty(li.product.id, li.variant.id, li.cartItem.quantity + 1)
                          }
                          disabled={li.cartItem.quantity >= li.availableStock}
                          aria-label="Increase quantity"
                          className="w-7 h-8 flex items-center justify-center text-[#0F172A] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="font-mono text-sm sm:text-base font-bold text-[#0F172A] tabular-nums">
                          {formatINR(li.lineTotal)}
                        </p>
                        {li.regularUnitPrice > li.unitPrice && (
                          <p className="font-mono text-[10.5px] text-[#94A3B8] line-through tabular-nums">
                            {formatINR(li.regularUnitPrice * li.cartItem.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-6 space-y-4 lg:sticky lg:top-24">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
                Order Summary
              </h2>

              <form onSubmit={handleApplyPromo} className="space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#EA580C] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="cart-promo"
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Promo code"
                      aria-label="Promo Code"
                      className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] font-mono text-xs uppercase text-[#0F172A]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-9 px-3.5 rounded-xl bg-[#0F172A] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>

                {/* Horizontal Scrollable 1-Tap Coupon Selector Chips */}
                {activeOffers.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible sm:flex-wrap no-scrollbar py-1 px-0.5 -mx-0.5">
                    {activeOffers.map((offer) => {
                      const applied = store.appliedPromoCode === offer.code;
                      return (
                        <button
                          key={offer.id}
                          type="button"
                          onClick={() => handleTapChip(offer.code)}
                          className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[10.5px] font-semibold border shrink-0 transition-colors cursor-pointer ${
                            applied
                              ? 'bg-[#059669] text-white border-[#059669]'
                              : 'bg-white text-[#0F172A] border-[#E5E7EB] hover:border-[#EA580C] hover:text-[#EA580C]'
                          }`}
                        >
                          {applied && <Check className="w-3 h-3" aria-hidden="true" />}
                          <span className="font-mono">{offer.code}</span>
                          <span>
                            ·{' '}
                            {offer.type === 'percentage'
                              ? `${offer.value}% off`
                              : `${formatINR(offer.value)} off`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {promoMessage && <p className="text-xs font-semibold text-[#EA580C]">{promoMessage}</p>}
              </form>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#64748B]">Delivery Speed</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShippingSpeed('standard')}
                    className={`p-2 rounded-xl border text-left text-xs cursor-pointer transition-colors ${
                      shippingSpeed === 'standard'
                        ? 'border-[#EA580C] bg-[#FFF7ED] font-bold text-[#0F172A]'
                        : 'border-[#E5E7EB] text-[#64748B]'
                    }`}
                  >
                    <p>Standard</p>
                    <p className="text-[10.5px] font-normal text-[#64748B]">
                      {store.shippingConfig.standardEtaDays}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShippingSpeed('express')}
                    className={`p-2 rounded-xl border text-left text-xs cursor-pointer transition-colors ${
                      shippingSpeed === 'express'
                        ? 'border-[#EA580C] bg-[#FFF7ED] font-bold text-[#0F172A]'
                        : 'border-[#E5E7EB] text-[#64748B]'
                    }`}
                  >
                    <p>Express Air</p>
                    <p className="text-[10.5px] font-normal text-[#64748B]">
                      {store.shippingConfig.expressEtaDays}
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs pt-2.5 border-t border-[#E5E7EB]">
                <div className="flex justify-between text-[#64748B]">
                  <span>Subtotal</span>
                  <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                    {formatINR(cartCalculation.subtotal)}
                  </span>
                </div>
                {cartCalculation.dealSavings > 0 && (
                  <div className="flex justify-between text-[#059669] font-semibold">
                    <span>Campaign Savings</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.dealSavings)}
                    </span>
                  </div>
                )}
                {cartCalculation.bundleDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#059669] font-semibold">
                    <span>Bundle Discount</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.bundleDiscountAmount)}
                    </span>
                  </div>
                )}
                {cartCalculation.discountAmount > 0 && (
                  <div className="flex justify-between text-[#059669] font-semibold">
                    <span>Promo ({cartCalculation.appliedOffer?.code})</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.discountAmount)}
                    </span>
                  </div>
                )}
                {cartCalculation.tierDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#059669] font-semibold">
                    <span>Reward Tier Bonus</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.tierDiscountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#64748B]">
                  <span>Shipping</span>
                  <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                    {cartCalculation.shippingCost === 0
                      ? 'Complimentary'
                      : formatINR(cartCalculation.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#0F172A] pt-2.5 border-t border-[#E5E7EB]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">{formatINR(cartCalculation.total)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="btn-sheen w-full h-11 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom 1-Tap Checkout Bar */}
      {cartCalculation.lineItems.length > 0 && (
        <div
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-surface border-t border-[#E5E7EB] h-[56px] px-3.5 flex items-center justify-between gap-3 shadow-[0_-10px_28px_-14px_rgba(15,23,42,0.12)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div>
            <p className="text-[10px] font-bold uppercase text-[#64748B]">
              Total ({cartCalculation.itemCount} items)
            </p>
            <p className="font-mono text-base font-extrabold text-[#0F172A] tabular-nums leading-tight">
              {formatINR(cartCalculation.total)}
            </p>
          </div>
          <Link
            href="/checkout"
            className="btn-sheen h-10 px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs"
          >
            <span>Checkout</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </main>
  );
}
