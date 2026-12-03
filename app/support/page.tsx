'use client';

import React, { useState } from 'react';
import { Headphones, MessageSquare } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import type { SupportTicket } from '@/src/types/store';

export default function SupportPage() {
  const { store, submitSupportTicket } = useStore();
  const [customerName, setCustomerName] = useState(store.customerProfile.name);
  const [customerEmail, setCustomerEmail] = useState(store.customerProfile.email);
  const [orderId, setOrderId] = useState('');
  const [topic, setTopic] = useState<SupportTicket['topic']>('Sizing & Product Care');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await submitSupportTicket({
      customerName,
      customerEmail,
      orderId: orderId || undefined,
      topic,
      subject,
      message,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Failed to open ticket.');
    } else {
      setSubject('');
      setMessage('');
      setOrderId('');
    }
  };

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-[#ECFDF5] border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#047857]">
            Customer Concierge
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-1">
            Specialist Assistance &amp; Support
          </h1>
          <p className="text-sm text-[#52525B] mt-1.5 max-w-2xl">
            Ask our product specialists about apparel sizing, ceramic care, corporate gifting, or
            delivery coordination. Every ticket connects directly to Store Studio support desks.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#111113] flex items-center gap-2">
            <Headphones className="w-5 h-5 text-[#047857]" aria-hidden="true" />
            <span>Message Concierge</span>
          </h2>

          {errorMsg && (
            <p className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#BE123C]">
              {errorMsg}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">Your Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">Email</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">Topic</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as SupportTicket['topic'])}
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
              >
                <option value="Sizing & Product Care">Sizing &amp; Product Care</option>
                <option value="Order & Delivery">Order &amp; Delivery</option>
                <option value="Returns & Refunds">Returns &amp; Refunds</option>
                <option value="Payments & Offers">Payments &amp; Offers</option>
                <option value="General">General Enquiry</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1">
                Order ID (Optional)
              </label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="AEZ-1045"
                className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#52525B] mb-1">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Fit guidance for Vastra Merino Overshirt"
              className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#52525B] mb-1">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share chest/shoulder sizing, gift deadline, or delivery details..."
              className="w-full p-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-sheen w-full h-11 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            {submitting ? 'Sending...' : 'Send to Concierge'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#111113] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Your Support Conversations ({store.supportTickets.length})</span>
          </h2>
          {store.supportTickets.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#111113]">
                  {t.id} · {t.topic}
                </span>
                <span className="font-mono text-xs font-semibold uppercase text-[#047857]">
                  {t.status}
                </span>
              </div>
              <p className="font-semibold text-sm text-[#111113]">{t.subject}</p>
              <p className="text-xs text-[#52525B] leading-relaxed">{t.message}</p>
              {t.staffReply && (
                <div className="p-3 rounded-xl bg-[#EFF4FF] border border-[#DBEAFE] text-xs text-[#1E3A8A]">
                  <strong>Concierge Response:</strong> {t.staffReply}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
