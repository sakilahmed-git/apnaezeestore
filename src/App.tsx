'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { INITIAL_STORE_STATE } from './data/seed';
import { executeOrderPlacement } from './lib/orders';
import { calculateCart } from './lib/pricing';
import { loadPersistedState, savePersistedState } from './lib/storage';
import type {
  ChannelId,
  EmployeeAccount,
  Offer,
  Order,
  OrderStatus,
  PaymentMethod,
  Permission,
  Product,
  ShippingAddress,
  StorePersistedState,
} from './types/store';
import { TopBar, type AppSectionTarget } from './components/storefront/TopBar';
import { MobileThumbBar } from './components/storefront/MobileThumbBar';
import { StorefrontHero } from './components/storefront/StorefrontHero';
import { CatalogSection } from './components/storefront/CatalogSection';
import { OffersAndCraftSection } from './components/storefront/OffersAndCraftSection';
import { OrderTrackerSection } from './components/storefront/OrderTrackerSection';
import { ProductInspectDrawer } from './components/storefront/ProductInspectDrawer';
import { SearchOverlay } from './components/storefront/SearchOverlay';
import { BagCheckoutDrawer } from './components/storefront/BagCheckoutDrawer';
import { StoreStudio } from './components/admin/StoreStudio';

export default function App() {
  const [store, setStore] = useState<StorePersistedState>(INITIAL_STORE_STATE);
  const [hydrated, setHydrated] = useState(false);

  const [mode, setMode] = useState<'storefront' | 'studio'>('storefront');
  const [activeTarget, setActiveTarget] = useState<AppSectionTarget>('collection');
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // SSR-safe hydration from localStorage
  useEffect(() => {
    const loaded = loadPersistedState(INITIAL_STORE_STATE);
    setStore(loaded);
    setHydrated(true);
  }, []);

  // Persist state on changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    savePersistedState(store);
  }, [store, hydrated]);

  // Global Cmd/Ctrl+K search shortcut
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  // Auto-dismiss transient feedback toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeEmployee = useMemo(
    () =>
      store.employees.find((e) => e.id === store.activeEmployeeId) ??
      store.employees[0],
    [store.employees, store.activeEmployeeId]
  );

  const bagSummary = useMemo(
    () =>
      calculateCart(
        store.cart,
        store.products,
        store.offers,
        store.appliedPromoCode
      ),
    [store.cart, store.products, store.offers, store.appliedPromoCode]
  );

  const showFeedback = (msg: string) => {
    setToastMessage(msg);
  };

  const scrollToElement = (elementId: string) => {
    if (typeof window === 'undefined') return;
    window.setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const handleNavigateSection = (target: AppSectionTarget) => {
    setActiveTarget(target);
    if (target === 'studio') {
      setMode('studio');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    setMode('storefront');
    if (target === 'collection') scrollToElement('collection');
    if (target === 'offers') scrollToElement('offers');
    if (target === 'track') scrollToElement('track-order');
  };

  // Cart & Checkout Handlers
  const handleAddToBag = (productId: string, variantId: string, quantity: number) => {
    const product = store.products.find((p) => p.id === productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant || variant.stock <= 0) return;

    setStore((prev) => {
      const existing = prev.cart.find(
        (item) => item.productId === productId && item.variantId === variantId
      );
      const nextCart = existing
        ? prev.cart.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? {
                  ...item,
                  quantity: Math.min(variant.stock, item.quantity + quantity),
                }
              : item
          )
        : [
            ...prev.cart,
            {
              productId,
              variantId,
              quantity: Math.min(variant.stock, quantity),
            },
          ];
      return { ...prev, cart: nextCart };
    });

    showFeedback(`Added ${product.name} to bag`);
  };

  const handleQuickAdd = (product: Product) => {
    const firstAvailable = product.variants.find((v) => v.stock > 0);
    if (!firstAvailable) return;
    handleAddToBag(product.id, firstAvailable.id, 1);
  };

  const handleUpdateCartQuantity = (
    productId: string,
    variantId: string,
    quantity: number
  ) => {
    setStore((prev) => {
      if (quantity <= 0) {
        return {
          ...prev,
          cart: prev.cart.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        };
      }
      return {
        ...prev,
        cart: prev.cart.map((i) =>
          i.productId === productId && i.variantId === variantId
            ? { ...i, quantity }
            : i
        ),
      };
    });
  };

  const handleRemoveCartItem = (productId: string, variantId: string) => {
    setStore((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (i) => !(i.productId === productId && i.variantId === variantId)
      ),
    }));
  };

  const handleApplyPromoCode = (code: string | null) => {
    setStore((prev) => ({ ...prev, appliedPromoCode: code }));
    if (code) {
      showFeedback(`Promo code ${code} applied`);
    }
  };

  const handlePlaceOrder = (
    address: ShippingAddress,
    paymentMethod: PaymentMethod
  ): { ok: true; order: Order } | { ok: false; error: string } => {
    const result = executeOrderPlacement({
      cart: store.cart,
      products: store.products,
      offers: store.offers,
      promoCode: store.appliedPromoCode,
      address,
      paymentMethod,
      existingOrdersCount: store.orders.length,
      nowIso: new Date().toISOString(),
    });

    if (!result.ok) {
      return result;
    }

    setStore((prev) => ({
      ...prev,
      products: result.updatedProducts,
      offers: result.updatedOffers,
      orders: [result.order, ...prev.orders],
      cart: [],
      appliedPromoCode: null,
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          timestamp: result.order.createdAt,
          actorName: result.order.customerName,
          actorRole: 'customer',
          action: `Placed ${result.order.paymentMethod} order ${result.order.id}`,
          target: result.order.id,
        },
        ...prev.auditLog,
      ],
    }));

    setHighlightedOrderId(result.order.id);
    return { ok: true, order: result.order };
  };

  const handleRequestReturn = (orderId: string, reason: string) => {
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Return Requested',
              returnReason: reason,
              updatedAt: new Date().toISOString(),
            }
          : o
      ),
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName: 'Customer Portal',
          actorRole: 'support_specialist',
          action: `Return requested for ${orderId}`,
          target: orderId,
        },
        ...prev.auditLog,
      ],
    }));
    showFeedback(`Return request submitted for ${orderId}`);
  };

  // Studio Admin Handlers
  const logAudit = (
    prev: StorePersistedState,
    action: string,
    target: string
  ): StorePersistedState['auditLog'] => [
    {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorName: activeEmployee.name,
      actorRole: activeEmployee.role,
      action,
      target,
    },
    ...prev.auditLog,
  ];

  const handleCreateProduct = (product: Product) => {
    setStore((prev) => ({
      ...prev,
      products: [product, ...prev.products],
      auditLog: logAudit(prev, `Published product ${product.name}`, product.variants[0]?.sku ?? product.id),
    }));
    showFeedback(`Published "${product.name}" to storefront`);
  };

  const handleUpdatePriceAndStock = (
    productId: string,
    variantId: string,
    newPrice: number,
    newStock: number
  ) => {
    setStore((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              price: newPrice,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, stock: newStock } : v
              ),
            }
          : p
      ),
    }));
  };

  const handleToggleProductActive = (productId: string) => {
    setStore((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, active: !p.active } : p
      ),
    }));
  };

  const handleDeleteProduct = (productId: string) => {
    setStore((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
      auditLog: logAudit(prev, 'Archived product from catalog', productId),
    }));
    showFeedback('Product archived');
  };

  const handleCreateOffer = (offer: Offer) => {
    setStore((prev) => ({
      ...prev,
      offers: [offer, ...prev.offers],
      auditLog: logAudit(prev, `Launched promo ${offer.code}`, offer.code),
    }));
    showFeedback(`Promo code ${offer.code} is now live`);
  };

  const handleToggleOfferActive = (offerId: string) => {
    setStore((prev) => ({
      ...prev,
      offers: prev.offers.map((o) =>
        o.id === offerId ? { ...o, active: !o.active } : o
      ),
    }));
  };

  const handleDeleteOffer = (offerId: string) => {
    setStore((prev) => ({
      ...prev,
      offers: prev.offers.filter((o) => o.id !== offerId),
    }));
  };

  const handleAdvanceOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: nextStatus, updatedAt: new Date().toISOString() }
          : o
      ),
      auditLog: logAudit(prev, `Updated order ${orderId} to ${nextStatus}`, orderId),
    }));
    showFeedback(`Order ${orderId} marked ${nextStatus}`);
  };

  const handleIssueRefund = (orderId: string) => {
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: 'Refunded', updatedAt: new Date().toISOString() }
          : o
      ),
      auditLog: logAudit(prev, `Processed refund for ${orderId}`, orderId),
    }));
    showFeedback(`Refund issued for ${orderId}`);
  };

  const handleRestockProduct = (
    productId: string,
    supplierId: string,
    units: number
  ) => {
    const product = store.products.find((p) => p.id === productId);
    const supplier = store.suppliers.find((s) => s.id === supplierId);
    if (!product || !supplier) return;

    setStore((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v, idx) =>
                idx === 0 ? { ...v, stock: v.stock + units } : v
              ),
            }
          : p
      ),
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId
          ? { ...s, activeOrdersCount: s.activeOrdersCount + 1 }
          : s
      ),
      auditLog: logAudit(
        prev,
        `Restocked +${units} units of ${product.name} via ${supplier.name}`,
        product.variants[0]?.sku ?? product.id
      ),
    }));
    showFeedback(`+${units} units added to ${product.name}`);
  };

  const handleToggleChannel = (channelId: ChannelId) => {
    setStore((prev) => ({
      ...prev,
      channels: prev.channels.map((ch) =>
        ch.id === channelId
          ? { ...ch, enabled: !ch.enabled, lastSyncedAt: new Date().toISOString() }
          : ch
      ),
      auditLog: logAudit(prev, `Toggled channel ${channelId}`, channelId),
    }));
  };

  const handleCreateEmployee = (employee: EmployeeAccount) => {
    setStore((prev) => ({
      ...prev,
      employees: [...prev.employees, employee],
      auditLog: logAudit(prev, `Created employee account ${employee.name}`, employee.email),
    }));
    showFeedback(`Created account for ${employee.name}`);
  };

  const handleToggleEmployeeActive = (employeeId: string) => {
    setStore((prev) => ({
      ...prev,
      employees: prev.employees.map((emp) =>
        emp.id === employeeId ? { ...emp, active: !emp.active } : emp
      ),
    }));
  };

  const handleToggleEmployeePermission = (
    employeeId: string,
    permission: Permission
  ) => {
    setStore((prev) => ({
      ...prev,
      employees: prev.employees.map((emp) => {
        if (emp.id !== employeeId) return emp;
        const exists = emp.permissions.includes(permission);
        return {
          ...emp,
          permissions: exists
            ? emp.permissions.filter((p) => p !== permission)
            : [...emp.permissions, permission],
        };
      }),
    }));
  };

  const handleSwitchOperator = (employeeId: string) => {
    const target = store.employees.find((e) => e.id === employeeId);
    if (!target) return;
    setStore((prev) => ({ ...prev, activeEmployeeId: employeeId }));
    showFeedback(`Switched operator to ${target.name}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F3] text-[#111110] pb-[72px] md:pb-0">
      <TopBar
        activeMode={mode}
        bagCount={bagSummary.itemCount}
        onNavigateSection={handleNavigateSection}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenBag={() => setIsBagOpen(true)}
      />

      <main className="flex-1">
        {mode === 'storefront' ? (
          <>
            <StorefrontHero
              onExploreCollection={() => handleNavigateSection('collection')}
              onViewOffers={() => handleNavigateSection('offers')}
              activeOffersCount={store.offers.filter((o) => o.active).length}
            />

            <CatalogSection
              products={store.products}
              onInspectProduct={(product) => setInspectedProduct(product)}
              onQuickAdd={handleQuickAdd}
            />

            <OffersAndCraftSection
              offers={store.offers}
              appliedPromoCode={store.appliedPromoCode}
              onApplyOfferCode={(code) => {
                handleApplyPromoCode(code);
                setIsBagOpen(true);
              }}
            />

            <OrderTrackerSection
              orders={store.orders}
              highlightedOrderId={highlightedOrderId}
              onRequestReturn={handleRequestReturn}
            />
          </>
        ) : (
          <StoreStudio
            products={store.products}
            offers={store.offers}
            orders={store.orders}
            employees={store.employees}
            suppliers={store.suppliers}
            channels={store.channels}
            auditLog={store.auditLog}
            activeEmployee={activeEmployee}
            onExitStudio={() => handleNavigateSection('collection')}
            onSwitchOperator={handleSwitchOperator}
            onCreateProduct={handleCreateProduct}
            onUpdatePriceAndStock={handleUpdatePriceAndStock}
            onToggleProductActive={handleToggleProductActive}
            onDeleteProduct={handleDeleteProduct}
            onCreateOffer={handleCreateOffer}
            onToggleOfferActive={handleToggleOfferActive}
            onDeleteOffer={handleDeleteOffer}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onIssueRefund={handleIssueRefund}
            onRestockProduct={handleRestockProduct}
            onToggleChannel={handleToggleChannel}
            onCreateEmployee={handleCreateEmployee}
            onToggleEmployeeActive={handleToggleEmployeeActive}
            onToggleEmployeePermission={handleToggleEmployeePermission}
          />
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="mt-12 border-t border-[#E3E3DE] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6E6D68]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-sm font-semibold text-[#111110]">
              ApnaEzeeStore
            </span>
            <span aria-hidden="true">·</span>
            <span>Architectural Objects &amp; Direct Commerce Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigateSection('collection')}
              className="hover:text-[#111110] cursor-pointer"
            >
              Collection
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('offers')}
              className="hover:text-[#111110] cursor-pointer"
            >
              Offers
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('track')}
              className="hover:text-[#111110] cursor-pointer"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('studio')}
              className="hover:text-[#111110] cursor-pointer"
            >
              Store Studio
            </button>
            <span>© {new Date().getFullYear()} ApnaEzeeStore</span>
          </div>
        </div>
      </footer>

      {/* Mobile Thumb Navigation */}
      <MobileThumbBar
        activeMode={mode}
        activeTarget={activeTarget}
        bagCount={bagSummary.itemCount}
        onNavigateSection={handleNavigateSection}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenBag={() => setIsBagOpen(true)}
      />

      {/* Interactive Drawers & Overlays */}
      <ProductInspectDrawer
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        products={store.products}
        offers={store.offers}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={(product) => setInspectedProduct(product)}
        onApplyOfferCode={(code) => {
          handleApplyPromoCode(code);
          setIsBagOpen(true);
        }}
      />

      <BagCheckoutDrawer
        isOpen={isBagOpen}
        cart={store.cart}
        products={store.products}
        offers={store.offers}
        appliedPromoCode={store.appliedPromoCode}
        onClose={() => setIsBagOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onApplyPromoCode={handleApplyPromoCode}
        onPlaceOrder={handlePlaceOrder}
        onTrackNewOrder={(orderId) => {
          setHighlightedOrderId(orderId);
          handleNavigateSection('track');
        }}
      />

      {/* Accessible Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[74px] md:bottom-6 right-4 md:right-6 z-50 px-4 py-2.5 rounded-xl bg-[#111110] text-white text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
