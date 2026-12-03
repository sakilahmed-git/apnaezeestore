'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, MapPin, Plus, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import type { ShippingAddress } from '@/src/types/store';

export default function AddressesPage() {
  const { store, saveAddress, deleteAddress, setDefaultAddress } = useStore();
  const [label, setLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [fullName, setFullName] = useState(store.customerProfile.name);
  const [email, setEmail] = useState(store.customerProfile.email);
  const [phone, setPhone] = useState(store.customerProfile.phone);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(true);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const newAddr: ShippingAddress = {
      id: `addr-${Date.now()}`,
      label,
      fullName,
      email,
      phone,
      street,
      city,
      state: stateVal,
      postalCode,
      isDefault,
    };
    await saveAddress(newAddr);
    setStreet('');
    setCity('');
    setStateVal('');
    setPostalCode('');
  };

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-white border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-9">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#111113] mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Account</span>
          </Link>
          <h1 className="font-display text-3xl font-semibold text-[#111113]">
            Saved Indian Delivery Addresses
          </h1>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {store.customerProfile.addresses.map((addr) => (
            <div
              key={addr.id ?? addr.street}
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between space-y-4 ${
                addr.isDefault ? 'border-[#111113]' : 'border-[#E5E1D8]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {addr.label ?? 'Address'}
                  </span>
                  {addr.isDefault && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#047857]">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Default
                    </span>
                  )}
                </div>
                <p className="font-semibold text-sm text-[#111113] mt-2">{addr.fullName}</p>
                <p className="text-xs text-[#52525B] mt-1 leading-relaxed">
                  {addr.street}
                  <br />
                  {addr.city}, {addr.state} — {addr.postalCode}
                </p>
                <p className="font-mono text-xs text-[#52525B] mt-1.5">{addr.phone}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#F3F1EC]">
                {!addr.isDefault && addr.id ? (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(addr.id!)}
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Set as Default
                  </button>
                ) : (
                  <span className="text-[11px] text-[#52525B]">Primary shipping</span>
                )}
                {addr.id && store.customerProfile.addresses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteAddress(addr.id!)}
                    aria-label="Delete address"
                    className="text-[#71717A] hover:text-[#BE123C] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddAddress}
          className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#111113] flex items-center gap-2">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add New Address</span>
          </h2>

          <div className="flex gap-2">
            {(['Home', 'Work', 'Other'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLabel(l)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  label === l ? 'bg-[#111113] text-white border-[#111113]' : 'border-[#E5E1D8]'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Recipient Name"
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98201 44210"
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="sm:col-span-2 h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
            <input
              type="text"
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="Flat, House No., Street"
              className="sm:col-span-2 h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
            <input
              type="text"
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              placeholder="State"
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-sm"
            />
            <input
              type="text"
              required
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="6-digit PIN Code"
              className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-sm"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-[#141416]">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
              />
              Set as default address
            </label>
          </div>

          <button
            type="submit"
            className="btn-sheen w-full h-11 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
          >
            Save Address
          </button>
        </form>
      </div>
    </main>
  );
}
