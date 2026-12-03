'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export default function NotificationsPage() {
  const { store, unreadNotificationCount, markNotificationRead } = useStore();

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-white border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C2410C]">
              Live Store Feed
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-1">
              Notifications &amp; Price Alerts
            </h1>
          </div>
          {unreadNotificationCount > 0 && (
            <button
              type="button"
              onClick={() => markNotificationRead(undefined, true)}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full border border-[#E5E1D8] hover:border-[#111113] text-xs font-semibold cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" aria-hidden="true" />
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
                ? 'bg-white border-[#E5E1D8]'
                : 'bg-[#EFF4FF] border-[#BFDBFE]'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <Bell
                className={`w-5 h-5 mt-0.5 shrink-0 ${
                  notif.read ? 'text-[#52525B]' : 'text-[#1D4ED8]'
                }`}
                aria-hidden="true"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                    {notif.type.replace('_', ' ')}
                  </span>
                  <span className="font-mono text-[10px] text-[#71717A]">
                    {new Date(notif.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                  </span>
                </div>
                <p className="font-semibold text-sm text-[#111113] mt-0.5">{notif.title}</p>
                <p className="text-xs text-[#52525B] mt-1">{notif.message}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!notif.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(notif.id)}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline px-2 cursor-pointer"
                >
                  Mark Read
                </button>
              )}
              <Link
                href={notif.href}
                onClick={() => markNotificationRead(notif.id)}
                className="h-9 px-4 rounded-full bg-[#111113] text-white text-xs font-semibold inline-flex items-center"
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
