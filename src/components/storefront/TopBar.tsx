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
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getProductDisplayPricing } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { useIsMobile } from '@/hooks/use-mobile';

interface MegaColumnGroup {
  heading: string;
  links: Array<{ label: string; href: string }>;
}

interface TopCategoryMenu {
  key: 'men' | 'women' | 'footwear' | 'tech' | 'living' | 'deals';
  label: string;
  href: string;
  columns: MegaColumnGroup[][];
}

const TOP_CATEGORY_MENUS: TopCategoryMenu[] = [
  {
    key: 'men',
    label: 'Men',
    href: '/category/mens-fashion',
    columns: [
      [
        {
          heading: 'Topwear',
          links: [
            { label: 'Overshirts & Jackets', href: '/category/mens-fashion/overshirts-jackets' },
            { label: 'Tees & Knitwear', href: '/category/mens-fashion/tees-knitwear' },
            { label: 'Merino Crewnecks', href: '/category/mens-fashion' },
            { label: 'All Men’s Apparel', href: '/category/mens-fashion' },
          ],
        },
        {
          heading: 'New & Trending',
          links: [
            { label: 'New Arrivals', href: '/new-arrivals' },
            { label: 'Bestsellers', href: '/bestsellers' },
          ],
        },
      ],
      [
        {
          heading: 'Footwear & Bags',
          links: [
            { label: 'Calfskin Sneakers', href: '/category/footwear-carry/sneakers' },
            { label: 'Weekenders & Packs', href: '/category/footwear-carry/backpacks-duffels' },
            { label: 'All Footwear & Carry', href: '/category/footwear-carry' },
          ],
        },
        {
          heading: 'Personal Grooming',
          links: [
            { label: 'Fine Fragrance', href: '/category/grooming-fragrance/fine-fragrance' },
            { label: 'Botanical Skincare', href: '/category/grooming-fragrance/botanical-skincare' },
          ],
        },
      ],
      [
        {
          heading: 'Watches & Desk',
          links: [
            { label: 'Field Chronographs', href: '/category/audio-tech/horology' },
            { label: 'Desk Organizers', href: '/category/workspace-stationery/desk-organizers-writing' },
            { label: 'Gift Finder', href: '/gifts' },
          ],
        },
      ],
    ],
  },
  {
    key: 'women',
    label: 'Women',
    href: '/category/womens-fashion',
    columns: [
      [
        {
          heading: 'Indian & Fusion Wear',
          links: [
            { label: 'Kurta Co-ord Sets', href: '/category/womens-fashion/indian-fusion-wear' },
            { label: 'Shirts & Co-ords', href: '/category/womens-fashion/shirts-co-ords' },
            { label: 'Festive Hosting Edit', href: '/collections/festive-hosting-edit' },
            { label: 'All Women’s Wear', href: '/category/womens-fashion' },
          ],
        },
      ],
      [
        {
          heading: 'Footwear & Carry',
          links: [
            { label: 'Leather Court Sneakers', href: '/category/footwear-carry/sneakers' },
            { label: 'Travel Duffels', href: '/category/footwear-carry/backpacks-duffels' },
          ],
        },
        {
          heading: 'Fragrance & Skin',
          links: [
            { label: 'Eau de Parfum', href: '/category/grooming-fragrance/fine-fragrance' },
            { label: 'Cedarwood Elixirs', href: '/category/grooming-fragrance/botanical-skincare' },
          ],
        },
      ],
      [
        {
          heading: 'Curated Edits',
          links: [
            { label: 'New Arrivals', href: '/new-arrivals' },
            { label: 'Signature Gifting', href: '/collections/signature-gifting-atelier' },
            { label: 'Trending Now', href: '/trending' },
          ],
        },
      ],
    ],
  },
  {
    key: 'footwear',
    label: 'Footwear',
    href: '/category/footwear-carry',
    columns: [
      [
        {
          heading: 'Footwear',
          links: [
            { label: 'Court Sneakers', href: '/category/footwear-carry/sneakers' },
            { label: 'Solvik Footwear Guild', href: '/brands/solvik-footwear-guild' },
          ],
        },
      ],
      [
        {
          heading: 'Travel & Carry',
          links: [
            { label: 'Backpacks & Duffels', href: '/category/footwear-carry/backpacks-duffels' },
            { label: 'Off-Duty Weekend Edit', href: '/collections/off-duty-weekend' },
          ],
        },
      ],
      [
        {
          heading: 'Featured',
          links: [
            { label: 'New Releases', href: '/new-arrivals' },
            { label: 'Flash Drops', href: '/flash-sales' },
          ],
        },
      ],
    ],
  },
  {
    key: 'tech',
    label: 'Tech',
    href: '/category/audio-tech',
    columns: [
      [
        {
          heading: 'Audio & Keyboards',
          links: [
            { label: 'Headphones', href: '/category/audio-tech/headphones' },
            { label: 'Keyboards & Power', href: '/category/audio-tech/keyboards-power' },
            { label: 'Horology', href: '/category/audio-tech/horology' },
          ],
        },
      ],
      [
        {
          heading: 'Workspace',
          links: [
            { label: 'Task Lighting', href: '/category/workspace-stationery/lighting' },
            { label: 'Desk Organizers & Pens', href: '/category/workspace-stationery/desk-organizers-writing' },
            { label: 'Back to Studio Edit', href: '/collections/back-to-studio' },
          ],
        },
      ],
      [
        {
          heading: 'Makers',
          links: [
            { label: 'Auralis Acoustics', href: '/brands/auralis-acoustics' },
            { label: 'Kanso Tactile Studio', href: '/brands/kanso-tactile-studio' },
            { label: 'Aether Horology', href: '/brands/aether-horology' },
          ],
        },
      ],
    ],
  },
  {
    key: 'living',
    label: 'Living',
    href: '/category/home-living',
    columns: [
      [
        {
          heading: 'Home & Brewing',
          links: [
            { label: 'Ceramics & Brewing', href: '/category/home-living/ceramics-brewing' },
            { label: 'Gift Sets', href: '/category/home-living/gift-sets' },
            { label: 'All Home & Living', href: '/category/home-living' },
          ],
        },
      ],
      [
        {
          heading: 'Workspace & Scent',
          links: [
            { label: 'Lighting & Desk', href: '/category/workspace-stationery' },
            { label: 'Fine Fragrance', href: '/category/grooming-fragrance' },
          ],
        },
      ],
      [
        {
          heading: 'Bundles & Gifts',
          links: [
            { label: 'Gift Finder', href: '/gifts' },
            { label: 'Deals & Bundles', href: '/deals' },
          ],
        },
      ],
    ],
  },
  {
    key: 'deals',
    label: 'Deals',
    href: '/deals',
    columns: [
      [
        {
          heading: 'Offers & Drops',
          links: [
            { label: 'Flash Drops', href: '/flash-sales' },
            { label: 'All Deals & Coupons', href: '/deals' },
            { label: 'Value Sets', href: '/deals' },
          ],
        },
      ],
      [
        {
          heading: 'Popular Collections',
          links: [
            { label: 'New Arrivals', href: '/new-arrivals' },
            { label: 'Trending Now', href: '/trending' },
            { label: 'Bestsellers', href: '/bestsellers' },
          ],
        },
      ],
    ],
  },
];

