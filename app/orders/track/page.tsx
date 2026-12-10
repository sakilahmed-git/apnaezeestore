'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Check,
  Copy,
  MapPin,
  Package,
  Search,
  Truck,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ORDER_FLOW_SEQUENCE } from '@/src/lib/orders';
import { formatINR } from '@/src/lib/pricing';
import { ProductVisual } from '@/src/components/storefront/ProductVisual';

function OrderTrackInner() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('orderId') ?? '';
  const { store, isServerSyncing, verifyOrCancelPayment, showToast } = useStore();

  const [lookupInput, setLookupInput] = useState(
    initialQuery || store.orders[0]?.id || ''
  );
  const [activeOrderId, setActiveOrderId] = useState(
    initialQuery || store.orders[0]?.id || ''
  );
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      setLookupInput(initialQuery);
      setActiveOrderId(initialQuery);
    }
  }, [initialQuery]);

  const matchedOrder = store.orders.find(
    (o) =>
      o.id.toLowerCase() === activeOrderId.trim().toLowerCase() ||
      o.trackingCode.toLowerCase() === activeOrderId.trim().toLowerCase()
  );

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveOrderId(lookupInput.trim());
  };

  const handleCopyTracking = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      showToast('Tracking code copied');
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      showToast(`Tracking code: ${code}`);
    }
  };

  const currentStageIndex = matchedOrder
    ? ORDER_FLOW_SEQUENCE.indexOf(matchedOrder.status)
    : -1;

  return (
    <main className="min-h-screen bg-[#FAFAFB] sm:bg-white pb-20 lg:pb-14">
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1160px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-lg sm:text-2xl font-bold text-[#282C3F]">
                Track Shipment
              </h1>
              <p className="text-xs text-[#535766]">
                Live dispatch timeline via {store.shippingConfig.courierPartner}
              </p>
            </div>
            <Link
              href="/orders"
              className="text-xs font-bold text-[#EA580C] hover:underline shrink-0"
            >
              All Orders →
            </Link>
          </div>

          <form onSubmit={handleLookup} className="flex gap-2 max-w-lg">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#535766] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Order ID (e.g. AEZ-1042) or Tracking Code"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] font-mono text-xs sm:text-sm text-[#282C3F] focus:outline-none focus:border-[#282C3F]"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 sm:px-5 rounded-xl bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs font-bold cursor-pointer transition-colors shrink-0"
            >
              Track
            </button>
          </form>

          {/* Compact Recent Orders Tab Switcher (No rounded-full pill spam) */}
          {store.orders.length > 0 && (
            <div className="flex items-center gap-4 border-t border-[#EDEBED] pt-2.5 overflow-x-auto no-scrollbar">
              {store.orders.slice(0, 5).map((o) => {
                const active = matchedOrder?.id === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setLookupInput(o.id);
                      setActiveOrderId(o.id);
                    }}
                    className={`relative pb-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'text-[#EA580C] border-b-2 border-[#EA580C]'
                        : 'text-[#535766] hover:text-[#282C3F]'
                    }`}
                  >
                    <span className="font-mono">{o.id}</span>
                    <span className="font-normal text-[#535766]"> · {o.status}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="max-w-[1160px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {!matchedOrder ? (
          isServerSyncing ? (
            <div className="bg-white border border-[#EDEBED] rounded-2xl p-10 text-center space-y-2.5">
              <Truck className="w-8 h-8 text-[#EA580C] mx-auto animate-pulse" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#282C3F]">
                Locating shipment...
              </h2>
              <p className="text-xs text-[#535766]">
                Syncing dispatch timeline for {activeOrderId || 'your order'}.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-[#EDEBED] rounded-2xl p-10 text-center space-y-2.5">
              <Truck className="w-9 h-9 text-[#EA580C] mx-auto" aria-hidden="true" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#282C3F]">
                Order not found
              </h2>
              <p className="text-xs sm:text-sm text-[#535766]">
                Check your Order ID or choose a recent shipment above.
              </p>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 items-start">
            <div className="lg:col-span-8 space-y-4">
              {matchedOrder.status === 'Pending Payment' && (
                <div className="bg-[#FFF7ED] border border-[#FED7AA] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#C2410C]">
                      Awaiting Payment Authorization
                    </p>
                    <p className="text-xs text-[#282C3F] mt-0.5">
                      Verify {matchedOrder.paymentMethod} payment to dispatch items, or cancel to release stock.
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => verifyOrCancelPayment(matchedOrder.id, 'verify')}
                      className="h-9 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      Authorize Now
                    </button>
                    <button
                      type="button"
                      onClick={() => verifyOrCancelPayment(matchedOrder.id, 'cancel')}
                      className="h-9 px-3.5 rounded-xl border border-[#FECDD3] bg-white text-[#E11D48] text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Shipment Status & Connected Progress Track */}
              <section className="bg-white border border-[#EDEBED] rounded-2xl p-4 sm:p-6 space-y-5">
                <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#EDEBED]">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                      {matchedOrder.status}
                    </p>
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-[#282C3F] mt-0.5">
                      Order {matchedOrder.id}
                    </h2>
                    <div className="flex items-center gap-2 mt-1 text-xs text-[#535766]">
                      <span>AWB: <strong className="font-mono text-[#282C3F]">{matchedOrder.trackingCode}</strong></span>
                      <button
                        type="button"
                        onClick={() => handleCopyTracking(matchedOrder.trackingCode)}
                        aria-label="Copy tracking code"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#EA580C] hover:underline cursor-pointer"
                      >
                        {copiedCode ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-base sm:text-lg font-bold text-[#282C3F] tabular-nums">
                      {formatINR(matchedOrder.total)}
                    </p>
                    <p className="text-[11px] text-[#535766]">{matchedOrder.paymentMethod}</p>
                  </div>
                </div>

                {/* Connected Horizontal Progress Stepper (Zero boxy grid clutter) */}
                {matchedOrder.status !== 'Cancelled' && matchedOrder.status !== 'Refunded' && (
                  <div className="pt-1 pb-2">
                    <div className="grid grid-cols-4 relative">
                      <div className="absolute top-3.5 left-[12.5%] right-[12.5%] h-0.5 bg-[#EDEBED]" />
                      <div
                        className="absolute top-3.5 left-[12.5%] h-0.5 bg-[#03A685] transition-all duration-300"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(3, currentStageIndex) * 25
                          )}%`,
                        }}
                      />
                      {ORDER_FLOW_SEQUENCE.map((stage, i) => {
                        const completed = currentStageIndex >= i;
                        const active = currentStageIndex === i;
                        return (
                          <div key={stage} className="relative z-10 flex flex-col items-center text-center px-1">
                            <span
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border-2 transition-colors ${
                                completed
                                  ? 'bg-[#03A685] border-[#03A685] text-white'
                                  : 'bg-white border-[#CBD5E1] text-[#535766]'
                              }`}
                            >
                              {completed ? <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" /> : i + 1}
                            </span>
                            <span
                              className={`mt-1.5 text-[11px] leading-tight ${
                                active
                                  ? 'font-bold text-[#282C3F]'
                                  : completed
                                    ? 'font-semibold text-[#03A685]'
                                    : 'text-[#535766]'
                              }`}
                            >
                              {stage}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Vertical Connected Activity Log */}
                <div className="pt-3 border-t border-[#EDEBED] space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#535766]">
                    Activity History
                  </p>
                  <div className="relative pl-5 space-y-4">
                    <div className="absolute left-[6px] top-1.5 bottom-1.5 w-px bg-[#EDEBED]" />
                    {[...matchedOrder.events].reverse().map((evt, idx) => (
                      <div key={evt.id} className="relative">
                        <span
                          className={`absolute -left-5 top-1 w-3 h-3 rounded-full border-2 border-white ${
                            idx === 0 ? 'bg-[#EA580C]' : 'bg-[#03A685]'
                          }`}
                        />
                        <div className="flex flex-wrap items-baseline justify-between gap-1.5 text-xs">
                          <span className="font-bold text-[#282C3F]">{evt.status}</span>
                          <span className="font-mono text-[10.5px] text-[#535766]">
                            {new Date(evt.createdAt).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                              timeZone: 'Asia/Kolkata',
                            })}
                          </span>
                        </div>
                        <p className="text-xs text-[#535766] mt-0.5 leading-snug">{evt.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Destination + Visual Item Thumbnails */}
            <aside className="lg:col-span-4 space-y-3.5">
              <div className="bg-white border border-[#EDEBED] rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#535766]">
                  <MapPin className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span>Delivery Address</span>
                </div>
                <div className="text-xs text-[#535766] space-y-0.5">
                  <p className="font-bold text-[#282C3F]">{matchedOrder.shippingAddress.fullName}</p>
                  <p>{matchedOrder.shippingAddress.street}</p>
                  <p>
                    {matchedOrder.shippingAddress.city}
                    {matchedOrder.shippingAddress.state ? `, ${matchedOrder.shippingAddress.state}` : ''} —{' '}
                    {matchedOrder.shippingAddress.postalCode}
                  </p>
                  <p className="font-mono text-[11px] pt-0.5">{matchedOrder.shippingAddress.phone}</p>
                </div>
              </div>

              <div className="bg-white border border-[#EDEBED] rounded-2xl p-4 sm:p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#535766]">
                  Items in Package ({matchedOrder.items.length})
                </p>
                <div className="space-y-2.5">
                  {matchedOrder.items.map((item) => {
                    const product = store.products.find((p) => p.id === item.productId);
                    return (
                      <div key={item.variantId} className="flex items-center gap-2.5 text-xs">
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F5F5F6] border border-[#EDEBED] shrink-0">
                          {product ? (
                            <ProductVisual
                              product={product}
                              zoomOnHover={false}
                              className="w-full h-full"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#535766]">
                              <Package className="w-4 h-4" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[#282C3F] truncate">{item.productName}</p>
                          <p className="text-[10.5px] text-[#535766] truncate">
                            {item.variantLabel} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-[#282C3F] tabular-nums shrink-0">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {(matchedOrder.status === 'Delivered' || matchedOrder.status === 'In Transit') && (
                  <Link
                    href={`/returns?orderId=${matchedOrder.id}`}
                    className="w-full h-9 rounded-xl border border-[#EDEBED] hover:border-[#282C3F] text-[#282C3F] text-xs font-bold flex items-center justify-center transition-colors mt-1"
                  >
                    Request Return or Swap
                  </Link>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default function OrderTrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <OrderTrackInner />
    </Suspense>
  );
}
