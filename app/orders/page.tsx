'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight, Package, RotateCcw, Truck } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';
import { ProductVisual } from '@/src/components/storefront/ProductVisual';

type OrderFilter = 'all' | 'active' | 'delivered';

export default function OrdersPage() {
  const { store, repeatOrder } = useStore();
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<string, boolean>>({});

  const filteredOrders = useMemo(() => {
    if (filter === 'active') {
      return store.orders.filter(
        (o) =>
          o.status !== 'Delivered' &&
          o.status !== 'Cancelled' &&
          o.status !== 'Refunded'
      );
    }
    if (filter === 'delivered') {
      return store.orders.filter((o) => o.status === 'Delivered');
    }
    return store.orders;
  }, [filter, store.orders]);

  const toggleExpand = (orderId: string) => {
    setExpandedOrderIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const getStatusColor = (status: string) => {
    if (status === 'Delivered') return 'text-[#03A685]';
    if (status === 'Cancelled' || status === 'Refunded') return 'text-[#E11D48]';
    return 'text-[#EA580C]';
  };

  return (
    <main className="min-h-screen bg-[#FAFAFB] sm:bg-white pb-20 lg:pb-14">
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1160px] mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-5 space-y-3">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-baseline gap-2">
              <h1 className="font-display text-lg sm:text-2xl font-bold text-[#282C3F]">
                Your Orders
              </h1>
              <span className="font-mono text-xs font-bold text-[#535766]">
                ({store.orders.length})
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <Link
                href="/orders/track"
                className="inline-flex items-center gap-1 text-[#282C3F] hover:text-[#EA580C]"
              >
                <Truck className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                <span>Track</span>
              </Link>
              <span className="text-[#CBD5E1]">·</span>
              <Link href="/returns" className="text-[#535766] hover:text-[#282C3F]">
                Returns
              </Link>
            </div>
          </div>

          <div className="inline-flex rounded-lg bg-[#F5F5F6] p-0.5 text-xs font-bold">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'active', label: 'In Progress' },
                { id: 'delivered', label: 'Delivered' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                  filter === tab.id
                    ? 'bg-white text-[#282C3F] shadow-2xs'
                    : 'text-[#535766] hover:text-[#282C3F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1160px] mx-auto px-3 sm:px-6 lg:px-8 pt-3.5 sm:pt-6 space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-white border border-[#EDEBED] rounded-2xl p-10 text-center space-y-3.5">
            <Package className="w-9 h-9 text-[#EA580C] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#282C3F]">
              {store.orders.length === 0 ? 'No orders placed yet' : 'No matching orders'}
            </h2>
            <Link
              href="/shop"
              className="inline-flex items-center h-10 px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold transition-colors"
            >
              Browse Store
            </Link>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const firstItem = order.items[0];
            const firstProduct = firstItem
              ? store.products.find((p) => p.id === firstItem.productId)
              : undefined;
            const totalUnits = order.items.reduce((sum, i) => sum + i.quantity, 0);
            const isExpanded = Boolean(expandedOrderIds[order.id]);
            const hasMultipleItems = order.items.length > 1;

            return (
              <article
                key={order.id}
                className="bg-white border border-[#EDEBED] rounded-2xl p-3.5 sm:p-5 space-y-3"
              >
                {/* Compact Header Row */}
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EDEBED]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#282C3F]">{order.id}</span>
                      <span className="text-[#CBD5E1]">·</span>
                      <span className={`font-bold ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#535766] mt-0.5 truncate">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        timeZone: 'Asia/Kolkata',
                      })}{' '}
                      · {order.paymentMethod} · {order.shippingAddress.city}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm sm:text-base font-bold text-[#282C3F] tabular-nums">
                      {formatINR(order.total)}
                    </p>
                    <p className="text-[10.5px] text-[#535766]">
                      {totalUnits} item{totalUnits === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                {/* Visual Product Preview Strip */}
                <div className="flex items-center gap-3">
                  {hasMultipleItems ? (
                    <div className="flex -space-x-2 shrink-0">
                      {order.items.slice(0, 3).map((item) => {
                        const prod = store.products.find((p) => p.id === item.productId);
                        return (
                          <div
                            key={`${order.id}-${item.variantId}-thumb`}
                            className="w-12 h-12 rounded-xl overflow-hidden bg-[#F5F5F6] border-2 border-white shadow-2xs"
                          >
                            {prod ? (
                              <ProductVisual
                                product={prod}
                                zoomOnHover={false}
                                className="w-full h-full"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#535766]">
                                <Package className="w-4 h-4" aria-hidden="true" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <Link
                      href={firstProduct ? `/product/${firstProduct.slug}` : `/orders/track?orderId=${order.id}`}
                      className="w-14 h-14 rounded-xl overflow-hidden bg-[#F5F5F6] border border-[#EDEBED] shrink-0"
                    >
                      {firstProduct ? (
                        <ProductVisual
                          product={firstProduct}
                          zoomOnHover={false}
                          className="w-full h-full"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#535766]">
                          <Package className="w-5 h-5" aria-hidden="true" />
                        </div>
                      )}
                    </Link>
                  )}

                  <div className="flex-1 min-w-0">
                    {firstItem && (
                      <>
                        <p className="text-xs sm:text-sm font-bold text-[#282C3F] truncate">
                          {firstItem.productName}
                          {hasMultipleItems ? ` + ${order.items.length - 1} more` : ''}
                        </p>
                        <p className="text-[11px] text-[#535766] truncate mt-0.5">
                          {hasMultipleItems
                            ? order.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')
                            : `${firstItem.variantLabel} · Qty ${firstItem.quantity}`}
                        </p>
                      </>
                    )}
                    {hasMultipleItems && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(order.id)}
                        className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-bold text-[#EA580C] cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide items' : `View ${order.items.length} items`}</span>
                        <ChevronDown
                          className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                </div>

                {/* Expandable Full Line-Item List (Only when user wants details on multi-item orders) */}
                {isExpanded && hasMultipleItems && (
                  <div className="pt-2 border-t border-[#EDEBED] space-y-2">
                    {order.items.map((item) => {
                      const prod = store.products.find((p) => p.id === item.productId);
                      return (
                        <div
                          key={`${order.id}-${item.variantId}`}
                          className="flex items-center justify-between gap-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-lg overflow-hidden bg-[#F5F5F6] shrink-0">
                              {prod && (
                                <ProductVisual
                                  product={prod}
                                  zoomOnHover={false}
                                  className="w-full h-full"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#282C3F] truncate">
                                {item.productName} ×{item.quantity}
                              </p>
                              <p className="text-[10.5px] text-[#535766] truncate">
                                {item.variantLabel}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono font-bold text-[#282C3F] tabular-nums shrink-0">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Compact Action Row */}
                <div className="pt-2 border-t border-[#EDEBED] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => repeatOrder(order.id)}
                    className="h-9 px-3.5 rounded-xl border border-[#EDEBED] hover:border-[#282C3F] text-[#282C3F] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    <span>Reorder</span>
                  </button>

                  <Link
                    href={`/orders/track?orderId=${order.id}`}
                    className="flex-1 sm:flex-none h-9 px-4 rounded-xl bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>Track Order</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>

                  {(order.status === 'Delivered' || order.status === 'In Transit') && (
                    <Link
                      href={`/returns?orderId=${order.id}`}
                      className="text-xs font-semibold text-[#535766] hover:text-[#EA580C] ml-auto px-1.5"
                    >
                      Return
                    </Link>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </main>
  );
}
