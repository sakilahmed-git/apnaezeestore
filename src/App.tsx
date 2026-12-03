'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { INITIAL_STORE_STATE } from './data/seed';
import { executeOrderPlacement } from './lib/orders';
import { calculateCart } from './lib/pricing';
import { loadPersistedState, savePersistedState } from './lib/storage';
import type {
  ApplicationStatus,
  Brand,
  BrandApplication,
  Bundle,
  Campaign,
  ChannelId,
  CustomerProfile,
  EmployeeAccount,
  Offer,
  Order,
  OrderStatus,
  PaymentMethod,
  Permission,
  Product,
  ShippingAddress,
  StockMovement,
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
import { CustomerAccountDrawer } from './components/storefront/CustomerAccountDrawer';
import { BrandPartnerModal } from './components/storefront/BrandPartnerModal';
import { StoreStudio } from './components/admin/StoreStudio';

export default function App() {
  const [store, setStore] = useState<StorePersistedState>(INITIAL_STORE_STATE);
  const [hydrated, setHydrated] = useState(false);

  const [mode, setMode] = useState<'storefront' | 'studio'>('storefront');
  const [activeTarget, setActiveTarget] = useState<AppSectionTarget>('collection');
  const [inspectConfig, setInspectConfig] = useState<{
    product: Product;
    initialVariantId?: string;
  } | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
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
      store.employees.find((e) => e.id === store.activeEmployeeId) ?? store.employees[0],
    [store.employees, store.activeEmployeeId]
  );

  const bagSummary = useMemo(
    () =>
      calculateCart(
        store.cart,
        store.products,
        store.offers,
        store.appliedPromoCode,
        undefined,
        store.campaigns,
        store.bundles,
        store.rewardTiers
      ),
    [
      store.cart,
      store.products,
      store.offers,
      store.appliedPromoCode,
      store.campaigns,
      store.bundles,
      store.rewardTiers,
    ]
  );

  const activeCampaign = useMemo(
    () => store.campaigns.find((c) => c.published) ?? null,
    [store.campaigns]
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
    if (target === 'account') {
      setIsAccountOpen(true);
      return;
    }
    if (target === 'studio') {
      setMode('studio');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return;
    }

    setMode('storefront');
    if (target === 'collection') scrollToElement('collection');
    if (target === 'offers') scrollToElement('offers');
    if (target === 'track') scrollToElement('track-order');
  };

  // Wishlist & Customer Profile Handlers
  const handleToggleWishlist = (productId: string) => {
    const product = store.products.find((p) => p.id === productId);
    const exists = store.customerProfile.wishlistProductIds.includes(productId);
    setStore((prev) => ({
      ...prev,
      customerProfile: {
        ...prev.customerProfile,
        wishlistProductIds: exists
          ? prev.customerProfile.wishlistProductIds.filter((id) => id !== productId)
          : [...prev.customerProfile.wishlistProductIds, productId],
      },
    }));
    if (product) {
      showFeedback(
        exists ? `Removed ${product.name} from saved` : `Saved ${product.name} to account`
      );
    }
  };

  const handleUpdateCustomerProfile = (profile: CustomerProfile) => {
    setStore((prev) => ({ ...prev, customerProfile: profile }));
    showFeedback('Saved customer profile');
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

  const handleQuickAdd = (product: Product, variantId?: string) => {
    const selected =
      (variantId
        ? product.variants.find((v) => v.id === variantId && v.stock > 0)
        : undefined) ?? product.variants.find((v) => v.stock > 0);
    if (!selected) return;
    handleAddToBag(product.id, selected.id, 1);
  };

  const handleAddBundleToBag = (bundle: Bundle) => {
    setStore((prev) => {
      let nextCart = [...prev.cart];
      for (const req of bundle.items) {
        const product = prev.products.find((p) => p.id === req.productId && p.active);
        const variant =
          product?.variants.find((v) => v.id === req.variantId) ?? product?.variants[0];
        if (!product || !variant || variant.stock <= 0) continue;

        const existing = nextCart.find(
          (i) => i.productId === product.id && i.variantId === variant.id
        );
        if (existing) {
          nextCart = nextCart.map((i) =>
            i.productId === product.id && i.variantId === variant.id
              ? { ...i, quantity: Math.min(variant.stock, i.quantity + req.quantity) }
              : i
          );
        } else {
          nextCart.push({
            productId: product.id,
            variantId: variant.id,
            quantity: Math.min(variant.stock, req.quantity),
          });
        }
      }
      return { ...prev, cart: nextCart };
    });
    showFeedback(`Added ${bundle.title} to bag (${bundle.discountPercent}% bundle savings)`);
    setIsBagOpen(true);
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
      campaigns: store.campaigns,
      bundles: store.bundles,
      rewardTiers: store.rewardTiers,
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
      campaigns: result.updatedCampaigns,
      stockMovements: [...result.stockMovements, ...prev.stockMovements],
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
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Return Requested',
              returnReason: reason,
              updatedAt: nowIso,
              events: [
                ...o.events,
                {
                  id: `evt-${Date.now()}`,
                  status: 'Return Requested',
                  note: reason,
                  actorName: 'Customer Portal',
                  createdAt: nowIso,
                },
              ],
            }
          : o
      ),
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowIso,
          actorName: 'Customer Portal',
          actorRole: 'customer',
          action: `Return requested for ${orderId}`,
          target: orderId,
        },
        ...prev.auditLog,
      ],
    }));
    showFeedback(`Return request submitted for ${orderId}`);
  };

  const handleSubmitBrandApplication = (application: BrandApplication) => {
    setStore((prev) => ({
      ...prev,
      brandApplications: [application, ...prev.brandApplications],
      auditLog: [
        {
          id: `aud-${Date.now()}`,
          timestamp: application.createdAt,
          actorName: application.contactName,
          actorRole: 'partner_applicant',
          action: `Submitted partner application for ${application.brandName}`,
          target: application.id,
        },
        ...prev.auditLog,
      ],
    }));
    showFeedback(`Partner application submitted for ${application.brandName}`);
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
    const primaryVariant = product.variants[0];
    const mov: StockMovement | null = primaryVariant
      ? {
          id: `mov-${Date.now()}`,
          productId: product.id,
          variantId: primaryVariant.id,
          sku: primaryVariant.sku,
          delta: primaryVariant.stock,
          reason: 'RECEIVED',
          note: `Initial catalog publish (${product.name})`,
          actorName: activeEmployee.name,
          createdAt: new Date().toISOString(),
        }
      : null;

    setStore((prev) => ({
      ...prev,
      products: [product, ...prev.products],
      stockMovements: mov ? [mov, ...prev.stockMovements] : prev.stockMovements,
      auditLog: logAudit(
        prev,
        `Published product ${product.name}`,
        primaryVariant?.sku ?? product.id
      ),
    }));
    showFeedback(`Published "${product.name}" to storefront`);
  };

  const handleUpdatePriceAndStock = (
    productId: string,
    variantId: string,
    newPrice: number,
    newStock: number
  ) => {
    const prod = store.products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    const stockDelta = variant ? newStock - variant.stock : 0;

    const movement: StockMovement | null =
      variant && stockDelta !== 0
        ? {
            id: `mov-${Date.now()}`,
            productId,
            variantId,
            sku: variant.sku,
            delta: stockDelta,
            reason: 'ADJUSTMENT',
            note: `Manual studio adjustment for ${prod?.name ?? productId}`,
            actorName: activeEmployee.name,
            createdAt: new Date().toISOString(),
          }
        : null;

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
      stockMovements: movement ? [movement, ...prev.stockMovements] : prev.stockMovements,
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

  const handleToggleCampaignPublished = (campaignId: string) => {
    setStore((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === campaignId ? { ...c, published: !c.published } : c
      ),
      auditLog: logAudit(prev, `Toggled campaign visibility`, campaignId),
    }));
  };

  const handleCreateCampaign = (campaign: Campaign) => {
    setStore((prev) => ({
      ...prev,
      campaigns: [campaign, ...prev.campaigns],
      auditLog: logAudit(prev, `Published campaign ${campaign.name}`, campaign.slug),
    }));
    showFeedback(`Campaign "${campaign.name}" is now live`);
  };

  const handleToggleBundleActive = (bundleId: string) => {
    setStore((prev) => ({
      ...prev,
      bundles: prev.bundles.map((b) => (b.id === bundleId ? { ...b, active: !b.active } : b)),
    }));
  };

  const handleToggleRewardTierActive = (tierId: string) => {
    setStore((prev) => ({
      ...prev,
      rewardTiers: prev.rewardTiers.map((t) =>
        t.id === tierId ? { ...t, active: !t.active } : t
      ),
    }));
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

  const handleReviewBrandApplication = (
    applicationId: string,
    decision: Extract<ApplicationStatus, 'APPROVED' | 'NEEDS_CHANGES' | 'REJECTED'>,
    reviewNote?: string
  ) => {
    const targetApp = store.brandApplications.find((a) => a.id === applicationId);
    if (!targetApp) return;
    const nowIso = new Date().toISOString();

    let newBrand: Brand | null = null;
    if (decision === 'APPROVED') {
      const slug = targetApp.brandName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const alreadyExists = store.brands.some((b) => b.slug === slug);
      if (!alreadyExists) {
        newBrand = {
          id: `brand-${Date.now()}`,
          slug,
          name: targetApp.brandName,
          tagline: `${targetApp.categoryFocus} studio · ${targetApp.catalogSize} curated releases`,
          story: targetApp.pitch,
          tier: 'PARTNER',
          status: 'ACTIVE',
          origin: 'Curated Partner Studio',
          commissionBps: 1500,
          contactEmail: targetApp.contactEmail,
          createdAt: nowIso,
        };
      }
    }

    setStore((prev) => ({
      ...prev,
      brands: newBrand ? [...prev.brands, newBrand] : prev.brands,
      brandApplications: prev.brandApplications.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              status: decision,
              reviewNote,
              reviewedByName: activeEmployee.name,
              reviewedAt: nowIso,
            }
          : a
      ),
      auditLog: logAudit(
        prev,
        `Reviewed brand application ${targetApp.brandName}: ${decision}`,
        applicationId
      ),
    }));

    showFeedback(
      decision === 'APPROVED'
        ? `Approved & activated partner brand ${targetApp.brandName}`
        : `Updated application for ${targetApp.brandName} (${decision})`
    );
  };

  const handleToggleBrandStatus = (brandId: string) => {
    setStore((prev) => ({
      ...prev,
      brands: prev.brands.map((b) =>
        b.id === brandId
          ? { ...b, status: b.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }
          : b
      ),
    }));
  };

  const handleAdvanceOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: nextStatus,
              updatedAt: nowIso,
              events: [
                ...o.events,
                {
                  id: `evt-${Date.now()}`,
                  status: nextStatus,
                  note: `Stage updated to ${nextStatus}`,
                  actorName: activeEmployee.name,
                  createdAt: nowIso,
                },
              ],
            }
          : o
      ),
      auditLog: logAudit(prev, `Updated order ${orderId} to ${nextStatus}`, orderId),
    }));
    showFeedback(`Order ${orderId} marked ${nextStatus}`);
  };

  const handleIssueRefund = (orderId: string) => {
    const nowIso = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Refunded',
              updatedAt: nowIso,
              events: [
                ...o.events,
                {
                  id: `evt-${Date.now()}`,
                  status: 'Refunded',
                  note: 'Refund approved and issued',
                  actorName: activeEmployee.name,
                  createdAt: nowIso,
                },
              ],
            }
          : o
      ),
      auditLog: logAudit(prev, `Processed refund for ${orderId}`, orderId),
    }));
    showFeedback(`Refund issued for ${orderId}`);
  };

  const handleRestockProduct = (
    productId: string,
    variantId: string,
    supplierId: string,
    units: number
  ) => {
    const product = store.products.find((p) => p.id === productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    const supplier = store.suppliers.find((s) => s.id === supplierId);
    if (!product || !variant || !supplier) return;

    const movement: StockMovement = {
      id: `mov-${Date.now()}`,
      productId,
      variantId,
      sku: variant.sku,
      delta: units,
      reason: 'RECEIVED',
      note: `Replenished from ${supplier.name}`,
      actorName: activeEmployee.name,
      createdAt: new Date().toISOString(),
    };

    setStore((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, stock: v.stock + units } : v
              ),
            }
          : p
      ),
      stockMovements: [movement, ...prev.stockMovements],
      suppliers: prev.suppliers.map((s) =>
        s.id === supplierId
          ? { ...s, activeOrdersCount: s.activeOrdersCount + 1 }
          : s
      ),
      auditLog: logAudit(
        prev,
        `Restocked +${units} units of ${product.name} (${variant.label}) via ${supplier.name}`,
        variant.sku
      ),
    }));
    showFeedback(`+${units} units added to ${product.name} (${variant.label})`);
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

  const activeBrandsCount = store.brands.filter((b) => b.status === 'ACTIVE').length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FBFBF9] text-[#111111] pb-[70px] md:pb-0">
        <TopBar
          activeMode={mode}
          activeTarget={activeTarget}
          bagCount={bagSummary.itemCount}
          wishlistCount={store.customerProfile.wishlistProductIds.length}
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
                onInspectProduct={(product) => setInspectConfig({ product })}
                activeOffersCount={
                  store.offers.filter((o) => o.active).length +
                  store.bundles.filter((b) => b.active).length
                }
                activeCampaign={activeCampaign}
                activeBrandsCount={activeBrandsCount}
                products={store.products}
              />

              <CatalogSection
                products={store.products}
                brands={store.brands}
                campaigns={store.campaigns}
                wishlistProductIds={store.customerProfile.wishlistProductIds}
                onInspectProduct={(product, variantId) =>
                  setInspectConfig({ product, initialVariantId: variantId })
                }
                onQuickAdd={handleQuickAdd}
                onToggleWishlist={handleToggleWishlist}
              />

              <OffersAndCraftSection
                offers={store.offers}
                bundles={store.bundles}
                products={store.products}
                brands={store.brands}
                appliedPromoCode={store.appliedPromoCode}
                onApplyOfferCode={(code) => {
                  handleApplyPromoCode(code);
                  setIsBagOpen(true);
                }}
                onAddBundleToBag={handleAddBundleToBag}
                onOpenPartnerModal={() => setIsPartnerModalOpen(true)}
              />

              <OrderTrackerSection
                orders={store.orders}
                highlightedOrderId={highlightedOrderId}
                onRequestReturn={handleRequestReturn}
              />
            </>
          ) : (
            <StoreStudio
              brands={store.brands}
              brandApplications={store.brandApplications}
              products={store.products}
              campaigns={store.campaigns}
              bundles={store.bundles}
              rewardTiers={store.rewardTiers}
              offers={store.offers}
              orders={store.orders}
              stockMovements={store.stockMovements}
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
              onToggleCampaignPublished={handleToggleCampaignPublished}
              onCreateCampaign={handleCreateCampaign}
              onToggleBundleActive={handleToggleBundleActive}
              onToggleRewardTierActive={handleToggleRewardTierActive}
              onCreateOffer={handleCreateOffer}
              onToggleOfferActive={handleToggleOfferActive}
              onDeleteOffer={handleDeleteOffer}
              onReviewBrandApplication={handleReviewBrandApplication}
              onToggleBrandStatus={handleToggleBrandStatus}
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

        {/* Light Editorial Footer */}
        <footer className="mt-12 border-t border-[#E6E4DD] bg-white">
          <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#71717A]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-serif text-base font-semibold text-[#111111]">
                ApnaEzeeStore
              </span>
              <span aria-hidden="true">·</span>
              <span>Curated Design Objects &amp; Multi-Brand Commerce Platform</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleNavigateSection('collection')}
                className="hover:text-[#111111] cursor-pointer transition-colors"
              >
                Collection
              </button>
              <button
                type="button"
                onClick={() => handleNavigateSection('offers')}
                className="hover:text-[#111111] cursor-pointer transition-colors"
              >
                Sets &amp; Offers
              </button>
              <button
                type="button"
                onClick={() => handleNavigateSection('track')}
                className="hover:text-[#111111] cursor-pointer transition-colors"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={() => setIsPartnerModalOpen(true)}
                className="hover:text-[#111111] cursor-pointer transition-colors"
              >
                Partner With Us
              </button>
              <button
                type="button"
                onClick={() => handleNavigateSection('studio')}
                className="hover:text-[#111111] cursor-pointer transition-colors"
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
          wishlistCount={store.customerProfile.wishlistProductIds.length}
          onNavigateSection={handleNavigateSection}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenBag={() => setIsBagOpen(true)}
        />

        {/* Interactive Drawers & Overlays */}
        <ProductInspectDrawer
          product={inspectConfig?.product ?? null}
          initialVariantId={inspectConfig?.initialVariantId}
          brands={store.brands}
          campaigns={store.campaigns}
          isWishlisted={
            inspectConfig?.product
              ? store.customerProfile.wishlistProductIds.includes(inspectConfig.product.id)
              : false
          }
          onToggleWishlist={handleToggleWishlist}
          onClose={() => setInspectConfig(null)}
          onAddToBag={handleAddToBag}
        />

        <SearchOverlay
          isOpen={isSearchOpen}
          products={store.products}
          offers={store.offers}
          onClose={() => setIsSearchOpen(false)}
          onSelectProduct={(product) => setInspectConfig({ product })}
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
          campaigns={store.campaigns}
          bundles={store.bundles}
          rewardTiers={store.rewardTiers}
          appliedPromoCode={store.appliedPromoCode}
          defaultAddress={store.customerProfile.defaultAddress}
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

        <CustomerAccountDrawer
          isOpen={isAccountOpen}
          profile={store.customerProfile}
          products={store.products}
          orders={store.orders}
          onClose={() => setIsAccountOpen(false)}
          onUpdateProfile={handleUpdateCustomerProfile}
          onToggleWishlist={handleToggleWishlist}
          onQuickAdd={handleQuickAdd}
          onTrackOrder={(orderId) => {
            setHighlightedOrderId(orderId);
            handleNavigateSection('track');
          }}
        />

        <BrandPartnerModal
          isOpen={isPartnerModalOpen}
          onClose={() => setIsPartnerModalOpen(false)}
          onSubmitApplication={handleSubmitBrandApplication}
        />

        {/* Accessible Feedback Toast */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-[72px] sm:top-auto sm:bottom-6 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 z-[60] px-4 py-2.5 rounded-full bg-[#111111] text-white text-xs font-medium shadow-lg pointer-events-none whitespace-nowrap"
          >
            {toastMessage}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
