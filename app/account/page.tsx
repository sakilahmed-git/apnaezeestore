'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, Heart, LogOut, MapPin, Package, Undo2, User } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';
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

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(store.customerProfile.email);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [profileName, setProfileName] = useState(store.customerProfile.name);
  const [profilePhone, setProfilePhone] = useState(store.customerProfile.phone);

  const lifetimeSpend = useMemo(
    () =>
      store.orders
        .filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded')
        .reduce((sum, o) => sum + o.total, 0),
    [store.orders]
  );

  const loyaltyTier =
    lifetimeSpend >= 50000
      ? 'Atelier Patron'
      : lifetimeSpend >= 20000
        ? 'Preferred Member'
        : 'Bazaar Member';

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await customerAuth(authMode, { name, email, password });
    if (!res.ok) {
      setAuthError(res.error ?? 'Authentication failed.');
    } else {
      setPassword('');
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCustomerProfile({ name: profileName, phone: profilePhone });
  };

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-3xl font-bold text-[#0F172A] truncate">
              {store.customerProfile.name}
            </h1>
            <p className="text-xs text-[#64748B] truncate">
              {store.customerProfile.email} · {loyaltyTier}
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-2xl px-3.5 py-2 flex items-center gap-2.5 shrink-0">
            <Award className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            <div>
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#64748B]">
                Spend
              </p>
              <p className="font-mono text-xs sm:text-sm font-bold text-[#0F172A] tabular-nums">
                {formatINR(lifetimeSpend)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8">
        <div className="lg:col-span-7 space-y-4 sm:space-y-6">
          <div className="flex overflow-x-auto sm:overflow-visible snap-x no-scrollbar gap-2.5 px-1 -mx-1 py-1.5 -my-1 sm:mx-0 sm:my-0 sm:px-0 sm:py-0 sm:grid sm:grid-cols-4 sm:gap-3">
            <Link
              href="/orders"
              className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#EA580C] space-y-1 transition-colors min-w-[125px] sm:min-w-0 shrink-0 snap-start"
            >
              <Package className="w-4.5 h-4.5 text-[#EA580C]" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-bold text-[#0F172A]">Orders</p>
              <p className="font-mono text-[11px] text-[#64748B]">{store.orders.length} total</p>
            </Link>
            <Link
              href="/account/addresses"
              className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#EA580C] space-y-1 transition-colors min-w-[125px] sm:min-w-0 shrink-0 snap-start"
            >
              <MapPin className="w-4.5 h-4.5 text-[#EA580C]" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-bold text-[#0F172A]">Addresses</p>
              <p className="font-mono text-[11px] text-[#64748B]">
                {store.customerProfile.addresses.length} saved
              </p>
            </Link>
            <Link
              href="/wishlist"
              className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#EA580C] space-y-1 transition-colors min-w-[125px] sm:min-w-0 shrink-0 snap-start"
            >
              <Heart className="w-4.5 h-4.5 text-[#FB7185]" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-bold text-[#0F172A]">Wishlist</p>
              <p className="font-mono text-[11px] text-[#64748B]">
                {store.customerProfile.wishlistProductIds.length} saved
              </p>
            </Link>
            <Link
              href="/returns"
              className="p-3.5 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#EA580C] space-y-1 transition-colors min-w-[125px] sm:min-w-0 shrink-0 snap-start"
            >
              <Undo2 className="w-4.5 h-4.5 text-[#059669]" aria-hidden="true" />
              <p className="text-xs sm:text-sm font-bold text-[#0F172A]">Returns</p>
              <p className="font-mono text-[11px] text-[#64748B]">{store.returns.length} logged</p>
            </Link>
          </div>

          <form
            onSubmit={handleProfileSave}
            className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Contact Preferences
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] text-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Mobile Phone</label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] font-mono text-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-[#EA580C] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Save Changes
            </button>
          </form>

          <PWAInstallButton variant="card" />
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
          {customerSession ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] flex items-center justify-center">
                  <User className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#059669]">
                    Signed In
                  </p>
                  <p className="font-bold text-base text-[#0F172A]">
                    {customerSession.name}
                  </p>
                  <p className="text-xs text-[#64748B]">{customerSession.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logoutCustomer}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl border border-[#E5E7EB] hover:border-[#0F172A] text-[#0F172A] text-xs font-bold cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  {authMode === 'login' ? 'Sign In' : 'Create Account'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode((m) => (m === 'login' ? 'register' : 'login'));
                    setAuthError(null);
                  }}
                  className="text-xs font-bold text-[#EA580C] hover:underline cursor-pointer"
                >
                  {authMode === 'login' ? 'New here? Register' : 'Already registered? Sign In'}
                </button>
              </div>

              {authError && (
                <p className="p-3 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#E11D48]">
                  {authError}
                </p>
              )}

              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-[#64748B] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] text-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] text-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full h-10 px-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] text-sm text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <button
                type="submit"
                disabled={customerAuthLoading}
                className="w-full h-11 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                {customerAuthLoading
                  ? 'Verifying...'
                  : authMode === 'login'
                    ? 'Sign In to Account'
                    : 'Create Customer Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
