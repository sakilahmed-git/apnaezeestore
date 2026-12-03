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
    <main className="min-h-screen pb-16">
      <section className="bg-white border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D4ED8]">
            14-Day Doorstep Pickup
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-1">
            Returns &amp; Size Exchanges
          </h1>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#111113] flex items-center gap-2">
            <Undo2 className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Initiate a Return</span>
          </h2>

          {errorMsg && (
            <p className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#BE123C]">
              {errorMsg}
            </p>
          )}

          <div>
            <label className="block text-xs font-medium text-[#52525B] mb-1">Order ID</label>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              required
              className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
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
            <p className="text-xs font-medium text-[#52525B] mb-1.5">Preferred Resolution</p>
            <div className="grid grid-cols-2 gap-2.5">
              {(['Exchange', 'Refund'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setResolution(mode)}
                  className={`h-10 rounded-lg border text-xs font-semibold cursor-pointer ${
                    resolution === mode
                      ? 'bg-[#111113] text-white border-[#111113]'
                      : 'border-[#E5E1D8]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#52525B] mb-1">
              Reason &amp; Pickup Notes
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Size exchange needed (prefer L instead of M) or item care issue..."
              className="w-full p-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !orderId}
            className="btn-sheen w-full h-11 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Schedule Return Pickup'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#111113]">
            Return &amp; Refund Ledger ({store.returns.length})
          </h2>
          {store.returns.length === 0 ? (
            <div className="bg-white border border-[#E5E1D8] rounded-2xl p-8 text-sm text-[#52525B]">
              No active return or exchange requests yet.
            </div>
          ) : (
            store.returns.map((ret) => (
              <div
                key={ret.id}
                className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-[#111113]">
                    {ret.id} · Order {ret.orderId}
                  </span>
                  <span className="font-mono text-xs font-semibold uppercase text-[#1D4ED8]">
                    {ret.status}
                  </span>
                </div>
                <p className="text-xs text-[#52525B]">
                  {ret.resolution}: {ret.reason}
                </p>
                {ret.staffNote && (
                  <p className="text-xs text-[#047857] bg-[#ECFDF5] p-2.5 rounded-lg">
                    Studio Note: {ret.staffNote}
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
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
      <ReturnsInner />
    </Suspense>
  );
}
