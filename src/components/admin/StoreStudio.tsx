'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  Award,
  Box,
  CalendarClock,
  Factory,
  KeyRound,
  LayoutTemplate,
  LogOut,
  MessageSquareHeart,
  Settings,
  Shield,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { computeStoreMetrics } from '../../lib/orders';
import { formatINR } from '../../lib/pricing';
import {
  canAccessStudioTab,
  hasPermission,
  ROLE_LABELS,
  type StudioTabId,
} from '../../lib/permissions';
import { CatalogManager } from './CatalogManager';
import { ContentCmsManager } from './ContentCmsManager';
import { CampaignsOffersManager } from './CampaignsOffersManager';
import { BrandsManager } from './BrandsManager';
import { OrdersManager } from './OrdersManager';
import { CustomersServiceManager } from './CustomersServiceManager';
import { SettingsConfigManager } from './SettingsConfigManager';
import { TeamRbacManager } from './TeamRbacManager';

export function StoreStudio() {
  const {
    store,
    staffAuthStatus,
    staffEmployee,
    staffAuthenticated,
    setupStaffPasscode,
    loginStaff,
    switchStaffOperator,
    logoutStaff,
    studioMutate,
    showToast,
  } = useStore();

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [selectedLoginEmpId, setSelectedLoginEmpId] = useState(
    store.employees[0]?.id ?? 'emp-owner'
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [restockTargetKey, setRestockTargetKey] = useState(() => {
    const p = store.products[0];
    const v = p?.variants[0];
    return p && v ? `${p.id}::${v.id}` : '';
  });
  const [restockSupplier, setRestockSupplier] = useState(
    store.suppliers[0]?.name ?? 'Primary Guild'
  );
  const [restockQty, setRestockQty] = useState('15');

  const availableTabs: Array<{
    id: StudioTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Analytics', icon: Activity },
    { id: 'catalog', label: 'Catalog & Stock', icon: Box },
    { id: 'content', label: 'Homepage CMS', icon: LayoutTemplate },
    { id: 'campaigns', label: 'Campaigns & Promos', icon: CalendarClock },
    { id: 'brands', label: 'Brands & Sellers', icon: Award },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Returns & Support', icon: MessageSquareHeart },
    { id: 'settings', label: 'Payments & Shipping', icon: Settings },
    { id: 'suppliers', label: 'Suppliers', icon: Factory },
    { id: 'team', label: 'Team & RBAC', icon: Users },
  ];

  const [activeTab, setActiveTab] = useState<StudioTabId>('overview');

  const metrics = useMemo(
    () =>
      computeStoreMetrics(
        store.orders,
        store.products,
        store.brands,
        store.brandApplications,
        store.supportTickets,
        store.returns
      ),
    [
      store.brandApplications,
      store.brands,
      store.orders,
      store.products,
      store.returns,
      store.supportTickets,
    ]
  );

  // Unauthenticated Staff Gate (First-Run Setup or Passcode Login)
  if (!staffAuthenticated || !staffEmployee) {
    const needsSetup = !staffAuthStatus.envConfigured && !staffAuthStatus.claimed;

    const handleSetup = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      if (passcodeInput.length < 6) {
        setAuthError('Studio passcode must be at least 6 characters.');
        return;
      }
      if (passcodeInput !== confirmPasscodeInput) {
        setAuthError('Passcodes do not match.');
        return;
      }
      setAuthSubmitting(true);
      const res = await setupStaffPasscode(passcodeInput);
      setAuthSubmitting(false);
      if (!res.ok) setAuthError(res.error ?? 'Setup failed.');
    };

    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      setAuthSubmitting(true);
      const res = await loginStaff(passcodeInput, selectedLoginEmpId);
      setAuthSubmitting(false);
      if (!res.ok) setAuthError(res.error ?? 'Invalid passcode.');
    };

    return (
      <main className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-[460px] bg-white border border-[#E5E1D8] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D4ED8]">
                ApnaEzeeStore Operations
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#111113] mt-1">
                {needsSetup ? 'Initialize Store Studio' : 'Unlock Store Studio'}
              </h1>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#111113] text-white flex items-center justify-center">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>

          <p className="text-xs text-[#52525B] leading-relaxed">
            {needsSetup
              ? 'First-run workspace security: create a staff passcode (minimum 6 characters) stored as a salted scrypt hash on the server to unlock Store Studio.'
              : 'Enter the server-configured Studio passcode and select your staff role to open Store Studio.'}
          </p>

          {authError && (
            <p className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs font-medium text-[#BE123C]">
              {authError}
            </p>
          )}

          {needsSetup ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Create Studio Passcode
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Confirm Passcode
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPasscodeInput}
                  onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                  placeholder="Re-enter passcode"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="btn-sheen w-full h-11 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
              >
                {authSubmitting ? 'Initializing...' : 'Set Passcode & Open Studio'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Staff Member / Role
                </label>
                <select
                  value={selectedLoginEmpId}
                  onChange={(e) => setSelectedLoginEmpId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                >
                  {store.employees
                    .filter((e) => e.active)
                    .map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} — {ROLE_LABELS[emp.role]}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Studio Passcode
                </label>
                <input
                  type="password"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter Studio passcode"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="btn-sheen w-full h-11 rounded-full bg-[#111113] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{authSubmitting ? 'Verifying...' : 'Unlock Studio'}</span>
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-[#F3F1EC] text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#111113]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Storefront</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const allowedTabs = availableTabs.filter((t) => canAccessStudioTab(staffEmployee, t.id));
  const resolvedTab = allowedTabs.some((t) => t.id === activeTab)
    ? activeTab
    : allowedTabs[0]?.id ?? 'orders';

  const runMutation = async (
    action: string,
    payload: Record<string, unknown>,
    successMsg?: string
  ) => {
    const res = await studioMutate(action, payload);
    if (res.ok && successMsg) showToast(successMsg);
  };

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const [productId, variantId] = restockTargetKey.split('::');
    if (!productId || !variantId) return;
    runMutation(
      'restock_product',
      {
        productId,
        variantId,
        quantity: Math.max(1, Number(restockQty) || 10),
        supplierName: restockSupplier,
      },
      'Purchase order received & stock updated'
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] flex flex-col">
      {/* Studio Header */}
      <header className="sticky top-0 z-40 bg-[#111113] text-white border-b border-[#27272A]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Storefront</span>
            </Link>
            <div>
              <span className="font-display text-lg font-semibold">ApnaEzee Store Studio</span>
              <p className="text-[11px] text-[#A1A1AA]">
                {staffEmployee.name} · {ROLE_LABELS[staffEmployee.role]} (
                {staffEmployee.permissions.length} perms)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {hasPermission(staffEmployee, 'team:manage') && (
              <select
                aria-label="Switch staff operator"
                value={staffEmployee.id}
                onChange={(e) => switchStaffOperator(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[#27272A] border border-[#3F3F46] text-xs text-white hidden md:block"
              >
                {store.employees
                  .filter((e) => e.active)
                  .map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({ROLE_LABELS[emp.role]})
                    </option>
                  ))}
              </select>
            )}
            <button
              type="button"
              onClick={logoutStaff}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#3F3F46] hover:bg-white/10 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>
          </div>
        </div>

        {/* Horizontal 10-Module Tabs */}
        <div className="bg-white text-[#141416] border-b border-[#E5E1D8]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-0.5 overflow-x-auto">
            {allowedTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = resolvedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-3.5 text-[11.5px] font-semibold border-b-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#1D4ED8] text-[#1D4ED8]'
                      : 'border-transparent text-[#52525B] hover:text-[#111113]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {resolvedTab === 'overview' && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#111113]">
                Commercial Performance &amp; Operations Summary
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Live INR metrics computed across verified orders, active inventory, and open service queues.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                  Gross Revenue
                </p>
                <p className="font-mono text-2xl font-semibold text-[#111113] mt-1 tabular-nums">
                  {formatINR(metrics.grossRevenue)}
                </p>
                <p className="text-xs text-[#047857] mt-1">
                  Net {formatINR(metrics.netRevenue)}
                </p>
              </div>
              <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                  Orders &amp; AOV
                </p>
                <p className="font-mono text-2xl font-semibold text-[#111113] mt-1 tabular-nums">
                  {metrics.totalOrders} orders
                </p>
                <p className="text-xs text-[#52525B] mt-1 font-mono tabular-nums">
                  Avg {formatINR(metrics.averageOrderValue)}
                </p>
              </div>
              <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                  Fulfillment &amp; Stock
                </p>
                <p className="font-mono text-2xl font-semibold text-[#1D4ED8] mt-1 tabular-nums">
                  {metrics.pendingFulfillmentCount} active
                </p>
                <p className="text-xs text-[#C2410C] mt-1 font-mono tabular-nums">
                  {metrics.lowStockSkus} low-stock SKUs
                </p>
              </div>
              <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                  Service &amp; Brands
                </p>
                <p className="font-mono text-2xl font-semibold text-[#111113] mt-1 tabular-nums">
                  {metrics.activeBrandsCount} houses
                </p>
                <p className="text-xs text-[#52525B] mt-1">
                  {metrics.openTicketsCount} open tickets · {metrics.pendingReturnsCount} returns
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5">
              <h3 className="font-display text-lg font-semibold text-[#111113] mb-3">
                Recent Server Audit Log ({store.auditLog.length})
              </h3>
              <div className="divide-y divide-[#F3F1EC] text-xs">
                {store.auditLog.slice(0, 10).map((entry) => (
                  <div key={entry.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-semibold text-[#111113]">{entry.action}</span>{' '}
                      <span className="font-mono text-[11px] text-[#52525B]">({entry.target})</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#71717A]">
                      {entry.actorName} · {new Date(entry.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {resolvedTab === 'catalog' && (
          <CatalogManager
            products={store.products}
            brands={store.brands}
            departments={store.departments}
            stockMovements={store.stockMovements}
            activeEmployee={staffEmployee}
            onCreateProduct={(product) =>
              runMutation('create_product', { product }, 'Product published to catalog')
            }
            onUpdatePriceAndStock={(productId, variantId, newPrice, newStock) =>
              runMutation('update_price_stock', { productId, variantId, newPrice, newStock })
            }
            onToggleProductActive={(productId) =>
              runMutation('toggle_product_active', { productId })
            }
            onDeleteProduct={(productId) =>
              runMutation('delete_product', { productId }, 'Product removed')
            }
          />
        )}

        {resolvedTab === 'content' && (
          <ContentCmsManager
            homepage={store.homepage}
            collections={store.collections}
            products={store.products}
            activeEmployee={staffEmployee}
            onUpdateHomepage={(homepage) =>
              runMutation('update_homepage', { homepage }, 'Homepage CMS published')
            }
            onCreateCollection={(collection) =>
              runMutation('create_collection', { collection }, 'Editorial lookbook published')
            }
            onToggleCollection={(collectionId) =>
              runMutation('toggle_collection', { collectionId })
            }
          />
        )}

        {resolvedTab === 'campaigns' && (
          <CampaignsOffersManager
            campaigns={store.campaigns}
            bundles={store.bundles}
            rewardTiers={store.rewardTiers}
            offers={store.offers}
            products={store.products}
            activeEmployee={staffEmployee}
            onToggleCampaignPublished={(campaignId) =>
              runMutation('toggle_campaign', { campaignId })
            }
            onCreateCampaign={(campaign) =>
              runMutation('create_campaign', { campaign }, 'Campaign launched')
            }
            onToggleBundleActive={(bundleId) => runMutation('toggle_bundle', { bundleId })}
            onToggleRewardTierActive={(tierId) => runMutation('toggle_reward_tier', { tierId })}
            onCreateOffer={(offer) => runMutation('create_offer', { offer }, 'Promo launched')}
            onToggleOfferActive={(offerId) => runMutation('toggle_offer', { offerId })}
            onDeleteOffer={(offerId) =>
              runMutation('delete_offer', { offerId }, 'Promo code deleted')
            }
          />
        )}

        {resolvedTab === 'brands' && (
          <BrandsManager
            brands={store.brands}
            brandApplications={store.brandApplications}
            products={store.products}
            activeEmployee={staffEmployee}
            onReviewApplication={(applicationId, decision, note) =>
              runMutation(
                'review_brand_app',
                { applicationId, decision, note },
                `Application ${decision}`
              )
            }
            onToggleBrandStatus={(brandId) =>
              runMutation('toggle_brand_status', { brandId })
            }
          />
        )}

        {resolvedTab === 'orders' && (
          <OrdersManager
            orders={store.orders}
            activeEmployee={staffEmployee}
            onAdvanceOrderStatus={(orderId, nextStatus) =>
              runMutation('advance_order', { orderId, nextStatus }, `Order ${orderId} -> ${nextStatus}`)
            }
            onIssueRefund={(orderId) =>
              runMutation('issue_refund', { orderId }, `Refund issued for ${orderId}`)
            }
          />
        )}

        {resolvedTab === 'customers' && (
          <CustomersServiceManager
            returns={store.returns}
            supportTickets={store.supportTickets}
            activeEmployee={staffEmployee}
            onResolveReturn={(returnId, status, staffNote) =>
              runMutation('resolve_return', { returnId, status, staffNote }, `Return ${returnId} -> ${status}`)
            }
            onReplyTicket={(ticketId, reply) =>
              runMutation('reply_ticket', { ticketId, reply, status: 'Resolved' }, `Replied to ${ticketId}`)
            }
            onBroadcastNotification={(title, message, href) =>
              runMutation('broadcast_notification', { title, message, href }, 'Notification broadcasted')
            }
          />
        )}

        {resolvedTab === 'settings' && (
          <SettingsConfigManager
            paymentConfig={store.paymentConfig}
            shippingConfig={store.shippingConfig}
            channels={store.channels}
            activeEmployee={staffEmployee}
            onUpdatePaymentConfig={(paymentConfig) =>
              runMutation('update_payment_config', { paymentConfig }, 'Payment settings updated')
            }
            onUpdateShippingConfig={(shippingConfig) =>
              runMutation('update_shipping_config', { shippingConfig }, 'Shipping SLAs updated')
            }
            onToggleChannel={(channelId) => runMutation('toggle_channel', { channelId })}
          />
        )}

        {resolvedTab === 'suppliers' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#111113]">
                Manufacturing Suppliers &amp; Purchase Orders
              </h2>
              <p className="text-xs text-[#52525B] mt-0.5">
                Receive verified purchase orders into variant inventory with full ledger logging.
              </p>
            </div>

            <form
              onSubmit={handleRestockSubmit}
              className="bg-white border border-[#E5E1D8] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Target Product Variant
                </label>
                <select
                  value={restockTargetKey}
                  onChange={(e) => setRestockTargetKey(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
                >
                  {store.products.flatMap((p) =>
                    p.variants.map((v) => (
                      <option key={`${p.id}::${v.id}`} value={`${p.id}::${v.id}`}>
                        {p.name} — {v.label} (Stock: {v.stock})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">
                  Supplier &amp; Units
                </label>
                <div className="flex gap-2">
                  <select
                    value={restockSupplier}
                    onChange={(e) => setRestockSupplier(e.target.value)}
                    className="flex-1 h-10 px-2 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
                  >
                    {store.suppliers.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={restockQty}
                    onChange={(e) => setRestockQty(e.target.value)}
                    className="w-16 h-10 px-2 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={!hasPermission(staffEmployee, 'suppliers:manage')}
                className="h-10 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
              >
                Receive PO Stock
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {store.suppliers.map((sup) => (
                <div key={sup.id} className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-2">
                  <p className="font-mono text-[11px] text-[#047857] font-semibold">
                    {sup.reliabilityRate}% on-time · {sup.leadTimeDays}d lead
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#111113]">{sup.name}</h3>
                  <p className="text-xs text-[#52525B]">{sup.location}</p>
                  <p className="text-xs text-[#141416]">{sup.specialty}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {resolvedTab === 'team' && (
          <TeamRbacManager
            employees={store.employees}
            activeEmployee={staffEmployee}
            onCreateEmployee={(employee) =>
              runMutation('create_employee', { employee }, 'Staff account created')
            }
            onToggleEmployeeActive={(employeeId) =>
              runMutation('toggle_employee_active', { employeeId })
            }
            onToggleEmployeePermission={(employeeId, permission) =>
              runMutation('toggle_employee_permission', { employeeId, permission })
            }
            onSwitchOperator={(employeeId) => switchStaffOperator(employeeId)}
          />
        )}
      </main>
    </div>
  );
}
