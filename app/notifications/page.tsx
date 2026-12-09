'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function NotificationsPage() {
  const { store, unreadNotificationCount, markNotificationRead } = useStore();

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-sunset-aura border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C]">
              Store Alerts
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1936] mt-1">
              Notifications &amp; Price Drops
            </h1>
          </div>
          {unreadNotificationCount > 0 && (
            <button
              type="button"
              onClick={() => markNotificationRead(undefined, true)}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-white border border-[#F1E2D0] hover:border-[#EA580C] text-[#0B1936] text-xs font-bold cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              <span>Mark All Read ({unreadNotificationCount})</span>
            </button>
          )}
        </div>
      </section>

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-3">
        {store.notifications.map((notif) => (
          <div
            key={notif.id}
            className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              notif.read
                ? 'bg-white border-[#F1E2D0]'
                : 'bg-[#FFF3E6] border-[#FDBA74]'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <Bell
                className={`w-5 h-5 mt-0.5 shrink-0 ${
                  notif.read ? 'text-[#4E5B73]' : 'text-[#EA580C]'
                }`}
                aria-hidden="true"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
                    {notif.type.replace('_', ' ')}
                  </span>
                  <span className="font-mono text-[10px] text-[#4E5B73]">
                    {new Date(notif.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                  </span>
                </div>
                <p className="font-bold text-sm text-[#0B1936] mt-0.5">{notif.title}</p>
                <p className="text-xs text-[#4E5B73] mt-1">{notif.message}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!notif.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(notif.id)}
                  className="text-xs font-bold text-[#EA580C] hover:underline px-2 cursor-pointer"
                >
                  Mark Read
                </button>
              )}
              <Link
                href={notif.href}
                onClick={() => markNotificationRead(notif.id)}
                className="h-9 px-4 rounded-full bg-[#0B1936] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center transition-colors"
              >
                Open
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
