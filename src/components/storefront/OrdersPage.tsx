import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Package,
  RotateCcw,
  Search,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import type { Order } from '../../types/store';
import { formatMoney } from '../../lib/pricing';

interface OrdersPageProps {
  orders: Order[];
  highlightedOrderId?: string | null;
  onRequestReturn: (orderId: string) => void;
  onReorderOrder: (order: Order) => void;
}

const PROGRESS_STEPS: Array<{
  status: 'Confirmed' | 'Packed' | 'In Transit' | 'Delivered';
  label: string;
}> = [
  { status: 'Confirmed', label: 'Confirmed' },
  { status: 'Packed', label: 'Packed' },
  { status: 'In Transit', label: 'In Transit' },
  { status: 'Delivered', label: 'Delivered' },
];

export const OrdersPage: React.FC<OrdersPageProps> = ({
  orders,
  highlightedOrderId,
  onRequestReturn,
  onReorderOrder,
}) => {
  const [searchId, setSearchId] = useState(
    highlightedOrderId ?? orders[0]?.id ?? 'AEZ-1042'
  );

  useEffect(() => {
    if (highlightedOrderId) setSearchId(highlightedOrderId);
  }, [highlightedOrderId]);

  const matchedOrder =
    orders.find(
      (o) =>
        o.id.toLowerCase() === searchId.trim().toLowerCase() ||
        o.trackingCode.toLowerCase() === searchId.trim().toLowerCase()
    ) ?? orders[0];

  const activeStepIndex = matchedOrder
    ? PROGRESS_STEPS.findIndex((s) => s.status === matchedOrder.status)
    : -1;

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-16">
      {/* Header Banner */}
      <section className="bg-[#EAEFF4] border-b border-[#DCE2EA]">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E3A5F]">
              Dispatch &amp; Returns Ledger
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#141210]">
              Orders &amp; Parcel Tracking
            </h1>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Inspect live courier milestones, itemized invoices, reorder sets, or request a 30-day return.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Search order ID (e.g. AEZ-1042)"
              aria-label="Search order ID or tracking reference"
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#D4DAE2] text-xs font-mono text-[#141210] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#0F3D33]"
            />
          </div>
        </div>
      </section>

      {/* Orders Split Layout: Left Order History List + Right Active Shipment Details */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Order Selector List */}
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
              Recent Orders ({orders.length})
            </p>
            {orders.map((ord) => {
              const selected = matchedOrder?.id === ord.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setSearchId(ord.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    selected
                      ? 'bg-white border-[#0F3D33] ring-1 ring-[#0F3D33] shadow-sm'
                      : 'bg-white border-[#E5E2DA] hover:border-[#A8A29E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#141210]">
                      {ord.id}
                    </span>
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider ${
                        ord.status === 'Delivered'
                          ? 'text-[#15803D]'
                          : ord.status === 'Return Requested' || ord.status === 'Refunded'
                            ? 'text-[#9A2B1F]'
                            : 'text-[#0F3D33]'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {ord.customerName} · {ord.items.length} item(s)
                  </p>
                  <div className="mt-2.5 pt-2.5 border-t border-[#F1EFE9] flex items-center justify-between text-xs">
                    <span className="text-[#78716C]">{ord.paymentMethod}</span>
                    <span className="font-mono font-semibold text-[#141210]">
                      {formatMoney(ord.total)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Order Detail Panel */}
          {matchedOrder && (
            <div className="lg:col-span-8 bg-white border border-[#E5E2DA] rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EFECE5]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xl font-bold text-[#141210]">
                      {matchedOrder.id}
                    </span>
                    <span className="text-xs text-[#78716C]">
                      · Placed{' '}
                      {new Date(matchedOrder.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Tracking Reference:{' '}
                    <strong className="font-mono text-[#141210]">
                      {matchedOrder.trackingCode}
                    </strong>{' '}
                    · {matchedOrder.paymentMethod}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onReorderOrder(matchedOrder)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Reorder Items</span>
                  </button>
                  {matchedOrder.status === 'Delivered' && (
                    <button
                      type="button"
                      onClick={() => onRequestReturn(matchedOrder.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DCD7CC] text-xs font-semibold text-[#141210] hover:border-[#9A2B1F] hover:text-[#9A2B1F] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Request Return</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 4-Stage Milestone Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {PROGRESS_STEPS.map((step, idx) => {
                  const completed =
                    activeStepIndex >= idx ||
                    matchedOrder.status === 'Return Requested' ||
                    matchedOrder.status === 'Refunded';
                  const isCurrent = matchedOrder.status === step.status;
                  return (
                    <div
                      key={step.status}
                      className={`rounded-2xl p-3.5 border ${
                        isCurrent
                          ? 'bg-[#F5F9F7] border-[#0F3D33]'
                          : completed
                            ? 'bg-[#FAF9F6] border-[#DCD7CC]'
                            : 'bg-[#FAF9F6] border-[#EFECE5] opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-[#78716C]">
                          0{idx + 1}
                        </span>
                        {step.status === 'Confirmed' && (
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              completed ? 'text-[#15803D]' : 'text-[#D6D3CD]'
                            }`}
                          />
                        )}
                        {step.status === 'Packed' && (
                          <Package
                            className={`w-4 h-4 ${
                              completed ? 'text-[#15803D]' : 'text-[#D6D3CD]'
                            }`}
                          />
                        )}
                        {step.status === 'In Transit' && (
                          <Truck
                            className={`w-4 h-4 ${
                              completed ? 'text-[#0F3D33]' : 'text-[#D6D3CD]'
                            }`}
                          />
                        )}
                        {step.status === 'Delivered' && (
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              completed ? 'text-[#15803D]' : 'text-[#D6D3CD]'
                            }`}
                          />
                        )}
                      </div>
                      <p
                        className={`mt-2 text-xs font-semibold ${
                          isCurrent ? 'text-[#0F3D33]' : 'text-[#141210]'
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Shipping Address + Event Timeline */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-[#FAF9F6] border border-[#EFECE5] p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-3">
                    Delivery Destination
                  </p>
                  <p className="text-sm font-semibold text-[#141210]">
                    {matchedOrder.shippingAddress.fullName}
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {matchedOrder.shippingAddress.street}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    {matchedOrder.shippingAddress.city}{' '}
                    {matchedOrder.shippingAddress.postalCode}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#78716C]">
                    {matchedOrder.shippingAddress.phone}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF9F6] border border-[#EFECE5] p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-3">
                    Dispatch Milestones
                  </p>
                  <ul className="space-y-2.5 text-xs">
                    {matchedOrder.events.map((ev, i) => (
                      <li key={i} className="flex items-start justify-between gap-2">
                        <span className="text-[#57534E]">
                          <strong className="text-[#141210]">{ev.status}</strong> ·{' '}
                          {ev.note}
                        </span>
                        <span className="font-mono text-[11px] text-[#78716C] shrink-0">
                          {new Date(ev.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Itemized Receipt */}
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#E5E2DA] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-3">
                  Order Receipt
                </p>
                <div className="divide-y divide-[#EAE6DC]">
                  {matchedOrder.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="py-2.5 flex items-center justify-between gap-4 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#141210]">
                          {item.productName} × {item.quantity}
                        </p>
                        <p className="text-[#78716C]">
                          {item.variantLabel} · {item.sku}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-[#141210]">
                        {formatMoney(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 mt-2 border-t border-[#DCD7CC] space-y-1 text-xs">
                  <div className="flex justify-between text-[#57534E]">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatMoney(matchedOrder.subtotal)}</span>
                  </div>
                  {matchedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-[#15803D]">
                      <span>
                        Privilege{' '}
                        {matchedOrder.promoCode
                          ? `(${matchedOrder.promoCode})`
                          : ''}
                      </span>
                      <span className="font-mono">
                        -{formatMoney(matchedOrder.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#57534E]">
                    <span>Express Shipping</span>
                    <span className="font-mono">
                      {matchedOrder.shippingCost === 0
                        ? 'Free'
                        : formatMoney(matchedOrder.shippingCost)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#DCD7CC] flex justify-between text-sm font-bold text-[#141210]">
                    <span>Total Paid / Due</span>
                    <span className="font-mono">{formatMoney(matchedOrder.total)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
