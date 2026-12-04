'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

const QUICK_PINS = [
  { pin: '400050', city: 'Mumbai' },
  { pin: '560001', city: 'Bengaluru' },
  { pin: '110001', city: 'New Delhi' },
  { pin: '302001', city: 'Jaipur' },
];

const SEARCH_HINTS = [
  '"Overshirts"',
  '"Chanderi Kurtas"',
  '"Leather Sneakers"',
  '"Wireless Audio"',
  '"Brass Desk Pen"',
];

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    store,
    cartCalculation,
    unreadNotificationCount,
    wishlistCount,
    bagPulseKey,
    deliveryPin,
    deliveryEtaLabel,
    setDeliveryPin,
    setIsBagOpen,
    setIsSearchOpen,
    customerSession,
  } = useStore();

  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);

  // Delivery PIN inline popover
  const [pinPopoverOpen, setPinPopoverOpen] = useState(false);
  const [pinInput, setPinInput] = useState(deliveryPin);
  const [pinError, setPinError] = useState<string | null>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  // Inline live search dropdown (desktop)
  const [inlineQuery, setInlineQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPinInput(deliveryPin);
  }, [deliveryPin]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setHintIdx((prev) => (prev + 1) % SEARCH_HINTS.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (pinRef.current && !pinRef.current.contains(e.target as Node)) {
        setPinPopoverOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const inlineResults = useMemo(() => {
    const q = inlineQuery.trim().toLowerCase();
    const active = store.products.filter((p) => p.active);
    if (!q) return active.slice(0, 4);
    return active
      .filter((p) => {
        const brandName = store.brands.find((b) => b.id === p.brandId)?.name ?? '';
        return `${p.name} ${p.subtitle} ${p.category} ${p.subcategory} ${brandName}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 5);
  }, [inlineQuery, store.brands, store.products]);

  const handleInlineSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inlineQuery.trim();
    setSearchFocused(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = setDeliveryPin(pinInput);
    if (!res.ok) {
      setPinError(res.error ?? 'Invalid PIN');
      return;
    }
    setPinError(null);
    setPinPopoverOpen(false);
  };

  const navLinks = [
    { label: 'Shop', href: '/shop' },
    { label: 'Deals', href: '/deals' },
    { label: 'Flash', href: '/flash-sales' },
    { label: 'Studio', href: '/studio' },
  ];

  return (
    <header className="sticky top-0 z-40">
      {/* Slim Desktop Promo Strip */}
      {store.homepage.announcementActive && !announcementDismissed && pathname !== '/studio' && (
        <div className="hidden sm:flex bg-[#4C0519] text-white text-xs h-7 px-4 items-center justify-between border-b border-white/10">
          <div className="w-6" />
          <Link
            href={store.homepage.announcementHref || '/deals'}
            prefetch
            className="flex items-center gap-2 truncate hover:text-[#FDE68A] transition-colors font-medium"
          >
            <span className="truncate">{store.homepage.announcementText}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setAnnouncementDismissed(true)}
            aria-label="Dismiss announcement"
            className="w-6 h-6 flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main Sticky Commerce Bar with Sunrise Aura Wash */}
      <div
        className={`relative border-b transition-all duration-200 ${
          scrolled
            ? 'glass-surface border-[#E2E8F0] shadow-[0_10px_28px_-12px_rgba(15,23,42,0.16)]'
            : 'bg-sunrise-header border-[#FBCFE8]/50'
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        {/* Mobile Micro Delivery + Promo Row (Matches Indian Mobile Bazaar Header) */}
        <div
          ref={pinRef}
          className="md:hidden relative max-w-[1440px] mx-auto px-3 pt-1.5 pb-1 flex items-center justify-between gap-2"
        >
          <button
            type="button"
            onClick={() => setPinPopoverOpen((v) => !v)}
            aria-label={`Change delivery PIN ${deliveryPin}`}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F172A] cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-[#FF3F6C] shrink-0" aria-hidden="true" />
            <span className="text-[#475569] font-medium">Deliver to</span>
            <span className="font-mono font-bold text-[#0F172A]">{deliveryPin}</span>
            <ChevronDown className="w-3 h-3 text-[#475569]" aria-hidden="true" />
          </button>

          <Link
            href="/deals"
            prefetch
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/85 border border-[#A7F3D0] text-[10.5px] font-bold text-[#047857] shadow-2xs"
          >
            <Sparkles className="w-3 h-3 text-[#059669]" aria-hidden="true" />
            <span>EZEE15 · 15% Off</span>
          </Link>

          <AnimatePresence>
            {pinPopoverOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="md:hidden absolute left-3 top-full mt-1 w-72 glass-surface border border-[#E2E8F0] rounded-2xl shadow-2xl p-4 z-50"
              >
                <p className="text-xs font-bold text-[#0F172A]">
                  Set Delivery Location (India)
                </p>
                <p className="text-[11px] text-[#475569] mt-0.5">
                  Live dispatch speed updates across all cards.
                </p>
                <form onSubmit={handlePinSubmit} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="400050"
                    className="flex-1 h-9 px-3 rounded-lg bg-[#F3F5F9] border border-[#E2E8F0] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FF3F6C]"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3.5 rounded-lg bg-[#FF3F6C] text-white text-xs font-bold hover:bg-[#E11D48] cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {pinError && <p className="text-[11px] text-[#BE123C] mt-1.5">{pinError}</p>}
                <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] grid grid-cols-2 gap-1.5">
                  {QUICK_PINS.map((city) => (
                    <button
                      key={city.pin}
                      type="button"
                      onClick={() => {
                        setDeliveryPin(city.pin);
                        setPinPopoverOpen(false);
                      }}
                      className={`px-2 py-1.5 rounded-md text-left text-[11px] border cursor-pointer transition-colors ${
                        deliveryPin === city.pin
                          ? 'bg-[#FFF1F2] border-[#FF3F6C] text-[#BE123C] font-semibold'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
                      }`}
                    >
                      {city.city} · <span className="font-mono">{city.pin}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Main Row: Mobile Pill Search + Icons / Desktop Full 3-Zone Bar */}
        <div
          className={`max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 flex items-center justify-between gap-2 sm:gap-4 transition-[height] duration-200 ${
            scrolled ? 'h-12 sm:h-14' : 'h-12 sm:h-15'
          }`}
        >
          {/* Mobile Compact Pill Search + Menu + Right Icons */}
          <div className="flex md:hidden items-center gap-1.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white/60 cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-[18px] h-[18px]" /> : <Menu className="w-[18px] h-[18px]" />}
            </button>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search store catalog"
              className="flex-1 min-w-0 h-9 pl-2 pr-2.5 rounded-full bg-white border border-[#FBCFE8]/80 shadow-2xs flex items-center gap-2 text-left cursor-pointer active:scale-[0.99] transition-transform"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#FF3F6C] to-[#EA580C] text-white font-display font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                A
              </span>
              <span className="flex-1 min-w-0 text-xs text-[#64748B] truncate">
                {SEARCH_HINTS[hintIdx]}
              </span>
              <Search className="w-3.5 h-3.5 text-[#475569] shrink-0" aria-hidden="true" />
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#475569] shrink-0" aria-hidden="true" />
            </button>

            <Link
              href="/notifications"
              prefetch
              aria-label={`Notifications (${unreadNotificationCount} unread)`}
              className="relative w-8 h-8 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white/60 shrink-0"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-[#FF3F6C] text-white font-mono text-[8.5px] font-bold flex items-center justify-center">
                  {unreadNotificationCount}
                </span>
              )}
            </Link>

            <Link
              href="/wishlist"
              prefetch
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative w-8 h-8 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white/60 shrink-0"
            >
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-[#0F172A] text-white font-mono text-[8.5px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
          </div>

          {/* Desktop Zone 1: Brand Wordmark + PIN Trigger */}
          <div className="hidden md:flex items-center gap-3.5 shrink-0 min-w-0">
            <Link
              href="/"
              prefetch
              className="flex items-center gap-2 focus:outline-none whitespace-nowrap shrink-0"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF3F6C] via-[#FB7185] to-[#EA580C] text-white font-display font-bold text-sm flex items-center justify-center shadow-sm">
                A
              </span>
              <span className="font-display text-[21px] font-bold tracking-tight text-[#0F172A]">
                ApnaEzee<span className="text-[#FF3F6C]">Store</span>
              </span>
            </Link>

            <div className="relative shrink-0" ref={pinRef}>
              <button
                type="button"
                onClick={() => setPinPopoverOpen((v) => !v)}
                aria-label={`Change delivery PIN ${deliveryPin} (${deliveryEtaLabel})`}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-[#E2E8F0] text-left transition-colors cursor-pointer shadow-2xs"
                aria-expanded={pinPopoverOpen}
              >
                <MapPin className="w-3.5 h-3.5 text-[#FF3F6C] shrink-0" aria-hidden="true" />
                <div className="leading-tight">
                  <p className="text-[10px] font-bold text-[#059669] uppercase tracking-wide whitespace-nowrap">
                    {deliveryEtaLabel}
                  </p>
                  <p className="font-mono text-[11px] font-semibold text-[#0F172A] flex items-center gap-0.5 whitespace-nowrap">
                    <span>PIN {deliveryPin}</span>
                    <ChevronDown className="w-3 h-3 text-[#475569]" aria-hidden="true" />
                  </p>
                </div>
              </button>

              <AnimatePresence>
                {pinPopoverOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute left-0 top-full mt-2 w-72 glass-surface border border-[#E2E8F0] rounded-2xl shadow-2xl p-4 z-50"
                  >
                    <p className="text-xs font-bold text-[#0F172A]">
                      Set Delivery Location (India)
                    </p>
                    <p className="text-[11px] text-[#475569] mt-0.5">
                      Live dispatch speed updates across all cards.
                    </p>
                    <form onSubmit={handlePinSubmit} className="mt-3 flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        placeholder="400050"
                        className="flex-1 h-9 px-3 rounded-lg bg-[#F3F5F9] border border-[#E2E8F0] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#FF3F6C]"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 rounded-lg bg-[#FF3F6C] text-white text-xs font-bold hover:bg-[#E11D48] cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {pinError && <p className="text-[11px] text-[#BE123C] mt-1.5">{pinError}</p>}
                    <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] grid grid-cols-2 gap-1.5">
                      {QUICK_PINS.map((city) => (
                        <button
                          key={city.pin}
                          type="button"
                          onClick={() => {
                            setDeliveryPin(city.pin);
                            setPinPopoverOpen(false);
                          }}
                          className={`px-2 py-1.5 rounded-md text-left text-[11px] border cursor-pointer transition-colors ${
                            deliveryPin === city.pin
                              ? 'bg-[#FFF1F2] border-[#FF3F6C] text-[#BE123C] font-semibold'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] hover:border-[#94A3B8]'
                          }`}
                        >
                          {city.city} · <span className="font-mono">{city.pin}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Desktop Zone 2: Pill Search Bar */}
          <div className="hidden md:flex flex-1 max-w-lg items-center gap-4">
            <div ref={searchBoxRef} className="relative flex-1">
              <form onSubmit={handleInlineSearchSubmit} className="relative flex items-center">
                <Search
                  className="w-4 h-4 text-[#FF3F6C] absolute left-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  inputMode="search"
                  suppressHydrationWarning
                  value={inlineQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setInlineQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder={`Search ${SEARCH_HINTS[hintIdx].replace(/"/g, '')}, gifts...`}
                  aria-label="Search ApnaEzeeStore products"
                  className="w-full h-10 pl-10 pr-12 rounded-full bg-white/95 border border-[#E2E8F0] focus:bg-white focus:border-[#FF3F6C] focus:outline-none text-xs sm:text-sm text-[#0F172A] placeholder-[#64748B] shadow-2xs transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
                  title="Open full search"
                  className="absolute right-2.5 px-1.5 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[10px] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  ⌘K
                </button>
              </form>

              <AnimatePresence>
                {searchFocused && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute left-0 right-0 top-full mt-2 glass-surface border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="px-3.5 py-2 bg-[#FFF1F5] border-b border-[#FBCFE8]/60 flex items-center justify-between text-[11px] font-semibold text-[#475569]">
                      <span>{inlineQuery.trim() ? 'Instant Matches' : 'Popular Right Now'}</span>
                      <Link
                        href={
                          inlineQuery.trim()
                            ? `/search?q=${encodeURIComponent(inlineQuery.trim())}`
                            : '/shop'
                        }
                        onClick={() => setSearchFocused(false)}
                        className="text-[#FF3F6C] hover:underline font-bold"
                      >
                        See all →
                      </Link>
                    </div>
                    <div className="divide-y divide-[#F1F5F9] max-h-80 overflow-y-auto">
                      {inlineResults.length === 0 ? (
                        <p className="p-4 text-xs text-[#475569] text-center">
                          No matches for &ldquo;{inlineQuery}&rdquo;. Try Kurtas, Audio, or Sneakers.
                        </p>
                      ) : (
                        inlineResults.map((item) => {
                          const pricing = getProductDisplayPricing(item, 0, store.campaigns);
                          return (
                            <Link
                              key={item.id}
                              href={`/product/${item.slug}`}
                              onClick={() => setSearchFocused(false)}
                              className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#FFF1F5]/55 transition-colors"
                            >
                              <div className="w-11 h-9 rounded-lg overflow-hidden bg-[#F3F5F9] shrink-0">
                                <ProductVisual
                                  product={item}
                                  zoomOnHover={false}
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-[#0F172A] truncate">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-[#475569] truncate">
                                  {item.category} · {item.subcategory}
                                </p>
                              </div>
                              <span className="font-mono text-xs font-bold text-[#0F172A] tabular-nums shrink-0">
                                {formatINR(pricing.effectiveUnitPrice)}
                              </span>
                            </Link>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 shrink-0" aria-label="Primary navigation">
            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((v) => !v)}
              aria-expanded={megaOpen}
              className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                pathname.startsWith('/category') || megaOpen
                  ? 'text-[#FF3F6C]'
                  : 'text-[#0F172A] hover:text-[#FF3F6C]'
              }`}
            >
              <span>Departments</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  megaOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {navLinks.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  className={`relative py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    active ? 'text-[#FF3F6C]' : 'text-[#0F172A] hover:text-[#FF3F6C]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="topNavActiveLine"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#FF3F6C] to-[#EA580C]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Zone 3: Quick Actions & Spring Bag Pill */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <Link
              href="/notifications"
              prefetch
              aria-label={`Notifications (${unreadNotificationCount} unread)`}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white/75 transition-colors"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-3.5 px-1 rounded-full bg-[#FF3F6C] text-white font-mono text-[9px] font-bold flex items-center justify-center">
                  {unreadNotificationCount}
                </span>
              )}
            </Link>

            <Link
              href="/wishlist"
              prefetch
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white/75 transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 rounded-full bg-[#0F172A] text-white font-mono text-[9px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              prefetch
              aria-label="Customer Account"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white/75 transition-colors"
              title={customerSession ? customerSession.name : 'Customer Account'}
            >
              <User className="w-[18px] h-[18px]" aria-hidden="true" />
            </Link>

            <motion.button
              key={bagPulseKey}
              initial={bagPulseKey > 0 ? { scale: 0.92 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 520, damping: 22 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label={`Open shopping bag (${cartCalculation.itemCount} items)`}
              className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-white transition-colors text-xs font-bold cursor-pointer shadow-sm ${
                cartCalculation.itemCount > 0
                  ? 'bg-[#059669] hover:bg-[#047857]'
                  : 'bg-[#FF3F6C] hover:bg-[#E11D48]'
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">{cartCalculation.itemCount}</span>
              {cartCalculation.subtotal > 0 && (
                <span className="hidden xl:inline font-mono tabular-nums text-white/95">
                  · {formatINR(cartCalculation.total)}
                </span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Animated Mega Menu Panel */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:block absolute left-0 right-0 top-full glass-surface border-b border-[#E2E8F0] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.2)] z-50"
            >
              <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-12 gap-6">
                <div className="col-span-8">
                  <div className="flex items-center justify-between mb-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                      7 Shop Departments
                    </p>
                    <Link
                      href="/categories"
                      onClick={() => setMegaOpen(false)}
                      className="text-xs font-bold text-[#FF3F6C] hover:underline"
                    >
                      All Categories →
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {store.departments.map((dept) => (
                      <div
                        key={dept.slug}
                        className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#FF3F6C]/50 transition-colors"
                      >
                        <Link
                          href={`/category/${dept.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="font-bold text-xs text-[#0F172A] hover:text-[#FF3F6C] flex items-center justify-between"
                        >
                          <span>{dept.name}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                        </Link>
                        <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-1">
                          {dept.subcategories.slice(0, 3).map((sub) => (
                            <Link
                              key={sub}
                              href={`/category/${dept.slug}/${sub
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, '-')
                                .replace(/^-|-$/g, '')}`}
                              onClick={() => setMegaOpen(false)}
                              className="text-[11px] text-[#475569] hover:text-[#0F172A]"
                            >
                              {sub}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-span-4 border-l border-[#E2E8F0] pl-6 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-2.5">
                      Quick Destinations
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                      <Link href="/new-arrivals" onClick={() => setMegaOpen(false)} className="text-[#0F172A] hover:text-[#FF3F6C]">
                        New Arrivals
                      </Link>
                      <Link href="/trending" onClick={() => setMegaOpen(false)} className="text-[#0F172A] hover:text-[#FF3F6C]">
                        Trending Now
                      </Link>
                      <Link href="/bestsellers" onClick={() => setMegaOpen(false)} className="text-[#0F172A] hover:text-[#FF3F6C]">
                        Bestsellers
                      </Link>
                      <Link href="/flash-sales" onClick={() => setMegaOpen(false)} className="text-[#EA580C] hover:underline">
                        Flash Drops
                      </Link>
                      <Link href="/gifts" onClick={() => setMegaOpen(false)} className="text-[#0F172A] hover:text-[#FF3F6C]">
                        Gift Finder
                      </Link>
                      <Link href="/brands" onClick={() => setMegaOpen(false)} className="text-[#0F172A] hover:text-[#FF3F6C]">
                        Verified Brands
                      </Link>
                    </div>
                  </div>

                  <Link
                    href="/deals"
                    onClick={() => setMegaOpen(false)}
                    className="block rounded-xl p-4 bg-crimson-runway text-white hover:opacity-95 transition-opacity"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">
                      Code EZEE15 · 15% Off
                    </p>
                    <p className="mt-1 font-display text-base font-bold">
                      Festive Drops &amp; Bundles
                    </p>
                    <p className="mt-0.5 text-xs text-white/85">
                      Extra bundle savings + Express delivery over ₹2,999
                    </p>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden glass-surface border-t border-[#E2E8F0] overflow-hidden shadow-xl"
            >
              <div className="px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold">
                    Shop All Products
                  </Link>
                  <Link href="/flash-sales" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-bold text-[#BE123C]">
                    Live Flash Drops
                  </Link>
                  <Link href="/deals" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-bold text-[#1D4ED8]">
                    Promo Codes &amp; Sets
                  </Link>
                  <Link href="/studio" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-xl bg-[#0F172A] text-white text-xs font-bold">
                    Store Studio Ops
                  </Link>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-2">
                    Departments
                  </p>
                  <div className="grid grid-cols-1 gap-1">
                    {store.departments.map((dept) => (
                      <Link
                        key={dept.slug}
                        href={`/category/${dept.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[#FFF1F2]/60 text-xs font-semibold"
                      >
                        <span>{dept.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] grid grid-cols-3 gap-2 text-xs font-semibold">
                  <Link href="/orders" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-lg bg-[#F3F5F9]">
                    Orders
                  </Link>
                  <Link href="/wishlist" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-lg bg-[#F3F5F9]">
                    Wishlist
                  </Link>
                  <Link href="/support" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-lg bg-[#F3F5F9]">
                    Help
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
