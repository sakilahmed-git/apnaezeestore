'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { INITIAL_STORE_STATE } from '../data/seed';
import { loadPersistedState, savePersistedState } from '../lib/storage';
import { calculateCart, evaluateOfferForSubtotal, formatINR } from '../lib/pricing';
import { removeAddressFromBook, upsertAddressBook } from '../lib/addresses';
import type {
  BrandApplication,
  Bundle,
  CartItem,
  CustomerProfile,
  EmployeeAccount,
  Order,
  PaymentMethod,
  ProductCategory,
  ReturnRequest,
  ShippingAddress,
  ShippingSpeed,
  StorePersistedState,
  SupportTicket,
} from '../types/store';

export interface StaffAuthStatus {
  envConfigured: boolean;
  claimed: boolean;
}

export interface CustomerSessionInfo {
  id: string;
  name: string;
  email: string;
}

interface PlaceOrderRequest {
  address: ShippingAddress;
  paymentMethod: PaymentMethod;
  shippingSpeed: ShippingSpeed;
  giftNote?: string;
}

interface PlaceOrderResponse {
  ok: boolean;
  error?: string;
  order?: Order;
  requiresOnlineVerification?: boolean;
  gatewayMode?: 'sandbox' | 'live_webhook';
}

interface StudioMutateResponse {
  ok: boolean;
  error?: string;
}

export interface ToastPayload {
  id: number;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  actionLabel?: string;
  actionType?: 'open_bag' | 'view_addresses';
  tone?: 'success' | 'info';
}

interface StoreContextValue {
  store: StorePersistedState;
  hydrated: boolean;
  isServerSyncing: boolean;
  toastMessage: string | null;
  toastPayload: ToastPayload | null;
  showToast: (
    msg: string,
    opts?: Omit<ToastPayload, 'id' | 'title' | 'subtitle'> & { subtitle?: string }
  ) => void;
  dismissToast: () => void;

  // Drawer & modal UI states
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isPartnerModalOpen: boolean;
  setIsPartnerModalOpen: (open: boolean) => void;
  quickViewProductId: string | null;
  setQuickViewProductId: (productId: string | null) => void;
  shippingSpeed: ShippingSpeed;
  setShippingSpeed: (speed: ShippingSpeed) => void;

