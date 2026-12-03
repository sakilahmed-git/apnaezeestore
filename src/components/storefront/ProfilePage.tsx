import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CreditCard,
  Heart,
  MapPin,
  Package,
  Sliders,
} from 'lucide-react';
import type { CustomerProfile, Order, Product } from '../../types/store';
import type { StorefrontRoute } from '../../types/navigation';
import { formatMoney } from '../../lib/pricing';

interface ProfilePageProps {
  profile: CustomerProfile;
  orders: Order[];
  products: Product[];
  onUpdateProfile: (profile: CustomerProfile) => void;
  onNavigate: (route: StorefrontRoute) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  orders,
  products,
  onUpdateProfile,
  onNavigate,
}) => {
  const [draft, setDraft] = useState(profile.defaultAddress);
  const [paymentPref, setPaymentPref] = useState<'Card' | 'Cash on Delivery'>(
    profile.preferredPaymentMethod ?? 'Card'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const lifetimeSpend = orders.reduce((sum, o) => sum + o.total, 0);
  const savedCount = products.filter((p) =>
    profile.wishlistProductIds.includes(p.id)
  ).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      defaultAddress: draft,
      preferredPaymentMethod: paymentPref,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-16">
      {/* Header */}
      <section className="bg-[#F2EFE8] border-b border-[#E5E2DA]">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F3D33]">
            Member Account
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#141210]">
            Welcome back, {profile.defaultAddress.fullName}
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Manage your ApnaEzee Privé membership, saved delivery details, and payment preferences.
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Membership Card + Quick Portals */}
          <div className="lg:col-span-5 space-y-5">
            {/* ApnaEzee Privé Card */}
            <div className="rounded-3xl bg-gradient-to-br from-[#0F3D33] via-[#0B2E26] to-[#141210] text-white p-7 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5C17B]">
                  <Award className="w-4 h-4" />
                  ApnaEzee Privé Collector
                </span>
                <span className="font-mono text-xs text-[#A7C4BB]">Active Tier</span>
              </div>

              <h2 className="mt-4 font-serif text-2xl font-semibold">
                {profile.defaultAddress.fullName}
              </h2>
              <p className="text-xs text-[#C7DAD3]">{profile.defaultAddress.email}</p>

              <div className="mt-6 pt-5 border-t border-white/15 grid grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-[#A7C4BB]">Orders</p>
                  <p className="mt-0.5 font-mono text-lg font-bold">{orders.length}</p>
                </div>
                <div>
                  <p className="text-[#A7C4BB]">Saved</p>
                  <p className="mt-0.5 font-mono text-lg font-bold">{savedCount}</p>
                </div>
                <div>
                  <p className="text-[#A7C4BB]">Lifetime</p>
                  <p className="mt-0.5 font-mono text-lg font-bold">
                    {formatMoney(lifetimeSpend)}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-white/10 px-4 py-3 text-xs text-[#F5EFE0]">
                Complimentary Express Delivery ($150+) &amp; Automatic 10% Collector Privilege ($420+) enabled on all orders.
              </div>
            </div>

            {/* Quick Navigation Portals */}
            <div className="bg-white border border-[#E5E2DA] rounded-3xl p-5 space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'orders' })}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-[#FAF9F6] border border-transparent hover:border-[#E5E2DA] transition-all cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#141210]">
                  <Package className="w-4 h-4 text-[#0F3D33]" />
                  <span>Orders &amp; Parcel Tracking ({orders.length})</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#78716C]" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate({ page: 'wishlist' })}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-[#FAF9F6] border border-transparent hover:border-[#E5E2DA] transition-all cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#141210]">
                  <Heart className="w-4 h-4 text-[#9A2B1F]" />
                  <span>Saved Wishlist ({savedCount})</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#78716C]" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate({ page: 'studio' })}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-[#FAF9F6] border border-transparent hover:border-[#E5E2DA] transition-all cursor-pointer"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#141210]">
                  <Sliders className="w-4 h-4 text-[#6E471B]" />
                  <span>Store Studio (Merchant &amp; Operations)</span>
                </span>
                <ArrowRight className="w-4 h-4 text-[#78716C]" />
              </button>
            </div>
          </div>

          {/* RIGHT: Editable Shipping Address & Payment Preference */}
          <form
            onSubmit={handleSave}
            className="lg:col-span-7 bg-white border border-[#E5E2DA] rounded-3xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center gap-2 pb-4 border-b border-[#EFECE5]">
              <MapPin className="w-4 h-4 text-[#0F3D33]" />
              <h2 className="font-serif text-2xl font-semibold text-[#141210]">
                Delivery Address &amp; Checkout Preferences
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#DCD7CC] text-sm text-[#141210] focus:outline-none focus:border-[#0F3D33]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#DCD7CC] text-sm text-[#141210] focus:outline-none focus:border-[#0F3D33]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#DCD7CC] text-sm text-[#141210] focus:outline-none focus:border-[#0F3D33]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  required
                  value={draft.postalCode}
                  onChange={(e) => setDraft({ ...draft, postalCode: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#DCD7CC] text-sm font-mono text-[#141210] focus:outline-none focus:border-[#0F3D33]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={draft.street}
                  onChange={(e) => setDraft({ ...draft, street: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#DCD7CC] text-sm text-[#141210] focus:outline-none focus:border-[#0F3D33]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#DCD7CC] text-sm text-[#141210] focus:outline-none focus:border-[#0F3D33]"
                />
              </div>
            </div>

            <div className="pt-2">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-3">
                <CreditCard className="w-4 h-4" />
                <span>Preferred Checkout Method</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['Card', 'Cash on Delivery'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentPref(method)}
                    className={`p-3.5 rounded-2xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                      paymentPref === method
                        ? 'border-[#0F3D33] bg-[#F5F9F7] text-[#0F3D33] ring-1 ring-[#0F3D33]'
                        : 'border-[#E5E2DA] text-[#57534E] hover:border-[#A8A29E]'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFECE5] flex items-center justify-between gap-4">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                  <Check className="w-4 h-4" />
                  Profile preferences updated
                </span>
              ) : (
                <span className="text-xs text-[#78716C]">
                  Auto-fills checkout across future orders.
                </span>
              )}

              <button
                type="submit"
                className="btn-sheen px-6 py-3 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};
