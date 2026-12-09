'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  Flame,
  Heart,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing } from '../../lib/pricing';
import { buildRotatingPromos } from '../../lib/offers';
import { ProductVisual } from './ProductVisual';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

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

  // Delivery PIN inline popover (desktop + mobile containers)
  const [pinPopoverOpen, setPinPopoverOpen] = useState(false);
  const [pinInput, setPinInput] = useState(deliveryPin);
  const [pinError, setPinError] = useState<string | null>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const mobilePinRef = useRef<HTMLDivElement>(null);

  // Inline live search dropdown (desktop)
  const [inlineQuery, setInlineQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const [promoIdx, setPromoIdx] = useState(0);

  const rotatingPromos = useMemo(
    () =>
      buildRotatingPromos(
        store.offers,
        store.campaigns,
        store.shippingConfig.freeShippingThresholdInr
      ),
    [store.campaigns, store.offers, store.shippingConfig.freeShippingThresholdInr]
  );

  const currentPromo = rotatingPromos[promoIdx % Math.max(1, rotatingPromos.length)];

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
      setPromoIdx((prev) => prev + 1);
    }, 3400);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideDesktopPin = pinRef.current?.contains(target) ?? false;
      const insideMobilePin = mobilePinRef.current?.contains(target) ?? false;
      if (!insideDesktopPin && !insideMobilePin) {
        setPinPopoverOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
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
    <>
      <header className="sticky top-0 z-40">
        {/* Mobile Smart App Banner (dismissible) */}
        <PWAInstallButton variant="smart-banner" />

        {/* Slim Deep Navy Rotating Offer Strip with Sunshine Yellow & Coral accents */}
        {store.homepage.announcementActive && !announcementDismissed && pathname !== '/studio' && currentPromo && (
          <div className="hidden sm:flex bg-[#0B1936] text-[#FFFBF5] text-xs h-7 px-4 items-center justify-between border-b border-white/10">
            <div className="w-6" />
            <Link
              href={currentPromo.href}
              prefetch
              className="flex items-center gap-2 truncate hover:text-[#FACC15] transition-colors font-medium"
            >
              <Flame className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
              <span className="truncate">{currentPromo.bannerText}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FACC15] shrink-0" aria-hidden="true" />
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

      {/* Main Sticky Commerce Bar with Sunset Header Gradient */}
      <div
        className={`relative border-b transition-all duration-200 ${
          scrolled
            ? 'glass-surface border-[#F1E2D0] shadow-[0_10px_28px_-12px_rgba(11,25,54,0.14)]'
            : 'bg-sunset-header border-[#FED7AA]/75'
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        {/* Main Row */}
        <div
          className={`max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 flex items-center justify-between gap-2 sm:gap-4 transition-[height] duration-200 ${
            scrolled ? 'h-11 sm:h-14' : 'h-11 sm:h-15'
          }`}
        >
          {/* Mobile Compact Pill Search + Menu + Right Icons */}
          <div className="flex md:hidden items-center gap-1.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#0B1936] hover:bg-white/60 cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-[18px] h-[18px]" /> : <Menu className="w-[18px] h-[18px]" />}
            </button>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search store catalog"
              className="flex-1 min-w-0 h-9 pl-1.5 pr-2.5 rounded-full bg-white border border-[#FED7AA] shadow-2xs flex items-center gap-2 text-left cursor-pointer active:scale-[0.99] transition-transform"
            >
              <span className="w-6 h-6 rounded-full bg-[#FFF8F0] border border-[#FED7AA] p-0.5 flex items-center justify-center shrink-0">
                <img
                  src="/assets/aistudio/logo1_bdbcf33d.png"
                  alt="ApnaEzeeStore"
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="flex-1 min-w-0 text-xs text-[#4E5B73] truncate">
                {SEARCH_HINTS[hintIdx]}
              </span>
              <Search className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#0B1936] shrink-0" aria-hidden="true" />
            </button>

            <Link
              href="/notifications"
              prefetch
              aria-label={`Notifications (${unreadNotificationCount} unread)`}
              className="relative w-8 h-8 rounded-full flex items-center justify-center text-[#0B1936] hover:bg-white/60 shrink-0"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-[#EA580C] text-white font-mono text-[8.5px] font-bold flex items-center justify-center">
                  {unreadNotificationCount}
                </span>
              )}
            </Link>

            <Link
              href="/wishlist"
              prefetch
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative w-8 h-8 rounded-full flex items-center justify-center text-[#0B1936] hover:bg-white/60 shrink-0"
            >
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-[#0B1936] text-white font-mono text-[8.5px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
          </div>

          {/* Desktop Zone 1: Brand Wordmark + Logo + PIN Trigger */}
          <div className="hidden md:flex items-center gap-3.5 shrink-0 min-w-0">
            <Link
              href="/"
              prefetch
              className="flex items-center gap-2 focus:outline-none whitespace-nowrap shrink-0 group"
            >
              <span className="w-9 h-9 rounded-xl bg-white border border-[#FDBA74] p-1 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <img
                  src="/assets/aistudio/logo1_bdbcf33d.png"
                  alt="ApnaEzeeStore Logo"
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="font-display text-[21px] font-bold tracking-tight text-[#0B1936]">
                ApnaEzee<span className="text-[#EA580C]">Store</span>
              </span>
            </Link>

            <div className="relative shrink-0" ref={pinRef}>
              <button
                type="button"
                onClick={() => {
                  setPinInput(deliveryPin);
                  setPinError(null);
                  setPinPopoverOpen((v) => !v);
                }}
                aria-label={`Change delivery PIN ${deliveryPin} (${deliveryEtaLabel})`}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/90 hover:bg-white border border-[#F1E2D0] text-left transition-colors cursor-pointer shadow-2xs"
                aria-expanded={pinPopoverOpen}
              >
                <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
                <div className="leading-tight">
                  <p className="text-[10px] font-bold text-[#059669] uppercase tracking-wide whitespace-nowrap">
                    {deliveryEtaLabel}
                  </p>
                  <p className="font-mono text-[11px] font-semibold text-[#0B1936] flex items-center gap-0.5 whitespace-nowrap">
                    <span>PIN {deliveryPin}</span>
                    <ChevronDown className="w-3 h-3 text-[#4E5B73]" aria-hidden="true" />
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
                    className="absolute left-0 top-full mt-2 w-72 glass-surface border border-[#F1E2D0] rounded-2xl shadow-2xl p-4 z-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0B1936]">
                        Set Delivery Location (India)
                      </p>
                      <button
                        type="button"
                        onClick={() => setPinPopoverOpen(false)}
                        aria-label="Close delivery location"
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[#4E5B73] hover:bg-[#FFF3E6] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#4E5B73] mt-0.5">
                      Dispatch speed updates live across cards.
                    </p>
                    <form onSubmit={handlePinSubmit} className="mt-3 flex gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={pinInput}
                        onChange={(e) => {
                          setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                          if (pinError) setPinError(null);
                        }}
                        placeholder="400050"
                        aria-label="Enter 6-digit delivery PIN"
                        autoFocus
                        className="flex-1 h-9 px-3 rounded-lg bg-white border border-[#F1E2D0] font-mono text-xs text-[#0B1936] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 rounded-lg bg-[#EA580C] text-white text-xs font-bold hover:bg-[#C2410C] cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {pinError && <p className="text-[11px] text-[#E11D48] mt-1.5">{pinError}</p>}
                    <div className="mt-3 pt-2.5 border-t border-[#F1E2D0] grid grid-cols-2 gap-1.5">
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
                              ? 'bg-[#FFF3E6] border-[#EA580C] text-[#C2410C] font-semibold'
                              : 'bg-white border-[#F1E2D0] text-[#0B1936] hover:border-[#FDBA74]'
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
                  className="w-4 h-4 text-[#EA580C] absolute left-3.5 pointer-events-none"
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
                  className="w-full h-10 pl-10 pr-12 rounded-full bg-white border border-[#FED7AA] focus:border-[#EA580C] focus:outline-none text-xs sm:text-sm text-[#0B1936] placeholder-[#4E5B73]/75 shadow-2xs transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
                  title="Open full search"
                  className="absolute right-2.5 px-1.5 py-0.5 rounded-md bg-[#FFF8F0] border border-[#F1E2D0] font-mono text-[10px] text-[#4E5B73] hover:text-[#0B1936] cursor-pointer"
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
                    className="absolute left-0 right-0 top-full mt-2 glass-surface border border-[#F1E2D0] rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="px-3.5 py-2 bg-[#FFF3E6] border-b border-[#FED7AA]/70 flex items-center justify-between text-[11px] font-semibold text-[#4E5B73]">
                      <span>{inlineQuery.trim() ? 'Instant Matches' : 'Popular Right Now'}</span>
                      <Link
                        href={
                          inlineQuery.trim()
                            ? `/search?q=${encodeURIComponent(inlineQuery.trim())}`
                            : '/shop'
                        }
                        onClick={() => setSearchFocused(false)}
                        className="text-[#C2410C] hover:underline font-bold"
                      >
                        See all →
                      </Link>
                    </div>
                    <div className="divide-y divide-[#F7EAD9] max-h-80 overflow-y-auto">
                      {inlineResults.length === 0 ? (
                        <p className="p-4 text-xs text-[#4E5B73] text-center">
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
                              className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#FFF3E6]/65 transition-colors"
                            >
                              <div className="w-11 h-9 rounded-lg overflow-hidden bg-[#FFF8F0] shrink-0">
                                <ProductVisual
                                  product={item}
                                  zoomOnHover={false}
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-[#0B1936] truncate">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-[#4E5B73] truncate">
                                  {item.category} · {item.subcategory}
                                </p>
                              </div>
                              <span className="font-mono text-xs font-bold text-[#0B1936] tabular-nums shrink-0">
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
                  ? 'text-[#EA580C]'
                  : 'text-[#0B1936] hover:text-[#EA580C]'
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
                    active ? 'text-[#EA580C]' : 'text-[#0B1936] hover:text-[#EA580C]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="topNavActiveLine"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#FB7185]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Zone 3: Quick Actions & Sunset Bag Pill */}
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <PWAInstallButton variant="topbar" />

            <Link
              href="/notifications"
              prefetch
              aria-label={`Notifications (${unreadNotificationCount} unread)`}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#0B1936] hover:bg-white/80 transition-colors"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-3.5 px-1 rounded-full bg-[#EA580C] text-white font-mono text-[9px] font-bold flex items-center justify-center">
                  {unreadNotificationCount}
                </span>
              )}
            </Link>

            <Link
              href="/wishlist"
              prefetch
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#0B1936] hover:bg-white/80 transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 rounded-full bg-[#0B1936] text-white font-mono text-[9px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              prefetch
              aria-label="Customer Account"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#0B1936] hover:bg-white/80 transition-colors"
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
              className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-white transition-all text-xs font-bold cursor-pointer shadow-sm ${
                cartCalculation.itemCount > 0
                  ? 'bg-[#0B1936] hover:bg-[#15284E]'
                  : 'bg-gradient-to-r from-[#F97316] to-[#C2410C] hover:from-[#EA580C] hover:to-[#9A3412]'
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">{cartCalculation.itemCount}</span>
              {cartCalculation.subtotal > 0 && (
                <span className="hidden xl:inline font-mono tabular-nums text-[#FED7AA]">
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
              className="hidden lg:block absolute left-0 right-0 top-full glass-surface border-b border-[#F1E2D0] shadow-[0_24px_48px_-16px_rgba(11,25,54,0.2)] z-50"
            >
              <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-12 gap-6">
                <div className="col-span-8">
                  <div className="flex items-center justify-between mb-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73]">
                      7 Shop Departments
                    </p>
                    <Link
                      href="/categories"
                      onClick={() => setMegaOpen(false)}
                      className="text-xs font-bold text-[#C2410C] hover:underline"
                    >
                      All Categories →
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {store.departments.map((dept) => (
                      <div
                        key={dept.slug}
                        className="p-3 rounded-xl bg-white border border-[#F1E2D0] hover:border-[#EA580C] transition-colors"
                      >
                        <Link
                          href={`/category/${dept.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="font-bold text-xs text-[#0B1936] hover:text-[#C2410C] flex items-center justify-between"
                        >
                          <span>{dept.name}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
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
                              className="text-[11px] text-[#4E5B73] hover:text-[#0B1936]"
                            >
                              {sub}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-span-4 border-l border-[#F1E2D0] pl-6 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-2.5">
                      Quick Destinations
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                      <Link href="/new-arrivals" onClick={() => setMegaOpen(false)} className="text-[#0B1936] hover:text-[#EA580C]">
                        New Arrivals
                      </Link>
                      <Link href="/trending" onClick={() => setMegaOpen(false)} className="text-[#0B1936] hover:text-[#EA580C]">
                        Trending Now
                      </Link>
                      <Link href="/bestsellers" onClick={() => setMegaOpen(false)} className="text-[#0B1936] hover:text-[#EA580C]">
                        Bestsellers
                      </Link>
                      <Link href="/flash-sales" onClick={() => setMegaOpen(false)} className="text-[#C2410C] hover:underline">
                        Flash Drops
                      </Link>
                      <Link href="/gifts" onClick={() => setMegaOpen(false)} className="text-[#0B1936] hover:text-[#EA580C]">
                        Gift Finder
                      </Link>
                      <Link href="/brands" onClick={() => setMegaOpen(false)} className="text-[#0B1936] hover:text-[#EA580C]">
                        Verified Brands
                      </Link>
                    </div>
                  </div>

                  <Link
                    href={currentPromo?.href ?? '/deals'}
                    onClick={() => setMegaOpen(false)}
                    className="block rounded-xl p-4 bg-sunset-runway text-white hover:opacity-95 transition-opacity"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#FACC15]">
                      {currentPromo?.badge ?? 'LIVE DEALS'}
                    </p>
                    <p className="mt-1 font-display text-base font-bold">
                      Festive Drops &amp; Flash Savings
                    </p>
                    <p className="mt-0.5 text-xs text-white/85">
                      Bundle privileges + Express delivery over ₹{store.shippingConfig.freeShippingThresholdInr.toLocaleString('en-IN')}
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
              className="lg:hidden glass-surface border-t border-[#F1E2D0] overflow-hidden shadow-xl"
            >
              <div className="px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-xl bg-white border border-[#F1E2D0] text-xs font-bold text-[#0B1936]">
                    Shop All Products
                  </Link>
                  <Link href="/flash-sales" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-xl bg-[#FFF3E6] border border-[#FDBA74] text-xs font-bold text-[#C2410C]">
                    Live Flash Drops
                  </Link>
                  <Link href="/deals" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-xl bg-[#FEF9C3]/75 border border-[#FACC15]/70 text-xs font-bold text-[#7C2D12]">
                    Offers &amp; Bundles
                  </Link>
                  <Link href="/studio" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-xl bg-[#0B1936] text-white text-xs font-bold">
                    Store Studio Ops
                  </Link>
                </div>

                <PWAInstallButton
                  variant="mobile-menu"
                  onActionComplete={() => setMobileMenuOpen(false)}
                />

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4E5B73] mb-2">
                    Departments
                  </p>
                  <div className="grid grid-cols-1 gap-1">
                    {store.departments.map((dept) => (
                      <Link
                        key={dept.slug}
                        href={`/category/${dept.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[#FFF3E6] text-xs font-semibold text-[#0B1936]"
                      >
                        <span>{dept.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F1E2D0] grid grid-cols-3 gap-2 text-xs font-semibold">
                  <Link href="/orders" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-lg bg-white border border-[#F1E2D0]">
                    Orders
                  </Link>
                  <Link href="/wishlist" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-lg bg-white border border-[#F1E2D0]">
                    Wishlist
                  </Link>
                  <Link href="/support" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-lg bg-white border border-[#F1E2D0]">
                    Help
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>

      {/* Mobile Non-Sticky Delivery & Promo Strip */}
      <div
        ref={mobilePinRef}
        className="md:hidden relative bg-sunset-header border-b border-[#FED7AA]/75 px-3 py-1 flex items-center justify-between gap-2 z-30"
      >
        <button
          type="button"
          onClick={() => {
            setPinInput(deliveryPin);
            setPinError(null);
            setPinPopoverOpen((v) => !v);
          }}
          aria-expanded={pinPopoverOpen}
          aria-label={`Change delivery PIN ${deliveryPin}`}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B1936] cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
          <span className="text-[#4E5B73] font-medium">Deliver to</span>
          <span className="font-mono font-bold text-[#0B1936]">{deliveryPin}</span>
          <ChevronDown className="w-3 h-3 text-[#4E5B73]" aria-hidden="true" />
        </button>

        <Link
          href={currentPromo?.href ?? '/deals'}
          prefetch
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold shadow-2xs border transition-colors ${
            currentPromo?.tone === 'coral'
              ? 'bg-gradient-to-r from-[#EA580C] to-[#E11D48] text-white border-transparent'
              : 'bg-[#FFF3E6] text-[#C2410C] border-[#FDBA74]'
          }`}
        >
          {currentPromo?.tone === 'coral' ? (
            <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
          ) : (
            <Tag className="w-3 h-3 shrink-0" aria-hidden="true" />
          )}
          <span className="truncate max-w-[155px]">
            {currentPromo?.shortLabel ?? 'Flash Deals'}
          </span>
        </Link>

        <AnimatePresence>
          {pinPopoverOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 460, damping: 32 }}
              className="md:hidden absolute left-3 top-full mt-1.5 w-[min(92vw,19rem)] bg-[#FFFBF5] border border-[#F1E2D0] rounded-2xl shadow-2xl p-3.5 z-50"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#0B1936]">Set Delivery Location (India)</p>
                <button
                  type="button"
                  onClick={() => setPinPopoverOpen(false)}
                  aria-label="Close delivery location"
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[#4E5B73] hover:bg-[#FFF3E6] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-[11px] text-[#4E5B73] mt-0.5">
                Dispatch speed updates live across cards.
              </p>
              <form onSubmit={handlePinSubmit} className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (pinError) setPinError(null);
                  }}
                  placeholder="400050"
                  aria-label="Enter 6-digit delivery PIN"
                  autoFocus
                  className="flex-1 h-9 px-3 rounded-lg bg-white border border-[#F1E2D0] font-mono text-xs text-[#0B1936] focus:outline-none focus:ring-2 focus:ring-[#EA580C]"
                />
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-lg bg-[#EA580C] text-white text-xs font-bold hover:bg-[#C2410C] cursor-pointer"
                >
                  Apply
                </button>
              </form>
              {pinError && <p className="text-[11px] text-[#E11D48] mt-1.5">{pinError}</p>}
              <div className="mt-2.5 pt-2.5 border-t border-[#F1E2D0] grid grid-cols-2 gap-1.5">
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
                        ? 'bg-[#FFF3E6] border-[#EA580C] text-[#C2410C] font-semibold'
                        : 'bg-white border-[#F1E2D0] text-[#0B1936]'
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
    </>
  );
}
