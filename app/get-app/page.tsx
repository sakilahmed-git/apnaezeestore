'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Globe,
  HardDriveDownload,
  Layers,
  PlusSquare,
  RefreshCw,
  Share,
  ShieldCheck,
  Smartphone,
  TabletSmartphone,
  WifiOff,
  Zap,
} from 'lucide-react';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';
import { NATIVE_APP_ID, type DeviceOS } from '@/src/lib/pwa';

export default function GetAppPage() {
  const {
    isInstallable,
    isInstalled,
    deviceOS,
    isEmbedded,
    standaloneUrl,
    swReady,
    cachedRoutesCount,
    totalPrecacheRoutes,
    syncingOffline,
    install,
    syncOfflineCatalog,
  } = usePWAInstall();

  const [selectedPlatform, setSelectedPlatform] = useState<DeviceOS>('ios');
  const [syncDoneNotice, setSyncDoneNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedPlatform(deviceOS);
  }, [deviceOS]);

  const handleSyncOffline = async () => {
    setSyncDoneNotice(null);
    const count = await syncOfflineCatalog();
    setSyncDoneNotice(
      count > 0
        ? `${count} storefront routes ready offline`
        : 'Offline shell refreshed'
    );
  };

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-20">
      {/* Vibrant Sunset App Hero */}
      <section className="bg-sunset-aura border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#C2410C]">
              <span>ApnaEzeeStore Mobile &amp; Web</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{NATIVE_APP_ID}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B1936] text-balance leading-tight">
              One Storefront. Native on iPhone, Android &amp; Web Browser.
            </h1>

            <p className="text-sm text-[#4E5B73] max-w-2xl leading-relaxed">
              Install directly onto your home screen without a browser bar, launch offline-cached
              catalog pages in milliseconds, or build App Store &amp; Play Store packages from
              the bundled native shell configuration.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {isInstalled ? (
                <div className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#059669] text-white text-xs font-bold shadow-sm">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Running in Installed Standalone App Mode</span>
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={install}
                  className="btn-sheen inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Install Standalone App Now</span>
                </button>
              ) : isEmbedded && standaloneUrl ? (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs sm:text-sm font-bold shadow-md"
                >
                  <span>Open Standalone URL to Install</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href="/shop"
                  className="btn-sheen inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs sm:text-sm font-bold shadow-md"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  <span>Shop Web App</span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleSyncOffline}
                disabled={syncingOffline}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-white border border-[#F1E2D0] hover:border-[#EA580C] text-xs font-bold text-[#0B1936] cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#EA580C] ${syncingOffline ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{syncingOffline ? 'Caching Pages...' : 'Sync Offline Catalog'}</span>
              </button>
            </div>

            {syncDoneNotice && (
              <p className="text-xs font-semibold text-[#059669] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{syncDoneNotice}</span>
              </p>
            )}
          </div>

          {/* Live App Readiness Summary Card */}
          <div className="lg:col-span-5 bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-3.5 shadow-[0_14px_34px_-18px_rgba(11,25,54,0.14)]">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F7EAD9]">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#FFF8F0] border border-[#FDBA74] p-1.5 flex items-center justify-center shrink-0">
                  <img
                    src="/assets/aistudio/logo1_bdbcf33d.png"
                    alt="ApnaEzeeStore App Icon"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0B1936]">ApnaEzeeStore</p>
                  <p className="font-mono text-[11px] text-[#4E5B73]">
                    {deviceOS === 'ios'
                      ? 'iPhone / iPadOS Detected'
                      : deviceOS === 'android'
                        ? 'Android Device Detected'
                        : 'Desktop Browser Detected'}
                  </p>
                </div>
              </div>

              <span className="font-mono text-[11px] font-bold text-[#059669]">
                {swReady ? 'Offline Ready' : 'Initializing'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] p-2.5">
                <p className="font-mono text-base font-bold text-[#0B1936] tabular-nums">
                  {cachedRoutesCount || totalPrecacheRoutes}
                </p>
                <p className="text-[10.5px] text-[#4E5B73] font-medium">Cached Routes</p>
              </div>
              <div className="rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] p-2.5">
                <p className="font-mono text-base font-bold text-[#EA580C]">3</p>
                <p className="text-[10.5px] text-[#4E5B73] font-medium">App Platforms</p>
              </div>
              <div className="rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] p-2.5">
                <p className="font-mono text-base font-bold text-[#059669]">0ms</p>
                <p className="text-[10.5px] text-[#4E5B73] font-medium">Shell Boot</p>
              </div>
            </div>

            <div className="text-xs text-[#4E5B73] flex items-center justify-between pt-1">
              <span>Safe-Area Notch &amp; Gestures</span>
              <span className="font-semibold text-[#0B1936]">Configured (cover)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3-Platform App Hub */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1936]">
              Choose Your Platform
            </h2>
            <p className="text-xs sm:text-sm text-[#4E5B73]">
              Instant installation on mobile devices plus Store-ready wrapper manifests.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Choose app platform guide"
            className="inline-grid grid-cols-3 gap-1 p-1 rounded-xl bg-white border border-[#F1E2D0] self-start"
          >
            {(
              [
                { id: 'ios', label: 'iPhone (iOS)', icon: Smartphone },
                { id: 'android', label: 'Android App', icon: TabletSmartphone },
                { id: 'desktop', label: 'Web Browser', icon: Globe },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = selectedPlatform === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedPlatform(tab.id)}
                  className={`h-9 px-3 sm:px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B1936] text-white'
                      : 'text-[#4E5B73] hover:text-[#0B1936]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused Platform Details Panel */}
        <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {selectedPlatform === 'ios' && (
            <>
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1936]">
                    iPhone &amp; iPad App (iOS Safari Standalone + App Store Ready)
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-[#4E5B73] leading-relaxed">
                  Configured with Apple Home Screen WebClip (<code className="font-mono text-[#0B1936]">apple-touch-icon.png</code> 180×180),{' '}
                  <code className="font-mono text-[#0B1936]">viewport-fit=cover</code> for iPhone Dynamic Island &amp; safe areas, and native Capacitor iOS bundle settings.
                </p>

                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <li className="p-3.5 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1">
                    <span className="font-bold text-[#0B1936] flex items-center gap-1.5">
                      <Share className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                      Step 1 · Open in Safari
                    </span>
                    <p className="text-[#4E5B73]">
                      Tap the <strong>Share</strong> icon in iOS Safari (bottom toolbar on iPhone).
                    </p>
                  </li>
                  <li className="p-3.5 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1">
                    <span className="font-bold text-[#0B1936] flex items-center gap-1.5">
                      <PlusSquare className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                      Step 2 · Add to Home Screen
                    </span>
                    <p className="text-[#4E5B73]">
                      Tap <strong>Add to Home Screen</strong> → opens full-screen like a native iOS app.
                    </p>
                  </li>
                </ol>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#FFF8F0] border border-[#FED7AA] p-4 space-y-3 text-xs">
                <p className="font-bold text-[#0B1936]">iOS Store Packaging Included</p>
                <div className="space-y-2 text-[#4E5B73]">
                  <div className="flex justify-between">
                    <span>Bundle Identifier</span>
                    <span className="font-mono font-semibold text-[#0B1936]">{NATIVE_APP_ID}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Universal Links</span>
                    <span className="font-mono font-semibold text-[#059669]">AASA Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span>App Shell Config</span>
                    <span className="font-mono font-semibold text-[#0B1936]">capacitor.config.json</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {selectedPlatform === 'android' && (
            <>
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2.5">
                  <TabletSmartphone className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1936]">
                    Android App (True WebAPK Install &amp; Google Play TWA Ready)
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-[#4E5B73] leading-relaxed">
                  Ships dedicated 192×192, 512×512, and padded maskable adaptive Android icons, app launcher shortcuts, and Digital Asset Links so Android installs a real standalone app instead of a Chrome shortcut badge.
                </p>

                <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <li className="p-3.5 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1">
                    <span className="font-bold text-[#0B1936] flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                      Step 1 · Launch Unframed
                    </span>
                    <p className="text-[#4E5B73]">
                      Open the standalone store URL in Chrome (outside embedded preview windows).
                    </p>
                  </li>
                  <li className="p-3.5 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1">
                    <span className="font-bold text-[#0B1936] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                      Step 2 · Confirm WebAPK
                    </span>
                    <p className="text-[#4E5B73]">
                      Tap <strong>Install</strong> when prompted to mint a badge-free Android app icon.
                    </p>
                  </li>
                </ol>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#FFF8F0] border border-[#FED7AA] p-4 space-y-3 text-xs">
                <p className="font-bold text-[#0B1936]">Android Packaging Included</p>
                <div className="space-y-2 text-[#4E5B73]">
                  <div className="flex justify-between">
                    <span>Package Name</span>
                    <span className="font-mono font-semibold text-[#0B1936]">{NATIVE_APP_ID}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Play Store TWA</span>
                    <span className="font-mono font-semibold text-[#059669]">assetlinks.json</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Adaptive Icon</span>
                    <span className="font-mono font-semibold text-[#0B1936]">512×512 Maskable</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {selectedPlatform === 'desktop' && (
            <>
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1936]">
                    Browser &amp; Desktop Web App (Chrome, Edge, Safari, Firefox)
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-[#4E5B73] leading-relaxed">
                  Works immediately in any modern desktop or mobile browser and installs cleanly to your macOS Dock or Windows Start Menu with Window Controls Overlay and focus-existing launch behavior.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1">
                    <span className="font-bold text-[#0B1936] flex items-center gap-1.5">
                      <WifiOff className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                      Offline Shell Navigation
                    </span>
                    <p className="text-[#4E5B73]">
                      Core catalog, cart, deals, and orders stay navigable with zero network lag.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1">
                    <span className="font-bold text-[#0B1936] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                      Dedicated App Window
                    </span>
                    <p className="text-[#4E5B73]">
                      Use the browser address-bar install button for a clean distraction-free window.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#FFF8F0] border border-[#FED7AA] p-4 space-y-3 text-xs">
                <p className="font-bold text-[#0B1936]">Browser App Capabilities</p>
                <div className="space-y-2 text-[#4E5B73]">
                  <div className="flex justify-between">
                    <span>Web App Manifest</span>
                    <Link href="/manifest.webmanifest" className="font-mono font-semibold text-[#EA580C] hover:underline">
                      /manifest.webmanifest
                    </Link>
                  </div>
                  <div className="flex justify-between">
                    <span>App Shortcuts</span>
                    <span className="font-mono font-semibold text-[#0B1936]">Shop · Flash · Bag · Orders</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service Worker</span>
                    <span className="font-mono font-semibold text-[#059669]">Stale-While-Revalidate</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 3 Core Multi-Platform Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-2">
            <HardDriveDownload className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#0B1936]">Zero-Wait Offline Shell</h3>
            <p className="text-xs text-[#4E5B73] leading-relaxed">
              Instant route prefetches and service-worker caching serve storefront pages immediately even on spotty mobile networks.
            </p>
          </div>
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#059669]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#0B1936]">Shared Bag, Wishlist &amp; Orders</h3>
            <p className="text-xs text-[#4E5B73] leading-relaxed">
              Your cart, wishlist, saved addresses, and active coupons work identically whether launched from iOS, Android, or Desktop.
            </p>
          </div>
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-2">
            <Zap className="w-5 h-5 text-[#F97316]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#0B1936]">App Store &amp; Play Store Ready</h3>
            <p className="text-xs text-[#4E5B73] leading-relaxed">
              Includes Capacitor native wrapper settings plus Apple Universal Links &amp; Android Digital Asset Links for store submission.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
