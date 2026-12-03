'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Truck, XCircle } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';
import type { Order, PaymentMethod, ShippingAddress } from '@/src/types/store';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    store,
    cartCalculation,
    shippingSpeed,
    setShippingSpeed,
    placeOrder,
    verifyOrCancelPayment,
  } = useStore();

  const savedAddresses = store.customerProfile.addresses;
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    savedAddresses[0]?.id ?? 'custom'
  );
  const [address, setAddress] = useState<ShippingAddress>(
    () => savedAddresses[0] ?? store.customerProfile.defaultAddress
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    store.customerProfile.preferredPaymentMethod ?? 'UPI'
  );
  const [giftNote, setGiftNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Authoritative online verification gate state (no simulated instant payment!)
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [gatewayMode, setGatewayMode] = useState<'sandbox' | 'live_webhook'>('sandbox');
  const [razorpayOrderId, setRazorpayOrderId] = useState('');
  const [razorpayPaymentId, setRazorpayPaymentId] = useState('');
  const [razorpaySignature, setRazorpaySignature] = useState('');

  const handleSelectSavedAddress = (addrId: string) => {
    setSelectedAddressId(addrId);
    const found = savedAddresses.find((a) => a.id === addrId);
    if (found) setAddress(found);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await placeOrder({
      address,
      paymentMethod,
      shippingSpeed,
      giftNote,
    });
    setSubmitting(false);
    if (!res.ok || !res.order) {
      setErrorMsg(res.error ?? 'Could not place order.');
      return;
    }

    if (res.requiresOnlineVerification) {
      setPendingOrder(res.order);
      setGatewayMode(res.gatewayMode ?? 'sandbox');
    } else {
      router.push(`/orders/track?orderId=${res.order.id}`);
    }
  };

  const handleVerifyPayment = async (outcome: 'verify' | 'cancel') => {
    if (!pendingOrder) return;
    setErrorMsg(null);
    setSubmitting(true);
    const res = await verifyOrCancelPayment(
      pendingOrder.id,
      outcome,
      gatewayMode === 'live_webhook'
        ? { razorpayOrderId, razorpayPaymentId, razorpaySignature }
        : undefined
    );
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Verification error.');
      return;
    }
    router.push(`/orders/track?orderId=${pendingOrder.id}`);
  };

  if (pendingOrder) {
    return (
      <main className="max-w-[640px] mx-auto px-4 py-14">
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#F3F1EC] pb-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C2410C]">
                Step 2 of 2 · Payment Verification
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#111113] mt-1">
                Complete Payment for {pendingOrder.id}
              </h1>
              <p className="text-xs text-[#52525B] mt-1">
                Inventory is temporarily reserved under status{' '}
                <strong className="text-[#111113]">Pending Payment</strong> until verified by the
                server.
              </p>
            </div>
            <Lock className="w-6 h-6 text-[#1D4ED8] shrink-0" aria-hidden="true" />
          </div>

          <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] flex items-center justify-between">
            <div>
              <p className="text-xs text-[#52525B]">Method: {pendingOrder.paymentMethod}</p>
              <p className="font-mono text-xs text-[#52525B] mt-0.5">
                {pendingOrder.items.length} item(s) · {pendingOrder.shippingAddress.city}
              </p>
            </div>
            <p className="font-mono text-2xl font-semibold text-[#111113] tabular-nums">
              {formatINR(pendingOrder.total)}
            </p>
          </div>

          {errorMsg && (
            <p className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs font-medium text-[#BE123C]">
              {errorMsg}
            </p>
          )}

          {gatewayMode === 'live_webhook' ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#111113]">
                Signed Razorpay Gateway Proof (verified via HMAC SHA-256)
              </p>
              <input
                type="text"
                placeholder="razorpay_order_id"
                value={razorpayOrderId}
                onChange={(e) => setRazorpayOrderId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
              <input
                type="text"
                placeholder="razorpay_payment_id"
                value={razorpayPaymentId}
                onChange={(e) => setRazorpayPaymentId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
              <input
                type="text"
                placeholder="razorpay_signature"
                value={razorpaySignature}
                onChange={(e) => setRazorpaySignature(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#EFF4FF] border border-[#BFDBFE] text-xs text-[#1E3A8A] leading-relaxed">
              <strong>{store.paymentConfig.gatewayLabel} (Sandbox Mode):</strong> Confirm below to
              authorize payment verification and transition {pendingOrder.id} to{' '}
              <strong>Confirmed</strong>, or cancel to release reserved stock cleanly.
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleVerifyPayment('verify')}
              className="btn-sheen flex-1 h-12 rounded-full bg-[#111113] text-white hover:bg-[#27272A] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Authorize &amp; Verify Payment</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleVerifyPayment('cancel')}
              className="h-12 px-6 rounded-full border border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C] hover:bg-[#FFE4E6] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <XCircle className="w-4 h-4" aria-hidden="true" />
              <span>Cancel &amp; Release Stock</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-white border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D4ED8]">
              Encrypted Checkout
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-1">
              Shipping &amp; Payment
            </h1>
          </div>
          <Link href="/cart" className="text-xs font-semibold text-[#52525B] hover:text-[#111113]">
            ← Edit Bag
          </Link>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {cartCalculation.lineItems.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-2xl p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold">Nothing in your checkout bag</h2>
            <Link
              href="/shop"
              className="inline-flex items-center h-10 px-6 rounded-full bg-[#111113] text-white text-xs font-semibold"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              {errorMsg && (
                <div className="p-4 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#BE123C]">
                  {errorMsg}
                </div>
              )}

              {/* Saved Addresses */}
              <section className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-[#111113]">
                    1. Delivery Address
                  </h2>
                  <Link href="/account/addresses" className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                    Manage Saved Addresses
                  </Link>
                </div>

                {savedAddresses.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedAddresses.map((addr) => {
                      const active = selectedAddressId === addr.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => addr.id && handleSelectSavedAddress(addr.id)}
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#111113] bg-[#FAF9F6] ring-1 ring-[#111113]'
                              : 'border-[#E5E1D8] hover:border-[#111113]/40'
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#111113]">
                            {addr.label ?? 'Address'} · {addr.fullName}
                          </p>
                          <p className="text-xs text-[#52525B] mt-1 line-clamp-2">
                            {addr.street}, {addr.city} {addr.state} — {addr.postalCode}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={address.fullName}
                      onChange={(e) => setAddress((a) => ({ ...a, fullName: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={address.email}
                      onChange={(e) => setAddress((a) => ({ ...a, email: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">Mobile Phone</label>
                    <input
                      type="tel"
                      required
                      value={address.phone}
                      onChange={(e) => setAddress((a) => ({ ...a, phone: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">PIN Code</label>
                    <input
                      type="text"
                      required
                      value={address.postalCode}
                      onChange={(e) => setAddress((a) => ({ ...a, postalCode: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#52525B] mb-1">Street / Apartment</label>
                    <input
                      type="text"
                      required
                      value={address.street}
                      onChange={(e) => setAddress((a) => ({ ...a, street: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={address.city}
                      onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#52525B] mb-1">State</label>
                    <input
                      type="text"
                      value={address.state ?? ''}
                      onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                    />
                  </div>
                </div>
              </section>

              {/* Shipping Speed & Gift Note */}
              <section className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#111113] flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
                  <span>2. Dispatch Speed &amp; Gift Note</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setShippingSpeed('standard')}
                    className={`p-4 rounded-xl border text-left cursor-pointer ${
                      shippingSpeed === 'standard'
                        ? 'border-[#111113] bg-[#FAF9F6] ring-1 ring-[#111113]'
                        : 'border-[#E5E1D8]'
                    }`}
                  >
                    <div className="flex justify-between font-semibold text-sm">
                      <span>Standard Insured</span>
                      <span className="font-mono">
                        {cartCalculation.freeShippingRemaining === 0
                          ? 'Free'
                          : formatINR(store.shippingConfig.standardFeeInr)}
                      </span>
                    </div>
                    <p className="text-xs text-[#52525B] mt-1">
                      {store.shippingConfig.standardEtaDays} via {store.shippingConfig.courierPartner}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShippingSpeed('express')}
                    className={`p-4 rounded-xl border text-left cursor-pointer ${
                      shippingSpeed === 'express'
                        ? 'border-[#111113] bg-[#FAF9F6] ring-1 ring-[#111113]'
                        : 'border-[#E5E1D8]'
                    }`}
                  >
                    <div className="flex justify-between font-semibold text-sm">
                      <span>Priority Express Air</span>
                      <span className="font-mono">{formatINR(store.shippingConfig.expressFeeInr)}</span>
                    </div>
                    <p className="text-xs text-[#52525B] mt-1">
                      {store.shippingConfig.expressEtaDays} metro air transit
                    </p>
                  </button>
                </div>

                <div>
                  <label htmlFor="gift-note" className="block text-xs font-medium text-[#52525B] mb-1">
                    Complimentary Cotton-Paper Gift Message (Optional)
                  </label>
                  <input
                    id="gift-note"
                    type="text"
                    maxLength={140}
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Warm wishes from our family to yours..."
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                  />
                </div>
              </section>

              {/* Payment Method */}
              <section className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#111113] flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
                  <span>3. Payment Method</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['UPI', 'Card', 'Cash on Delivery'] as PaymentMethod[]).map((method) => {
                    const active = paymentMethod === method;
                    const codDisabled =
                      method === 'Cash on Delivery' && !store.paymentConfig.codEnabled;
                    return (
                      <button
                        key={method}
                        type="button"
                        disabled={codDisabled}
                        onClick={() => setPaymentMethod(method)}
                        className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-45 ${
                          active
                            ? 'border-[#111113] bg-[#FAF9F6] ring-1 ring-[#111113]'
                            : 'border-[#E5E1D8]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#111113]">{method}</p>
                        <p className="text-[11px] text-[#52525B] mt-0.5">
                          {method === 'Cash on Delivery'
                            ? `Up to ${formatINR(store.paymentConfig.codMaxOrderInr)}`
                            : 'Server-verified checkout'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Summary */}
            <aside className="lg:col-span-4 bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4 sticky top-24">
              <h2 className="font-display text-xl font-semibold text-[#111113]">
                Final Invoice
              </h2>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {cartCalculation.lineItems.map((li) => (
                  <div key={`${li.product.id}-${li.variant.id}`} className="flex justify-between gap-2 text-xs">
                    <span className="text-[#141416] truncate">
                      {li.product.name} ×{li.cartItem.quantity}
                    </span>
                    <span className="font-mono text-[#111113] shrink-0 tabular-nums">
                      {formatINR(li.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-xs pt-3 border-t border-[#F3F1EC]">
                <div className="flex justify-between text-[#52525B]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatINR(cartCalculation.subtotal)}</span>
                </div>
                {cartCalculation.bundleDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#047857]">
                    <span>Bundle Savings</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.bundleDiscountAmount)}
                    </span>
                  </div>
                )}
                {cartCalculation.discountAmount > 0 && (
                  <div className="flex justify-between text-[#047857]">
                    <span>Promo Discount</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.discountAmount)}
                    </span>
                  </div>
                )}
                {cartCalculation.tierDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#047857]">
                    <span>Reward Tier</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.tierDiscountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#52525B]">
                  <span>Shipping</span>
                  <span className="font-mono tabular-nums">
                    {cartCalculation.shippingCost === 0
                      ? 'Complimentary'
                      : formatINR(cartCalculation.shippingCost)}
                  </span>
                </div>
                {paymentMethod === 'Cash on Delivery' && store.paymentConfig.codFeeInr > 0 && (
                  <div className="flex justify-between text-[#52525B]">
                    <span>COD Handling</span>
                    <span className="font-mono tabular-nums">
                      {formatINR(store.paymentConfig.codFeeInr)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-base font-semibold text-[#111113] pt-3 border-t border-[#E5E1D8]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(
                      cartCalculation.total +
                        (paymentMethod === 'Cash on Delivery'
                          ? store.paymentConfig.codFeeInr
                          : 0)
                    )}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-sheen w-full h-12 rounded-full bg-[#111113] text-white hover:bg-[#27272A] disabled:opacity-50 text-sm font-semibold cursor-pointer"
              >
                {submitting
                  ? 'Validating Order...'
                  : paymentMethod === 'Cash on Delivery'
                    ? 'Confirm Cash on Delivery Order'
                    : `Continue to ${paymentMethod} Verification`}
              </button>
              <p className="text-[11px] text-[#52525B] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                <span>Server-validated stock &amp; INR totals</span>
              </p>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
