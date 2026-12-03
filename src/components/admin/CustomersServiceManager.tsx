'use client';

import React, { useState } from 'react';
import { Bell, Headphones, Send, Undo2 } from 'lucide-react';
import type {
  EmployeeAccount,
  ReturnRequest,
  ReturnStatus,
  SupportTicket,
} from '../../types/store';
import { hasPermission } from '../../lib/permissions';
import { formatINR } from '../../lib/pricing';

interface CustomersServiceManagerProps {
  returns: ReturnRequest[];
  supportTickets: SupportTicket[];
  activeEmployee: EmployeeAccount;
  onResolveReturn: (returnId: string, status: ReturnStatus, staffNote?: string) => void;
  onReplyTicket: (ticketId: string, reply: string) => void;
  onBroadcastNotification: (title: string, message: string, href: string) => void;
}

export function CustomersServiceManager({
  returns,
  supportTickets,
  activeEmployee,
  onResolveReturn,
  onReplyTicket,
  onBroadcastNotification,
}: CustomersServiceManagerProps) {
  const canRefund = hasPermission(activeEmployee, 'orders:refund');
  const canSupport = hasPermission(activeEmployee, 'support:manage');

  const [replies, setReplies] = useState<Record<string, string>>({});
  const [returnNotes, setReturnNotes] = useState<Record<string, string>>({});

  const [bcTitle, setBcTitle] = useState('');
  const [bcMessage, setBcMessage] = useState('');
  const [bcHref, setBcHref] = useState('/deals');

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSupport || !bcTitle.trim() || !bcMessage.trim()) return;
    onBroadcastNotification(bcTitle.trim(), bcMessage.trim(), bcHref.trim() || '/deals');
    setBcTitle('');
    setBcMessage('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#111113]">
          Returns, Concierge Support &amp; Customer Notifications
        </h2>
        <p className="text-xs text-[#52525B] mt-0.5">
          Approve customer return pickups, resolve concierge tickets, and publish storefront
          notifications.
        </p>
      </div>

      {/* Returns Queue */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Undo2 className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-[#111113]">
            Return &amp; Exchange Requests ({returns.length})
          </h3>
        </div>

        {returns.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-2xl p-6 text-xs text-[#52525B]">
            No return requests in queue.
          </div>
        ) : (
          <div className="space-y-3">
            {returns.map((ret) => (
              <div
                key={ret.id}
                className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-sm font-semibold text-[#111113]">
                      {ret.id} · Order {ret.orderId}
                    </span>
                    <p className="text-xs text-[#52525B] mt-0.5">
                      {ret.customerName} ({ret.customerEmail}) · {ret.resolution}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold uppercase text-[#1D4ED8]">
                    {ret.status} · {formatINR(ret.items.reduce((s, i) => s + i.refundAmount, 0))}
                  </span>
                </div>
                <p className="text-xs text-[#141416]">{ret.reason}</p>

                {ret.status === 'Requested' && (
                  <div className="pt-2 border-t border-[#F3F1EC] flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      disabled={!canRefund}
                      value={returnNotes[ret.id] ?? ''}
                      onChange={(e) =>
                        setReturnNotes((prev) => ({ ...prev, [ret.id]: e.target.value }))
                      }
                      placeholder="Pickup / inspection note for customer..."
                      className="flex-1 h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={!canRefund}
                        onClick={() =>
                          onResolveReturn(
                            ret.id,
                            'Approved',
                            returnNotes[ret.id] || 'Doorstep pickup scheduled within 24h.'
                          )
                        }
                        className="h-9 px-4 rounded-full bg-[#047857] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
                      >
                        Approve Pickup
                      </button>
                      <button
                        type="button"
                        disabled={!canRefund}
                        onClick={() =>
                          onResolveReturn(
                            ret.id,
                            'Completed',
                            returnNotes[ret.id] || 'Completed & closed.'
                          )
                        }
                        className="h-9 px-4 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
                      >
                        Mark Complete
                      </button>
                      <button
                        type="button"
                        disabled={!canRefund}
                        onClick={() =>
                          onResolveReturn(
                            ret.id,
                            'Rejected',
                            returnNotes[ret.id] || 'Outside 14-day return window.'
                          )
                        }
                        className="h-9 px-4 rounded-full border border-[#FECDD3] text-[#BE123C] text-xs font-semibold disabled:opacity-45 cursor-pointer"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Support Tickets */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Headphones className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-[#111113]">
            Concierge Support Desk ({supportTickets.length})
          </h3>
        </div>
        <div className="space-y-3">
          {supportTickets.map((tkt) => (
            <div
              key={tkt.id}
              className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#111113]">
                    {tkt.id} · {tkt.topic}
                  </span>
                  <p className="font-semibold text-sm text-[#111113] mt-0.5">{tkt.subject}</p>
                  <p className="text-xs text-[#52525B]">
                    {tkt.customerName} ({tkt.customerEmail})
                    {tkt.orderId ? ` · Order ${tkt.orderId}` : ''}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold uppercase text-[#047857]">
                  {tkt.status}
                </span>
              </div>
              <p className="text-xs text-[#52525B]">{tkt.message}</p>
              {tkt.staffReply && (
                <p className="text-xs text-[#1E3A8A] bg-[#EFF4FF] p-3 rounded-xl">
                  <strong>Sent Reply:</strong> {tkt.staffReply}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#F3F1EC]">
                <input
                  type="text"
                  disabled={!canSupport}
                  value={replies[tkt.id] ?? ''}
                  onChange={(e) =>
                    setReplies((prev) => ({ ...prev, [tkt.id]: e.target.value }))
                  }
                  placeholder="Write concierge resolution reply..."
                  className="flex-1 h-9 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
                />
                <button
                  type="button"
                  disabled={!canSupport || !(replies[tkt.id] ?? '').trim()}
                  onClick={() => {
                    onReplyTicket(tkt.id, replies[tkt.id]);
                    setReplies((prev) => ({ ...prev, [tkt.id]: '' }));
                  }}
                  className="h-9 px-4 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
                >
                  Reply &amp; Resolve
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Broadcast Customer Notification */}
      <form
        onSubmit={handleBroadcast}
        className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-[#111113]">
            Publish Customer Notification
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            disabled={!canSupport}
            value={bcTitle}
            onChange={(e) => setBcTitle(e.target.value)}
            placeholder="Headline (e.g. Festive Ceramic Drop Live)"
            className="sm:col-span-2 h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
          />
          <input
            type="text"
            disabled={!canSupport}
            value={bcHref}
            onChange={(e) => setBcHref(e.target.value)}
            placeholder="/deals"
            className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
          />
          <input
            type="text"
            required
            disabled={!canSupport}
            value={bcMessage}
            onChange={(e) => setBcMessage(e.target.value)}
            placeholder="Notification body..."
            className="sm:col-span-3 h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={!canSupport}
          className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Send to Store Feed</span>
        </button>
      </form>
    </div>
  );
}
