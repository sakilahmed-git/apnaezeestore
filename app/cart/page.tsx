'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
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

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(promoCode);
    setPromoMessage(res.message);
  };

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-white border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D4ED8]">
            Bag &amp; Savings Review
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-1">
            Your Shopping Bag ({cartCalculation.itemCount})
          </h1>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {cartCalculation.lineItems.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-2xl p-12 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#52525B] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold">Your bag is empty</h2>
            <p className="text-sm text-[#52525B]">
              Add objects from the catalogue, curated bundles, or saved wishlist items.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/shop"
                className="h-11 px-6 rounded-full bg-[#111113] text-white text-xs font-semibold inline-flex items-center"
              >
                Explore Store
              </Link>
              <Link
                href="/wishlist"
                className="h-11 px-6 rounded-full border border-[#E5E1D8] text-xs font-semibold inline-flex items-center"
              >
                View Wishlist
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cartCalculation.lineItems.map((li) => (
                <div
                  key={`${li.product.id}-${li.variant.id}`}
                  className="bg-white border border-[#E5E1D8] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                >
                  <Link
                    href={`/product/${li.product.slug}`}
                    className="w-full sm:w-28 h-24 rounded-xl overflow-hidden bg-[#F3F1EC] shrink-0"
                  >
                    <ProductVisual product={li.product} zoomOnHover={false} className="w-full h-full" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${li.product.slug}`}
                      className="font-semibold text-base text-[#111113] hover:text-[#1D4ED8]"
                    >
                      {li.product.name}
                    </Link>
                    <p className="text-xs text-[#52525B] mt-0.5">
                      {li.variant.label} · SKU {li.variant.sku}
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-mono text-sm font-semibold text-[#111113] tabular-nums">
                        {formatINR(li.unitPrice)}
                      </span>
                      {li.regularUnitPrice > li.unitPrice && (
                        <span className="font-mono text-xs text-[#71717A] line-through tabular-nums">
                          {formatINR(li.regularUnitPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <div className="inline-flex items-center h-9 rounded-lg border border-[#E5E1D8] bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(li.product.id, li.variant.id, li.cartItem.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="w-8 h-9 flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                        {li.cartItem.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(li.product.id, li.variant.id, li.cartItem.quantity + 1)
                        }
                        disabled={li.cartItem.quantity >= li.availableStock}
                        aria-label="Increase quantity"
                        className="w-8 h-9 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="font-mono text-base font-semibold text-[#111113] w-24 text-right tabular-nums">
                      {formatINR(li.lineTotal)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeCartItem(li.product.id, li.variant.id)}
                      aria-label={`Remove ${li.product.name}`}
                      className="text-[#71717A] hover:text-[#BE123C] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-5 sticky top-24">
              <h2 className="font-display text-xl font-semibold text-[#111113]">
                Order Summary
              </h2>

              <form onSubmit={handleApplyPromo} className="space-y-2">
                <label htmlFor="cart-promo" className="text-xs font-semibold text-[#52525B]">
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#52525B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      id="cart-promo"
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="EZEE15"
                      className="w-full h-10 pl-8 pr-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs uppercase"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg bg-[#F3F1EC] hover:bg-[#111113] text-[#111113] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoMessage && <p className="text-xs text-[#1D4ED8]">{promoMessage}</p>}
              </form>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#52525B]">Delivery Speed</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShippingSpeed('standard')}
                    className={`p-2.5 rounded-xl border text-left text-xs cursor-pointer ${
                      shippingSpeed === 'standard'
                        ? 'border-[#111113] bg-[#FAF9F6] font-semibold'
                        : 'border-[#E5E1D8]'
                    }`}
                  >
                    <p>Standard</p>
                    <p className="text-[11px] text-[#52525B]">
                      {store.shippingConfig.standardEtaDays}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShippingSpeed('express')}
                    className={`p-2.5 rounded-xl border text-left text-xs cursor-pointer ${
                      shippingSpeed === 'express'
                        ? 'border-[#111113] bg-[#FAF9F6] font-semibold'
                        : 'border-[#E5E1D8]'
                    }`}
                  >
                    <p>Express Air</p>
                    <p className="text-[11px] text-[#52525B]">
                      {store.shippingConfig.expressEtaDays}
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs pt-3 border-t border-[#F3F1EC]">
                <div className="flex justify-between text-[#52525B]">
                  <span>Subtotal</span>
                  <span className="font-mono text-[#111113] tabular-nums">
                    {formatINR(cartCalculation.subtotal)}
                  </span>
                </div>
                {cartCalculation.dealSavings > 0 && (
                  <div className="flex justify-between text-[#047857]">
                    <span>Campaign Savings</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.dealSavings)}
                    </span>
                  </div>
                )}
                {cartCalculation.bundleDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#047857]">
                    <span>Bundle Discount</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.bundleDiscountAmount)}
                    </span>
                  </div>
                )}
                {cartCalculation.discountAmount > 0 && (
                  <div className="flex justify-between text-[#047857]">
                    <span>Promo ({cartCalculation.appliedOffer?.code})</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.discountAmount)}
                    </span>
                  </div>
                )}
                {cartCalculation.tierDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#047857]">
                    <span>Reward Tier Bonus</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.tierDiscountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#52525B]">
                  <span>Shipping</span>
                  <span className="font-mono text-[#111113] tabular-nums">
                    {cartCalculation.shippingCost === 0
                      ? 'Complimentary'
                      : formatINR(cartCalculation.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#111113] pt-3 border-t border-[#E5E1D8]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">{formatINR(cartCalculation.total)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="btn-sheen w-full h-12 rounded-full bg-[#111113] text-white hover:bg-[#27272A] text-sm font-semibold flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
