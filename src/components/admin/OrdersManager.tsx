'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-[#111110]">
          Orders, Fulfillment &amp; Returns
        </h2>
        <p className="text-xs text-[#575652] mt-0.5">
          Advance verified shipments or resolve customer return requests. Status updates reflect immediately in customer tracking.
        </p>
      </div>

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
              className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#111110] text-white'
                  : 'bg-white border border-[#E3E3DE] text-[#575652] hover:text-[#111110]'
              }`}
            >
              {status} <span className="font-mono opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Order Queue Table */}
        <div className="lg:col-span-7 bg-white border border-[#E3E3DE] rounded-xl overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#575652]">
              No orders in status &ldquo;{statusFilter}&rdquo;.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E3E3DE] bg-[#F8F8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6E6D68]">
                    <th className="py-3 px-4">Order</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Stage</th>
                    <th className="py-3 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFEA] text-xs">
                  {filteredOrders.map((order) => {
                    const isSelected = activeOrder?.id === order.id;
                    return (
                      <tr
                        key={order.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#F4F7FF]' : 'hover:bg-[#FAF9F7]'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-[#111110]">
                          <button
                            type="button"
                            onClick={() => setSelectedOrderId(order.id)}
                            className="hover:text-[#1D4ED8] cursor-pointer text-left"
                          >
                            {order.id}
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#111110]">{order.customerName}</p>
                          <p className="text-[11px] text-[#6E6D68]">{order.paymentMethod}</p>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              order.status === 'Delivered'
                                ? 'bg-[#EEFDF3] text-[#15803D]'
                                : order.status === 'Return Requested' ||
                                  order.status === 'Refunded'
                                ? 'bg-[#FEF2F2] text-[#DC2626]'
                                : 'bg-[#EEF2FF] text-[#1D4ED8]'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#111110]">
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
        <div className="lg:col-span-5 bg-white border border-[#E3E3DE] rounded-xl p-5 space-y-5">
          {!activeOrder ? (
            <p className="text-xs text-[#575652]">Select an order to inspect.</p>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#ECECE7]">
                <div>
                  <p className="font-mono text-base font-semibold text-[#111110]">
                    {activeOrder.id}
                  </p>
                  <p className="text-xs text-[#575652] mt-0.5">
                    {activeOrder.customerName} · {activeOrder.customerEmail}
                  </p>
                </div>
                <span className="font-mono text-xs text-[#6E6D68]">
                  {activeOrder.trackingCode}
                </span>
              </div>

              <div className="text-xs space-y-1 text-[#575652]">
                <p className="font-semibold text-[#111110]">Shipping Destination</p>
                <p>
                  {activeOrder.shippingAddress.street},{' '}
                  {activeOrder.shippingAddress.city}{' '}
                  {activeOrder.shippingAddress.postalCode}
                </p>
                <p>{activeOrder.shippingAddress.phone}</p>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#ECECE7]">
                <p className="text-xs font-semibold text-[#111110]">Items</p>
                {activeOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="flex justify-between text-xs"
                  >
                    <span className="text-[#575652]">
                      {item.productName} ({item.variantLabel}) × {item.quantity}
                    </span>
                    <span className="font-mono tabular-nums text-[#111110]">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {activeOrder.returnReason && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  <strong>Return Note:</strong> {activeOrder.returnReason}
                </div>
              )}

              {/* Fulfillment & Refund Actions */}
              <div className="pt-4 border-t border-[#ECECE7] flex flex-col gap-2">
                {(() => {
                  const nextStage = getNextFulfillmentStatus(activeOrder.status);
                  if (!nextStage) return null;
                  return (
                    <button
                      type="button"
                      disabled={!canFulfill}
                      onClick={() => onAdvanceOrderStatus(activeOrder.id, nextStage)}
                      className="w-full h-[42px] rounded-xl bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] disabled:bg-[#B5B5AE] disabled:cursor-not-allowed cursor-pointer"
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
                    className="w-full h-[40px] rounded-xl border border-[#D8D8D2] text-[#111110] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#FEF2F2] hover:text-[#DC2626] hover:border-[#FECACA] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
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
    </div>
  );
}
