'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 lg:bottom-5 left-3 sm:left-5 z-50 flex items-center gap-2 rounded-full bg-white border border-[#E5E7EB] px-3.5 py-2 text-xs font-semibold text-[#0F172A] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
      <span>You are offline — saved items stay ready</span>
    </div>
  );
}
