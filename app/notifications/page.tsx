'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Flame, Package, Tag } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

type NotifFilter = 'all' | 'unread' | 'price_drop' | 'order';

export default function NotificationsPage() {
  const { store, unreadNotificationCount, markNotificationRead } = useStore();
  const [filter, setFilter] = useState<NotifFilter>('all');

  const items = useMemo(() => {
    if (filter === 'unread') return store.notifications.filter((n) => !n.read);
    if (filter === 'price_drop') return store.notifications.filter((n) => n.type === 'price_drop' || n.type === 'campaign');
    if (filter === 'order') return store.notifications.filter((n) => n.type === 'order');
    return store.notifications;
  }, [filter, store.notifications]);

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[960px] mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2 min-w-0">
              <h1 className="font-display text-lg sm:text-2xl font-bold text-[#0F172A] truncate">
                Notifications
              </h1>
              {unreadNotificationCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-[#EA580C] shrink-0">
                  {unreadNotificationCount} new
                </span>
              )}
            </div>

            {unreadNotificationCount > 0 && (
              <button
                type="button"
                onClick={() => markNotificationRead(undefined, true)}
                className="inline-flex items-center gap-1 h-8 px-3 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#0F172A] text-[#0F172A] text-[11px] font-bold cursor-pointer shrink-0 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                <span>Mark Read</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto sm:overflow-visible no-scrollbar py-1 px-0.5 -mx-0.5">
            {(
              [
                { id: 'all', label: 'All Alerts' },
                { id: 'unread', label: `Unread (${unreadNotificationCount})` },
                { id: 'price_drop', label: 'Deals & Drops' },
                { id: 'order', label: 'Orders' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`h-7 px-3 rounded-full text-[11px] font-bold border shrink-0 transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-[#0F172A] border-[#E5E7EB] hover:border-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[960px] mx-auto px-3 sm:px-6 pt-3.5 sm:pt-6 space-y-2.5">
        {items.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center space-y-3">
            <Bell className="w-8 h-8 text-[#EA580C] mx-auto" aria-hidden="true" />
            <p className="font-display text-lg font-bold text-[#0F172A]">All caught up</p>
            <Link
              href="/deals"
              className="inline-flex items-center h-9 px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold transition-colors"
            >
              Browse Active Deals
            </Link>
          </div>
        ) : (
          items.map((notif) => {
            const Icon =
              notif.type === 'order' ? Package : notif.type === 'price_drop' ? Tag : Flame;
            return (
              <div
                key={notif.id}
                className={`rounded-2xl border p-3.5 sm:p-4 flex items-start sm:items-center justify-between gap-3 ${
                  notif.read
                    ? 'bg-white border-[#E5E7EB]'
                    : 'bg-[#FFF7ED] border-[#FED7AA]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      notif.read
                        ? 'bg-[#F8FAFC] text-[#64748B] border border-[#E5E7EB]'
                        : 'bg-[#EA580C] text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9.5px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                        {notif.type.replace('_', ' ')}
                      </span>
                      <span className="font-mono text-[9.5px] text-[#64748B] truncate">
                        {new Date(notif.createdAt).toLocaleDateString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>
                    <p className="font-bold text-xs sm:text-sm text-[#0F172A] mt-0.5 line-clamp-1">
                      {notif.title}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5 line-clamp-2">
                      {notif.message}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 shrink-0">
                  <Link
                    href={notif.href}
                    onClick={() => markNotificationRead(notif.id)}
                    className="h-8 px-3.5 rounded-xl bg-[#0F172A] hover:bg-[#EA580C] text-white text-[11px] font-bold inline-flex items-center transition-colors"
                  >
                    Open
                  </Link>
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(notif.id)}
                      className="text-[10.5px] font-bold text-[#EA580C] hover:underline px-1 cursor-pointer"
                    >
                      Read
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </main>
  );
}
