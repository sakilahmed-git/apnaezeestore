'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type {
  CartItem,
  Offer,
  Order,
  PaymentMethod,
  Product,
  ShippingAddress,
} from '../../types/store';
import {
  calculateCart,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
} from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface BagCheckoutDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  products: Product[];
  offers: Offer[];
  appliedPromoCode: string | null;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantId: string, quantity: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onApplyPromoCode: (code: string | null) => void;
  onPlaceOrder: (
    address: ShippingAddress,
    paymentMethod: PaymentMethod
  ) => { ok: true; order: Order } | { ok: false; error: string };
  onTrackNewOrder: (orderId: string) => void;
}

export function BagCheckoutDrawer({
  isOpen,
  cart,
  products,
  offers,
  appliedPromoCode,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyPromoCode,
  onPlaceOrder,
  onTrackNewOrder,
}: BagCheckoutDrawerProps) {
  const [promoInput, setPromoInput] = useState(appliedPromoCode ?? '');
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    postalCode: '',
  });
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    setPromoInput(appliedPromoCode ?? '');
  }, [appliedPromoCode]);

  useEffect(() => {
    if (!isOpen) return;
    if (cart.length > 0 && step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, cart.length, step, onClose]);

  if (!isOpen) return null;

  const calc = calculateCart(
    cart,
    products,
    offers,
    appliedPromoCode,
    new Date().toISOString()
  );

  const shippingProgressPercent = Math.min(
    100,
    Math.round(((calc.subtotal - calc.discountAmount) / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    const result = onPlaceOrder(address, paymentMethod);
    if (!result.ok) {
      setCheckoutError(result.error);
      return;
    }
    setConfirmedOrder(result.order);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[480px] bg-white h-full flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 md:px-6 py-4 border-b border-[#E3E3DE] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="bag-drawer-title"
              className="font-display text-lg font-semibold text-[#111110]"
            >
              {step === 'bag'
                ? `Your Bag (${calc.itemCount})`
                : step === 'checkout'
                ? 'Express Checkout'
                : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#575652] hover:bg-[#F2F2EE] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Confirmed Receipt Screen */}
        {step === 'confirmed' && confirmedOrder ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="p-5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0]">
              <div className="flex items-center gap-2.5 text-[#15803D]">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-semibold text-sm">
                  Order {confirmedOrder.id} Confirmed — Preparing Shipment
                </span>
              </div>
              <p className="mt-2 text-xs text-[#166534]">
                Tracking reference:{' '}
                <strong className="font-mono">{confirmedOrder.trackingCode}</strong> ·{' '}
                Payment: {confirmedOrder.paymentMethod}
              </p>
            </div>

            <div className="bg-[#F6F6F3] rounded-xl p-5 border border-[#E3E3DE] space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6D68]">
                Dispatch Summary
              </p>
              <p className="text-sm text-[#111110] font-medium">
                {confirmedOrder.shippingAddress.fullName}
              </p>
              <p className="text-xs text-[#575652]">
                {confirmedOrder.shippingAddress.street},{' '}
                {confirmedOrder.shippingAddress.city}{' '}
                {confirmedOrder.shippingAddress.postalCode}
              </p>
              <div className="pt-3 border-t border-[#E0E0DA] space-y-2">
                {confirmedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="flex justify-between text-xs text-[#111110]"
                  >
                    <span>
                      {item.productName} ({item.variantLabel}) × {item.quantity}
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-[#E0E0DA] flex justify-between text-sm font-semibold text-[#111110]">
                <span>Total Paid / Due</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onTrackNewOrder(confirmedOrder.id);
                  onClose();
                }}
                className="w-full h-[46px] rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
              >
                Track Order {confirmedOrder.id}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className="w-full h-[44px] rounded-xl border border-[#D8D8D2] text-sm font-medium text-[#111110] hover:bg-[#F6F6F3] cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        ) : calc.lineItems.length === 0 ? (
          /* Empty Bag State */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F2F2EE] flex items-center justify-center text-[#575652]">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-[#111110]">
              Your bag is empty
            </p>
            <p className="mt-1.5 text-sm text-[#575652] max-w-[30ch]">
              Select any curated object from the collection to begin an order.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-5 h-[44px] rounded-xl bg-[#111110] text-white text-sm font-medium cursor-pointer"
            >
              Browse Objects
            </button>
          </div>
        ) : step === 'bag' ? (
          /* Bag Step */
          <>
            <div className="flex-1 overflow-y-auto px-5 md:px-6 py-5 space-y-5">
              {/* Free Express Shipping Progress */}
              <div className="p-3.5 rounded-xl bg-[#F6F6F3] border border-[#E6E6E1]">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#111110]">
                    <Truck className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                    {calc.shippingCost === 0
                      ? 'Free Express Shipping Unlocked'
                      : `Add ${formatCurrency(calc.freeShippingRemaining)} for Free Express Shipping`}
                  </span>
                  <span className="font-mono text-[11px] text-[#6E6D68] tabular-nums">
                    {shippingProgressPercent}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#E3E3DE] overflow-hidden">
                  <div
                    className="h-full bg-[#1D4ED8] transition-all duration-300"
                    style={{ width: `${Math.max(6, shippingProgressPercent)}%` }}
                  />
                </div>
              </div>

              {/* Line Items */}
              <ul className="divide-y divide-[#ECECE7]">
                {calc.lineItems.map((line) => (
                  <li
                    key={`${line.product.id}-${line.variant.id}`}
                    className="py-4 flex gap-3.5"
                  >
                    <div className="w-20 h-16 rounded-xl overflow-hidden border border-[#E3E3DE] shrink-0">
                      <ProductVisual product={line.product} className="w-full h-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#111110] truncate">
                            {line.product.name}
                          </p>
                          <p className="text-xs text-[#6E6D68]">
                            {line.variant.label} · {formatCurrency(line.unitPrice)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(line.product.id, line.variant.id)}
                          aria-label={`Remove ${line.product.name}`}
                          className="p-1.5 rounded-lg text-[#86857F] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#D8D8D2] rounded-lg h-8">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                line.product.id,
                                line.variant.id,
                                line.cartItem.quantity - 1
                              )
                            }
                            aria-label={`Decrease ${line.product.name} quantity`}
                            className="w-8 h-full flex items-center justify-center text-[#111110] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                            {line.cartItem.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={line.cartItem.quantity >= line.availableStock}
                            onClick={() =>
                              onUpdateQuantity(
                                line.product.id,
                                line.variant.id,
                                line.cartItem.quantity + 1
                              )
                            }
                            aria-label={`Increase ${line.product.name} quantity`}
                            className="w-8 h-full flex items-center justify-center text-[#111110] disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-semibold text-[#111110] tabular-nums">
                          {formatCurrency(line.lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Promo Code Form */}
              <div className="pt-3 border-t border-[#ECECE7]">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onApplyPromoCode(promoInput.trim() || null);
                  }}
                  className="flex gap-2"
                >
                  <label htmlFor="bag-promo-input" className="sr-only">
                    Promo code
                  </label>
                  <input
                    id="bag-promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Promo code (e.g. EZEE15)"
                    className="flex-1 h-[42px] px-3.5 rounded-xl border border-[#D8D8D2] font-mono text-xs uppercase text-[#111110] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                  <button
                    type="submit"
                    className="px-4 h-[42px] rounded-xl bg-[#111110] text-white text-xs font-semibold cursor-pointer hover:bg-[#272724]"
                  >
                    Apply
                  </button>
                  {appliedPromoCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setPromoInput('');
                        onApplyPromoCode(null);
                      }}
                      className="px-3 h-[42px] rounded-xl border border-[#D8D8D2] text-xs text-[#575652] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </form>
                {calc.promoError && (
                  <p className="mt-1.5 text-xs text-[#DC2626]">{calc.promoError}</p>
                )}
                {calc.appliedOffer && (
                  <p className="mt-1.5 text-xs text-[#15803D] font-medium">
                    Applied {calc.appliedOffer.code}: saving{' '}
                    {formatCurrency(calc.discountAmount)}
                  </p>
                )}
              </div>
            </div>

            {/* Bag Footer */}
            <div className="p-5 md:p-6 border-t border-[#E3E3DE] bg-[#FAF9F7] space-y-3 shrink-0">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#575652]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(calc.subtotal)}
                  </span>
                </div>
                {calc.discountAmount > 0 && (
                  <div className="flex justify-between text-[#15803D] font-medium">
                    <span>Promo Savings ({calc.appliedOffer?.code})</span>
                    <span className="font-mono tabular-nums">
                      -{formatCurrency(calc.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#575652]">
                  <span>Express Shipping</span>
                  <span className="font-mono tabular-nums">
                    {calc.shippingCost === 0 ? 'Free' : formatCurrency(calc.shippingCost)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E3E3DE] flex justify-between text-base font-semibold text-[#111110]">
                  <span>Estimated Total</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(calc.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-[48px] rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] active:scale-[0.99] transition-all cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        ) : (
          /* Checkout Form Step */
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 md:px-6 py-5 space-y-4">
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                ← Back to Bag ({calc.itemCount} items)
              </button>

              {checkoutError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]"
                >
                  {checkoutError}
                </div>
              )}

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6D68]">
                  Customer &amp; Delivery Address
                </p>

                <div>
                  <label htmlFor="chk-name" className="block text-xs font-medium text-[#111110] mb-1">
                    Full Name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    placeholder="Jordan Verma"
                    className="w-full h-[42px] px-3.5 rounded-xl border border-[#D8D8D2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="chk-email" className="block text-xs font-medium text-[#111110] mb-1">
                      Email
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      required
                      value={address.email}
                      onChange={(e) => setAddress({ ...address, email: e.target.value })}
                      placeholder="jordan@example.com"
                      className="w-full h-[42px] px-3.5 rounded-xl border border-[#D8D8D2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-phone" className="block text-xs font-medium text-[#111110] mb-1">
                      Phone
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      required
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      placeholder="+1 415 555 0140"
                      className="w-full h-[42px] px-3.5 rounded-xl border border-[#D8D8D2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="chk-street" className="block text-xs font-medium text-[#111110] mb-1">
                    Street Address
                  </label>
                  <input
                    id="chk-street"
                    type="text"
                    required
                    value={address.street}
                    onChange={(e) => setAddress({ ...address, street: e.target.value })}
                    placeholder="742 Evergreen Terrace, Apt 2B"
                    className="w-full h-[42px] px-3.5 rounded-xl border border-[#D8D8D2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="chk-city" className="block text-xs font-medium text-[#111110] mb-1">
                      City
                    </label>
                    <input
                      id="chk-city"
                      type="text"
                      required
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      placeholder="San Francisco"
                      className="w-full h-[42px] px-3.5 rounded-xl border border-[#D8D8D2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-zip" className="block text-xs font-medium text-[#111110] mb-1">
                      Postal Code
                    </label>
                    <input
                      id="chk-zip"
                      type="text"
                      required
                      value={address.postalCode}
                      onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                      placeholder="94107"
                      className="w-full h-[42px] px-3.5 rounded-xl border border-[#D8D8D2] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="pt-3 border-t border-[#ECECE7]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6D68] mb-2.5">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Card', 'Cash on Delivery'] as PaymentMethod[]).map((method) => {
                    const selected = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-2 cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#1D4ED8] bg-[#F4F7FF] text-[#111110]'
                            : 'border-[#D8D8D2] text-[#575652]'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="text-xs font-semibold">{method}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-5 md:p-6 border-t border-[#E3E3DE] bg-[#FAF9F7] shrink-0">
              <div className="flex justify-between text-sm font-semibold text-[#111110] mb-3">
                <span>Order Total ({paymentMethod})</span>
                <span className="font-mono tabular-nums">{formatCurrency(calc.total)}</span>
              </div>
              <button
                type="submit"
                className="w-full h-[48px] rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] active:scale-[0.99] transition-all cursor-pointer"
              >
                Confirm &amp; Place Order · {formatCurrency(calc.total)}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
