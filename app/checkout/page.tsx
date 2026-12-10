'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Banknote,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Gift,
  Lock,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Smartphone,
  Tag,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import {
  formatAddressCompact,
  selectAddressForCheckout,
  validateShippingAddress,
} from '@/src/lib/addresses';
import { formatINR } from '@/src/lib/pricing';
import { ProductVisual } from '@/src/components/storefront/ProductVisual';
import { OrderCelebrationStage } from '@/src/components/storefront/OrderCelebrationStage';
import type { Order, PaymentMethod, ShippingAddress } from '@/src/types/store';

function createBlankDraft(profile: {
  name: string;
  email: string;
  phone: string;
}): ShippingAddress {
  return {
    label: 'Home',
    fullName: profile.name || '',
    email: profile.email || '',
    phone: profile.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: true,
  };
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    store,
    cartCalculation,
    shippingSpeed,
    setShippingSpeed,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    applyPromo,
    placeOrder,
    verifyOrCancelPayment,
    showToast,
  } = useStore();

  const savedAddresses = store.customerProfile.addresses;

  const [selectedAddressId, setSelectedAddressId] = useState<string>(() => {
    const initial = selectAddressForCheckout(
      savedAddresses,
      store.customerProfile.defaultAddress
    );
    return initial.id ?? '';
  });

  const activeAddress = useMemo(
    () =>
      selectAddressForCheckout(
        savedAddresses,
        store.customerProfile.defaultAddress,
        selectedAddressId || undefined
      ),
    [savedAddresses, selectedAddressId, store.customerProfile.defaultAddress]
  );

  // When saved addresses exist, show compact summary instead of a 7-field scroll wall
  const [addressMode, setAddressMode] = useState<'summary' | 'edit' | 'add'>(() =>
    savedAddresses.length > 0 ? 'summary' : 'add'
  );
  const [draftAddress, setDraftAddress] = useState<ShippingAddress>(() =>
    savedAddresses.length > 0
      ? activeAddress
      : createBlankDraft(store.customerProfile)
  );
  const [addressError, setAddressError] = useState<string | null>(null);

  // Sync mode when hydrated store loads saved addresses
  useEffect(() => {
    if (savedAddresses.length > 0 && !selectedAddressId) {
      const def = selectAddressForCheckout(
        savedAddresses,
        store.customerProfile.defaultAddress
      );
      if (def.id) setSelectedAddressId(def.id);
      setAddressMode('summary');
    }
  }, [savedAddresses, selectedAddressId, store.customerProfile.defaultAddress]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    store.customerProfile.preferredPaymentMethod ?? 'UPI'
  );
  const [giftNote, setGiftNote] = useState('');
  const [giftNoteOpen, setGiftNoteOpen] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [promoInput, setPromoInput] = useState(store.appliedPromoCode ?? '');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [gatewayMode, setGatewayMode] = useState<'sandbox' | 'live_webhook'>('sandbox');
  const [razorpayOrderId, setRazorpayOrderId] = useState('');
  const [razorpayPaymentId, setRazorpayPaymentId] = useState('');
  const [razorpaySignature, setRazorpaySignature] = useState('');

  const codFee =
    paymentMethod === 'Cash on Delivery' ? store.paymentConfig.codFeeInr : 0;
  const totalPayable = cartCalculation.total + codFee;

  const openEditAddress = (addr: ShippingAddress) => {
    setAddressError(null);
    setDraftAddress({ ...addr });
    setAddressMode('edit');
  };

  const openAddAddress = () => {
    setAddressError(null);
    setDraftAddress(createBlankDraft(store.customerProfile));
    setAddressMode('add');
  };

  const handleSaveDraftAddress = async () => {
    setAddressError(null);
    const check = validateShippingAddress(draftAddress);
    if (!check.ok || !check.cleaned) {
      setAddressError(check.error ?? 'Check your address details.');
      return;
    }
    const saved = await saveAddress({
      ...check.cleaned,
      id: addressMode === 'edit' ? draftAddress.id : undefined,
    });
    if (saved.id) {
      setSelectedAddressId(saved.id);
    }
    setAddressMode('summary');
  };

  const handleDeleteDraftAddress = async () => {
    if (!draftAddress.id || savedAddresses.length <= 1) return;
    await deleteAddress(draftAddress.id);
    const remaining = savedAddresses.filter((a) => a.id !== draftAddress.id);
    const fallback = remaining[0];
    setSelectedAddressId(fallback?.id ?? '');
    setAddressMode(remaining.length > 0 ? 'summary' : 'add');
  };

  const handleApplyPromo = () => {
    const res = applyPromo(promoInput || null);
    setPromoFeedback(res.message);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    let shippingTarget = activeAddress;
    if (addressMode !== 'summary') {
      const check = validateShippingAddress(draftAddress);
      if (!check.ok || !check.cleaned) {
        setAddressError(check.error ?? 'Complete delivery address to continue.');
        return;
      }
      const saved = await saveAddress({
        ...check.cleaned,
        id: addressMode === 'edit' ? draftAddress.id : undefined,
      });
      if (saved.id) setSelectedAddressId(saved.id);
      shippingTarget = saved;
      setAddressMode('summary');
    }

    setSubmitting(true);
    const res = await placeOrder({
      address: shippingTarget,
      paymentMethod,
      shippingSpeed,
      giftNote: giftNote.trim() || undefined,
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
      setConfirmedOrder(res.order);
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
    if (outcome === 'verify') {
      setConfirmedOrder(res.order ?? pendingOrder);
      setPendingOrder(null);
      return;
    }
    router.push(`/orders/track?orderId=${pendingOrder.id}`);
  };

  if (confirmedOrder) {
    return (
      <main className="min-h-screen bg-white">
        <OrderCelebrationStage
          order={confirmedOrder}
          products={store.products}
          estimatedDeliveryLabel={
            confirmedOrder.shippingSpeed === 'express'
              ? store.shippingConfig.expressEtaDays
              : store.shippingConfig.standardEtaDays
          }
          onCopyOrderId={(id) => showToast(`Order ID ${id} copied`)}
        />
      </main>
    );
  }

  if (pendingOrder) {
    return (
      <main className="min-h-screen bg-white px-4 py-10 sm:py-14">
        <div className="max-w-[580px] mx-auto bg-white border border-[#EDEBED] rounded-2xl p-5 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-start justify-between gap-4 border-b border-[#EDEBED] pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
                Step 2 of 2 · Payment Verification
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#282C3F] mt-1">
                Complete Payment for {pendingOrder.id}
              </h1>
              <p className="text-xs text-[#535766] mt-1">
                Items stay reserved under <strong className="text-[#282C3F]">Pending Payment</strong> until authorized.
              </p>
            </div>
            <Lock className="w-5 h-5 text-[#EA580C] shrink-0 mt-1" aria-hidden="true" />
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F5F6] flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#282C3F]">{pendingOrder.paymentMethod}</p>
              <p className="font-mono text-xs text-[#535766] mt-0.5">
                {pendingOrder.items.length} item(s) · {pendingOrder.shippingAddress.city}
              </p>
            </div>
            <p className="font-mono text-2xl font-bold text-[#282C3F] tabular-nums">
              {formatINR(pendingOrder.total)}
            </p>
          </div>

          {errorMsg && (
            <p className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#E11D48]">
              {errorMsg}
            </p>
          )}

          {gatewayMode === 'live_webhook' ? (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#282C3F]">
                Razorpay Gateway Signature Verification
              </p>
              <input
                type="text"
                placeholder="razorpay_order_id"
                value={razorpayOrderId}
                onChange={(e) => setRazorpayOrderId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs"
              />
              <input
                type="text"
                placeholder="razorpay_payment_id"
                value={razorpayPaymentId}
                onChange={(e) => setRazorpayPaymentId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs"
              />
              <input
                type="text"
                placeholder="razorpay_signature"
                value={razorpaySignature}
                onChange={(e) => setRazorpaySignature(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs"
              />
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-xs text-[#9A3412] leading-relaxed">
              <strong>{store.paymentConfig.gatewayLabel} (Sandbox):</strong> Confirm below to
              authorize payment and mark {pendingOrder.id} as <strong>Confirmed</strong>, or
              cancel to release reserved stock.
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleVerifyPayment('verify')}
              className="btn-sheen flex-1 h-11 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Authorize &amp; Confirm Payment</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleVerifyPayment('cancel')}
              className="h-11 px-5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48] hover:bg-[#FFE4E6] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <XCircle className="w-4 h-4" aria-hidden="true" />
              <span>Cancel Order</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const compactActive = formatAddressCompact(activeAddress);

  return (
    <main className="min-h-screen bg-[#FAFAFB] lg:bg-white pb-24 lg:pb-14">
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 h-12 sm:h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <h1 className="font-display text-lg sm:text-2xl font-bold text-[#282C3F]">
              Express Checkout
            </h1>
          </div>
          <Link
            href="/cart"
            className="text-xs font-bold text-[#535766] hover:text-[#EA580C] whitespace-nowrap"
          >
            Edit Bag ({cartCalculation.itemCount})
          </Link>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6">
        {cartCalculation.lineItems.length === 0 ? (
          <div className="bg-white border border-[#EDEBED] rounded-2xl p-10 text-center space-y-3.5">
            <h2 className="font-display text-xl font-bold text-[#282C3F]">
              Nothing in your checkout bag
            </h2>
            <p className="text-xs text-[#535766]">
              Add products from the catalog to proceed with express checkout.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center h-10 px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold"
            >
              Browse Store
            </Link>
          </div>
        ) : (
          <form
            id="express-checkout-form"
            onSubmit={handlePlaceOrder}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
          >
            {/* Left Main Steps — Designed for minimal vertical scroll on mobile */}
            <div className="lg:col-span-8 space-y-3 sm:space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-bold text-[#E11D48]">
                  {errorMsg}
                </div>
              )}

              {/* 1. Saved Delivery Address — Clean Summary First, Edit/Add On Demand */}
              <section className="bg-white border border-[#EDEBED] rounded-2xl p-3.5 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm sm:text-lg font-bold text-[#282C3F] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    <span>1. Delivery Address</span>
                  </h2>
                  {addressMode === 'summary' && (
                    <button
                      type="button"
                      onClick={openAddAddress}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-bold text-[#EA580C] hover:bg-[#FFF7ED] cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add New</span>
                    </button>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {addressMode === 'summary' ? (
                    <motion.div
                      key="addr-summary"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="space-y-2.5"
                    >
                      {/* Quick address switcher tabs when multiple saved */}
                      {savedAddresses.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                          {savedAddresses.map((addr) => {
                            const active = addr.id === activeAddress.id;
                            return (
                              <button
                                key={addr.id ?? addr.street}
                                type="button"
                                onClick={() => addr.id && setSelectedAddressId(addr.id)}
                                className={`h-8 px-3 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                                  active
                                    ? 'bg-[#282C3F] text-white border-[#282C3F]'
                                    : 'bg-[#F5F5F6] text-[#282C3F] border-transparent hover:border-[#CBD5E1]'
                                }`}
                              >
                                <span>{addr.label ?? 'Address'}</span>
                                <span className={`font-mono text-[10.5px] ${active ? 'text-white/75' : 'text-[#535766]'}`}>
                                  {addr.postalCode}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Active Address Compact Summary Card */}
                      <div className="rounded-xl bg-[#F8F8FA] border border-[#EDEBED] p-3 flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-bold text-[#282C3F]">{activeAddress.fullName}</span>
                            <span className="text-[#CBD5E1]">·</span>
                            <span className="font-semibold text-[#EA580C] uppercase text-[10.5px] tracking-wider">
                              {compactActive.tag}
                            </span>
                            {activeAddress.isDefault && (
                              <span className="text-[10.5px] font-semibold text-[#03A685]">
                                · Default
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#535766] leading-snug">
                            {compactActive.locationLine}
                          </p>
                          <p className="font-mono text-[11px] text-[#535766] truncate">
                            {activeAddress.phone} · {activeAddress.email}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditAddress(activeAddress)}
                            className="h-8 px-2.5 rounded-lg bg-white border border-[#EDEBED] hover:border-[#EA580C] text-xs font-bold text-[#282C3F] inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Pencil className="w-3 h-3 text-[#EA580C]" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          {!activeAddress.isDefault && activeAddress.id && (
                            <button
                              type="button"
                              onClick={() => setDefaultAddress(activeAddress.id!)}
                              className="text-[10.5px] font-semibold text-[#535766] hover:text-[#EA580C] cursor-pointer"
                            >
                              Make default
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="addr-editor"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-3 pt-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                            <button
                              key={lbl}
                              type="button"
                              onClick={() => setDraftAddress((d) => ({ ...d, label: lbl }))}
                              className={`h-7 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                                (draftAddress.label ?? 'Home') === lbl
                                  ? 'bg-[#282C3F] text-white'
                                  : 'bg-[#F5F5F6] text-[#535766] hover:text-[#282C3F]'
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                        {addressMode === 'edit' &&
                          draftAddress.id &&
                          savedAddresses.length > 1 && (
                            <button
                              type="button"
                              onClick={handleDeleteDraftAddress}
                              aria-label="Delete saved address"
                              className="h-7 px-2 rounded-lg text-[11px] font-semibold text-[#E11D48] hover:bg-[#FFF1F2] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          )}
                      </div>

                      {addressError && (
                        <p className="p-2.5 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#E11D48]">
                          {addressError}
                        </p>
                      )}

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-[#535766] mb-1">
                            Full Name
                          </label>
                          <input
                            type="text"
                            value={draftAddress.fullName}
                            onChange={(e) =>
                              setDraftAddress((d) => ({ ...d, fullName: e.target.value }))
                            }
                            placeholder="Recipient name"
                            className="w-full h-9 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] text-xs sm:text-sm text-[#282C3F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#535766] mb-1">
                            Mobile Phone
                          </label>
                          <input
                            type="tel"
                            value={draftAddress.phone}
                            onChange={(e) =>
                              setDraftAddress((d) => ({ ...d, phone: e.target.value }))
                            }
                            placeholder="+91 98201 44120"
                            className="w-full h-9 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs sm:text-sm text-[#282C3F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#535766] mb-1">
                            Email
                          </label>
                          <input
                            type="email"
                            value={draftAddress.email}
                            onChange={(e) =>
                              setDraftAddress((d) => ({ ...d, email: e.target.value }))
                            }
                            placeholder="name@example.in"
                            className="w-full h-9 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] text-xs sm:text-sm text-[#282C3F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#535766] mb-1">
                            PIN Code
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            inputMode="numeric"
                            value={draftAddress.postalCode}
                            onChange={(e) =>
                              setDraftAddress((d) => ({
                                ...d,
                                postalCode: e.target.value.replace(/\D/g, ''),
                              }))
                            }
                            placeholder="400050"
                            className="w-full h-9 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs sm:text-sm text-[#282C3F]"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-[11px] font-bold text-[#535766] mb-1">
                            Flat / House / Street
                          </label>
                          <input
                            type="text"
                            value={draftAddress.street}
                            onChange={(e) =>
                              setDraftAddress((d) => ({ ...d, street: e.target.value }))
                            }
                            placeholder="14B Pali Hill Residences, Bandra West"
                            className="w-full h-9 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] text-xs sm:text-sm text-[#282C3F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#535766] mb-1">
                            City
                          </label>
                          <input
                            type="text"
                            value={draftAddress.city}
                            onChange={(e) =>
                              setDraftAddress((d) => ({ ...d, city: e.target.value }))
                            }
                            placeholder="Mumbai"
                            className="w-full h-9 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] text-xs sm:text-sm text-[#282C3F]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#535766] mb-1">
                            State
                          </label>
                          <input
                            type="text"
                            value={draftAddress.state ?? ''}
                            onChange={(e) =>
                              setDraftAddress((d) => ({ ...d, state: e.target.value }))
                            }
                            placeholder="Maharashtra"
                            className="w-full h-9 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] text-xs sm:text-sm text-[#282C3F]"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#282C3F] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(draftAddress.isDefault)}
                            onChange={(e) =>
                              setDraftAddress((d) => ({ ...d, isDefault: e.target.checked }))
                            }
                            className="accent-[#EA580C]"
                          />
                          <span>Set as default</span>
                        </label>

                        <div className="flex items-center gap-2">
                          {savedAddresses.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setAddressError(null);
                                setAddressMode('summary');
                              }}
                              className="h-9 px-3 rounded-lg border border-[#EDEBED] text-xs font-bold text-[#535766] hover:text-[#282C3F] cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={handleSaveDraftAddress}
                            className="h-9 px-4 rounded-lg bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Save &amp; Deliver Here</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* 2. Delivery Speed (Side-by-Side 2-Col even on mobile) + Optional Gift Note Toggle */}
              <section className="bg-white border border-[#EDEBED] rounded-2xl p-3.5 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm sm:text-lg font-bold text-[#282C3F] flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    <span>2. Delivery Speed</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setGiftNoteOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#535766] hover:text-[#EA580C] cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    <span>{giftNote ? 'Gift note added' : '+ Gift note'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShippingSpeed('standard')}
                    className={`p-2.5 sm:p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                      shippingSpeed === 'standard'
                        ? 'border-[#EA580C] bg-[#FFF7ED] ring-1 ring-[#EA580C]'
                        : 'border-[#EDEBED] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-1 text-xs sm:text-sm font-bold text-[#282C3F]">
                      <span>Standard</span>
                      <span className="font-mono text-[#03A685]">
                        {cartCalculation.freeShippingRemaining === 0
                          ? 'Free'
                          : formatINR(store.shippingConfig.standardFeeInr)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#535766] mt-0.5 truncate">
                      {store.shippingConfig.standardEtaDays}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShippingSpeed('express')}
                    className={`p-2.5 sm:p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                      shippingSpeed === 'express'
                        ? 'border-[#EA580C] bg-[#FFF7ED] ring-1 ring-[#EA580C]'
                        : 'border-[#EDEBED] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-1 text-xs sm:text-sm font-bold text-[#282C3F]">
                      <span>Express Air</span>
                      <span className="font-mono text-[#282C3F]">
                        {formatINR(store.shippingConfig.expressFeeInr)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#535766] mt-0.5 truncate">
                      {store.shippingConfig.expressEtaDays}
                    </p>
                  </button>
                </div>

                {giftNoteOpen && (
                  <input
                    id="gift-note"
                    type="text"
                    maxLength={140}
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Optional complimentary gift note..."
                    className="w-full h-9 px-3 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] text-xs text-[#282C3F]"
                  />
                )}
              </section>

              {/* 3. Payment Method (Crisp 3-Col Horizontal Selector on Mobile & Desktop) */}
              <section className="bg-white border border-[#EDEBED] rounded-2xl p-3.5 sm:p-5 space-y-2.5">
                <h2 className="font-display text-sm sm:text-lg font-bold text-[#282C3F] flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <span>3. Payment Method</span>
                </h2>

                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {(
                    [
                      {
                        method: 'UPI' as const,
                        title: 'UPI',
                        hint: 'GPay / PhonePe',
                        icon: Smartphone,
                      },
                      {
                        method: 'Card' as const,
                        title: 'Card',
                        hint: 'Visa / RuPay',
                        icon: CreditCard,
                      },
                      {
                        method: 'Cash on Delivery' as const,
                        title: 'COD',
                        hint: store.paymentConfig.codFeeInr > 0
                          ? `+${formatINR(store.paymentConfig.codFeeInr)}`
                          : 'Pay on arrival',
                        icon: Banknote,
                      },
                    ]
                  ).map(({ method, title, hint, icon: Icon }) => {
                    const active = paymentMethod === method;
                    const codDisabled =
                      method === 'Cash on Delivery' && !store.paymentConfig.codEnabled;
                    return (
                      <button
                        key={method}
                        type="button"
                        disabled={codDisabled}
                        onClick={() => setPaymentMethod(method)}
                        className={`p-2.5 sm:p-3 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-45 ${
                          active
                            ? 'border-[#EA580C] bg-[#FFF7ED] ring-1 ring-[#EA580C]'
                            : 'border-[#EDEBED] bg-white hover:border-[#94A3B8]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs sm:text-sm font-bold text-[#282C3F]">
                            {title}
                          </span>
                          <Icon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-[#EA580C]' : 'text-[#535766]'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-[10.5px] text-[#535766] mt-0.5 truncate">{hint}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Mobile Compact Expandable Items & Promo Accordion */}
              <section className="lg:hidden bg-white border border-[#EDEBED] rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setSummaryExpanded((v) => !v)}
                  className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex -space-x-2 shrink-0">
                      {cartCalculation.lineItems.slice(0, 3).map((li) => (
                        <div
                          key={`${li.product.id}-${li.variant.id}`}
                          className="w-8 h-8 rounded-md overflow-hidden border border-white bg-[#F5F5F6]"
                        >
                          <ProductVisual
                            product={li.product}
                            zoomOnHover={false}
                            className="w-full h-full"
                          />
                        </div>
                      ))}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#282C3F] truncate">
                        {cartCalculation.itemCount} item{cartCalculation.itemCount === 1 ? '' : 's'} ·{' '}
                        <span className="font-mono">{formatINR(totalPayable)}</span>
                      </p>
                      <p className="text-[10.5px] text-[#535766]">
                        {store.appliedPromoCode
                          ? `Promo ${store.appliedPromoCode} active`
                          : 'Tap for breakdown or promo code'}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#535766] shrink-0 transition-transform ${
                      summaryExpanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {summaryExpanded && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-[#EDEBED] space-y-3">
                    <div className="space-y-2">
                      {cartCalculation.lineItems.map((li) => (
                        <div
                          key={`${li.product.id}-${li.variant.id}`}
                          className="flex justify-between gap-2 text-xs"
                        >
                          <span className="text-[#282C3F] truncate">
                            {li.product.name} ({li.variant.label}) ×{li.cartItem.quantity}
                          </span>
                          <span className="font-mono font-bold text-[#282C3F] shrink-0 tabular-nums">
                            {formatINR(li.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag
                          className="w-3.5 h-3.5 text-[#EA580C] absolute left-2.5 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Promo code (e.g. EZEE15)"
                          className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs uppercase"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="h-8 px-3 rounded-lg bg-[#282C3F] text-white text-xs font-bold cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {promoFeedback && (
                      <p className="text-[11px] font-semibold text-[#EA580C]">{promoFeedback}</p>
                    )}

                    <div className="space-y-1 text-xs pt-2 border-t border-[#EDEBED]">
                      <div className="flex justify-between text-[#535766]">
                        <span>Subtotal</span>
                        <span className="font-mono tabular-nums">
                          {formatINR(cartCalculation.subtotal)}
                        </span>
                      </div>
                      {cartCalculation.discountAmount > 0 && (
                        <div className="flex justify-between text-[#03A685] font-semibold">
                          <span>Promo ({cartCalculation.appliedOffer?.code})</span>
                          <span className="font-mono tabular-nums">
                            -{formatINR(cartCalculation.discountAmount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#535766]">
                        <span>Shipping</span>
                        <span className="font-mono tabular-nums">
                          {cartCalculation.shippingCost === 0
                            ? 'Complimentary'
                            : formatINR(cartCalculation.shippingCost)}
                        </span>
                      </div>
                      {codFee > 0 && (
                        <div className="flex justify-between text-[#535766]">
                          <span>COD Handling</span>
                          <span className="font-mono tabular-nums">{formatINR(codFee)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Right Desktop Summary Sidebar */}
            <aside className="hidden lg:block lg:col-span-4 bg-white border border-[#EDEBED] rounded-2xl p-5 space-y-4 sticky top-24">
              <h2 className="font-display text-lg font-bold text-[#282C3F]">Order Summary</h2>

              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {cartCalculation.lineItems.map((li) => (
                  <div
                    key={`${li.product.id}-${li.variant.id}`}
                    className="flex items-center justify-between gap-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F5F5F6] shrink-0">
                        <ProductVisual
                          product={li.product}
                          zoomOnHover={false}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#282C3F] truncate">{li.product.name}</p>
                        <p className="text-[10.5px] text-[#535766] truncate">
                          {li.variant.label} · Qty {li.cartItem.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-[#282C3F] shrink-0 tabular-nums">
                      {formatINR(li.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#EDEBED]">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (EZEE15)"
                  className="flex-1 h-8 px-2.5 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="h-8 px-3 rounded-lg bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && (
                <p className="text-[11px] font-semibold text-[#EA580C]">{promoFeedback}</p>
              )}

              <div className="space-y-1.5 text-xs pt-2 border-t border-[#EDEBED]">
                <div className="flex justify-between text-[#535766]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(cartCalculation.subtotal)}
                  </span>
                </div>
                {cartCalculation.bundleDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#03A685] font-semibold">
                    <span>Bundle Savings</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.bundleDiscountAmount)}
                    </span>
                  </div>
                )}
                {cartCalculation.discountAmount > 0 && (
                  <div className="flex justify-between text-[#03A685] font-semibold">
                    <span>Promo ({cartCalculation.appliedOffer?.code})</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.discountAmount)}
                    </span>
                  </div>
                )}
                {cartCalculation.tierDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#03A685] font-semibold">
                    <span>Reward Tier</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(cartCalculation.tierDiscountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#535766]">
                  <span>Shipping</span>
                  <span className="font-mono tabular-nums">
                    {cartCalculation.shippingCost === 0
                      ? 'Complimentary'
                      : formatINR(cartCalculation.shippingCost)}
                  </span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between text-[#535766]">
                    <span>COD Handling</span>
                    <span className="font-mono tabular-nums">{formatINR(codFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-[#282C3F] pt-2.5 border-t border-[#EDEBED]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">{formatINR(totalPayable)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-sheen w-full h-11 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white disabled:opacity-50 text-sm font-bold cursor-pointer shadow-xs"
              >
                {submitting
                  ? 'Placing Order...'
                  : paymentMethod === 'Cash on Delivery'
                    ? 'Confirm COD Order'
                    : `Pay ${formatINR(totalPayable)} via ${paymentMethod}`}
              </button>
              <p className="text-[11px] text-[#535766] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#03A685]" aria-hidden="true" />
                <span>Verified INR checkout</span>
              </p>
            </aside>
          </form>
        )}
      </div>

      {/* Pinned Single-Row Mobile Checkout Footer Bar (<= 62px height, keeps sticky chrome under 14%) */}
      {cartCalculation.lineItems.length > 0 && (
        <div
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-surface border-t border-[#EDEBED] h-[62px] px-3.5 flex items-center justify-between gap-3 shadow-[0_-10px_28px_-14px_rgba(15,23,42,0.14)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#535766]">
              {paymentMethod === 'Cash on Delivery' ? 'Pay on Delivery' : `Total via ${paymentMethod}`}
            </p>
            <p className="font-mono text-lg font-extrabold text-[#282C3F] tabular-nums leading-tight">
              {formatINR(totalPayable)}
            </p>
          </div>
          <button
            type="submit"
            form="express-checkout-form"
            disabled={submitting}
            className="btn-sheen h-11 px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white disabled:opacity-50 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap shrink-0"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {submitting
                ? 'Placing...'
                : paymentMethod === 'Cash on Delivery'
                  ? 'Place COD Order'
                  : 'Place Order'}
            </span>
          </button>
        </div>
      )}
    </main>
  );
}
