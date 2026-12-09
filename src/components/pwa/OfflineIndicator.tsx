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
      className="fixed bottom-16 lg:bottom-5 left-3 sm:left-5 z-50 flex items-center gap-2 rounded-full bg-[#0B1936] border border-[#FACC15]/50 px-3.5 py-2 text-xs font-semibold text-white shadow-xl"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
      <span>Offline mode — cached catalog</span>
    </div>
  );
}
