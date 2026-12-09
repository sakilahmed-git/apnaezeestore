'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Globe,
  Heart,
  PlusSquare,
  Share,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TabletSmartphone,
  Zap,
} from 'lucide-react';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';
import type { DeviceOS } from '@/src/lib/pwa';

export default function GetAppPage() {
  const {
    isInstallable,
    isInstalled,
    deviceOS,
    isEmbedded,
    standaloneUrl,
    install,
  } = usePWAInstall();

  const [selectedPlatform, setSelectedPlatform] = useState<DeviceOS>('ios');

  useEffect(() => {
    setSelectedPlatform(deviceOS);
  }, [deviceOS]);

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-20">
      {/* Sunset App Hero */}
      <section className="bg-[#FFF8F0] border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ApnaEzeeStore App</span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#0B1936] text-balance leading-tight">
              Shop curated Indian craft from your home screen.
            </h1>

            <p className="text-sm text-[#4E5B73] max-w-2xl leading-relaxed">
              Add ApnaEzeeStore to your iPhone, Android phone, or computer for full-screen
              browsing, faster checkout, and instant access to your bag, orders, and flash drops.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {isInstalled ? (
                <div className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#059669] text-white text-xs font-bold shadow-sm">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>App Installed</span>
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={install}
                  className="btn-sheen inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Install App</span>
                </button>
              ) : isEmbedded && standaloneUrl ? (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs sm:text-sm font-bold shadow-md"
                >
                  <span>Open Full Store to Install</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <Link
                  href="/shop"
                  className="btn-sheen inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs sm:text-sm font-bold shadow-md"
                >
                  <span>Start Shopping</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}

              <Link
                href="/flash-sales"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-white border border-[#F1E2D0] hover:border-[#EA580C] text-xs font-bold text-[#0B1936] transition-colors"
              >
                <Zap className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                <span>Explore Flash Drops</span>
              </Link>
            </div>
          </div>

          {/* Shopper App Highlights Card */}
          <div className="lg:col-span-5 bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-4 shadow-[0_14px_34px_-18px_rgba(11,25,54,0.12)]">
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
                  <p className="text-xs text-[#4E5B73]">
                    {deviceOS === 'ios'
                      ? 'Ready for your iPhone & iPad'
                      : deviceOS === 'android'
                        ? 'Ready for your Android phone'
                        : 'Ready on your computer & phone'}
                  </p>
                </div>
              </div>

              <span className="text-[11px] font-bold text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-1 rounded-full shrink-0">
                Ready
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] p-3">
                <p className="font-display text-sm font-bold text-[#0B1936]">Full Screen</p>
                <p className="text-[10.5px] text-[#4E5B73] mt-0.5">Clean View</p>
              </div>
              <div className="rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] p-3">
                <p className="font-display text-sm font-bold text-[#EA580C]">1-Tap Bag</p>
                <p className="text-[10.5px] text-[#4E5B73] mt-0.5">Quick Checkout</p>
              </div>
              <div className="rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] p-3">
                <p className="font-display text-sm font-bold text-[#059669]">Instant</p>
                <p className="text-[10.5px] text-[#4E5B73] mt-0.5">Fast Browsing</p>
              </div>
            </div>

            <div className="text-xs text-[#4E5B73] flex items-center justify-between pt-1">
              <span>Bag, Wishlist &amp; Orders</span>
              <span className="font-semibold text-[#0B1936]">Saved automatically</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Device Guide */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1936]">
              How to Add to Your Device
            </h2>
            <p className="text-xs sm:text-sm text-[#4E5B73]">
              Takes less than 10 seconds with no extra download size.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Choose your device"
            className="inline-grid grid-cols-3 gap-1 p-1 rounded-xl bg-white border border-[#F1E2D0] self-start"
          >
            {(
              [
                { id: 'ios', label: 'iPhone', icon: Smartphone },
                { id: 'android', label: 'Android', icon: TabletSmartphone },
                { id: 'desktop', label: 'Computer', icon: Globe },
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
                  className={`h-9 px-3.5 sm:px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#EA580C] text-white shadow-xs'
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

        {/* Focused Step-by-Step Card */}
        <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 sm:p-7 space-y-5">
          {selectedPlatform === 'ios' && (
            <>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF3E6] border border-[#FED7AA] flex items-center justify-center text-[#EA580C] shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1936]">
                    Add to iPhone &amp; iPad
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4E5B73] mt-0.5">
                    Launch ApnaEzeeStore full-screen straight from your Home Screen.
                  </p>
                </div>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <li className="p-4 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1.5">
                  <span className="font-bold text-[#0B1936] flex items-center gap-1.5 text-sm">
                    <Share className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Step 1 · Open in Safari
                  </span>
                  <p className="text-[#4E5B73] leading-relaxed">
                    Tap the <strong>Share</strong> icon at the bottom of your Safari screen.
                  </p>
                </li>
                <li className="p-4 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1.5">
                  <span className="font-bold text-[#0B1936] flex items-center gap-1.5 text-sm">
                    <PlusSquare className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                    Step 2 · Add to Home Screen
                  </span>
                  <p className="text-[#4E5B73] leading-relaxed">
                    Scroll down, choose <strong>Add to Home Screen</strong>, and tap <strong>Add</strong>.
                  </p>
                </li>
              </ol>
            </>
          )}

          {selectedPlatform === 'android' && (
            <>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF3E6] border border-[#FED7AA] flex items-center justify-center text-[#EA580C] shrink-0">
                  <TabletSmartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1936]">
                    Install on Android
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4E5B73] mt-0.5">
                    Add ApnaEzeeStore to your app drawer and home screen in two taps.
                  </p>
                </div>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <li className="p-4 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1.5">
                  <span className="font-bold text-[#0B1936] flex items-center gap-1.5 text-sm">
                    <Download className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Step 1 · Tap Install App
                  </span>
                  <p className="text-[#4E5B73] leading-relaxed">
                    Tap <strong>Install App</strong> above or choose <strong>Add to Home screen</strong> from your browser menu.
                  </p>
                </li>
                <li className="p-4 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1.5">
                  <span className="font-bold text-[#0B1936] flex items-center gap-1.5 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                    Step 2 · Open Anytime
                  </span>
                  <p className="text-[#4E5B73] leading-relaxed">
                    Long-press the app icon anytime for quick shortcuts to <strong>Shop</strong>, <strong>Deals</strong>, and <strong>Bag</strong>.
                  </p>
                </li>
              </ol>
            </>
          )}

          {selectedPlatform === 'desktop' && (
            <>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF3E6] border border-[#FED7AA] flex items-center justify-center text-[#EA580C] shrink-0">
                  <Globe className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1936]">
                    Save on Mac or Windows
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4E5B73] mt-0.5">
                    Keep ApnaEzeeStore in its own clean window on your Dock or Start Menu.
                  </p>
                </div>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <li className="p-4 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1.5">
                  <span className="font-bold text-[#0B1936] flex items-center gap-1.5 text-sm">
                    <Download className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Step 1 · Click the Install Icon
                  </span>
                  <p className="text-[#4E5B73] leading-relaxed">
                    Click the small install button on the right side of your address bar and confirm.
                  </p>
                </li>
                <li className="p-4 rounded-xl bg-[#FFFBF5] border border-[#F1E2D0] space-y-1.5">
                  <span className="font-bold text-[#0B1936] flex items-center gap-1.5 text-sm">
                    <ShoppingBag className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                    Step 2 · Shop Distraction-Free
                  </span>
                  <p className="text-[#4E5B73] leading-relaxed">
                    Open ApnaEzeeStore in its own focused shopping window whenever new drops arrive.
                  </p>
                </li>
              </ol>
            </>
          )}
        </div>

        {/* 3 Customer Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-2">
            <Zap className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#0B1936]">Instant Page Transitions</h3>
            <p className="text-xs text-[#4E5B73] leading-relaxed">
              Collections, product details, and your shopping bag open smoothly even on slow mobile data.
            </p>
          </div>
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-2">
            <Heart className="w-5 h-5 text-[#059669]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#0B1936]">Bag &amp; Wishlist Ready</h3>
            <p className="text-xs text-[#4E5B73] leading-relaxed">
              Your saved items, delivery PIN, and active offers follow you everywhere you shop.
            </p>
          </div>
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#0B1936]">Private &amp; Lightweight</h3>
            <p className="text-xs text-[#4E5B73] leading-relaxed">
              No heavy downloads or cluttered notifications — just direct access to verified Indian makers.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
