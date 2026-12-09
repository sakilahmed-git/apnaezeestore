'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, PackageCheck, Search, Truck } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ORDER_FLOW_SEQUENCE } from '@/src/lib/orders';
import { formatINR } from '@/src/lib/pricing';

function OrderTrackInner() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('orderId') ?? '';
  const { store, verifyOrCancelPayment } = useStore();

  const [lookupInput, setLookupInput] = useState(
    initialQuery || store.orders[0]?.id || ''
  );
  const [activeOrderId, setActiveOrderId] = useState(
    initialQuery || store.orders[0]?.id || ''
  );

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

  const currentStageIndex = matchedOrder
    ? ORDER_FLOW_SEQUENCE.indexOf(matchedOrder.status)
    : -1;

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-sunset-aura border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 space-y-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C]">
              Order Tracking
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1936] mt-1">
              Track Your Shipment
            </h1>
          </div>

          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#EA580C] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter Order ID (e.g. AEZ-1045) or Tracking Code"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#F1E2D0] font-mono text-sm text-[#0B1936]"
              />
            </div>
            <button
              type="submit"
              className="btn-sheen h-11 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs font-bold cursor-pointer"
            >
              Track Order
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {store.orders.slice(0, 5).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setLookupInput(o.id);
                  setActiveOrderId(o.id);
                }}
                className={`px-3 py-1 rounded-full font-mono text-xs border cursor-pointer transition-colors ${
                  matchedOrder?.id === o.id
                    ? 'bg-[#0B1936] text-white border-[#0B1936]'
                    : 'bg-white text-[#4E5B73] border-[#F1E2D0] hover:border-[#EA580C]'
                }`}
              >
                {o.id} · {o.status}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {!matchedOrder ? (
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-12 text-center space-y-3">
            <Truck className="w-10 h-10 text-[#EA580C] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#0B1936]">Order not found</h2>
            <p className="text-sm text-[#4E5B73]">
              Verify your Order ID (for example AEZ-1045) or select a recent order above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              {matchedOrder.status === 'Pending Payment' && (
                <div className="bg-[#FFF3E6] border border-[#FDBA74] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#C2410C]">
                      Awaiting Payment Verification
                    </p>
                    <p className="text-sm text-[#0B1936] mt-1">
                      Complete {matchedOrder.paymentMethod} authorization to dispatch, or cancel to release stock.
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => verifyOrCancelPayment(matchedOrder.id, 'verify')}
                      className="h-9 px-4 rounded-full bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
                    >
                      Verify Now
                    </button>
                    <button
                      type="button"
                      onClick={() => verifyOrCancelPayment(matchedOrder.id, 'cancel')}
                      className="h-9 px-4 rounded-full border border-[#FECDD3] bg-white text-[#E11D48] text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* 4-Stage Milestone Stepper */}
              <div className="bg-white border border-[#F1E2D0] rounded-2xl p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-[#4E5B73]">
                      Tracking {matchedOrder.trackingCode}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-[#0B1936]">
                      Order {matchedOrder.id} — {matchedOrder.status}
                    </h2>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#0B1936] tabular-nums">
                    {formatINR(matchedOrder.total)}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ORDER_FLOW_SEQUENCE.map((stage, i) => {
                    const completed = currentStageIndex >= i;
                    return (
                      <div
                        key={stage}
                        className={`p-3.5 rounded-xl border ${
                          completed
                            ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                            : 'bg-[#FFFBF5] border-[#F1E2D0] text-[#4E5B73]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          {completed ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                          )}
                          <span>{stage}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Shipment Updates */}
                <div className="space-y-3 pt-2 border-t border-[#F7EAD9]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4E5B73]">
                    Shipment Timeline
                  </p>
                  <div className="space-y-3">
                    {[...matchedOrder.events].reverse().map((evt) => (
                      <div key={evt.id} className="flex items-start gap-3 text-sm">
                        <PackageCheck className="w-4 h-4 text-[#EA580C] mt-0.5 shrink-0" aria-hidden="true" />
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#0B1936]">{evt.status}</span>
                            <span className="font-mono text-xs text-[#4E5B73]">
                              {new Date(evt.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                            </span>
                          </div>
                          <p className="text-xs text-[#4E5B73] mt-0.5">{evt.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 bg-white border border-[#F1E2D0] rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#0B1936]">
                Delivery &amp; Items
              </h3>
              <div className="text-xs text-[#4E5B73] space-y-1">
                <p className="font-bold text-[#0B1936]">{matchedOrder.shippingAddress.fullName}</p>
                <p>{matchedOrder.shippingAddress.street}</p>
                <p>
                  {matchedOrder.shippingAddress.city}, {matchedOrder.shippingAddress.state} —{' '}
                  {matchedOrder.shippingAddress.postalCode}
                </p>
              </div>
              <div className="border-t border-[#F7EAD9] pt-3 space-y-2 text-xs">
                {matchedOrder.items.map((item) => (
                  <div key={item.variantId} className="flex justify-between">
                    <span className="truncate text-[#0B1936]">
                      {item.productName} ×{item.quantity}
                    </span>
                    <span className="font-mono font-bold text-[#0B1936] tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              {(matchedOrder.status === 'Delivered' || matchedOrder.status === 'In Transit') && (
                <Link
                  href={`/returns?orderId=${matchedOrder.id}`}
                  className="w-full h-10 rounded-full border border-[#F1E2D0] hover:border-[#EA580C] text-[#0B1936] text-xs font-bold flex items-center justify-center"
                >
                  Request Return / Exchange
                </Link>
              )}
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default function OrderTrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFBF5]" />}>
      <OrderTrackInner />
    </Suspense>
  );
}
