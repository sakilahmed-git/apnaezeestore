'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Users } from 'lucide-react';
import type { EmployeeAccount, Order, OrderStatus } from '../../types/store';
import { formatINR } from '../../lib/pricing';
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
  'Pending Payment',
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
        existing.totalSpent += order.total;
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
          <h2 className="font-display text-2xl font-semibold text-[#111113]">
            Orders, Fulfillment &amp; Customer Directory
          </h2>
          <p className="text-xs text-[#52525B] mt-0.5">
            Advance shipments through stages, verify payments, or issue restocked refunds.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#F3F1EC] border border-[#E5E1D8] p-1 rounded-full shrink-0">
          <button
            type="button"
            onClick={() => setView('queue')}
            className={`px-4 h-8 rounded-full text-xs font-semibold cursor-pointer ${
              view === 'queue' ? 'bg-white text-[#111113] shadow-sm' : 'text-[#52525B]'
            }`}
          >
            Fulfillment Queue
          </button>
          <button
            type="button"
            onClick={() => setView('customers')}
            className={`inline-flex items-center gap-1.5 px-4 h-8 rounded-full text-xs font-semibold cursor-pointer ${
              view === 'customers' ? 'bg-white text-[#111113] shadow-sm' : 'text-[#52525B]'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Customers ({customerSummaries.length})</span>
          </button>
        </div>
      </div>

      {view === 'customers' ? (
        <div className="bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E1D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4 text-right">Orders</th>
                  <th className="py-3 px-4">Latest Order</th>
                  <th className="py-3 px-4 text-right">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F1EC] text-xs">
                {customerSummaries.map((cust) => (
                  <tr key={cust.email} className="hover:bg-[#FAF9F6]/60">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#111113]">{cust.name}</p>
                      <p className="text-[11px] text-[#71717A]">{cust.email}</p>
                    </td>
                    <td className="py-3 px-4 text-[#52525B]">{cust.city}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{cust.ordersCount}</td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-[#C2410C]">{cust.lastOrderId}</span> ·{' '}
                      <span className="text-[#52525B]">{cust.lastStatus}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                      {formatINR(cust.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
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
                  className={`px-3.5 h-8 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#111113] text-white border-[#111113]'
                      : 'bg-white border-[#E5E1D8] text-[#52525B]'
                  }`}
                >
                  {status} <span className="font-mono opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E5E1D8] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5E1D8] bg-[#FAF9F6] text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                      <th className="py-3 px-4">Order</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Stage</th>
                      <th className="py-3 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F1EC] text-xs">
                    {filteredOrders.map((order) => {
                      const isSelected = activeOrder?.id === order.id;
                      return (
                        <tr key={order.id} className={isSelected ? 'bg-[#FAF9F6]' : ''}>
                          <td className="py-3 px-4 font-mono font-semibold text-[#111113]">
                            <button
                              type="button"
                              onClick={() => setSelectedOrderId(order.id)}
                              className="hover:text-[#1D4ED8] underline decoration-[#E5E1D8] cursor-pointer"
                            >
                              {order.id}
                            </button>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#111113]">{order.customerName}</p>
                            <p className="text-[11px] text-[#71717A]">{order.paymentMethod}</p>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] font-semibold text-[#1D4ED8]">
                            {order.status}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                            {formatINR(order.total)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-4">
              {!activeOrder ? (
                <p className="text-xs text-[#52525B]">Select an order to inspect.</p>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F3F1EC]">
                    <div>
                      <p className="font-mono text-base font-semibold text-[#111113]">
                        {activeOrder.id}
                      </p>
                      <p className="text-xs text-[#52525B] mt-0.5">
                        {activeOrder.customerName} · {activeOrder.customerEmail}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#C2410C]">
                      {activeOrder.trackingCode}
                    </span>
                  </div>

                  <div className="text-xs space-y-1 text-[#52525B]">
                    <p className="font-semibold text-[#111113]">Shipping Destination</p>
                    <p>
                      {activeOrder.shippingAddress.street}, {activeOrder.shippingAddress.city}{' '}
                      {activeOrder.shippingAddress.postalCode}
                    </p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-[#F3F1EC]">
                    {activeOrder.items.map((item) => (
                      <div key={`${item.productId}-${item.variantId}`} className="flex justify-between text-xs">
                        <span className="text-[#52525B]">
                          {item.productName} ({item.variantLabel}) × {item.quantity}
                        </span>
                        <span className="font-mono tabular-nums text-[#111113]">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#F3F1EC] flex flex-col gap-2">
                    {(() => {
                      const nextStage = getNextFulfillmentStatus(activeOrder.status);
                      if (!nextStage) return null;
                      return (
                        <button
                          type="button"
                          disabled={!canFulfill}
                          onClick={() => onAdvanceOrderStatus(activeOrder.id, nextStage)}
                          className="w-full h-10 rounded-full bg-[#111113] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
                        >
                          <span>Advance to {nextStage}</span>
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
                        className="w-full h-10 rounded-full border border-[#E5E1D8] text-[#111113] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#FFF1F2] hover:text-[#BE123C] disabled:opacity-45 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Approve Return &amp; Issue Refund</span>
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
