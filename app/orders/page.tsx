'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Package, RotateCcw, Truck } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';

export default function OrdersPage() {
  const { store, repeatOrder } = useStore();

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-baseline gap-2">
            <h1 className="font-display text-lg sm:text-3xl font-bold text-[#0F172A]">
              Your Orders
            </h1>
            <span className="font-mono text-xs font-bold text-[#EA580C]">
              ({store.orders.length})
            </span>
          </div>
          <div className="flex gap-2">
            <Link
              href="/orders/track"
              className="h-8 sm:h-9 px-3.5 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#0F172A] text-[#0F172A] text-xs font-bold inline-flex items-center gap-1 transition-colors"
            >
              <Truck className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
              <span>Track</span>
            </Link>
            <Link
              href="/returns"
              className="h-8 sm:h-9 px-3.5 rounded-xl bg-[#0F172A] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center transition-colors"
            >
              <span>Returns</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-5">
        {store.orders.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-12 text-center space-y-4">
            <Package className="w-10 h-10 text-[#EA580C] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#0F172A]">No orders placed yet</h2>
            <Link
              href="/shop"
              className="inline-flex items-center h-10 px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          store.orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-bold text-[#0F172A]">
                      {order.id}
                    </span>
                    <span className="font-mono text-xs font-bold uppercase text-[#EA580C]">
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">
                    Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })} ·{' '}
                    {order.paymentMethod} · Tracking{' '}
                    <span className="font-mono font-semibold text-[#0F172A]">{order.trackingCode}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-bold text-[#0F172A] tabular-nums">
                    {formatINR(order.total)}
                  </p>
                  {order.discountAmount > 0 && (
                    <p className="font-mono text-[11px] font-semibold text-[#059669]">
                      Saved {formatINR(order.discountAmount)} ({order.promoCode})
                    </p>
                  )}
                </div>
              </div>

              <div className="divide-y divide-[#E5E7EB]">
                {order.items.map((item) => (
                  <div
                    key={`${order.id}-${item.variantId}`}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        {item.productName}{' '}
                        <span className="font-mono text-xs text-[#64748B]">×{item.quantity}</span>
                      </p>
                      <p className="text-xs text-[#64748B]">{item.variantLabel}</p>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#64748B]">
                  Ship to: {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => repeatOrder(order.id)}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl border border-[#E5E7EB] hover:border-[#0F172A] text-[#0F172A] text-xs font-bold cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    <span>Reorder Items</span>
                  </button>
                  <Link
                    href={`/orders/track?orderId=${order.id}`}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#0F172A] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors"
                  >
                    <span>Order Status</span>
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
