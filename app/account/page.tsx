'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  HelpCircle,
  Lock,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Truck,
  Undo2,
  User,
  X,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';
import { formatAddressCompact } from '@/src/lib/addresses';
import { PWAInstallButton } from '@/src/components/pwa/PWAInstallButton';

export default function AccountPage() {
  const {
    store,
    customerSession,
    customerAuth,
    customerAuthLoading,
    logoutCustomer,
    updateCustomerProfile,
  } = useStore();

  // Read-only profile view by default; pencil icon toggles inline edit
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(store.customerProfile.name);
  const [profileEmail, setProfileEmail] = useState(store.customerProfile.email);
  const [profilePhone, setProfilePhone] = useState(store.customerProfile.phone);

  const [authExpanded, setAuthExpanded] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState(store.customerProfile.email);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const lifetimeSpend = useMemo(
    () =>
      store.orders
        .filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded')
        .reduce((sum, o) => sum + o.total, 0),
    [store.orders]
  );

  const initials = useMemo(() => {
    const parts = (store.customerProfile.name || 'Guest').trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  }, [store.customerProfile.name]);

  const defaultAddr =
    store.customerProfile.addresses.find((a) => a.isDefault) ??
    store.customerProfile.addresses[0] ??
    store.customerProfile.defaultAddress;
  const compactAddr = formatAddressCompact(defaultAddr);

  const handleOpenEdit = () => {
    setProfileName(store.customerProfile.name);
    setProfileEmail(store.customerProfile.email);
    setProfilePhone(store.customerProfile.phone);
    setEditingProfile(true);
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    await updateCustomerProfile({
      name: profileName.trim(),
      email: profileEmail.trim() || store.customerProfile.email,
      phone: profilePhone.trim() || store.customerProfile.phone,
    });
    setEditingProfile(false);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await customerAuth(authMode, {
      name: authName,
      email: authEmail,
      password,
    });
    if (!res.ok) {
      setAuthError(res.error ?? 'Authentication failed.');
    } else {
      setPassword('');
      setAuthExpanded(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFB] sm:bg-white pb-20 lg:pb-14">
      {/* Clean Profile Identity Header — Pencil Icon to Edit */}
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[980px] mx-auto px-3 sm:px-6 py-4 sm:py-6">
          {!editingProfile ? (
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#282C3F] text-white font-display font-bold text-base sm:text-lg flex items-center justify-center shrink-0">
                  {initials || 'AE'}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h1 className="font-display text-lg sm:text-2xl font-bold text-[#282C3F] truncate">
                      {store.customerProfile.name}
                    </h1>
                    <button
                      type="button"
                      onClick={handleOpenEdit}
                      aria-label="Edit profile name and contact"
                      className="w-7 h-7 rounded-lg hover:bg-[#F5F5F6] text-[#535766] hover:text-[#EA580C] inline-flex items-center justify-center cursor-pointer transition-colors shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs text-[#535766] truncate">
                    {store.customerProfile.email}
                  </p>
                  <p className="font-mono text-xs text-[#535766] mt-0.5">
                    {store.customerProfile.phone}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#535766]">
                  Total Spend
                </p>
                <p className="font-mono text-sm sm:text-base font-bold text-[#282C3F] tabular-nums">
                  {formatINR(lifetimeSpend)}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleProfileSave} className="space-y-3">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-base sm:text-lg font-bold text-[#282C3F]">
                  Edit Profile Details
                </h1>
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  aria-label="Cancel profile edit"
                  className="w-8 h-8 rounded-lg hover:bg-[#F5F5F6] flex items-center justify-center text-[#535766] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#535766] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] text-sm text-[#282C3F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#535766] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] text-sm text-[#282C3F]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#535766] mb-1">
                    Mobile Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-[#F5F5F6] border border-[#EDEBED] font-mono text-sm text-[#282C3F]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="h-9 px-3.5 rounded-lg border border-[#EDEBED] text-xs font-bold text-[#535766] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#282C3F] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <div className="max-w-[980px] mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-4">
        {/* Clean 2x2 Quick Shortcuts Grid on Mobile, 4-Col on Desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <Link
            href="/orders"
            className="bg-white border border-[#EDEBED] hover:border-[#EA580C] rounded-2xl p-3.5 flex items-center gap-3 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
              <Package className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#282C3F]">Orders</p>
              <p className="font-mono text-[11px] text-[#535766]">
                {store.orders.length} placed
              </p>
            </div>
          </Link>

          <Link
            href="/account/addresses"
            className="bg-white border border-[#EDEBED] hover:border-[#EA580C] rounded-2xl p-3.5 flex items-center gap-3 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
              <MapPin className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#282C3F]">Addresses</p>
              <p className="font-mono text-[11px] text-[#535766]">
                {store.customerProfile.addresses.length} saved
              </p>
            </div>
          </Link>

          <Link
            href="/wishlist"
            className="bg-white border border-[#EDEBED] hover:border-[#EA580C] rounded-2xl p-3.5 flex items-center gap-3 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-[#FFF1F2] text-[#E11D48] flex items-center justify-center shrink-0">
              <Heart className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#282C3F]">Wishlist</p>
              <p className="font-mono text-[11px] text-[#535766]">
                {store.customerProfile.wishlistProductIds.length} saved
              </p>
            </div>
          </Link>

          <Link
            href="/returns"
            className="bg-white border border-[#EDEBED] hover:border-[#EA580C] rounded-2xl p-3.5 flex items-center gap-3 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] text-[#03A685] flex items-center justify-center shrink-0">
              <Undo2 className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#282C3F]">Returns</p>
              <p className="font-mono text-[11px] text-[#535766]">
                {store.returns.length} active
              </p>
            </div>
          </Link>
        </div>

        {/* Default Delivery Address Card with Pencil Link to Edit */}
        <div className="bg-white border border-[#EDEBED] rounded-2xl p-4 flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#535766]">
              <MapPin className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
              <span>Default Delivery Address · {compactAddr.tag}</span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-[#282C3F]">
              {defaultAddr.fullName} · {defaultAddr.phone}
            </p>
            <p className="text-xs text-[#535766] leading-snug">{compactAddr.locationLine}</p>
          </div>
          <Link
            href="/account/addresses"
            aria-label="Manage or edit saved addresses"
            className="w-8 h-8 rounded-lg border border-[#EDEBED] hover:border-[#EA580C] text-[#282C3F] hover:text-[#EA580C] flex items-center justify-center shrink-0 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Clean Action List Rows */}
        <div className="bg-white border border-[#EDEBED] rounded-2xl divide-y divide-[#EDEBED] overflow-hidden">
          <Link
            href="/orders/track"
            className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFAFB] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Truck className="w-4.5 h-4.5 text-[#EA580C] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#282C3F]">Track Shipment</p>
                <p className="text-xs text-[#535766]">Live courier milestones &amp; AWB</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#535766] shrink-0" aria-hidden="true" />
          </Link>

          <Link
            href="/support"
            className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFAFB] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <HelpCircle className="w-4.5 h-4.5 text-[#EA580C] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#282C3F]">Help &amp; Concierge</p>
                <p className="text-xs text-[#535766]">Order queries, sizing &amp; returns</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#535766] shrink-0" aria-hidden="true" />
          </Link>

          {/* Account Session Row — Compact by Default, Expands on Tap */}
          {customerSession ? (
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <User className="w-4.5 h-4.5 text-[#03A685] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#282C3F]">
                    Signed in · {customerSession.name}
                  </p>
                  <p className="text-xs text-[#535766] truncate">{customerSession.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logoutCustomer}
                className="h-8 px-3 rounded-lg border border-[#EDEBED] hover:border-[#282C3F] text-xs font-bold text-[#282C3F] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => setAuthExpanded((v) => !v)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFAFB] text-left cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Lock className="w-4.5 h-4.5 text-[#282C3F] shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#282C3F]">Sign In or Create Account</p>
                    <p className="text-xs text-[#535766]">Sync orders and saved addresses</p>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#535766] shrink-0 transition-transform ${
                    authExpanded ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {authExpanded && (
                <form
                  onSubmit={handleAuthSubmit}
                  className="px-4 pb-4 pt-2 border-t border-[#EDEBED] space-y-3 bg-[#FAFAFB]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#282C3F]">
                      {authMode === 'login' ? 'Sign in with email' : 'Create new account'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode((m) => (m === 'login' ? 'register' : 'login'));
                        setAuthError(null);
                      }}
                      className="text-xs font-bold text-[#EA580C] hover:underline cursor-pointer"
                    >
                      {authMode === 'login' ? 'Register instead' : 'Sign in instead'}
                    </button>
                  </div>

                  {authError && (
                    <p className="p-2.5 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#E11D48]">
                      {authError}
                    </p>
                  )}

                  {authMode === 'register' && (
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full h-9 px-3 rounded-lg bg-white border border-[#EDEBED] text-sm text-[#282C3F]"
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="Email"
                      className="w-full h-9 px-3 rounded-lg bg-white border border-[#EDEBED] text-sm text-[#282C3F]"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password (min 6 chars)"
                      className="w-full h-9 px-3 rounded-lg bg-white border border-[#EDEBED] text-sm text-[#282C3F]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={customerAuthLoading}
                    className="w-full sm:w-auto h-9 px-5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    {customerAuthLoading
                      ? 'Verifying...'
                      : authMode === 'login'
                        ? 'Sign In'
                        : 'Create Account'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        <PWAInstallButton variant="card" />
      </div>
    </main>
  );
}