const QUICK_PINS = [
  { pin: '400050', city: 'Mumbai' },
  { pin: '560001', city: 'Bengaluru' },
  { pin: '110001', city: 'New Delhi' },
  { pin: '302001', city: 'Jaipur' },
];

const SEARCH_HINTS = [
  'Overshirts, Kurtas, Sneakers and more',
  'Search for Chanderi Kurtas & Linen',
  'Search for Calfskin Court Sneakers',
  'Search for Studio Headphones & Lighting',
  'Search for Brass Desk Accessories',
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
    setDeliveryPin,
    setIsBagOpen,
    isSearchOpen,
    setIsSearchOpen,
    customerSession,
  } = useStore();
  const isMobile = useIsMobile();

  const [activeMenuKey, setActiveMenuKey] = useState<TopCategoryMenu['key'] | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);

  const [pinPopoverOpen, setPinPopoverOpen] = useState(false);
  const [pinInput, setPinInput] = useState(deliveryPin);
  const [pinError, setPinError] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mobilePinRef = useRef<HTMLDivElement>(null);

  const [inlineQuery, setInlineQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPinInput(deliveryPin);
  }, [deliveryPin]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setHintIdx((prev) => (prev + 1) % SEARCH_HINTS.length);
    }, 4200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (headerRef.current && !headerRef.current.contains(target)) {
        setActiveMenuKey(null);
      }
      if (mobilePinRef.current && !mobilePinRef.current.contains(target)) {
        setPinPopoverOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setSearchFocused(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenuKey(null);
        setSearchFocused(false);
        setPinPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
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

  const activeMenu = TOP_CATEGORY_MENUS.find((m) => m.key === activeMenuKey) ?? null;

  return (
    <>
      <PWAInstallButton variant="smart-banner" />

      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-white"
        onMouseLeave={() => setActiveMenuKey(null)}
      >
        <div
          className={`relative bg-white border-b border-[#EDEBED] transition-shadow duration-200 ${
            scrolled ? 'shadow-[0_4px_12px_rgba(40,44,63,0.06)]' : 'shadow-[0_2px_8px_rgba(40,44,63,0.02)]'
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 h-[52px] md:h-[74px] flex items-center justify-between gap-2 md:gap-6">
            {/* Mobile Compact Header Row */}
            <div className="flex md:hidden items-center gap-1.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="w-8 h-8 rounded-md flex items-center justify-center text-[#282C3F] hover:bg-[#F5F5F6] cursor-pointer shrink-0"
              >
                {mobileMenuOpen ? <X className="w-[18px] h-[18px]" /> : <Menu className="w-[18px] h-[18px]" />}
              </button>

              <Link href="/" prefetch className="flex items-center gap-1 shrink-0 mr-0.5">
                <img
                  src="/assets/aistudio/logo1_bdbcf33d.png"
                  alt="ApnaEzeeStore"
                  className="w-5.5 h-5.5 object-contain"
                />
                <span className="font-display text-[14px] font-bold tracking-tight text-[#282C3F]">
                  Apna<span className="text-[#EA580C]">Ezee</span>
                </span>
              </Link>

              {isMobile && isSearchOpen ? (
                <div className="flex-1 min-w-0 h-8" aria-hidden="true" />
              ) : (
                <motion.button
                  type="button"
                  layoutId={isMobile ? 'mobile-search-bar' : undefined}
                  transition={{ type: 'spring', stiffness: 460, damping: 36, mass: 0.85 }}
                  onClick={() => setIsSearchOpen(true)}
                  aria-label="Search store catalog"
                  className="flex-1 min-w-0 h-8 px-2.5 rounded-full bg-[#F5F5F6] border border-[#EDEBED]/70 flex items-center gap-1.5 text-left cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-[#535766] shrink-0" aria-hidden="true" />
                  <span className="flex-1 min-w-0 text-[12px] text-[#696E79] truncate">
                    Search
                  </span>
                </motion.button>
              )}

              <Link
                href="/notifications"
                prefetch
                aria-label={`Notifications (${unreadNotificationCount} unread)`}
                className="relative w-8 h-8 rounded-md flex items-center justify-center text-[#282C3F] shrink-0"
              >
                <Bell className="w-[17px] h-[17px]" aria-hidden="true" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 rounded-full bg-[#EA580C] text-white font-mono text-[8.5px] font-bold flex items-center justify-center">
                    {unreadNotificationCount}
                  </span>
                )}
              </Link>

              <Link
                href="/wishlist"
                prefetch
                aria-label={`Wishlist (${wishlistCount} saved)`}
                className="relative w-8 h-8 rounded-md flex items-center justify-center text-[#282C3F] shrink-0"
              >
                <Heart className="w-[17px] h-[17px]" aria-hidden="true" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 rounded-full bg-[#282C3F] text-white font-mono text-[8.5px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Desktop Left: Clean Wordmark + Myntra-Style Uppercase Navigation */}
            <div className="hidden md:flex items-center gap-6 lg:gap-8 shrink-0 h-full">
              <Link
                href="/"
                prefetch
                className="flex items-center gap-2 focus:outline-none whitespace-nowrap shrink-0 group"
              >
                <span className="w-8 h-8 rounded-md bg-white border border-[#EDEBED] p-1 flex items-center justify-center">
                  <img
                    src="/assets/aistudio/logo1_bdbcf33d.png"
                    alt="ApnaEzeeStore Logo"
                    className="w-full h-full object-contain"
                  />
                </span>
                <span className="font-display text-[19px] font-bold tracking-tight text-[#282C3F]">
                  ApnaEzee<span className="text-[#EA580C]">Store</span>
                </span>
              </Link>

              <nav
                className="hidden lg:flex items-center h-full gap-1"
                aria-label="Primary categories"
              >
                {TOP_CATEGORY_MENUS.map((menu) => {
                  const isOpen = activeMenuKey === menu.key;
                  const isCurrent =
                    pathname === menu.href ||
                    (menu.href !== '/deals' && pathname.startsWith(menu.href));
                  return (
                    <div
                      key={menu.key}
                      className="relative h-full flex items-center"
                      onMouseEnter={() => setActiveMenuKey(menu.key)}
                    >
                      <Link
                        href={menu.href}
                        prefetch
                        onFocus={() => setActiveMenuKey(menu.key)}
                        onClick={() => setActiveMenuKey(null)}
                        className={`relative h-full px-3 flex items-center text-[13px] font-bold uppercase tracking-[0.04em] whitespace-nowrap transition-colors ${
                          isOpen || isCurrent
                            ? 'text-[#EA580C]'
                            : 'text-[#282C3F] hover:text-[#EA580C]'
                        }`}
                      >
                        <span>{menu.label}</span>
                        {(isOpen || isCurrent) && (
                          <span className="absolute left-2 right-2 bottom-0 h-[3px] bg-[#EA580C]" />
                        )}
                      </Link>
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Desktop Center: Myntra-Style Crisp Grey #F5F5F6 Search Input */}
            <div className="hidden md:flex flex-1 max-w-[460px] items-center">
              <div ref={searchBoxRef} className="relative flex-1">
                <form
                  onSubmit={handleInlineSearchSubmit}
                  className="flex items-center h-10 rounded-[4px] bg-[#F5F5F6] border border-transparent focus-within:bg-white focus-within:border-[#D4D5D9] transition-colors"
                >
                  <button
                    type="submit"
                    aria-label="Submit search"
                    className="w-10 h-10 flex items-center justify-center text-[#696E79] hover:text-[#282C3F] shrink-0 cursor-pointer"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <input
                    type="text"
                    inputMode="search"
                    suppressHydrationWarning
                    value={inlineQuery}
                    onFocus={() => {
                      setSearchFocused(true);
                      setActiveMenuKey(null);
                    }}
                    onChange={(e) => {
                      setInlineQuery(e.target.value);
                      setSearchFocused(true);
                    }}
                    placeholder={SEARCH_HINTS[hintIdx]}
                    aria-label="Search for products, brands and more"
                    className="flex-1 h-full pr-3 bg-transparent focus:outline-none text-[13px] text-[#282C3F] placeholder-[#696E79]"
                  />
                </form>

                <AnimatePresence>
                  {searchFocused && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.14 }}
                      className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#EDEBED] shadow-[0_16px_40px_rgba(40,44,63,0.14)] overflow-hidden z-50"
                    >
                      <div className="px-4 py-2 bg-[#F5F5F6] border-b border-[#EDEBED] flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#535766]">
                        <span>{inlineQuery.trim() ? 'Matching Items' : 'Trending Searches'}</span>
                        <Link
                          href={
                            inlineQuery.trim()
                              ? `/search?q=${encodeURIComponent(inlineQuery.trim())}`
                              : '/shop'
                          }
                          onClick={() => setSearchFocused(false)}
                          className="text-[#EA580C] hover:underline"
                        >
                          See All →
                        </Link>
                      </div>
                      <div className="divide-y divide-[#F5F5F6] max-h-80 overflow-y-auto">
                        {inlineResults.length === 0 ? (
                          <p className="p-4 text-xs text-[#535766] text-center">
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
                                className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F5F5F6] transition-colors"
                              >
                                <div className="w-10 h-11 rounded overflow-hidden bg-[#F5F5F6] shrink-0">
                                  <ProductVisual
                                    product={item}
                                    zoomOnHover={false}
                                    className="w-full h-full"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-[13px] font-bold text-[#282C3F] truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-[11px] text-[#535766] truncate">
                                    {item.category} · {item.subcategory}
                                  </p>
                                </div>
                                <span className="text-[13px] font-bold text-[#282C3F] tabular-nums shrink-0">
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

            {/* Desktop Right: Myntra-Style Vertical Icon + Label Actions */}
            <div className="hidden md:flex items-center gap-5 shrink-0">
              <Link
                href="/notifications"
                prefetch
                aria-label={`Notifications (${unreadNotificationCount} unread)`}
                className="relative flex flex-col items-center justify-center gap-0.5 text-[#282C3F] hover:text-[#EA580C] transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="text-[11px] font-bold leading-none">Alerts</span>
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 right-0 min-w-[15px] h-3.5 px-1 rounded-full bg-[#EA580C] text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadNotificationCount}
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                prefetch
                aria-label="Profile"
                title={customerSession ? customerSession.name : 'Profile'}
                className="flex flex-col items-center justify-center gap-0.5 text-[#282C3F] hover:text-[#EA580C] transition-colors"
              >
                <User className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="text-[11px] font-bold leading-none">Profile</span>
              </Link>

              <Link
                href="/wishlist"
                prefetch
                aria-label={`Wishlist (${wishlistCount} saved)`}
                className="relative flex flex-col items-center justify-center gap-0.5 text-[#282C3F] hover:text-[#EA580C] transition-colors"
              >
                <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="text-[11px] font-bold leading-none">Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 right-0.5 min-w-[15px] h-3.5 px-1 rounded-full bg-[#282C3F] text-white text-[9px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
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
                className="relative flex flex-col items-center justify-center gap-0.5 text-[#282C3F] hover:text-[#EA580C] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="text-[11px] font-bold leading-none">Bag</span>
                {cartCalculation.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#EA580C] text-white text-[9.5px] font-bold flex items-center justify-center">
                    {cartCalculation.itemCount}
                  </span>
                )}
              </motion.button>
            </div>
          </div>

          {/* Myntra-Style Multi-Column Zebra Mega-Dropdown */}
          <AnimatePresence>
            {activeMenu && (
              <motion.div
                key={activeMenu.key}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                role="region"
                aria-label={`${activeMenu.label} menu`}
                className="hidden lg:block absolute left-0 right-0 top-full z-50 pointer-events-none"
              >
                <div className="max-w-[1140px] mx-auto px-6 pointer-events-auto">
                  <div className="bg-white border border-t-0 border-[#EDEBED] shadow-[0_24px_48px_-12px_rgba(40,44,63,0.18)] grid grid-cols-12">
                    <div
                      className={`col-span-9 grid ${
                        activeMenu.columns.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                      }`}
                    >
                      {activeMenu.columns.map((column, colIdx) => (
                        <div
                          key={colIdx}
                          className={`p-5 space-y-4 ${
                            colIdx % 2 === 1 ? 'bg-[#FBFBFB]' : 'bg-white'
                          } border-r border-[#F5F5F6]`}
                        >
                          {column.map((group) => (
                            <div key={group.heading}>
                              <p className="text-[13px] font-bold text-[#EA580C] mb-1.5">
                                {group.heading}
                              </p>
                              <ul className="space-y-1">
                                {group.links.map((link) => (
                                  <li key={`${group.heading}-${link.label}`}>
                                    <Link
                                      href={link.href}
                                      onClick={() => setActiveMenuKey(null)}
                                      className="block py-0.5 text-[13px] text-[#282C3F] hover:font-bold hover:text-[#282C3F] transition-colors"
                                    >
                                      {link.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>

                    <div className="col-span-3 p-5 bg-[#F5F5F6]/70 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#535766] mb-2">
                          Quick Links
                        </p>
                        <ul className="space-y-1.5 text-[13px] font-semibold text-[#282C3F]">
                          <li>
                            <Link href="/new-arrivals" onClick={() => setActiveMenuKey(null)} className="hover:text-[#EA580C]">
                              New Arrivals
                            </Link>
                          </li>
                          <li>
                            <Link href="/flash-sales" onClick={() => setActiveMenuKey(null)} className="text-[#EA580C] hover:underline">
                              Flash Drops
                            </Link>
                          </li>
                          <li>
                            <Link href="/brands" onClick={() => setActiveMenuKey(null)} className="hover:text-[#EA580C]">
                              Verified Brands
                            </Link>
                          </li>
                          <li>
                            <Link href="/categories" onClick={() => setActiveMenuKey(null)} className="hover:text-[#EA580C]">
                              All Categories
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <Link
                        href={activeMenu.href}
                        onClick={() => setActiveMenuKey(null)}
                        className="inline-flex items-center justify-between px-3.5 py-2.5 bg-white border border-[#EDEBED] hover:border-[#EA580C] text-[12px] font-bold text-[#282C3F] transition-colors"
                      >
                        <span>Shop All {activeMenu.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Clean Mobile Navigation Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="lg:hidden bg-white border-t border-[#EDEBED] overflow-hidden shadow-xl"
              >
                <div className="px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-lg bg-[#F5F5F6] text-xs font-bold text-[#282C3F]">
                      All Products
                    </Link>
                    <Link href="/flash-sales" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-lg bg-[#FFF7ED] text-xs font-bold text-[#EA580C]">
                      Flash Drops
                    </Link>
                    <Link href="/deals" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-lg bg-[#F5F5F6] text-xs font-bold text-[#282C3F]">
                      Deals &amp; Coupons
                    </Link>
                    <Link href="/studio" onClick={() => setMobileMenuOpen(false)} className="p-3 rounded-lg bg-[#282C3F] text-white text-xs font-bold">
                      Seller Studio
                    </Link>
                  </div>

                  <PWAInstallButton
                    variant="mobile-menu"
                    onActionComplete={() => setMobileMenuOpen(false)}
                  />

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#535766] mb-2">
                      Departments
                    </p>
                    <div className="grid grid-cols-1 divide-y divide-[#F5F5F6]">
                      {store.departments.map((dept) => (
                        <Link
                          key={dept.slug}
                          href={`/category/${dept.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center justify-between py-2.5 px-1 text-[13px] font-semibold text-[#282C3F]"
                        >
                          <span>{dept.name}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#EDEBED] grid grid-cols-3 gap-2 text-xs font-semibold text-[#282C3F]">
                    <Link href="/orders" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-md border border-[#EDEBED]">
                      Orders
                    </Link>
                    <Link href="/wishlist" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-md border border-[#EDEBED]">
                      Wishlist
                    </Link>
                    <Link href="/support" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center rounded-md border border-[#EDEBED]">
                      Help
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Mobile Compact Delivery + Quick Category Strip */}
      <div
        ref={mobilePinRef}
        className="md:hidden relative bg-white border-b border-[#EDEBED] px-3 py-1.5 flex items-center justify-between gap-2 z-30"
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
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#282C3F] cursor-pointer shrink-0"
        >
          <MapPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
          <span className="text-[#535766]">Deliver to</span>
          <span className="font-mono font-bold text-[#282C3F]">{deliveryPin}</span>
          <ChevronDown className="w-3 h-3 text-[#535766]" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar text-[11px] font-bold uppercase tracking-wide text-[#282C3F]">
          <Link href="/category/mens-fashion" className="shrink-0 hover:text-[#EA580C]">Men</Link>
          <Link href="/category/womens-fashion" className="shrink-0 hover:text-[#EA580C]">Women</Link>
          <Link href="/category/footwear-carry" className="shrink-0 hover:text-[#EA580C]">Footwear</Link>
          <Link href="/deals" className="shrink-0 text-[#EA580C]">Deals</Link>
        </div>

        <AnimatePresence>
          {pinPopoverOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden absolute left-3 top-full mt-1.5 w-[min(92vw,19rem)] bg-white border border-[#EDEBED] rounded-xl shadow-2xl p-3.5 z-50"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#282C3F]">Set Delivery PIN</p>
                <button
                  type="button"
                  onClick={() => setPinPopoverOpen(false)}
                  aria-label="Close delivery location"
                  className="w-6 h-6 rounded-full flex items-center justify-center text-[#535766] hover:bg-[#F5F5F6] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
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
                  className="flex-1 h-9 px-3 rounded-md bg-white border border-[#D4D5D9] font-mono text-xs text-[#282C3F] focus:outline-none focus:border-[#EA580C]"
                />
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-md bg-[#EA580C] text-white text-xs font-bold hover:bg-[#C2410C] cursor-pointer"
                >
                  Apply
                </button>
              </form>
              {pinError && <p className="text-[11px] text-[#E11D48] mt-1.5">{pinError}</p>}
              <div className="mt-2.5 pt-2.5 border-t border-[#EDEBED] grid grid-cols-2 gap-1.5">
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
                        ? 'bg-[#FFF7ED] border-[#EA580C] text-[#EA580C] font-bold'
                        : 'bg-white border-[#EDEBED] text-[#282C3F]'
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
