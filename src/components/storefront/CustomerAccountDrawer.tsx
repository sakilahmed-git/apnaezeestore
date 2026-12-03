'use client';

import React, { useEffect, useState } from 'react';
import { Heart, MapPin, Package, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CustomerProfile, Order, Product } from '../../types/store';
import { formatCurrency } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface CustomerAccountDrawerProps {
  isOpen: boolean;
  profile: CustomerProfile;
  products: Product[];
  orders: Order[];
  onClose: () => void;
  onUpdateProfile: (profile: CustomerProfile) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onTrackOrder: (orderId: string) => void;
}

export function CustomerAccountDrawer({
  isOpen,
  profile,
  products,
  orders,
  onClose,
  onUpdateProfile,
  onToggleWishlist,
  onQuickAdd,
  onTrackOrder,
}: CustomerAccountDrawerProps) {
  const [tab, setTab] = useState<'wishlist' | 'orders' | 'profile'>('wishlist');
  const [draft, setDraft] = useState<CustomerProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const wishlistedProducts = products.filter(
    (p) => p.active && profile.wishlistProductIds.includes(p.id)
  );
  const customerOrders = orders.filter(
    (o) =>
      o.customerEmail.toLowerCase() === profile.email.toLowerCase() ||
      o.customerName.toLowerCase() === profile.name.toLowerCase()
  );
  const displayedOrders = customerOrders.length > 0 ? customerOrders : orders.slice(0, 3);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...draft,
      name: draft.defaultAddress.fullName,
      email: draft.defaultAddress.email,
      phone: draft.defaultAddress.phone,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[480px] bg-white border-l border-[#E6E4DD] h-full flex flex-col shadow-2xl overflow-hidden text-[#111111]">
        <div className="px-5 md:px-6 py-4 border-b border-[#E6E4DD] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
              Customer Account
            </p>
            <h2
              id="account-drawer-title"
              className="font-serif text-xl font-semibold text-[#111111]"
            >
              {profile.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer account"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#52525B] hover:bg-[#F4F3EF] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Sub-navigation */}
        <div className="px-5 md:px-6 py-3 border-b border-[#E6E4DD] flex gap-2 shrink-0 bg-[#FBFBF9]">
          {(
            [
              { id: 'wishlist', label: `Saved (${wishlistedProducts.length})`, icon: Heart },
              { id: 'orders', label: `Orders (${displayedOrders.length})`, icon: Package },
              { id: 'profile', label: 'Address Book', icon: MapPin },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex-1 h-[36px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white'
                    : 'bg-white text-[#52525B] hover:text-[#111111] border border-[#E6E4DD]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 md:px-6 py-5">
          {tab === 'wishlist' && (
            <div className="space-y-3">
              {wishlistedProducts.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#52525B]">
                  Tap the heart icon on any catalog object to keep it in your saved shortlist.
                </div>
              ) : (
                wishlistedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="p-3.5 rounded-2xl border border-[#E6E4DD] bg-[#F8F7F4] flex items-center gap-3.5"
                  >
                    <div className="w-16 h-14 rounded-xl overflow-hidden border border-[#E6E4DD] shrink-0 bg-white">
                      <ProductVisual
                        product={product}
                        zoomOnHover={false}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#111111] truncate">
                        {product.name}
                      </p>
                      <p className="font-mono text-xs text-[#52525B] tabular-nums mt-0.5">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onQuickAdd(product)}
                        aria-label={`Move ${product.name} to bag`}
                        className="px-3.5 h-9 rounded-full bg-[#111111] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-[#27272A]"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from saved`}
                        className="w-9 h-9 rounded-full border border-[#D4D2CA] bg-white flex items-center justify-center text-[#52525B] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-3">
              {displayedOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl border border-[#E6E4DD] bg-[#F8F7F4] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-[#111111]">
                      {order.id}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8]">
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#52525B]">
                    {order.items.map((i) => `${i.productName} × ${i.quantity}`).join(', ')}
                  </p>
                  <div className="pt-2 border-t border-[#E6E4DD] flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#111111] tabular-nums">
                      {formatCurrency(order.total)} · {order.paymentMethod}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onTrackOrder(order.id);
                        onClose();
                      }}
                      className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Inspect Timeline →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <p className="text-xs text-[#52525B]">
                Saved details pre-populate Express Checkout whenever you place an order.
              </p>
              <div>
                <label htmlFor="prof-name" className="block text-xs font-medium text-[#52525B] mb-1">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={draft.defaultAddress.fullName}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      defaultAddress: { ...draft.defaultAddress, fullName: e.target.value },
                    })
                  }
                  className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-email" className="block text-xs font-medium text-[#52525B] mb-1">
                    Email
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    required
                    value={draft.defaultAddress.email}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        defaultAddress: { ...draft.defaultAddress, email: e.target.value },
                      })
                    }
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111]"
                  />
                </div>
                <div>
                  <label htmlFor="prof-phone" className="block text-xs font-medium text-[#52525B] mb-1">
                    Phone
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    required
                    value={draft.defaultAddress.phone}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        defaultAddress: { ...draft.defaultAddress, phone: e.target.value },
                      })
                    }
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="prof-street" className="block text-xs font-medium text-[#52525B] mb-1">
                  Street Address
                </label>
                <input
                  id="prof-street"
                  type="text"
                  required
                  value={draft.defaultAddress.street}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      defaultAddress: { ...draft.defaultAddress, street: e.target.value },
                    })
                  }
                  className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prof-city" className="block text-xs font-medium text-[#52525B] mb-1">
                    City
                  </label>
                  <input
                    id="prof-city"
                    type="text"
                    required
                    value={draft.defaultAddress.city}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        defaultAddress: { ...draft.defaultAddress, city: e.target.value },
                      })
                    }
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111]"
                  />
                </div>
                <div>
                  <label htmlFor="prof-zip" className="block text-xs font-medium text-[#52525B] mb-1">
                    Postal Code
                  </label>
                  <input
                    id="prof-zip"
                    type="text"
                    required
                    value={draft.defaultAddress.postalCode}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        defaultAddress: { ...draft.defaultAddress, postalCode: e.target.value },
                      })
                    }
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-sm text-[#111111]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn-sheen w-full h-[44px] rounded-full bg-[#111111] text-white text-xs font-semibold hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                {savedNotice ? 'Saved Delivery Details' : 'Save Address & Contact'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
