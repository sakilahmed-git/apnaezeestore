'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  Box,
  CalendarClock,
  Factory,
  KeyRound,
  Lock,
  Radio,
  Shield,
  ShoppingCart,
  Users,
} from 'lucide-react';
import type {
  ApplicationStatus,
  AuditLogEntry,
  Brand,
  BrandApplication,
  Bundle,
  Campaign,
  CartRewardTier,
  ChannelConfig,
  ChannelId,
  EmployeeAccount,
  Offer,
  Order,
  OrderStatus,
  Permission,
  Product,
  StockMovement,
  Supplier,
} from '../../types/store';
import { computeStoreMetrics } from '../../lib/orders';
import { formatCurrency } from '../../lib/pricing';
import {
  ALL_PERMISSIONS,
  canAccessStudioTab,
  hasPermission,
  ROLE_LABELS,
  type StudioTabId,
} from '../../lib/permissions';
import { CatalogManager } from './CatalogManager';
import { CampaignsOffersManager } from './CampaignsOffersManager';
import { BrandsManager } from './BrandsManager';
import { OrdersManager } from './OrdersManager';
import { TeamRbacManager } from './TeamRbacManager';

interface StoreStudioProps {
  brands: Brand[];
  brandApplications: BrandApplication[];
  products: Product[];
  campaigns: Campaign[];
  bundles: Bundle[];
  rewardTiers: CartRewardTier[];
  offers: Offer[];
  orders: Order[];
  stockMovements: StockMovement[];
  employees: EmployeeAccount[];
  suppliers: Supplier[];
  channels: ChannelConfig[];
  auditLog: AuditLogEntry[];
  activeEmployee: EmployeeAccount;
  onExitStudio: () => void;
  onSwitchOperator: (employeeId: string) => void;
  onCreateProduct: (product: Product) => void;
  onUpdatePriceAndStock: (
    productId: string,
    variantId: string,
    newPrice: number,
    newStock: number,
    priceDelta?: number
  ) => void;
  onToggleProductActive: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onToggleCampaignPublished: (campaignId: string) => void;
  onCreateCampaign: (campaign: Campaign) => void;
  onToggleBundleActive: (bundleId: string) => void;
  onToggleRewardTierActive: (tierId: string) => void;
  onCreateOffer: (offer: Offer) => void;
  onToggleOfferActive: (offerId: string) => void;
  onDeleteOffer: (offerId: string) => void;
  onReviewBrandApplication: (
    applicationId: string,
    decision: Extract<ApplicationStatus, 'APPROVED' | 'NEEDS_CHANGES' | 'REJECTED'>,
    reviewNote?: string
  ) => void;
  onToggleBrandStatus: (brandId: string) => void;
  onAdvanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onIssueRefund: (orderId: string) => void;
  onRestockProduct: (
    productId: string,
    variantId: string,
    supplierId: string,
    units: number
  ) => void;
  onToggleChannel: (channelId: ChannelId) => void;
  onCreateEmployee: (employee: EmployeeAccount) => void;
  onToggleEmployeeActive: (employeeId: string) => void;
  onToggleEmployeePermission: (employeeId: string, permission: Permission) => void;
}

