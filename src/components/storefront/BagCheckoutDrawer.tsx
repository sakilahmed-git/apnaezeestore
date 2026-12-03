'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type {
  Bundle,
  Campaign,
  CartItem,
  CartRewardTier,
  Offer,
  Order,
  PaymentMethod,
  Product,
  ShippingAddress,
} from '../../types/store';
import { calculateCart, formatCurrency } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface BagCheckoutDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  products: Product[];
  offers: Offer[];
  campaigns: Campaign[];
  bundles: Bundle[];
  rewardTiers: CartRewardTier[];
  appliedPromoCode: string | null;
  defaultAddress: ShippingAddress;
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
  campaigns,
  bundles,
  rewardTiers,
  appliedPromoCode,
  defaultAddress,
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
  const [address, setAddress] = useState<ShippingAddress>(defaultAddress);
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

  const calc = calculateCart(
    cart,
    products,
    offers,
    appliedPromoCode,
    new Date().toISOString(),
    campaigns,
    bundles,
    rewardTiers
  );

  const activeOffers = offers.filter((o) => o.active);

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
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="bag-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bag-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="bag-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[480px] bg-white border-l border-[#E6E4DD] h-full flex flex-col shadow-2xl overflow-hidden text-[#111111]"
          >
            {/* Header */}
            <div className="px-5 md:px-6 py-4 border-b border-[#E6E4DD] flex items-center justify-between gap-4 shrink-0">
              <h2
                id="bag-drawer-title"
                className="font-serif text-xl font-semibold text-[#111111]"
              >
                {step === 'bag'
                  ? `Shopping Bag (${calc.itemCount})`
                  : step === 'checkout'
                  ? 'Express Checkout'
                  : 'Order Confirmed'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#52525B] hover:bg-[#F4F3EF] hover:text-[#111111] cursor-pointer"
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
                    <strong className="font-mono text-[#111111]">
                      {confirmedOrder.trackingCode}
                    </strong>{' '}
                    · Payment: {confirmedOrder.paymentMethod}
                  </p>
                </div>

                <div className="bg-[#F8F7F4] rounded-2xl p-5 border border-[#E6E4DD] space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Dispatch Summary
                  </p>
                  <p className="text-sm text-[#111111] font-semibold">
                    {confirmedOrder.shippingAddress.fullName}
                  </p>
                  <p className="text-xs text-[#52525B]">
                    {confirmedOrder.shippingAddress.street},{' '}
                    {confirmedOrder.shippingAddress.city}{' '}
                    {confirmedOrder.shippingAddress.postalCode}
                  </p>
                  <div className="pt-3 border-t border-[#E6E4DD] space-y-2">
                    {confirmedOrder.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="flex justify-between text-xs text-[#111111]"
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
                  <div className="pt-3 border-t border-[#E6E4DD] flex justify-between text-sm font-semibold text-[#111111]">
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
                    className="btn-sheen w-full h-[46px] rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#27272A] cursor-pointer"
                  >
                    Track Order {confirmedOrder.id}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('bag');
                      onClose();
                    }}
                    className="w-full h-[44px] rounded-full border border-[#D4D2CA] text-sm font-medium text-[#111111] hover:bg-[#F4F3EF] cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            ) : calc.lineItems.length === 0 ? (
              /* Empty Bag State */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#F4F3EF] border border-[#E6E4DD] flex items-center justify-center text-[#52525B]">
                  <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="mt-4 font-serif text-xl font-semibold text-[#111111]">
                  Your bag is empty
                </p>
                <p className="mt-1.5 text-sm text-[#52525B] max-w-[30ch]">
                  Explore the collection or paired hardware sets to begin your order.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-sheen mt-6 px-6 h-[44px] rounded-full bg-[#111111] text-white text-sm font-medium cursor-pointer hover:bg-[#27272A]"
                >
                  Browse Collection
                </button>
              </div>
            ) : step === 'bag' ? (
              /* Bag Step */
              <>
                <div className="flex-1 overflow-y-auto px-5 md:px-6 py-5 space-y-5">
                  {/* Clean Editorial Privilege Note (No progress gauge clutter) */}
                  <div className="px-4 py-3 rounded-xl bg-[#F8F7F4] border border-[#E6E4DD] flex items-center gap-2.5 text-xs">
                    {calc.nextRewardTier ? (
                      <Truck className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                    )}
                    <div className="text-[#111111]">
                      {calc.nextRewardTier ? (
                        <span>
                          Add{' '}
                          <strong className="font-mono">
                            {formatCurrency(
                              Math.max(0, calc.nextRewardTier.threshold - calc.subtotal)
                            )}
                          </strong>{' '}
                          more for {calc.nextRewardTier.label.toLowerCase()}
                        </span>
                      ) : (
                        <span className="font-medium text-[#15803D]">
                          {calc.unlockedRewardTiers.map((t) => t.label).join(' · ')} unlocked
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Line Items */}
                  <ul className="divide-y divide-[#ECEAE3]">
                    {calc.lineItems.map((line) => (
                      <li
                        key={`${line.product.id}-${line.variant.id}`}
                        className="py-4 flex gap-3.5"
                      >
                        <div className="w-20 h-16 rounded-xl overflow-hidden border border-[#E6E4DD] shrink-0 bg-[#F4F3EF]">
                          <ProductVisual
                            product={line.product}
                            zoomOnHover={false}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#111111] truncate">
                                {line.product.name}
                              </p>
                              <p className="text-xs text-[#52525B]">
                                {line.variant.label} · {formatCurrency(line.unitPrice)}
                                {line.campaignUnitPrice !== null && (
                                  <span className="text-[#B45309] font-medium"> · Seasonal</span>
                                )}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(line.product.id, line.variant.id)}
                              aria-label={`Remove ${line.product.name}`}
                              className="p-1.5 rounded-lg text-[#71717A] hover:text-[#DC2626] hover:bg-[#F4F3EF] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#D4D2CA] rounded-full h-8 bg-white px-0.5">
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
                                className="w-7 h-full flex items-center justify-center text-[#111111] cursor-pointer"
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
                                className="w-7 h-full flex items-center justify-center text-[#111111] disabled:opacity-35 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-semibold text-[#111111] tabular-nums">
                              {formatCurrency(line.lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code Form + One-Tap Available Offers */}
                  <div className="pt-4 border-t border-[#E6E4DD] space-y-2.5">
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
                        className="flex-1 h-[40px] px-4 rounded-full bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs uppercase text-[#111111] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                      <button
                        type="submit"
                        className="px-4 h-[40px] rounded-full bg-[#F4F3EF] border border-[#D4D2CA] text-[#111111] text-xs font-semibold cursor-pointer hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors"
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
                          className="px-3 h-[40px] rounded-full border border-[#D4D2CA] text-xs text-[#52525B] hover:text-[#111111] cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </form>

                    {calc.promoError && (
                      <p className="text-xs text-[#DC2626]">{calc.promoError}</p>
                    )}
                    {calc.appliedOffer && (
                      <p className="text-xs text-[#15803D] font-medium">
                        Applied {calc.appliedOffer.code}: saving{' '}
                        {formatCurrency(calc.discountAmount)}
                      </p>
                    )}

                    {/* Quick-tap available offers */}
                    {activeOffers.length > 0 && !calc.appliedOffer && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-[#71717A]">
                        <span>Available:</span>
                        {activeOffers.map((off) => (
                          <button
                            key={off.id}
                            type="button"
                            onClick={() => {
                              setPromoInput(off.code);
                              onApplyPromoCode(off.code);
                            }}
                            className="font-mono font-semibold text-[#111111] underline decoration-[#D4D2CA] hover:decoration-[#111111] cursor-pointer"
                          >
                            {off.code}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bag Footer */}
                <div className="p-5 md:p-6 border-t border-[#E6E4DD] bg-[#FBFBF9] space-y-3 shrink-0">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#52525B]">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums">
                        {formatCurrency(calc.subtotal)}
                      </span>
                    </div>
                    {calc.bundleDiscountAmount > 0 && (
                      <div className="flex justify-between text-[#15803D] font-medium">
                        <span>
                          Set Savings ({calc.matchedBundles.map((b) => b.bundle.title).join(', ')})
                        </span>
                        <span className="font-mono tabular-nums">
                          -{formatCurrency(calc.bundleDiscountAmount)}
                        </span>
                      </div>
                    )}
                    {calc.tierDiscountAmount > 0 && (
                      <div className="flex justify-between text-[#15803D] font-medium">
                        <span>Collector Tier Privilege (10%)</span>
                        <span className="font-mono tabular-nums">
                          -{formatCurrency(calc.tierDiscountAmount)}
                        </span>
                      </div>
                    )}
                    {calc.discountAmount > 0 && (
                      <div className="flex justify-between text-[#15803D] font-medium">
                        <span>Promo Savings ({calc.appliedOffer?.code})</span>
                        <span className="font-mono tabular-nums">
                          -{formatCurrency(calc.discountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#52525B]">
                      <span>Express Shipping</span>
                      <span className="font-mono tabular-nums">
                        {calc.shippingCost === 0 ? 'Free' : formatCurrency(calc.shippingCost)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#E6E4DD] flex justify-between text-base font-semibold text-[#111111]">
                      <span>Estimated Total</span>
                      <span className="font-mono tabular-nums">
                        {formatCurrency(calc.total)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="btn-sheen w-full h-[46px] rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#27272A] active:scale-[0.99] transition-all cursor-pointer"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </>
            ) : (
              /* Checkout Form Step */
              <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto px-5 md:px-6 py-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setStep('bag')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      ← Back to Bag ({calc.itemCount} items)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddress(defaultAddress)}
                      className="text-xs font-medium text-[#52525B] hover:text-[#111111] underline cursor-pointer"
                    >
                      Use Saved Address
                    </button>
                  </div>

                  {checkoutError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
                    >
                      {checkoutError}
                    </div>
                  )}

                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                      Delivery Details
                    </p>

                    <div>
                      <label htmlFor="chk-name" className="block text-xs font-medium text-[#52525B] mb-1">
                        Full Name
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        required
                        value={address.fullName}
                        onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                        placeholder="Jordan Verma"
                        className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="chk-email" className="block text-xs font-medium text-[#52525B] mb-1">
                          Email
                        </label>
                        <input
                          id="chk-email"
                          type="email"
                          required
                          value={address.email}
                          onChange={(e) => setAddress({ ...address, email: e.target.value })}
                          placeholder="jordan@example.com"
                          className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-phone" className="block text-xs font-medium text-[#52525B] mb-1">
                          Phone
                        </label>
                        <input
                          id="chk-phone"
                          type="tel"
                          required
                          value={address.phone}
                          onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                          placeholder="+1 415 555 0140"
                          className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="chk-street" className="block text-xs font-medium text-[#52525B] mb-1">
                        Street Address
                      </label>
                      <input
                        id="chk-street"
                        type="text"
                        required
                        value={address.street}
                        onChange={(e) => setAddress({ ...address, street: e.target.value })}
                        placeholder="742 Evergreen Terrace, Apt 2B"
                        className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="chk-city" className="block text-xs font-medium text-[#52525B] mb-1">
                          City
                        </label>
                        <input
                          id="chk-city"
                          type="text"
                          required
                          value={address.city}
                          onChange={(e) => setAddress({ ...address, city: e.target.value })}
                          placeholder="San Francisco"
                          className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-zip" className="block text-xs font-medium text-[#52525B] mb-1">
                          Postal Code
                        </label>
                        <input
                          id="chk-zip"
                          type="text"
                          required
                          value={address.postalCode}
                          onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                          placeholder="94107"
                          className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="pt-3 border-t border-[#E6E4DD]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-2.5">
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
                                ? 'border-[#111111] bg-[#F8F7F4] text-[#111111]'
                                : 'border-[#E6E4DD] bg-white text-[#52525B] hover:border-[#C5C2B8]'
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

                <div className="p-5 md:p-6 border-t border-[#E6E4DD] bg-[#FBFBF9] shrink-0">
                  <div className="flex justify-between text-sm font-semibold text-[#111111] mb-3">
                    <span>Order Total ({paymentMethod})</span>
                    <span className="font-mono tabular-nums">{formatCurrency(calc.total)}</span>
                  </div>
                  <button
                    type="submit"
                    className="btn-sheen w-full h-[46px] rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#27272A] active:scale-[0.99] transition-all cursor-pointer"
                  >
                    Confirm &amp; Place Order · {formatCurrency(calc.total)}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
