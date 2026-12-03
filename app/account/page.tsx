'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, Heart, LogOut, MapPin, Package, Undo2, User } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/lib/pricing';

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
        ? 'Studio Collector'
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
    <main className="min-h-screen pb-16">
      <section className="bg-[#EFF4FF] border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D4ED8]">
              Customer Hub
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-1">
              {store.customerProfile.name}
            </h1>
            <p className="text-sm text-[#52525B] mt-1">
              {store.customerProfile.email} · {loyaltyTier}
            </p>
          </div>

          <div className="bg-white border border-[#DBEAFE] rounded-xl px-5 py-3 flex items-center gap-3">
            <Award className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#52525B]">
                Verified Lifetime Spend
              </p>
              <p className="font-mono text-base font-semibold text-[#111113] tabular-nums">
                {formatINR(lifetimeSpend)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Navigation & Profile */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              href="/orders"
              className="p-4 rounded-xl bg-white border border-[#E5E1D8] hover:border-[#111113] space-y-1.5"
            >
              <Package className="w-5 h-5 text-[#1D4ED8]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#111113]">Orders</p>
              <p className="font-mono text-xs text-[#52525B]">{store.orders.length} total</p>
            </Link>
            <Link
              href="/account/addresses"
              className="p-4 rounded-xl bg-white border border-[#E5E1D8] hover:border-[#111113] space-y-1.5"
            >
              <MapPin className="w-5 h-5 text-[#C2410C]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#111113]">Addresses</p>
              <p className="font-mono text-xs text-[#52525B]">
                {store.customerProfile.addresses.length} saved
              </p>
            </Link>
            <Link
              href="/wishlist"
              className="p-4 rounded-xl bg-white border border-[#E5E1D8] hover:border-[#111113] space-y-1.5"
            >
              <Heart className="w-5 h-5 text-[#BE123C]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#111113]">Wishlist</p>
              <p className="font-mono text-xs text-[#52525B]">
                {store.customerProfile.wishlistProductIds.length} saved
              </p>
            </Link>
            <Link
              href="/returns"
              className="p-4 rounded-xl bg-white border border-[#E5E1D8] hover:border-[#111113] space-y-1.5"
            >
              <Undo2 className="w-5 h-5 text-[#047857]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#111113]">Returns</p>
              <p className="font-mono text-xs text-[#52525B]">{store.returns.length} logged</p>
            </Link>
          </div>

          <form
            onSubmit={handleProfileSave}
            className="bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#111113]">
              Contact Preferences
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">Mobile Phone</label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="h-10 px-5 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
            >
              Save Profile Changes
            </button>
          </form>
        </div>

        {/* Right Customer Auth Card */}
        <div className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4">
          {customerSession ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#EFF4FF] text-[#1D4ED8] flex items-center justify-center">
                  <User className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#047857]">
                    Active Signed Session
                  </p>
                  <p className="font-semibold text-base text-[#111113]">
                    {customerSession.name}
                  </p>
                  <p className="text-xs text-[#52525B]">{customerSession.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logoutCustomer}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-full border border-[#E5E1D8] hover:border-[#111113] text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[#111113]">
                  {authMode === 'login' ? 'Sign In' : 'Create Account'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode((m) => (m === 'login' ? 'register' : 'login'));
                    setAuthError(null);
                  }}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  {authMode === 'login' ? 'New here? Register' : 'Already registered? Sign In'}
                </button>
              </div>

              {authError && (
                <p className="p-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] text-xs text-[#BE123C]">
                  {authError}
                </p>
              )}

              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-[#52525B] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#52525B] mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={customerAuthLoading}
                className="btn-sheen w-full h-11 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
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
