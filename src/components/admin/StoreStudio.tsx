'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Box,
  Factory,
  KeyRound,
  Lock,
  Percent,
  Plus,
  Radio,
  Shield,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AuditLogEntry,
  ChannelConfig,
  ChannelId,
  EmployeeAccount,
  Offer,
  OfferType,
  Order,
  OrderStatus,
  Permission,
  Product,
  Supplier,
} from '../../types/store';
import { computeStoreMetrics } from '../../lib/orders';
import { formatCurrency } from '../../lib/pricing';
import { canAccessStudioTab, hasPermission, ROLE_LABELS } from '../../lib/permissions';
import { CatalogManager } from './CatalogManager';
import { OrdersManager } from './OrdersManager';
import { TeamRbacManager } from './TeamRbacManager';

export type StudioTab =
  | 'overview'
  | 'catalog'
  | 'offers'
  | 'orders'
  | 'suppliers'
  | 'team';

interface StoreStudioProps {
  products: Product[];
  offers: Offer[];
  orders: Order[];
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
    newStock: number
  ) => void;
  onToggleProductActive: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onCreateOffer: (offer: Offer) => void;
  onToggleOfferActive: (offerId: string) => void;
  onDeleteOffer: (offerId: string) => void;
  onAdvanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onIssueRefund: (orderId: string) => void;
  onRestockProduct: (productId: string, supplierId: string, units: number) => void;
  onToggleChannel: (channelId: ChannelId) => void;
  onCreateEmployee: (employee: EmployeeAccount) => void;
  onToggleEmployeeActive: (employeeId: string) => void;
  onToggleEmployeePermission: (employeeId: string, permission: Permission) => void;
}

