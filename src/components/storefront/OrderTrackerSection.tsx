'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Package, RotateCcw, Search, Truck } from 'lucide-react';
import type { Order } from '../../types/store';
import { formatCurrency } from '../../lib/pricing';
import { ORDER_FLOW_SEQUENCE } from '../../lib/orders';

interface OrderTrackerSectionProps {
  orders: Order[];
  highlightedOrderId: string | null;
  onRequestReturn: (orderId: string, reason: string) => void;
}

export function OrderTrackerSection({
  orders,
  highlightedOrderId,
  onRequestReturn,
}: OrderTrackerSectionProps) {
  const [lookupInput, setLookupInput] = useState(highlightedOrderId ?? orders[0]?.id ?? '');
  const [returnReason, setReturnReason] = useState('');
  const [showReturnForm, setShowReturnForm] = useState(false);

  const selectedOrder = useMemo(() => {
    const query = (lookupInput || highlightedOrderId || '').trim().toUpperCase();
    if (!query) return orders[0] ?? null;
    return (
      orders.find(
        (o) =>
          o.id.toUpperCase() === query ||
          o.trackingCode.toUpperCase() === query ||
          o.customerEmail.toUpperCase() === query
      ) ?? null
    );
  }, [orders, lookupInput, highlightedOrderId]);

  const currentStageIndex = selectedOrder
    ? ORDER_FLOW_SEQUENCE.indexOf(selectedOrder.status)
    : -1;

  return (
    <section
      id="track-order"
      aria-labelledby="track-heading"
      className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 md:py-14 border-t border-[#E3E3DE]"
    >
      <div className="bg-white border border-[#E3E3DE] rounded-2xl p-6 md:p-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#ECECE7]">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6E6D68]">
              Live Fulfillment Verification
            </p>
            <h2
              id="track-heading"
              className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#111110]"
            >
              Track Your Order
            </h2>
            <p className="mt-1.5 text-sm text-[#575652]">
              Enter an order ID (e.g. AEZ-1042) or select a recent order to inspect live dispatch milestones.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative sm:w-64">
              <Search
                className="w-4 h-4 text-[#6E6D68] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="order-lookup-input" className="sr-only">
                Order ID or tracking number
              </label>
              <input
                id="order-lookup-input"
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Order ID (e.g. AEZ-1042)"
                className="w-full h-[44px] pl-10 pr-3 rounded-xl bg-[#F6F6F3] border border-[#D8D8D2] font-mono text-sm text-[#111110] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {orders.slice(0, 4).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setLookupInput(o.id);
                    setShowReturnForm(false);
                  }}
                  className={`px-3 py-2 min-h-[40px] rounded-lg font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedOrder?.id === o.id
                      ? 'bg-[#111110] text-white'
                      : 'bg-[#F2F2EE] text-[#575652] hover:text-[#111110]'
                  }`}
                >
                  {o.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!selectedOrder ? (
          <div className="py-10 text-center text-sm text-[#575652]">
            No order matched &ldquo;{lookupInput}&rdquo;. Try one of the recent order IDs above.
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Timeline & Status */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-lg font-semibold text-[#111110]">
                    {selectedOrder.id}
                  </span>
                  <span className="text-[#86857F]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-sm text-[#575652]">
                    {selectedOrder.customerName} · {selectedOrder.paymentMethod}
                  </span>
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-md bg-[#EEF2FF] text-[#1D4ED8]">
                  {selectedOrder.status}
                </span>
              </div>

              {/* 4-Step Progress Track */}
              {selectedOrder.status === 'Return Requested' ||
              selectedOrder.status === 'Refunded' ? (
                <div className="mt-6 p-4 rounded-xl bg-[#F8F6F2] border border-[#E5DEC9] text-sm text-[#575652]">
                  <p className="font-semibold text-[#111110]">
                    Status: {selectedOrder.status}
                  </p>
                  {selectedOrder.returnReason && (
                    <p className="mt-1">Reason logged: {selectedOrder.returnReason}</p>
                  )}
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ORDER_FLOW_SEQUENCE.map((stage, idx) => {
                    const completed = currentStageIndex >= idx;
                    const isCurrent = currentStageIndex === idx;
                    return (
                      <div
                        key={stage}
                        className={`p-3.5 rounded-xl border ${
                          completed
                            ? 'border-[#1D4ED8]/35 bg-[#F4F7FF]'
                            : 'border-[#E6E6E1] bg-[#FAF9F7]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] text-[#6E6D68]">
                            0{idx + 1}
                          </span>
                          {idx === 2 ? (
                            <Truck
                              className={`w-4 h-4 ${
                                completed ? 'text-[#1D4ED8]' : 'text-[#A2A19B]'
                              }`}
                              aria-hidden="true"
                            />
                          ) : idx === 1 ? (
                            <Package
                              className={`w-4 h-4 ${
                                completed ? 'text-[#1D4ED8]' : 'text-[#A2A19B]'
                              }`}
                              aria-hidden="true"
                            />
                          ) : (
                            <CheckCircle2
                              className={`w-4 h-4 ${
                                completed ? 'text-[#1D4ED8]' : 'text-[#A2A19B]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <p
                          className={`mt-2 text-xs font-semibold ${
                            isCurrent
                              ? 'text-[#1D4ED8]'
                              : completed
                              ? 'text-[#111110]'
                              : 'text-[#86857F]'
                          }`}
                        >
                          {stage}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#575652]">
                <span>
                  Tracking Reference:{' '}
                  <strong className="font-mono text-[#111110]">
                    {selectedOrder.trackingCode}
                  </strong>
                </span>
                <span>
                  Destination: {selectedOrder.shippingAddress.street},{' '}
                  {selectedOrder.shippingAddress.city}{' '}
                  {selectedOrder.shippingAddress.postalCode}
                </span>
              </div>

              {/* Customer Return Request Action */}
              {(selectedOrder.status === 'Delivered' ||
                selectedOrder.status === 'In Transit') && (
                <div className="mt-6 pt-5 border-t border-[#ECECE7]">
                  {!showReturnForm ? (
                    <button
                      type="button"
                      onClick={() => setShowReturnForm(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#575652] hover:text-[#111110] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Request 30-Day Return</span>
                    </button>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!returnReason.trim()) return;
                        onRequestReturn(selectedOrder.id, returnReason.trim());
                        setReturnReason('');
                        setShowReturnForm(false);
                      }}
                      className="flex flex-col sm:flex-row gap-2.5"
                    >
                      <label htmlFor="return-reason-input" className="sr-only">
                        Reason for return
                      </label>
                      <input
                        id="return-reason-input"
                        type="text"
                        required
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        placeholder="Describe reason for return..."
                        className="flex-1 h-[40px] px-3 rounded-lg border border-[#D8D8D2] text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                      />
                      <button
                        type="submit"
                        className="px-4 h-[40px] rounded-lg bg-[#111110] text-white text-xs font-medium whitespace-nowrap cursor-pointer"
                      >
                        Submit Return
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowReturnForm(false)}
                        className="px-3 h-[40px] rounded-lg border border-[#D8D8D2] text-xs font-medium text-[#575652] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Itemized Receipt Summary */}
            <div className="lg:col-span-5 bg-[#F6F6F3] rounded-xl p-5 border border-[#E6E6E1]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6D68]">
                Order Receipt
              </p>
              <ul className="mt-4 space-y-3">
                {selectedOrder.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="flex items-start justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#111110]">
                        {item.productName} × {item.quantity}
                      </p>
                      <p className="text-xs text-[#6E6D68]">
                        {item.variantLabel} · {item.sku}
                      </p>
                    </div>
                    <span className="font-mono text-sm text-[#111110] tabular-nums shrink-0">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-[#E0E0DA] space-y-1.5 text-xs">
                <div className="flex justify-between text-[#575652]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(selectedOrder.subtotal)}
                  </span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>
                      Discount {selectedOrder.promoCode ? `(${selectedOrder.promoCode})` : ''}
                    </span>
                    <span className="font-mono tabular-nums">
                      -{formatCurrency(selectedOrder.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#575652]">
                  <span>Shipping</span>
                  <span className="font-mono tabular-nums">
                    {selectedOrder.shippingCost === 0
                      ? 'Free'
                      : formatCurrency(selectedOrder.shippingCost)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E0E0DA] flex justify-between text-sm font-semibold text-[#111110]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(selectedOrder.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
