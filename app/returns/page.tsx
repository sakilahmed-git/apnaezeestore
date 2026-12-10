'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Undo2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';

function ReturnsInner() {
  const searchParams = useSearchParams();
  const { store, submitReturnRequest } = useStore();

  const eligibleOrders = store.orders.filter(
    (o) => o.status === 'Delivered' || o.status === 'In Transit'
  );
  const [orderId, setOrderId] = useState(
    searchParams.get('orderId') ?? eligibleOrders[0]?.id ?? ''
  );
  const [resolution, setResolution] = useState<'Refund' | 'Exchange'>('Exchange');
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await submitReturnRequest({
      orderId,
      resolution,
      reason,
      customerEmail: store.customerProfile.email,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not submit return request.');
    } else {
      setReason('');
    }
  };

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C]">
            14-Day Doorstep Pickup
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] mt-1">
            Returns &amp; Size Exchanges
          </h1>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-[#0F172A] flex items-center gap-2">
            <Undo2 className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
            <span>Initiate a Return</span>
          </h2>

          {errorMsg && (
            <p className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#E11D48]">
              {errorMsg}
            </p>
          )}

          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">Order ID</label>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              required
              className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] font-mono text-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            >
              {eligibleOrders.length === 0 && (
                <option value="">No Delivered / In Transit orders eligible</option>
              )}
              {eligibleOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} · {formatINR(o.total)} ({o.status})
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-bold text-[#64748B] mb-1.5">Preferred Resolution</p>
            <div className="grid grid-cols-2 gap-2.5">
              {(['Exchange', 'Refund'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setResolution(mode)}
                  className={`h-10 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    resolution === mode
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white border-[#E5E7EB] text-[#0F172A] hover:border-[#0F172A]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#64748B] mb-1">
              Reason &amp; Pickup Notes
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Size exchange needed (prefer L instead of M) or item care issue..."
              className="w-full p-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] text-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !orderId}
            className="w-full h-11 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold disabled:opacity-45 cursor-pointer transition-colors"
          >
            {submitting ? 'Submitting...' : 'Schedule Return Pickup'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#0F172A]">
            Return &amp; Refund Requests ({store.returns.length})
          </h2>
          {store.returns.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-sm text-[#64748B]">
              No active return or exchange requests yet.
            </div>
          ) : (
            store.returns.map((ret) => (
              <div
                key={ret.id}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-[#0F172A]">
                    {ret.id} · Order {ret.orderId}
                  </span>
                  <span className="font-mono text-xs font-bold uppercase text-[#EA580C]">
                    {ret.status}
                  </span>
                </div>
                <p className="text-xs text-[#64748B]">
                  {ret.resolution}: {ret.reason}
                </p>
                {ret.staffNote && (
                  <p className="text-xs text-[#059669] bg-[#ECFDF5] p-2.5 rounded-xl">
                    Support Note: {ret.staffNote}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}

export default function ReturnsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ReturnsInner />
    </Suspense>
  );
}