export function StoreStudio(props: StoreStudioProps) {
  const {
    products,
    offers,
    orders,
    employees,
    suppliers,
    channels,
    auditLog,
    activeEmployee,
    onExitStudio,
    onSwitchOperator,
  } = props;

  const availableTabs: Array<{
    id: StudioTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview & Channels', icon: Activity },
    { id: 'catalog', label: 'Catalog & Pricing', icon: Box },
    { id: 'offers', label: 'Offers & Promos', icon: Percent },
    { id: 'orders', label: 'Orders & Returns', icon: ShoppingCart },
    { id: 'suppliers', label: 'Suppliers', icon: Factory },
    { id: 'team', label: 'Team & RBAC', icon: Users },
  ];

  const firstAllowedTab =
    availableTabs.find((t) => canAccessStudioTab(activeEmployee, t.id))?.id ?? 'orders';

  const [activeTab, setActiveTab] = useState<StudioTab>(firstAllowedTab);

  // If operator changes and current tab becomes unauthorized, fallback safely
  const resolvedTab = canAccessStudioTab(activeEmployee, activeTab)
    ? activeTab
    : firstAllowedTab;

  // Employee Sign-in modal state
  const [showPinLogin, setShowPinLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Offer creation form state
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerCode, setOfferCode] = useState('');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerType, setOfferType] = useState<OfferType>('percentage');
  const [offerValue, setOfferValue] = useState('10');
  const [offerMinSpend, setOfferMinSpend] = useState('100');

  // Restock selection per supplier
  const [restockTargetProductId, setRestockTargetProductId] = useState<string>(
    products[0]?.id ?? ''
  );

  const metrics = useMemo(() => computeStoreMetrics(orders, products), [orders, products]);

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

  const canManageOffers = hasPermission(activeEmployee, 'offers:manage');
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

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageOffers || !offerCode.trim() || !offerTitle.trim()) return;
    const created: Offer = {
      id: `offer-${Date.now()}`,
      code: offerCode.trim().toUpperCase(),
      title: offerTitle.trim(),
      description: `${
        offerType === 'percentage' ? `${offerValue}% off` : `$${offerValue} off`
      } on orders of ${formatCurrency(Number(offerMinSpend) || 0)} or more.`,
      type: offerType,
      value: Math.max(1, Number(offerValue) || 10),
      minSubtotal: Math.max(0, Number(offerMinSpend) || 0),
      active: true,
      expiresAt: '2027-12-31T23:59:59.000Z',
      redemptions: 0,
    };
    props.onCreateOffer(created);
    setOfferCode('');
    setOfferTitle('');
    setShowOfferForm(false);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 md:py-8">
      {/* Studio Context Bar */}
      <div className="bg-white border border-[#E3E3DE] rounded-2xl p-4 md:px-6 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitStudio}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#D8D8D2] text-xs font-medium text-[#111110] hover:bg-[#F6F6F3] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Storefront</span>
          </button>
          <div>
            <h1 className="font-display text-base md:text-lg font-semibold text-[#111110]">
              Store Studio
            </h1>
            <p className="text-xs text-[#6E6D68]">
              Unified Commerce &amp; Operations Workspace
            </p>
          </div>
        </div>

        {/* Active Operator & Role Switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 text-xs text-[#575652] bg-[#F6F6F3] px-3 py-1.5 rounded-lg border border-[#E6E6E1]">
            <Shield className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#111110]">{activeEmployee.name}</span>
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
            className="h-[36px] px-3 rounded-lg border border-[#D8D8D2] bg-white text-xs font-medium text-[#111110] cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3 h-[36px] rounded-lg bg-[#111110] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#272724]"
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
          className="mt-4 bg-white border border-[#1D4ED8]/35 rounded-2xl p-5 flex flex-col md:flex-row md:items-end gap-3"
        >
          <div className="flex-1">
            <label htmlFor="pin-login-email" className="block text-xs font-medium mb-1">
              Employee Work Email
            </label>
            <input
              id="pin-login-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="nadia.patel@apnaezeestore.com"
              className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] text-xs"
            />
          </div>
          <div className="w-full md:w-40">
            <label htmlFor="pin-login-code" className="block text-xs font-medium mb-1">
              4-Digit PIN
            </label>
            <input
              id="pin-login-code"
              type="password"
              required
              value={loginPin}
              onChange={(e) => setLoginPin(e.target.value)}
              placeholder="••••"
              className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] font-mono text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 h-[40px] rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
            >
              Authenticate
            </button>
            <button
              type="button"
              onClick={() => {
                setShowPinLogin(false);
                setLoginError(null);
              }}
              className="px-3 h-[40px] rounded-lg border border-[#D8D8D2] text-xs text-[#575652] cursor-pointer"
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

      {/* Workspace Shell: Left Sidebar (240px) + Main Viewport */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white border border-[#E3E3DE] rounded-2xl p-3">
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
                      ? 'bg-[#111110] text-white'
                      : allowed
                      ? 'text-[#575652] hover:bg-[#F4F4F0] hover:text-[#111110] cursor-pointer'
                      : 'text-[#B5B5AE] cursor-not-allowed'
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

          <div className="hidden lg:block mt-4 pt-4 border-t border-[#ECECE7] px-2 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6D68]">
              Active Permissions
            </p>
            <p className="font-mono text-xs text-[#111110] tabular-nums">
              {activeEmployee.permissions.length} of 11 capabilities enabled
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
                    sub: `${metrics.totalOrders} total orders`,
                  },
                  {
                    label: 'Net Revenue',
                    value: formatCurrency(metrics.netRevenue),
                    sub: `${metrics.returnRatePercent}% return rate`,
                  },
                  {
                    label: 'Pending Fulfillment',
                    value: String(metrics.pendingFulfillmentCount),
                    sub: `AOV ${formatCurrency(metrics.averageOrderValue)}`,
                  },
                  {
                    label: 'Low Stock SKUs',
                    value: String(metrics.lowStockSkus),
                    sub: 'Threshold <= 5 units',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white border border-[#E3E3DE] rounded-xl p-4"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6D68]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-mono text-xl md:text-2xl font-semibold text-[#111110] tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-[#575652] tabular-nums">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {/* Connected Channels & Future Ecosystem */}
              <div className="bg-white border border-[#E3E3DE] rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#111110]">
                      Connected Sales Channels &amp; Ecosystem Endpoints
                    </h2>
                    <p className="text-xs text-[#575652] mt-0.5">
                      Control live catalog syndication across web, mobile apps, social commerce, and partner marketplaces.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {channels.map((channel) => (
                    <div
                      key={channel.id}
                      className="p-4 rounded-xl border border-[#E6E6E1] bg-[#FAF9F7] flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Radio
                            className={`w-3.5 h-3.5 shrink-0 ${
                              channel.enabled ? 'text-[#15803D]' : 'text-[#86857F]'
                            }`}
                            aria-hidden="true"
                          />
                          <p className="text-sm font-semibold text-[#111110] truncate">
                            {channel.name}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-[#575652]">{channel.description}</p>
                        <p className="mt-1.5 font-mono text-[11px] text-[#6E6D68] truncate">
                          {channel.endpointHint}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={!canManageChannels}
                        onClick={() => props.onToggleChannel(channel.id)}
                        className={`px-3 h-[32px] rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 ${
                          channel.enabled
                            ? 'bg-[#EEFDF3] text-[#15803D] border border-[#BBF7D0]'
                            : 'bg-white text-[#575652] border border-[#D8D8D2]'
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
                <div className="bg-white border border-[#E3E3DE] rounded-xl p-5">
                  <h3 className="font-display text-sm font-semibold text-[#111110]">
                    Inventory Attention ({lowStockItems.length})
                  </h3>
                  {lowStockItems.length === 0 ? (
                    <p className="mt-3 text-xs text-[#575652]">
                      All active variants are stocked above 5 units.
                    </p>
                  ) : (
                    <ul className="mt-3 divide-y divide-[#EFEFEA] text-xs">
                      {lowStockItems.map((item) => (
                        <li
                          key={item.sku}
                          className="py-2.5 flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-medium text-[#111110]">{item.productName}</p>
                            <p className="text-[11px] text-[#6E6D68]">
                              {item.variantLabel} · <span className="font-mono">{item.sku}</span>
                            </p>
                          </div>
                          <span className="font-mono font-semibold text-[#D97706] tabular-nums">
                            {item.stock} left
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white border border-[#E3E3DE] rounded-xl p-5">
                  <h3 className="font-display text-sm font-semibold text-[#111110]">
                    Operator Audit Trail
                  </h3>
                  <ul className="mt-3 divide-y divide-[#EFEFEA] text-xs">
                    {auditLog.slice(0, 5).map((entry) => (
                      <li key={entry.id} className="py-2.5">
                        <p className="font-medium text-[#111110]">{entry.action}</p>
                        <p className="text-[11px] text-[#6E6D68] mt-0.5">
                          {entry.actorName} (
                          {entry.actorRole === 'customer'
                            ? 'Customer Checkout'
                            : ROLE_LABELS[entry.actorRole]}
                          ) · <span className="font-mono">{entry.target}</span>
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
              activeEmployee={activeEmployee}
              onCreateProduct={props.onCreateProduct}
              onUpdatePriceAndStock={props.onUpdatePriceAndStock}
              onToggleProductActive={props.onToggleProductActive}
              onDeleteProduct={props.onDeleteProduct}
            />
          )}

          {resolvedTab === 'offers' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#111110]">
                    Offers &amp; Promotional Codes
                  </h2>
                  <p className="text-xs text-[#575652] mt-0.5">
                    Active codes validate automatically in customer bag &amp; checkout.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!canManageOffers}
                  onClick={() => setShowOfferForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 h-[40px] rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#1E40AF] disabled:bg-[#B5B5AE] disabled:cursor-not-allowed cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New Promo Offer</span>
                </button>
              </div>

              {showOfferForm && canManageOffers && (
                <form
                  onSubmit={handleCreateOffer}
                  className="bg-white border border-[#E3E3DE] rounded-xl p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div>
                      <label htmlFor="off-code" className="block text-xs font-medium mb-1">
                        Code
                      </label>
                      <input
                        id="off-code"
                        type="text"
                        required
                        value={offerCode}
                        onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                        placeholder="WINTER20"
                        className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] font-mono text-xs uppercase"
                      />
                    </div>
                    <div>
                      <label htmlFor="off-title" className="block text-xs font-medium mb-1">
                        Campaign Title
                      </label>
                      <input
                        id="off-title"
                        type="text"
                        required
                        value={offerTitle}
                        onChange={(e) => setOfferTitle(e.target.value)}
                        placeholder="Winter Archive Privilege"
                        className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="off-type" className="block text-xs font-medium mb-1">
                        Discount Type
                      </label>
                      <select
                        id="off-type"
                        value={offerType}
                        onChange={(e) => setOfferType(e.target.value as OfferType)}
                        className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] text-xs bg-white"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Fixed USD ($)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="off-val" className="block text-xs font-medium mb-1">
                        Value
                      </label>
                      <input
                        id="off-val"
                        type="number"
                        min="1"
                        required
                        value={offerValue}
                        onChange={(e) => setOfferValue(e.target.value)}
                        className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label htmlFor="off-min" className="block text-xs font-medium mb-1">
                        Min. Subtotal ($)
                      </label>
                      <input
                        id="off-min"
                        type="number"
                        min="0"
                        required
                        value={offerMinSpend}
                        onChange={(e) => setOfferMinSpend(e.target.value)}
                        className="w-full h-[40px] px-3 rounded-lg border border-[#D8D8D2] font-mono text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 h-[38px] rounded-lg bg-[#111110] text-white text-xs font-semibold cursor-pointer"
                    >
                      Launch Offer
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowOfferForm(false)}
                      className="px-4 h-[38px] rounded-lg border border-[#D8D8D2] text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white border border-[#E3E3DE] rounded-xl divide-y divide-[#EFEFEA]">
                {offers.map((offer) => (
                  <div
                    key={offer.id}
                    className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#111110]">
                          {offer.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#575652]">
                          {offer.type === 'percentage'
                            ? `${offer.value}% off`
                            : `${formatCurrency(offer.value)} off`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#6E6D68] tabular-nums">
                          {offer.redemptions} redemptions
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#111110]">
                        {offer.title}
                      </p>
                      <p className="text-xs text-[#575652]">{offer.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={!canManageOffers}
                        onClick={() => props.onToggleOfferActive(offer.id)}
                        className={`px-3 h-[34px] rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                          offer.active
                            ? 'bg-[#EEFDF3] text-[#15803D]'
                            : 'bg-[#F2F2EE] text-[#6E6D68]'
                        }`}
                      >
                        {offer.active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        disabled={!canManageOffers}
                        onClick={() => props.onDeleteOffer(offer.id)}
                        aria-label={`Delete offer ${offer.code}`}
                        className="p-2 rounded-lg text-[#86857F] hover:text-[#DC2626] disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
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
                  <h2 className="font-display text-xl font-semibold text-[#111110]">
                    Suppliers &amp; Inventory Replenishment
                  </h2>
                  <p className="text-xs text-[#575652] mt-0.5">
                    Select a catalog object and trigger direct supplier restock batches.
                  </p>
                </div>

                <div>
                  <label htmlFor="restock-target-select" className="sr-only">
                    Select product to restock
                  </label>
                  <select
                    id="restock-target-select"
                    value={restockTargetProductId}
                    onChange={(e) => setRestockTargetProductId(e.target.value)}
                    className="h-[40px] px-3 rounded-lg border border-[#D8D8D2] bg-white text-xs font-medium"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        Target: {p.name} ({p.variants[0]?.stock ?? 0} in stock)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {suppliers.map((sup) => (
                  <div
                    key={sup.id}
                    className="bg-white border border-[#E3E3DE] rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6D68]">
                        {sup.location}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-[#111110]">
                        {sup.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#575652]">{sup.specialty}</p>
                      <dl className="mt-4 pt-3 border-t border-[#ECECE7] space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-[#6E6D68]">Lead Time</dt>
                          <dd className="font-mono text-[#111110]">{sup.leadTimeDays} days</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#6E6D68]">On-Time Rate</dt>
                          <dd className="font-mono text-[#15803D]">{sup.reliabilityRate}%</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#6E6D68]">Active POs</dt>
                          <dd className="font-mono text-[#111110]">{sup.activeOrdersCount}</dd>
                        </div>
                      </dl>
                    </div>

                    <button
                      type="button"
                      disabled={!canManageSuppliers || !restockTargetProductId}
                      onClick={() =>
                        props.onRestockProduct(restockTargetProductId, sup.id, 10)
                      }
                      className="w-full h-[38px] rounded-lg bg-[#111110] text-white text-xs font-semibold hover:bg-[#1D4ED8] disabled:bg-[#B5B5AE] disabled:cursor-not-allowed transition-colors cursor-pointer"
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
