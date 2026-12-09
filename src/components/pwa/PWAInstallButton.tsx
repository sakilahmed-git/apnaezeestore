'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Globe,
  PlusSquare,
  Share,
  Smartphone,
  TabletSmartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import type { DeviceOS } from '../../lib/pwa';

interface PWAInstallButtonProps {
  variant?: 'topbar' | 'mobile-menu' | 'footer' | 'card' | 'smart-banner';
  onActionComplete?: () => void;
}

export function PWAInstallButton({
  variant = 'topbar',
  onActionComplete,
}: PWAInstallButtonProps) {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    deviceOS,
    isEmbedded,
    standaloneUrl,
    install,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [selectedTab, setSelectedTab] = useState<DeviceOS>('android');
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    setSelectedTab(deviceOS);
  }, [deviceOS]);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('aez_pwa_banner_dismissed') === '1') {
        setBannerDismissed(true);
      }
    } catch {
      // Ignore storage access
    }
  }, []);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onActionComplete?.();
      return;
    }
    setSelectedTab(deviceOS);
    setShowGuide(true);
  };

  const dismissBanner = () => {
    setBannerDismissed(true);
    try {
      window.sessionStorage.setItem('aez_pwa_banner_dismissed', '1');
    } catch {
      // Ignore storage error
    }
  };

  const renderTrigger = () => {
    if (variant === 'smart-banner') {
      if (bannerDismissed) return null;
      return (
        <div className="md:hidden bg-[#0B1936] text-white px-3 h-8 flex items-center justify-between gap-2 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss app install banner"
              className="w-6 h-6 rounded-full flex items-center justify-center text-white/70 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="w-6 h-6 rounded-lg bg-white p-0.5 flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/logo1_bdbcf33d.png"
                alt="ApnaEzeeStore"
                className="w-full h-full object-contain"
              />
            </span>
            <p className="text-[11px] font-semibold truncate">
              ApnaEzee App ·{' '}
              <span className="text-[#FDE047]">
                {isIOS ? 'iPhone Fullscreen App' : 'Android & Mobile App'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="shrink-0 h-6 px-2.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white text-[10.5px] font-bold cursor-pointer"
          >
            {isInstallable ? 'Install' : 'Get App'}
          </button>
        </div>
      );
    }

    if (variant === 'mobile-menu') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-[#FFF3E6] to-[#FEF9C3]/70 border border-[#FDBA74] text-xs font-bold text-[#0B1936] cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-white border border-[#F1E2D0] p-1 flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/logo1_bdbcf33d.png"
                alt="ApnaEzeeStore"
                className="w-full h-full object-contain"
              />
            </span>
            <span>
              {isIOS
                ? 'Install iPhone App'
                : deviceOS === 'android'
                  ? 'Install Android App'
                  : 'Install ApnaEzee App'}
            </span>
          </span>
          <Download className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
        </button>
      );
    }

    if (variant === 'footer') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-gradient-to-r from-[#F97316] to-[#C2410C] text-white hover:opacity-95 text-xs font-semibold transition-opacity cursor-pointer shadow-sm"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Install iOS, Android &amp; Web App</span>
        </button>
      );
    }

    if (variant === 'card') {
      return (
        <div className="bg-gradient-to-br from-[#FFF3E6] via-[#FFF9F2] to-white border border-[#FED7AA] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#FED7AA] p-1.5 flex items-center justify-center shrink-0 shadow-xs">
              <img
                src="/assets/aistudio/logo1_bdbcf33d.png"
                alt="ApnaEzeeStore"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-[#0B1936]">
                ApnaEzeeStore App · iPhone, Android &amp; Browser
              </p>
              <p className="text-xs text-[#4E5B73] mt-0.5 leading-relaxed">
                Install standalone on iPhone, Android, or desktop browser for full-screen navigation and instant offline catalog browsing.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleClick}
              className="btn-sheen inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-[#0B1936] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isInstallable ? 'Install Now' : 'Get App'}</span>
            </button>
            <Link
              href="/get-app"
              className="inline-flex items-center justify-center h-10 px-4 rounded-full border border-[#F1E2D0] bg-white hover:border-[#EA580C] text-xs font-bold text-[#0B1936]"
            >
              All Platforms
            </Link>
          </div>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install ApnaEzeeStore app"
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white hover:bg-[#FFF8F0] border border-[#FDBA74] text-[#0B1936] hover:text-[#C2410C] text-xs font-bold shadow-2xs transition-colors cursor-pointer shrink-0"
      >
        <Download className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
        <span className="hidden xl:inline">{isInstallable ? 'Install App' : 'Get App'}</span>
      </button>
    );
  };

  const modal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1936]/60 backdrop-blur-xs p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-[#FFFBF5] border border-[#F1E2D0] p-5 sm:p-6 shadow-2xl space-y-4 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-xl bg-white border border-[#FED7AA] p-1.5 flex items-center justify-center shrink-0 shadow-xs">
                    <img
                      src="/assets/aistudio/logo1_bdbcf33d.png"
                      alt="ApnaEzeeStore"
                      className="w-full h-full object-contain"
                    />
                  </span>
                  <div>
                    <h3 id="pwa-install-title" className="font-display text-lg font-bold text-[#0B1936]">
                      Install ApnaEzeeStore App
                    </h3>
                    <p className="text-xs text-[#4E5B73]">
                      Full-screen shopping on iPhone, Android, or Desktop.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close install instructions"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#4E5B73] hover:bg-[#FFF3E6] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Platform Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Select device platform"
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#FFF3E6] border border-[#F1E2D0]"
              >
                {(
                  [
                    { id: 'ios', label: 'iPhone', icon: Smartphone },
                    { id: 'android', label: 'Android', icon: TabletSmartphone },
                    { id: 'desktop', label: 'Browser', icon: Globe },
                  ] as const
                ).map((tab) => {
                  const active = selectedTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedTab(tab.id)}
                      className={`h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0B1936] text-white shadow-xs'
                          : 'text-[#4E5B73] hover:text-[#0B1936]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {isEmbedded && standaloneUrl && (
                <div className="p-3 rounded-xl bg-[#FEF9C3]/80 border border-[#FACC15] text-xs text-[#7C2D12] space-y-2">
                  <p className="font-semibold">
                    Preview mode blocks browser app installers so Android creates shortcuts instead of a standalone app.
                  </p>
                  <a
                    href={standaloneUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-bold text-[#0B1936] hover:text-[#EA580C] underline"
                  >
                    <span>Open Standalone App URL</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              {selectedTab === 'ios' && (
                <ol className="space-y-2.5 text-xs text-[#0B1936]">
                  <li className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#F1E2D0]">
                    <Share className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      1. Open in <strong>Safari</strong> and tap the <strong>Share</strong> icon in the toolbar.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#F1E2D0]">
                    <PlusSquare className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      2. Tap <strong>Add to Home Screen</strong> → <strong>Add</strong> for full-screen notch-ready launch.
                    </span>
                  </li>
                </ol>
              )}

              {selectedTab === 'android' && (
                <ol className="space-y-2.5 text-xs text-[#0B1936]">
                  <li className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#F1E2D0]">
                    <Download className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      1. Open in <strong>Android Chrome</strong> outside preview frames and tap <strong>Install app</strong> (installs full WebAPK without Chrome tag).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#F1E2D0]">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      2. Long-press the home icon anytime for quick shortcuts to <strong>Shop</strong>, <strong>Flash Deals</strong>, and <strong>Bag</strong>.
                    </span>
                  </li>
                </ol>
              )}

              {selectedTab === 'desktop' && (
                <ol className="space-y-2.5 text-xs text-[#0B1936]">
                  <li className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#F1E2D0]">
                    <Download className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      1. Click the <strong>Install ApnaEzeeStore</strong> icon in the Chrome, Edge, or Brave address bar.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#F1E2D0]">
                    <Globe className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      2. Works seamlessly both as a pinned desktop window and directly inside any browser tab.
                    </span>
                  </li>
                </ol>
              )}

              <div className="flex items-center gap-2 pt-1">
                <Link
                  href="/get-app"
                  onClick={() => {
                    setShowGuide(false);
                    onActionComplete?.();
                  }}
                  className="flex-1 h-10 rounded-full border border-[#F1E2D0] hover:border-[#EA580C] bg-white text-xs font-bold text-[#0B1936] flex items-center justify-center"
                >
                  Open App Hub
                </Link>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="flex-1 h-10 rounded-full bg-[#0B1936] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {renderTrigger()}
      {modal}
    </>
  );
}
