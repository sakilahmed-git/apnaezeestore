'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Users } from 'lucide-react';
import type { EmployeeAccount, Order, OrderStatus } from '../../types/store';
import { formatCurrency } from '../../lib/pricing';
import { getNextFulfillmentStatus } from '../../lib/orders';
import { hasPermission } from '../../lib/permissions';

interface OrdersManagerProps {
  orders: Order[];
  activeEmployee: EmployeeAccount;
  onAdvanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onIssueRefund: (orderId: string) => void;
}

const STATUS_FILTERS: Array<'All' | OrderStatus> = [
  'All',
  'Confirmed',
  'Packed',
  'In Transit',
  'Delivered',
  'Return Requested',
  'Refunded',
];

export function OrdersManager({
  orders,
  activeEmployee,
  onAdvanceOrderStatus,
  onIssueRefund,
}: OrdersManagerProps) {
  const [view, setView] = useState<'queue' | 'customers'>('queue');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id ?? '');

  const canFulfill = hasPermission(activeEmployee, 'orders:fulfill');
  const canRefund = hasPermission(activeEmployee, 'orders:refund');

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const activeOrder =
    filteredOrders.find((o) => o.id === selectedOrderId) ?? filteredOrders[0] ?? null;

  const customerSummaries = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        email: string;
        city: string;
        ordersCount: number;
        totalSpent: number;
        lastOrderId: string;
        lastStatus: OrderStatus;
      }
    >();
    for (const order of orders) {
      const key = order.customerEmail.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent = Number((existing.totalSpent + order.total).toFixed(2));
      } else {
        map.set(key, {
          name: order.customerName,
          email: order.customerEmail,
          city: order.shippingAddress.city,
          ordersCount: 1,
          totalSpent: order.total,
          lastOrderId: order.id,
          lastStatus: order.status,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#111111]">
            Orders, Fulfillment &amp; Customer Directory
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Advance verified shipments, inspect event timelines, or review customer spend.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#F4F3EF] border border-[#E6E4DD] p-1 rounded-full shrink-0">
          <button
            type="button"
            onClick={() => setView('queue')}
            className={`px-4 h-8 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              view === 'queue' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#52525B] hover:text-[#111111]'
            }`}
          >
            Fulfillment Queue
          </button>
          <button
            type="button"
            onClick={() => setView('customers')}
            className={`inline-flex items-center gap-1.5 px-4 h-8 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              view === 'customers' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#52525B] hover:text-[#111111]'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Customers ({customerSummaries.length})</span>
          </button>
        </div>
      </div>

      {view === 'customers' ? (
        <div className="bg-white border border-[#E6E4DD] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E4DD] bg-[#F8F7F4] text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4 text-right">Orders</th>
                  <th className="py-3 px-4">Latest Order</th>
                  <th className="py-3 px-4 text-right">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE3] text-xs">
                {customerSummaries.map((cust) => (
                  <tr key={cust.email} className="hover:bg-[#FBFBF9] transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#111111]">{cust.name}</p>
                      <p className="text-[11px] text-[#71717A]">{cust.email}</p>
                    </td>
                    <td className="py-3 px-4 text-[#52525B]">{cust.city}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#111111]">
                      {cust.ordersCount}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-[#B45309]">{cust.lastOrderId}</span>
                      <span className="mx-1.5 text-[#71717A]">·</span>
                      <span className="text-[#52525B]">{cust.lastStatus}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#111111] tabular-nums">
                      {formatCurrency(cust.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          {/* Status Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {STATUS_FILTERS.map((status) => {
              const count =
                status === 'All'
                  ? orders.length
                  : orders.filter((o) => o.status === status).length;
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#111111] text-white'
                      : 'bg-white border border-[#E6E4DD] text-[#52525B] hover:text-[#111111] hover:border-[#C5C2B8]'
                  }`}
                >
                  {status} <span className="font-mono opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Order Queue Table */}
            <div className="lg:col-span-7 bg-white border border-[#E6E4DD] rounded-2xl overflow-hidden">
              {filteredOrders.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#52525B]">
                  No orders in status &ldquo;{statusFilter}&rdquo;.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E6E4DD] bg-[#F8F7F4] text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                        <th className="py-3 px-4">Order</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Stage</th>
                        <th className="py-3 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEAE3] text-xs">
                      {filteredOrders.map((order) => {
                        const isSelected = activeOrder?.id === order.id;
                        return (
                          <tr
                            key={order.id}
                            className={`transition-colors ${
                              isSelected ? 'bg-[#F8F7F4]' : 'hover:bg-[#FBFBF9]'
                            }`}
                          >
                            <td className="py-3 px-4 font-mono font-semibold text-[#111111]">
                              <button
                                type="button"
                                onClick={() => setSelectedOrderId(order.id)}
                                className="hover:text-[#1D4ED8] cursor-pointer text-left underline decoration-[#D4D2CA]"
                              >
                                {order.id}
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#111111]">{order.customerName}</p>
                              <p className="text-[11px] text-[#71717A]">{order.paymentMethod}</p>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  order.status === 'Delivered'
                                    ? 'bg-[#F0FDF4] text-[#15803D]'
                                    : order.status === 'Return Requested' ||
                                      order.status === 'Refunded'
                                    ? 'bg-[#FEF2F2] text-[#DC2626]'
                                    : 'bg-[#EFF6FF] text-[#1D4ED8]'
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#111111]">
                              {formatCurrency(order.total)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Selected Order Inspector */}
            <div className="lg:col-span-5 bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-5">
              {!activeOrder ? (
                <p className="text-xs text-[#52525B]">Select an order to inspect.</p>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E6E4DD]">
                    <div>
                      <p className="font-mono text-base font-semibold text-[#111111]">
                        {activeOrder.id}
                      </p>
                      <p className="text-xs text-[#52525B] mt-0.5">
                        {activeOrder.customerName} · {activeOrder.customerEmail}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#B45309]">
                      {activeOrder.trackingCode}
                    </span>
                  </div>

                  <div className="text-xs space-y-1 text-[#52525B]">
                    <p className="font-semibold text-[#111111]">Shipping Destination</p>
                    <p>
                      {activeOrder.shippingAddress.street},{' '}
                      {activeOrder.shippingAddress.city}{' '}
                      {activeOrder.shippingAddress.postalCode}
                    </p>
                    <p>{activeOrder.shippingAddress.phone}</p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-[#E6E4DD]">
                    <p className="text-xs font-semibold text-[#111111]">Items</p>
                    {activeOrder.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="flex justify-between text-xs"
                      >
                        <span className="text-[#52525B]">
                          {item.productName} ({item.variantLabel}) × {item.quantity}
                        </span>
                        <span className="font-mono tabular-nums text-[#111111]">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {activeOrder.events.length > 0 && (
                    <div className="space-y-1.5 pt-3 border-t border-[#E6E4DD]">
                      <p className="text-xs font-semibold text-[#111111]">Order Event Log</p>
                      {activeOrder.events.map((evt) => (
                        <p key={evt.id} className="text-[11px] text-[#52525B]">
                          <strong className="text-[#111111]">{evt.status}</strong> · {evt.note}{' '}
                          <span className="text-[#71717A]">({evt.actorName})</span>
                        </p>
                      ))}
                    </div>
                  )}

                  {activeOrder.returnReason && (
                    <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                      <strong>Return Note:</strong> {activeOrder.returnReason}
                    </div>
                  )}

                  <div className="pt-4 border-t border-[#E6E4DD] flex flex-col gap-2">
                    {(() => {
                      const nextStage = getNextFulfillmentStatus(activeOrder.status);
                      if (!nextStage) return null;
                      return (
                        <button
                          type="button"
                          disabled={!canFulfill}
                          onClick={() => onAdvanceOrderStatus(activeOrder.id, nextStage)}
                          className="w-full h-[42px] rounded-full bg-[#111111] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#71717A] disabled:cursor-not-allowed cursor-pointer"
                        >
                          <span>
                            {canFulfill
                              ? `Advance to ${nextStage}`
                              : `Requires orders:fulfill (${nextStage})`}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      );
                    })()}

                    {(activeOrder.status === 'Return Requested' ||
                      activeOrder.status === 'Delivered' ||
                      activeOrder.status === 'Confirmed') && (
                      <button
                        type="button"
                        disabled={!canRefund}
                        onClick={() => onIssueRefund(activeOrder.id)}
                        className="w-full h-[40px] rounded-full border border-[#D4D2CA] bg-white text-[#111111] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#FEF2F2] hover:text-[#DC2626] hover:border-[#FECACA] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {canRefund ? 'Approve Return & Issue Refund' : 'Requires orders:refund'}
                        </span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