export function StoreStudio(props: StoreStudioProps) {
  const {
    brands,
    brandApplications,
    products,
    campaigns,
    bundles,
    rewardTiers,
    offers,
    orders,
    stockMovements,
    employees,
    suppliers,
    channels,
    auditLog,
    activeEmployee,
    onExitStudio,
    onSwitchOperator,
  } = props;

  const availableTabs: Array<{
    id: StudioTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview & Analytics', icon: Activity },
    { id: 'catalog', label: 'Catalog & Ledger', icon: Box },
    { id: 'campaigns', label: 'Campaigns & Sets', icon: CalendarClock },
    { id: 'brands', label: 'Brands & Partners', icon: Award },
    { id: 'orders', label: 'Orders & Customers', icon: ShoppingCart },
    { id: 'suppliers', label: 'Suppliers', icon: Factory },
    { id: 'team', label: 'Team & RBAC', icon: Users },
  ];

  const firstAllowedTab =
    availableTabs.find((t) => canAccessStudioTab(activeEmployee, t.id))?.id ?? 'orders';

  const [activeTab, setActiveTab] = useState<StudioTabId>(firstAllowedTab);

  const resolvedTab = canAccessStudioTab(activeEmployee, activeTab)
    ? activeTab
    : firstAllowedTab;

  const [showPinLogin, setShowPinLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [restockTargetKey, setRestockTargetKey] = useState<string>(() => {
    const firstP = products[0];
    const firstV = firstP?.variants[0];
    return firstP && firstV ? `${firstP.id}::${firstV.id}` : '';
  });

  const metrics = useMemo(
    () => computeStoreMetrics(orders, products, brands, brandApplications),
    [orders, products, brands, brandApplications]
  );

  const channelRevenue = useMemo(() => {
    const map = new Map<ChannelId, number>();
    for (const ch of channels) map.set(ch.id, 0);
    for (const o of orders) {
      map.set(o.channel, (map.get(o.channel) ?? 0) + o.total);
    }
    const maxVal = Math.max(1, ...Array.from(map.values()));
    return channels.map((ch) => {
      const value = Number((map.get(ch.id) ?? 0).toFixed(2));
      return {
        id: ch.id,
        name: ch.name,
        value,
        percent: Math.round((value / maxVal) * 100),
      };
    });
  }, [orders, channels]);

  const lowStockItems = useMemo(() => {
    const alerts: Array<{ productName: string; variantLabel: string; sku: string; stock: number }> = [];
    for (const product of products) {
      for (const variant of product.variants) {
        if (variant.stock <= 5) {
          alerts.push({
            productName: product.name,
            variantLabel: variant.label,
            sku: variant.sku,
            stock: variant.stock,
          });
        }
      }
    }
    return alerts;
  }, [products]);

  const canManageChannels = hasPermission(activeEmployee, 'channels:manage');
  const canManageSuppliers = hasPermission(activeEmployee, 'suppliers:manage');

  const handlePinSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const match = employees.find(
      (emp) =>
        emp.email.toLowerCase() === loginEmail.trim().toLowerCase() &&
        emp.passcode === loginPin.trim()
    );
    if (!match) {
      setLoginError('Invalid work email or employee PIN.');
      return;
    }
    if (!match.active) {
      setLoginError('This employee account has been suspended by the owner.');
      return;
    }
    onSwitchOperator(match.id);
    setShowPinLogin(false);
    setLoginEmail('');
    setLoginPin('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 md:py-8">
      {/* Studio Context Bar */}
      <div className="bg-white border border-[#E6E4DD] rounded-2xl p-4 md:px-6 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitStudio}
            className="inline-flex items-center gap-1.5 px-3.5 h-[38px] rounded-full bg-[#F8F7F4] border border-[#D4D2CA] text-xs font-medium text-[#111111] hover:border-[#111111] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Storefront</span>
          </button>
          <div>
            <h1 className="font-serif text-lg md:text-xl font-semibold text-[#111111]">
              Store Studio
            </h1>
            <p className="text-xs text-[#71717A]">
              Unified Commerce &amp; Operations Workspace
            </p>
          </div>
        </div>

        {/* Active Operator & Role Switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 text-xs text-[#52525B] bg-[#F8F7F4] px-3 py-1.5 rounded-full border border-[#E6E4DD]">
            <Shield className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#111111]">{activeEmployee.name}</span>
            <span aria-hidden="true">·</span>
            <span>{ROLE_LABELS[activeEmployee.role]}</span>
          </div>

          <label htmlFor="operator-quick-switch" className="sr-only">
            Switch active employee role
          </label>
          <select
            id="operator-quick-switch"
            value={activeEmployee.id}
            onChange={(e) => onSwitchOperator(e.target.value)}
            className="h-[36px] px-3.5 rounded-full border border-[#D4D2CA] bg-white text-xs font-medium text-[#111111] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
          >
            {employees
              .filter((e) => e.active)
              .map((emp) => (
                <option key={emp.id} value={emp.id}>
                  Operator: {emp.name} ({ROLE_LABELS[emp.role]})
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={() => setShowPinLogin((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 h-[36px] rounded-full bg-[#111111] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#27272A] transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PIN Sign In</span>
          </button>
        </div>
      </div>

      {/* Employee Credential Sign-In Panel */}
      {showPinLogin && (
        <form
          onSubmit={handlePinSignIn}
          className="mt-4 bg-white border border-[#1D4ED8]/40 rounded-2xl p-5 flex flex-col md:flex-row md:items-end gap-3"
        >
          <div className="flex-1">
            <label htmlFor="pin-login-email" className="block text-xs font-medium text-[#52525B] mb-1">
              Employee Work Email
            </label>
            <input
              id="pin-login-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="nadia.patel@apnaezeestore.com"
              className="w-full h-[40px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>
          <div className="w-full md:w-40">
            <label htmlFor="pin-login-code" className="block text-xs font-medium text-[#52525B] mb-1">
              4-Digit PIN
            </label>
            <input
              id="pin-login-code"
              type="password"
              required
              value={loginPin}
              onChange={(e) => setLoginPin(e.target.value)}
              placeholder="••••"
              className="w-full h-[40px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs text-[#111111] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 h-[40px] rounded-full bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold cursor-pointer"
            >
              Authenticate
            </button>
            <button
              type="button"
              onClick={() => {
                setShowPinLogin(false);
                setLoginError(null);
              }}
              className="px-4 h-[40px] rounded-full border border-[#D4D2CA] text-xs text-[#52525B] hover:text-[#111111] cursor-pointer"
            >
              Close
            </button>
          </div>
          {loginError && (
            <p className="text-xs font-medium text-[#DC2626] w-full md:w-auto">
              {loginError}
            </p>
          )}
        </form>
      )}

      {/* Workspace Shell */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white border border-[#E6E4DD] rounded-2xl p-3">
          <nav aria-label="Store Studio sections" className="flex lg:flex-col gap-1 overflow-x-auto">
            {availableTabs.map((tab) => {
              const Icon = tab.icon;
              const allowed = canAccessStudioTab(activeEmployee, tab.id);
              const isSelected = resolvedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={!allowed}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[#111111] text-white'
                      : allowed
                      ? 'text-[#52525B] hover:bg-[#F8F7F4] hover:text-[#111111] cursor-pointer'
                      : 'text-[#A1A1AA] cursor-not-allowed'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </span>
                  {!allowed && <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block mt-4 pt-4 border-t border-[#E6E4DD] px-2 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
              Active Permissions
            </p>
            <p className="font-mono text-xs text-[#111111] tabular-nums">
              {activeEmployee.permissions.length} of {ALL_PERMISSIONS.length} capabilities enabled
            </p>
          </div>
        </aside>

        {/* Main Studio Viewport */}
        <div className="lg:col-span-9 min-w-0">
          {resolvedTab === 'overview' && (
            <div className="space-y-6">
              {/* Live KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Gross Revenue',
                    value: formatCurrency(metrics.grossRevenue),
                    sub: `${metrics.totalOrders} total orders · AOV ${formatCurrency(metrics.averageOrderValue)}`,
                  },
                  {
                    label: 'Net Revenue',
                    value: formatCurrency(metrics.netRevenue),
                    sub: `${metrics.pendingFulfillmentCount} awaiting dispatch`,
                  },
                  {
                    label: 'Curated Brands',
                    value: String(metrics.activeBrandsCount),
                    sub: `${metrics.pendingApplicationsCount} pending applications`,
                  },
                  {
                    label: 'Low Stock SKUs',
                    value: String(metrics.lowStockSkus),
                    sub: `${metrics.returnRatePercent}% return rate`,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white border border-[#E6E4DD] rounded-2xl p-4"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-mono text-xl md:text-2xl font-semibold text-[#111111] tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-[#52525B] tabular-nums">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {/* Channel Revenue Visual Breakdown */}
              <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#111111]">
                    Revenue by Sales Channel
                  </h2>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    Live attribution across direct web flagship, mobile API, and social drops.
                  </p>
                </div>
                <div className="space-y-3">
                  {channelRevenue.map((ch) => (
                    <div key={ch.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#111111]">{ch.name}</span>
                        <span className="font-mono font-semibold text-[#111111] tabular-nums">
                          {formatCurrency(ch.value)}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F1EFE9] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
                          style={{ width: `${ch.value > 0 ? Math.max(4, ch.percent) : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Connected Channels & Future Ecosystem */}
              <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#111111]">
                    Connected Sales Channels &amp; Ecosystem Endpoints
                  </h2>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    Control live catalog syndication across web, mobile apps, social commerce, and partner marketplaces.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {channels.map((channel) => (
                    <div
                      key={channel.id}
                      className="p-4 rounded-xl border border-[#E6E4DD] bg-[#F8F7F4] flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Radio
                            className={`w-3.5 h-3.5 shrink-0 ${
                              channel.enabled ? 'text-[#15803D]' : 'text-[#71717A]'
                            }`}
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold text-[#111111] truncate">
                            {channel.name}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-[#52525B]">{channel.description}</p>
                        <p className="mt-1.5 font-mono text-[11px] text-[#71717A] truncate">
                          {channel.endpointHint}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={!canManageChannels}
                        onClick={() => props.onToggleChannel(channel.id)}
                        className={`px-3 h-[32px] rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 ${
                          channel.enabled
                            ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                            : 'bg-white text-[#52525B] border border-[#D4D2CA]'
                        }`}
                      >
                        {channel.enabled ? 'Connected' : 'Paused'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Low Stock & Audit Log Split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5">
                  <h3 className="font-display text-sm font-semibold text-[#111111]">
                    Inventory Attention ({lowStockItems.length})
                  </h3>
                  {lowStockItems.length === 0 ? (
                    <p className="mt-3 text-xs text-[#52525B]">
                      All active variants are stocked above 5 units.
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y divide-[#ECEAE3] text-xs">
                      {lowStockItems.map((item) => (
                        <li
                          key={item.sku}
                          className="py-2.5 flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-medium text-[#111111]">{item.productName}</p>
                            <p className="text-[11px] text-[#71717A]">
                              {item.variantLabel} · <span className="font-mono">{item.sku}</span>
                            </p>
                          </div>
                          <span className="font-mono font-semibold text-[#B45309] tabular-nums">
                            {item.stock} left
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5">
                  <h3 className="font-display text-sm font-semibold text-[#111111]">
                    Operator Audit Trail
                  </h3>
                  <ul className="mt-3 divide-y divide-[#ECEAE3] text-xs">
                    {auditLog.slice(0, 5).map((entry) => (
                      <li key={entry.id} className="py-2.5">
                        <p className="font-medium text-[#111111]">{entry.action}</p>
                        <p className="text-[11px] text-[#71717A] mt-0.5">
                          {entry.actorName} (
                          {entry.actorRole === 'customer'
                            ? 'Customer Checkout'
                            : entry.actorRole === 'partner_applicant'
                            ? 'Partner Onboarding'
                            : ROLE_LABELS[entry.actorRole]}
                          ) · <span className="font-mono text-[#52525B]">{entry.target}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {resolvedTab === 'catalog' && (
            <CatalogManager
              products={products}
              brands={brands}
              stockMovements={stockMovements}
              activeEmployee={activeEmployee}
              onCreateProduct={props.onCreateProduct}
              onUpdatePriceAndStock={props.onUpdatePriceAndStock}
              onToggleProductActive={props.onToggleProductActive}
              onDeleteProduct={props.onDeleteProduct}
            />
          )}

          {resolvedTab === 'campaigns' && (
            <CampaignsOffersManager
              campaigns={campaigns}
              bundles={bundles}
              rewardTiers={rewardTiers}
              offers={offers}
              products={products}
              activeEmployee={activeEmployee}
              onToggleCampaignPublished={props.onToggleCampaignPublished}
              onCreateCampaign={props.onCreateCampaign}
              onToggleBundleActive={props.onToggleBundleActive}
              onToggleRewardTierActive={props.onToggleRewardTierActive}
              onCreateOffer={props.onCreateOffer}
              onToggleOfferActive={props.onToggleOfferActive}
              onDeleteOffer={props.onDeleteOffer}
            />
          )}

          {resolvedTab === 'brands' && (
            <BrandsManager
              brands={brands}
              brandApplications={brandApplications}
              products={products}
              activeEmployee={activeEmployee}
              onReviewApplication={props.onReviewBrandApplication}
              onToggleBrandStatus={props.onToggleBrandStatus}
            />
          )}

          {resolvedTab === 'orders' && (
            <OrdersManager
              orders={orders}
              activeEmployee={activeEmployee}
              onAdvanceOrderStatus={props.onAdvanceOrderStatus}
              onIssueRefund={props.onIssueRefund}
            />
          )}

          {resolvedTab === 'suppliers' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#111111]">
                    Suppliers &amp; Variant Replenishment
                  </h2>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    Select any product variant SKU and log a direct supplier restock shipment (+10 units).
                  </p>
                </div>

                <div>
                  <label htmlFor="restock-target-select" className="sr-only">
                    Select SKU variant to restock
                  </label>
                  <select
                    id="restock-target-select"
                    value={restockTargetKey}
                    onChange={(e) => setRestockTargetKey(e.target.value)}
                    className="h-[40px] px-3.5 rounded-full border border-[#D4D2CA] bg-white text-xs font-medium text-[#111111] max-w-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  >
                    {products.flatMap((p) =>
                      p.variants.map((v) => (
                        <option key={`${p.id}::${v.id}`} value={`${p.id}::${v.id}`}>
                          {p.name} — {v.label} ({v.stock} units)
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {suppliers.map((sup) => (
                  <div
                    key={sup.id}
                    className="bg-white border border-[#E6E4DD] rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
                        {sup.location}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-[#111111]">
                        {sup.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#52525B]">{sup.specialty}</p>
                      <dl className="mt-4 pt-3 border-t border-[#ECEAE3] space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-[#71717A]">Lead Time</dt>
                          <dd className="font-mono text-[#111111]">{sup.leadTimeDays} days</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#71717A]">On-Time Rate</dt>
                          <dd className="font-mono text-[#15803D]">{sup.reliabilityRate}%</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#71717A]">Active POs</dt>
                          <dd className="font-mono text-[#111111]">{sup.activeOrdersCount}</dd>
                        </div>
                      </dl>
                    </div>

                    <button
                      type="button"
                      disabled={!canManageSuppliers || !restockTargetKey}
                      onClick={() => {
                        const [productId, variantId] = restockTargetKey.split('::');
                        if (productId && variantId) {
                          props.onRestockProduct(productId, variantId, sup.id, 10);
                        }
                      }}
                      className="w-full h-[38px] rounded-full bg-[#111111] text-white text-xs font-semibold hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#71717A] disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      Restock +10 Units
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {resolvedTab === 'team' && (
            <TeamRbacManager
              employees={employees}
              activeEmployee={activeEmployee}
              onCreateEmployee={props.onCreateEmployee}
              onToggleEmployeeActive={props.onToggleEmployeeActive}
              onToggleEmployeePermission={props.onToggleEmployeePermission}
              onSwitchOperator={onSwitchOperator}
            />
          )}
        </div>
      </div>
    </div>
  );
}
