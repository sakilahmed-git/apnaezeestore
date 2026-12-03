'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Package, RotateCcw, Truck } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';

export default function OrdersPage() {
  const { store, repeatOrder } = useStore();

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-white border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D4ED8]">
              Purchase History
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-1">
              Your Orders ({store.orders.length})
            </h1>
          </div>
          <div className="flex gap-3">
            <Link
              href="/orders/track"
              className="h-10 px-5 rounded-full border border-[#E5E1D8] hover:border-[#111113] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Truck className="w-4 h-4" aria-hidden="true" />
              <span>Track by Order ID</span>
            </Link>
            <Link
              href="/returns"
              className="h-10 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>Returns Portal</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-5">
        {store.orders.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-2xl p-12 text-center space-y-4">
            <Package className="w-10 h-10 text-[#52525B] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold">No orders placed yet</h2>
            <Link
              href="/shop"
              className="inline-flex items-center h-10 px-6 rounded-full bg-[#111113] text-white text-xs font-semibold"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          store.orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#E5E1D8] rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F3F1EC]">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-semibold text-[#111113]">
                      {order.id}
                    </span>
                    <span className="font-mono text-xs font-semibold uppercase text-[#1D4ED8]">
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#52525B] mt-1">
                    Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })} ·{' '}
                    {order.paymentMethod} · Tracking{' '}
                    <span className="font-mono text-[#111113]">{order.trackingCode}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-semibold text-[#111113] tabular-nums">
                    {formatINR(order.total)}
                  </p>
                  {order.discountAmount > 0 && (
                    <p className="font-mono text-[11px] text-[#047857]">
                      Saved {formatINR(order.discountAmount)} ({order.promoCode})
                    </p>
                  )}
                </div>
              </div>

              <div className="divide-y divide-[#F3F1EC]">
                {order.items.map((item) => (
                  <div
                    key={`${order.id}-${item.variantId}`}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#111113]">
                        {item.productName}{' '}
                        <span className="font-mono text-xs text-[#52525B]">×{item.quantity}</span>
                      </p>
                      <p className="text-xs text-[#52525B]">{item.variantLabel}</p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#111113] tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#F3F1EC] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#52525B]">
                  Ship to: {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => repeatOrder(order.id)}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-[#E5E1D8] hover:border-[#111113] text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reorder Items</span>
                  </button>
                  <Link
                    href={`/orders/track?orderId=${order.id}`}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#111113] text-white text-xs font-semibold hover:bg-[#27272A]"
                  >
                    <span>Live Status</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </main>
  );
}