  // Computed cart metrics & live UI signals
  cartCalculation: ReturnType<typeof calculateCart>;
  unreadNotificationCount: number;
  wishlistCount: number;
  bagPulseKey: number;
  deliveryPin: string;
  deliveryEtaLabel: string;
  setDeliveryPin: (pin: string) => { ok: boolean; etaLabel: string; error?: string };
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  // Customer shopping actions
  addToBag: (productId: string, variantId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeCartItem: (productId: string, variantId: string) => void;
  clearBag: () => void;
  addBundleToBag: (bundle: Bundle) => void;
  applyPromo: (code: string | null) => { ok: boolean; message: string };
  toggleWishlist: (productId: string) => void;
  recordRecentlyViewed: (productId: string) => void;
  repeatOrder: (orderId: string) => boolean;

  // Profile & Address Book
  updateCustomerProfile: (patch: Partial<CustomerProfile>) => Promise<void>;
  saveAddress: (address: ShippingAddress) => Promise<ShippingAddress>;
  deleteAddress: (addressId: string) => Promise<void>;
  setDefaultAddress: (addressId: string) => Promise<void>;
  markNotificationRead: (id?: string, markAll?: boolean) => Promise<void>;

  // Authoritative Server Workflows
  placeOrder: (req: PlaceOrderRequest) => Promise<PlaceOrderResponse>;
  verifyOrCancelPayment: (
    orderId: string,
    outcome: 'verify' | 'cancel',
    gatewayFields?: {
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    }
  ) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  submitReturnRequest: (input: {
    orderId: string;
    customerEmail?: string;
    reason: string;
    resolution: 'Refund' | 'Exchange';
    selectedVariantIds?: string[];
  }) => Promise<{ ok: boolean; returnRequest?: ReturnRequest; error?: string }>;
  submitSupportTicket: (input: {
    customerName: string;
    customerEmail: string;
    orderId?: string;
    topic: SupportTicket['topic'];
    subject: string;
    message: string;
  }) => Promise<{ ok: boolean; ticket?: SupportTicket; error?: string }>;
  submitBrandApplication: (input: {
    brandName: string;
    contactName: string;
    contactEmail: string;
    contactPhone?: string;
    websiteUrl?: string;
    categoryFocus: ProductCategory;
    catalogSize: number;
    pitch: string;
    gstin?: string;
  }) => Promise<{ ok: boolean; application?: BrandApplication; error?: string }>;

  // In-memory Auth (zero tokens in browser storage)
  customerSession: CustomerSessionInfo | null;
  customerAuthLoading: boolean;
  customerAuth: (
    action: 'login' | 'register',
    payload: { name?: string; email: string; password: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  logoutCustomer: () => void;

  staffAuthStatus: StaffAuthStatus;
  staffEmployee: EmployeeAccount | null;
  staffAuthenticated: boolean;
  setupStaffPasscode: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  loginStaff: (passcode: string, employeeId?: string) => Promise<{ ok: boolean; error?: string }>;
  switchStaffOperator: (employeeId: string) => Promise<{ ok: boolean; error?: string }>;
  logoutStaff: () => void;
  studioMutate: (action: string, payload?: Record<string, unknown>) => Promise<StudioMutateResponse>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<StorePersistedState>(INITIAL_STORE_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isServerSyncing, setIsServerSyncing] = useState(true);

  // Ephemeral in-memory auth tokens ONLY (never written to localStorage/sessionStorage)
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [customerSession, setCustomerSession] = useState<CustomerSessionInfo | null>(null);
  const [customerAuthLoading, setCustomerAuthLoading] = useState(false);

  const [staffToken, setStaffToken] = useState<string | null>(null);
  const [staffEmployee, setStaffEmployee] = useState<EmployeeAccount | null>(null);
  const [staffAuthStatus, setStaffAuthStatus] = useState<StaffAuthStatus>({
    envConfigured: false,
    claimed: false,
  });

  // UI Drawers & Live Micro-Interaction Signals
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [shippingSpeed, setShippingSpeed] = useState<ShippingSpeed>('standard');
  const [bagPulseKey, setBagPulseKey] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Overshirt',
    'Headphones',
    'Sneakers',
    'Kurta',
    'Parfum',
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastPayload, setToastPayload] = useState<ToastPayload | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (
      msg: string,
      opts?: Omit<ToastPayload, 'id' | 'title' | 'subtitle'> & { subtitle?: string }
    ) => {
      setToastMessage(msg);
      setToastPayload({
        id: Date.now(),
        title: msg,
        subtitle: opts?.subtitle,
        imageUrl: opts?.imageUrl,
        actionLabel: opts?.actionLabel,
        actionType: opts?.actionType,
        tone: opts?.tone ?? 'success',
      });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setToastMessage(null);
        setToastPayload(null);
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback(() => {
    setToastMessage(null);
    setToastPayload(null);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  // Hydrate client local state & sync with authoritative server store on mount
  useEffect(() => {
    const local = loadPersistedState(INITIAL_STORE_STATE);
    setStore(local);
    try {
      const savedSearches = window.localStorage.getItem('aez_recent_searches_v1');
      if (savedSearches) {
        const parsed = JSON.parse(savedSearches) as unknown;
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.filter((s): s is string => typeof s === 'string').slice(0, 8));
        }
      }
    } catch {
      // Ignore storage read issues
    }
    setHydrated(true);

    let cancelled = false;
    fetch('/api/store', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: { store?: StorePersistedState; staffAuth?: StaffAuthStatus }) => {
        if (cancelled) return;
        if (data.staffAuth) {
          setStaffAuthStatus(data.staffAuth);
        }
        if (data.store) {
          // Merge local cart & customer wishlist/recentlyViewed if local had unsynced items
          setStore((prev) => {
            const mergedCart = prev.cart.length > 0 ? prev.cart : data.store!.cart;
            const mergedPromo = prev.appliedPromoCode ?? data.store!.appliedPromoCode;
            return {
              ...data.store!,
              cart: mergedCart,
              appliedPromoCode: mergedPromo,
              customerProfile: {
                ...data.store!.customerProfile,
                wishlistProductIds:
                  prev.customerProfile.wishlistProductIds.length > 0
                    ? prev.customerProfile.wishlistProductIds
                    : data.store!.customerProfile.wishlistProductIds,
                recentlyViewedIds:
                  prev.customerProfile.recentlyViewedIds.length > 0
                    ? prev.customerProfile.recentlyViewedIds
                    : data.store!.customerProfile.recentlyViewedIds,
              },
            };
          });
        }
      })
      .catch(() => {
        // Keep hydrated local state gracefully if offline
      })
      .finally(() => {
        if (!cancelled) {
          setIsServerSyncing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Persist locally after hydration
  useEffect(() => {
    if (!hydrated) return;
    savePersistedState(store);
  }, [store, hydrated]);

  // Global keyboard shortcuts (Cmd/Ctrl+K -> Search)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const syncBagToServer = useCallback((cart: CartItem[], appliedPromoCode: string | null) => {
    fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync_customer_bag', cart, appliedPromoCode }),
    }).catch(() => {});
  }, []);

  const syncProfileToServer = useCallback((profile: CustomerProfile) => {
    fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync_customer_profile', customerProfile: profile }),
    }).catch(() => {});
  }, []);

  const addToBag = useCallback(
    (productId: string, variantId: string, quantity = 1, openDrawer = false) => {
      let addedName = '';
      let addedVariant = '';
      let addedImage = '';
      setStore((prev) => {
        const product = prev.products.find((p) => p.id === productId && p.active);
        const variant = product?.variants.find((v) => v.id === variantId);
        if (!product || !variant || variant.stock <= 0) {
          return prev;
        }
        addedName = product.name;
        addedVariant = variant.label;
        addedImage = product.imageUrl ?? product.galleryImages?.[0] ?? '';
        const existing = prev.cart.find(
          (i) => i.productId === productId && i.variantId === variantId
        );
        const nextQty = Math.min(variant.stock, (existing?.quantity ?? 0) + Math.max(1, quantity));
        const nextCart = existing
          ? prev.cart.map((i) =>
              i.productId === productId && i.variantId === variantId
                ? { ...i, quantity: nextQty }
                : i
            )
          : [...prev.cart, { productId, variantId, quantity: nextQty }];
        syncBagToServer(nextCart, prev.appliedPromoCode);
        return { ...prev, cart: nextCart };
      });
      if (addedName) {
        setBagPulseKey((k) => k + 1);
        showToast(addedName, {
          subtitle: addedVariant ? `Added to Bag · ${addedVariant}` : 'Added to Bag',
          imageUrl: addedImage || undefined,
          actionLabel: 'View Bag',
          actionType: 'open_bag',
          tone: 'success',
        });
      }
      if (openDrawer) {
        setIsBagOpen(true);
      }
    },
    [showToast, syncBagToServer]
  );

  const updateCartQty = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      setStore((prev) => {
        const product = prev.products.find((p) => p.id === productId);
        const variant = product?.variants.find((v) => v.id === variantId);
        const maxStock = variant?.stock ?? 99;
        const nextCart =
          quantity <= 0
            ? prev.cart.filter((i) => !(i.productId === productId && i.variantId === variantId))
            : prev.cart.map((i) =>
                i.productId === productId && i.variantId === variantId
                  ? { ...i, quantity: Math.min(maxStock, quantity) }
                  : i
              );
        syncBagToServer(nextCart, prev.appliedPromoCode);
        return { ...prev, cart: nextCart };
      });
    },
    [syncBagToServer]
  );

  const removeCartItem = useCallback(
    (productId: string, variantId: string) => {
      setStore((prev) => {
        const nextCart = prev.cart.filter(
          (i) => !(i.productId === productId && i.variantId === variantId)
        );
        syncBagToServer(nextCart, prev.appliedPromoCode);
        return { ...prev, cart: nextCart };
      });
    },
    [syncBagToServer]
  );

  const clearBag = useCallback(() => {
    setStore((prev) => {
      syncBagToServer([], null);
      return { ...prev, cart: [], appliedPromoCode: null };
    });
  }, [syncBagToServer]);

  const addBundleToBag = useCallback(
    (bundle: Bundle) => {
      setStore((prev) => {
        let nextCart = [...prev.cart];
        for (const item of bundle.items) {
          const product = prev.products.find((p) => p.id === item.productId && p.active);
          const variant = product?.variants.find((v) => v.id === item.variantId);
          if (!product || !variant || variant.stock <= 0) continue;
          const idx = nextCart.findIndex(
            (c) => c.productId === item.productId && c.variantId === item.variantId
          );
          if (idx >= 0) {
            nextCart[idx] = {
              ...nextCart[idx],
              quantity: Math.min(variant.stock, nextCart[idx].quantity + item.quantity),
            };
          } else {
            nextCart.push({
              productId: item.productId,
              variantId: item.variantId,
              quantity: Math.min(variant.stock, item.quantity),
            });
          }
        }
        syncBagToServer(nextCart, prev.appliedPromoCode);
        return { ...prev, cart: nextCart };
      });
      setBagPulseKey((k) => k + 1);
      showToast(`${bundle.title} added with ${bundle.discountPercent}% bundle savings`);
      setIsBagOpen(true);
    },
    [showToast, syncBagToServer]
  );

  const applyPromo = useCallback(
    (code: string | null): { ok: boolean; message: string } => {
      if (!code || !code.trim()) {
        setStore((prev) => {
          syncBagToServer(prev.cart, null);
          return { ...prev, appliedPromoCode: null };
        });
        return { ok: true, message: 'Promo code removed.' };
      }

      const calc = calculateCart(
        store.cart,
        store.products,
        store.offers,
        null,
        undefined,
        store.campaigns,
        store.bundles,
        store.rewardTiers,
        store.shippingConfig,
        shippingSpeed,
        store.customerProfile.preferredPaymentMethod,
        store.paymentConfig
      );
      const afterBundles = Math.max(0, calc.subtotal - calc.bundleDiscountAmount);
      const evaluation = evaluateOfferForSubtotal(
        code,
        afterBundles,
        store.offers,
        new Date().toISOString()
      );
      if (evaluation.error || !evaluation.offer) {
        return { ok: false, message: evaluation.error ?? 'Unable to apply code.' };
      }
      setStore((prev) => {
        syncBagToServer(prev.cart, evaluation.offer!.code);
        return { ...prev, appliedPromoCode: evaluation.offer!.code };
      });
      const msg = `${evaluation.offer.code} applied — saving ${formatINR(evaluation.discountAmount)}`;
      showToast(msg);
      return { ok: true, message: msg };
    },
    [shippingSpeed, showToast, store, syncBagToServer]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      let added = false;
      setStore((prev) => {
        const exists = prev.customerProfile.wishlistProductIds.includes(productId);
        added = !exists;
        const nextIds = exists
          ? prev.customerProfile.wishlistProductIds.filter((id) => id !== productId)
          : [productId, ...prev.customerProfile.wishlistProductIds];
        const nextProfile = { ...prev.customerProfile, wishlistProductIds: nextIds };
        syncProfileToServer(nextProfile);
        return { ...prev, customerProfile: nextProfile };
      });
      showToast(added ? 'Saved to your Wishlist' : 'Removed from Wishlist');
    },
    [showToast, syncProfileToServer]
  );

  const recordRecentlyViewed = useCallback(
    (productId: string) => {
      setStore((prev) => {
        if (prev.customerProfile.recentlyViewedIds[0] === productId) return prev;
        const nextIds = [
          productId,
          ...prev.customerProfile.recentlyViewedIds.filter((id) => id !== productId),
        ].slice(0, 12);
        const nextProfile = { ...prev.customerProfile, recentlyViewedIds: nextIds };
        syncProfileToServer(nextProfile);
        return { ...prev, customerProfile: nextProfile };
      });
    },
    [syncProfileToServer]
  );

  const repeatOrder = useCallback(
    (orderId: string): boolean => {
      const order = store.orders.find((o) => o.id === orderId);
      if (!order) return false;
      let addedAny = false;
      setStore((prev) => {
        const nextCart = [...prev.cart];
        for (const item of order.items) {
          const product = prev.products.find((p) => p.id === item.productId && p.active);
          const variant = product?.variants.find((v) => v.id === item.variantId);
          if (!product || !variant || variant.stock <= 0) continue;
          addedAny = true;
          const idx = nextCart.findIndex(
            (c) => c.productId === item.productId && c.variantId === item.variantId
          );
          if (idx >= 0) {
            nextCart[idx] = {
              ...nextCart[idx],
              quantity: Math.min(variant.stock, nextCart[idx].quantity + item.quantity),
            };
          } else {
            nextCart.push({
              productId: item.productId,
              variantId: item.variantId,
              quantity: Math.min(variant.stock, item.quantity),
            });
          }
        }
        syncBagToServer(nextCart, prev.appliedPromoCode);
        return { ...prev, cart: nextCart };
      });
      if (addedAny) {
        showToast(`Items from ${orderId} added to your bag`);
        setIsBagOpen(true);
      } else {
        showToast('Items from that order are currently out of stock');
      }
      return addedAny;
    },
    [showToast, store.orders, syncBagToServer]
  );

  const updateCustomerProfile = useCallback(
    async (patch: Partial<CustomerProfile>) => {
      setStore((prev) => {
        const nextProfile = { ...prev.customerProfile, ...patch };
        syncProfileToServer(nextProfile);
        return { ...prev, customerProfile: nextProfile };
      });
      showToast('Profile updated');
    },
    [showToast, syncProfileToServer]
  );

  const saveAddress = useCallback(
    async (address: ShippingAddress): Promise<ShippingAddress> => {
      const resolvedId = address.id?.trim() || `addr-${Date.now()}`;
      const candidate: ShippingAddress = { ...address, id: resolvedId };
      let savedResult: ShippingAddress = candidate;
      setStore((prev) => {
        const updated = upsertAddressBook(prev.customerProfile.addresses, candidate);
        savedResult = updated.saved;
        const nextProfile: CustomerProfile = {
          ...prev.customerProfile,
          addresses: updated.addresses,
          defaultAddress: updated.defaultAddress,
        };
        syncProfileToServer(nextProfile);
        return { ...prev, customerProfile: nextProfile };
      });
      showToast('Delivery address saved');
      return savedResult;
    },
    [showToast, syncProfileToServer]
  );

  const deleteAddress = useCallback(
    async (addressId: string) => {
      setStore((prev) => {
        const updated = removeAddressFromBook(
          prev.customerProfile.addresses,
          addressId,
          prev.customerProfile.defaultAddress
        );
        const nextProfile: CustomerProfile = {
          ...prev.customerProfile,
          addresses: updated.addresses,
          defaultAddress: updated.defaultAddress,
        };
        syncProfileToServer(nextProfile);
        return { ...prev, customerProfile: nextProfile };
      });
      showToast('Address removed');
    },
    [showToast, syncProfileToServer]
  );

  const setDefaultAddress = useCallback(
    async (addressId: string) => {
      setStore((prev) => {
        const nextAddresses = prev.customerProfile.addresses.map((a) => ({
          ...a,
          isDefault: a.id === addressId,
        }));
        const selected = nextAddresses.find((a) => a.id === addressId);
        const nextProfile: CustomerProfile = {
          ...prev.customerProfile,
          addresses: nextAddresses,
          defaultAddress: selected ?? prev.customerProfile.defaultAddress,
        };
        syncProfileToServer(nextProfile);
        return { ...prev, customerProfile: nextProfile };
      });
      showToast('Default delivery address updated');
    },
    [showToast, syncProfileToServer]
  );

  const markNotificationRead = useCallback(async (id?: string, markAll = false) => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        markAll || (id && n.id === id) ? { ...n, read: true } : n
      ),
    }));
    await fetch('/api/store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'mark_notifications_read',
        readNotificationId: id,
        markAllRead: markAll,
      }),
    }).catch(() => {});
  }, []);

  const placeOrder = useCallback(
    async (req: PlaceOrderRequest): Promise<PlaceOrderResponse> => {
      try {
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cart: store.cart,
            promoCode: store.appliedPromoCode,
            address: req.address,
            paymentMethod: req.paymentMethod,
            shippingSpeed: req.shippingSpeed,
            giftNote: req.giftNote,
          }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          order?: Order;
          requiresOnlineVerification?: boolean;
          gatewayMode?: 'sandbox' | 'live_webhook';
          store?: StorePersistedState;
        };
        if (!data.ok || !data.order) {
          return { ok: false, error: data.error ?? 'Checkout failed.' };
        }
        if (data.store) {
          savePersistedState(data.store);
          setStore(data.store);
        }
        return {
          ok: true,
          order: data.order,
          requiresOnlineVerification: data.requiresOnlineVerification,
          gatewayMode: data.gatewayMode,
        };
      } catch {
        return { ok: false, error: 'Network error while placing order.' };
      }
    },
    [store.appliedPromoCode, store.cart]
  );

  const verifyOrCancelPayment = useCallback(
    async (
      orderId: string,
      outcome: 'verify' | 'cancel',
      gatewayFields?: {
        razorpayOrderId?: string;
        razorpayPaymentId?: string;
        razorpaySignature?: string;
      }
    ) => {
      try {
        const res = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, outcome, ...gatewayFields }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          order?: Order;
          store?: StorePersistedState;
        };
        if (!data.ok) {
          return { ok: false, error: data.error ?? 'Payment verification failed.' };
        }
        if (data.store) {
          savePersistedState(data.store);
          setStore(data.store);
        }
        showToast(
          outcome === 'verify'
            ? `Payment verified — order ${orderId} confirmed`
            : `Payment cancelled — items released`
        );
        return { ok: true, order: data.order };
      } catch {
        return { ok: false, error: 'Unable to reach payment verification endpoint.' };
      }
    },
    [showToast]
  );

  const submitReturnRequest = useCallback(
    async (input: {
      orderId: string;
      customerEmail?: string;
      reason: string;
      resolution: 'Refund' | 'Exchange';
      selectedVariantIds?: string[];
    }) => {
      try {
        const res = await fetch('/api/returns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          returnRequest?: ReturnRequest;
          store?: StorePersistedState;
        };
        if (!data.ok) return { ok: false, error: data.error ?? 'Unable to submit return.' };
        if (data.store) setStore(data.store);
        showToast(`Return ${data.returnRequest?.id} logged`);
        return { ok: true, returnRequest: data.returnRequest };
      } catch {
        return { ok: false, error: 'Network error submitting return.' };
      }
    },
    [showToast]
  );

  const submitSupportTicket = useCallback(
    async (input: {
      customerName: string;
      customerEmail: string;
      orderId?: string;
      topic: SupportTicket['topic'];
      subject: string;
      message: string;
    }) => {
      try {
        const res = await fetch('/api/support', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          ticket?: SupportTicket;
          store?: StorePersistedState;
        };
        if (!data.ok) return { ok: false, error: data.error ?? 'Unable to create ticket.' };
        if (data.store) setStore(data.store);
        showToast(`Support ticket ${data.ticket?.id} created`);
        return { ok: true, ticket: data.ticket };
      } catch {
        return { ok: false, error: 'Network error creating ticket.' };
      }
    },
    [showToast]
  );

  const submitBrandApplication = useCallback(
    async (input: {
      brandName: string;
      contactName: string;
      contactEmail: string;
      contactPhone?: string;
      websiteUrl?: string;
      categoryFocus: ProductCategory;
      catalogSize: number;
      pitch: string;
      gstin?: string;
    }) => {
      try {
        const res = await fetch('/api/partners', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          application?: BrandApplication;
          store?: StorePersistedState;
        };
        if (!data.ok) return { ok: false, error: data.error ?? 'Submission failed.' };
        if (data.store) setStore(data.store);
        showToast('Partner brand application sent to Studio');
        return { ok: true, application: data.application };
      } catch {
        return { ok: false, error: 'Network error submitting partner application.' };
      }
    },
    [showToast]
  );

  const customerAuth = useCallback(
    async (
      action: 'login' | 'register',
      payload: { name?: string; email: string; password: string }
    ) => {
      setCustomerAuthLoading(true);
      try {
        const res = await fetch('/api/auth/customer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, ...payload }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          token?: string;
          customer?: CustomerSessionInfo;
          store?: StorePersistedState;
        };
        if (!data.ok || !data.token || !data.customer) {
          return { ok: false, error: data.error ?? 'Authentication failed.' };
        }
        setCustomerToken(data.token);
        setCustomerSession(data.customer);
        if (data.store) {
          setStore((prev) => ({
            ...data.store!,
            cart: prev.cart.length > 0 ? prev.cart : data.store!.cart,
          }));
        }
        showToast(`Signed in as ${data.customer.name}`);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error during customer authentication.' };
      } finally {
        setCustomerAuthLoading(false);
      }
    },
    [showToast]
  );

  const logoutCustomer = useCallback(() => {
    setCustomerToken(null);
    setCustomerSession(null);
    showToast('Signed out of customer session');
  }, [showToast]);

  const setupStaffPasscode = useCallback(
    async (passcode: string) => {
      try {
        const res = await fetch('/api/auth/staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'setup_passcode', passcode }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          token?: string;
          employee?: EmployeeAccount;
          staffAuth?: StaffAuthStatus;
        };
        if (!data.ok || !data.token || !data.employee) {
          return { ok: false, error: data.error ?? 'Could not configure Studio passcode.' };
        }
        setStaffToken(data.token);
        setStaffEmployee(data.employee);
        if (data.staffAuth) setStaffAuthStatus(data.staffAuth);
        showToast(`Studio initialized — signed in as ${data.employee.name}`);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error configuring Studio passcode.' };
      }
    },
    [showToast]
  );

  const loginStaff = useCallback(
    async (passcode: string, employeeId?: string) => {
      try {
        const res = await fetch('/api/auth/staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', passcode, employeeId }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          token?: string;
          employee?: EmployeeAccount;
          store?: StorePersistedState;
        };
        if (!data.ok || !data.token || !data.employee) {
          return { ok: false, error: data.error ?? 'Invalid passcode.' };
        }
        setStaffToken(data.token);
        setStaffEmployee(data.employee);
        if (data.store) setStore(data.store);
        showToast(`Studio unlocked as ${data.employee.name}`);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error unlocking Studio.' };
      }
    },
    [showToast]
  );

  const switchStaffOperator = useCallback(
    async (employeeId: string) => {
      if (!staffToken) return { ok: false, error: 'Authenticate in Studio first.' };
      try {
        const res = await fetch('/api/auth/staff', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${staffToken}`,
          },
          body: JSON.stringify({ action: 'switch_operator', employeeId }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          token?: string;
          employee?: EmployeeAccount;
          store?: StorePersistedState;
        };
        if (!data.ok || !data.token || !data.employee) {
          return { ok: false, error: data.error ?? 'Unable to switch operator.' };
        }
        setStaffToken(data.token);
        setStaffEmployee(data.employee);
        if (data.store) setStore(data.store);
        showToast(`Switched operator to ${data.employee.name}`);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error switching operator.' };
      }
    },
    [showToast, staffToken]
  );

  const logoutStaff = useCallback(() => {
    setStaffToken(null);
    setStaffEmployee(null);
    showToast('Signed out of Store Studio');
  }, [showToast]);

  const studioMutate = useCallback(
    async (action: string, payload: Record<string, unknown> = {}): Promise<StudioMutateResponse> => {
      if (!staffToken) {
        return { ok: false, error: 'Staff authentication required.' };
      }
      try {
        const res = await fetch('/api/studio/mutate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${staffToken}`,
          },
          body: JSON.stringify({ action, payload }),
        });
        const data = (await res.json()) as {
          ok: boolean;
          error?: string;
          store?: StorePersistedState;
        };
        if (!data.ok) {
          showToast(data.error ?? 'Action denied');
          return { ok: false, error: data.error ?? 'Action denied' };
        }
        if (data.store) {
          setStore(data.store);
          const refreshedActor = data.store.employees.find((e) => e.id === staffEmployee?.id);
          if (refreshedActor) setStaffEmployee(refreshedActor);
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error performing Studio action.' };
      }
    },
    [showToast, staffEmployee?.id, staffToken]
  );

  const cartCalculation = useMemo(
    () =>
      calculateCart(
        store.cart,
        store.products,
        store.offers,
        store.appliedPromoCode,
        undefined,
        store.campaigns,
        store.bundles,
        store.rewardTiers,
        store.shippingConfig,
        shippingSpeed,
        store.customerProfile.preferredPaymentMethod,
        store.paymentConfig
      ),
    [
      shippingSpeed,
      store.appliedPromoCode,
      store.bundles,
      store.campaigns,
      store.cart,
      store.customerProfile.preferredPaymentMethod,
      store.offers,
      store.paymentConfig,
      store.products,
      store.rewardTiers,
      store.shippingConfig,
    ]
  );

  const unreadNotificationCount = useMemo(
    () => store.notifications.filter((n) => !n.read).length,
    [store.notifications]
  );

  const wishlistCount = store.customerProfile.wishlistProductIds.length;

  const deliveryPin = store.customerProfile.defaultAddress.postalCode || '400050';
  const deliveryEtaLabel = useMemo(() => {
    return 'Delivery in 3–5 days';
  }, []);

  const setDeliveryPin = useCallback(
    (pin: string) => {
      const cleaned = pin.replace(/\D/g, '');
      if (cleaned.length !== 6) {
        return {
          ok: false,
          etaLabel: deliveryEtaLabel,
          error: 'Enter a valid 6-digit Indian PIN code.',
        };
      }
      const nextEta = 'Delivery in 3–5 days';
      setStore((prev) => {
        const updatedDefault = {
          ...prev.customerProfile.defaultAddress,
          postalCode: cleaned,
        };
        const updatedAddresses = prev.customerProfile.addresses.map((a) =>
          a.isDefault ? { ...a, postalCode: cleaned } : a
        );
        const nextProfile = {
          ...prev.customerProfile,
          defaultAddress: updatedDefault,
          addresses: updatedAddresses,
        };
        syncProfileToServer(nextProfile);
        return { ...prev, customerProfile: nextProfile };
      });
      showToast(`Delivery PIN updated to ${cleaned} · ${nextEta}`);
      return { ok: true, etaLabel: nextEta };
    },
    [deliveryEtaLabel, showToast, syncProfileToServer]
  );

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      try {
        window.localStorage.setItem('aez_recent_searches_v1', JSON.stringify(next));
      } catch {
        // Ignore storage write issues
      }
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    try {
      window.localStorage.setItem('aez_recent_searches_v1', JSON.stringify([]));
    } catch {
      // Ignore storage write issues
    }
  }, []);

  // Keep customerToken ref clean so TypeScript knows it's tracked in context
  void customerToken;

  const value: StoreContextValue = {
    store,
    hydrated,
    isServerSyncing,
    toastMessage,
    toastPayload,
    showToast,
    dismissToast,
    isBagOpen,
    setIsBagOpen,
    isSearchOpen,
    setIsSearchOpen,
    isPartnerModalOpen,
    setIsPartnerModalOpen,
    quickViewProductId,
    setQuickViewProductId,
    shippingSpeed,
    setShippingSpeed,
    cartCalculation,
    unreadNotificationCount,
    wishlistCount,
    bagPulseKey,
    deliveryPin,
    deliveryEtaLabel,
    setDeliveryPin,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    addToBag,
    updateCartQty,
    removeCartItem,
    clearBag,
    addBundleToBag,
    applyPromo,
    toggleWishlist,
    recordRecentlyViewed,
    repeatOrder,
    updateCustomerProfile,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    markNotificationRead,
    placeOrder,
    verifyOrCancelPayment,
    submitReturnRequest,
    submitSupportTicket,
    submitBrandApplication,
    customerSession,
    customerAuthLoading,
    customerAuth,
    logoutCustomer,
    staffAuthStatus,
    staffEmployee,
    staffAuthenticated: Boolean(staffToken && staffEmployee),
    setupStaffPasscode,
    loginStaff,
    switchStaffOperator,
    logoutStaff,
    studioMutate,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
