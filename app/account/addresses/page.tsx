'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { validateShippingAddress } from '@/src/lib/addresses';
import type { ShippingAddress } from '@/src/types/store';

export default function AddressesPage() {
  const { store, saveAddress, deleteAddress, setDefaultAddress } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [fullName, setFullName] = useState(store.customerProfile.name);
  const [email, setEmail] = useState(store.customerProfile.email);
  const [phone, setPhone] = useState(store.customerProfile.phone);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setLabel('Home');
    setFullName(store.customerProfile.name);
    setEmail(store.customerProfile.email);
    setPhone(store.customerProfile.phone);
    setStreet('');
    setCity('');
    setStateVal('');
    setPostalCode('');
    setIsDefault(true);
    setErrorMsg(null);
  };

  const handleStartEdit = (addr: ShippingAddress) => {
    setErrorMsg(null);
    setEditingId(addr.id ?? null);
    setLabel(addr.label ?? 'Home');
    setFullName(addr.fullName);
    setEmail(addr.email);
    setPhone(addr.phone);
    setStreet(addr.street);
    setCity(addr.city);
    setStateVal(addr.state ?? '');
    setPostalCode(addr.postalCode);
    setIsDefault(Boolean(addr.isDefault));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const check = validateShippingAddress({
      id: editingId ?? undefined,
      label,
      fullName,
      email,
      phone,
      street,
      city,
      state: stateVal,
      postalCode,
      isDefault,
    });
    if (!check.ok || !check.cleaned) {
      setErrorMsg(check.error ?? 'Please complete all required fields.');
      return;
    }

    await saveAddress({
      ...check.cleaned,
      id: editingId ?? `addr-${Date.now()}`,
    });
    resetForm();
  };

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className="bg-white border-b border-[#EDEBED]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#535766] hover:text-[#EA580C] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Account</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#282C3F]">
            Saved Delivery Addresses
          </h1>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {store.customerProfile.addresses.map((addr) => {
            const isEditingThis = editingId === addr.id;
            return (
              <div
                key={addr.id ?? addr.street}
                className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col justify-between space-y-4 ${
                  isEditingThis
                    ? 'border-[#282C3F] ring-1 ring-[#282C3F]'
                    : addr.isDefault
                      ? 'border-[#EA580C]'
                      : 'border-[#EDEBED]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {addr.label ?? 'Address'}
                    </span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#03A685]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Default
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-sm text-[#282C3F] mt-2">{addr.fullName}</p>
                  <p className="text-xs text-[#535766] mt-1 leading-relaxed">
                    {addr.street}
                    <br />
                    {addr.city}
                    {addr.state ? `, ${addr.state}` : ''} — {addr.postalCode}
                  </p>
                  <p className="font-mono text-xs text-[#535766] mt-1.5">
                    {addr.phone} · {addr.email}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#EDEBED]">
                  {!addr.isDefault && addr.id ? (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(addr.id!)}
                      className="text-xs font-bold text-[#EA580C] hover:underline cursor-pointer"
                    >
                      Set as Default
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#535766]">Primary shipping</span>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(addr)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#282C3F] hover:text-[#EA580C] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    {addr.id && store.customerProfile.addresses.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (editingId === addr.id) resetForm();
                          deleteAddress(addr.id!);
                        }}
                        aria-label="Delete address"
                        className="text-[#535766] hover:text-[#E11D48] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#EDEBED] rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#282C3F] flex items-center gap-2">
              {editingId ? (
                <Pencil className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              )}
              <span>{editingId ? 'Edit Address' : 'Add New Address'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-[#535766] hover:text-[#282C3F] cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {errorMsg && (
            <p className="p-2.5 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-semibold text-[#E11D48]">
              {errorMsg}
            </p>
          )}

          <div className="flex gap-2">
            {(['Home', 'Work', 'Other'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLabel(l)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                  label === l
                    ? 'bg-[#282C3F] text-white border-[#282C3F]'
                    : 'bg-white border-[#EDEBED] text-[#282C3F] hover:border-[#282C3F]'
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
              className="h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] text-sm text-[#282C3F] focus:outline-none focus:border-[#282C3F]"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98201 44210"
              className="h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] font-mono text-sm text-[#282C3F] focus:outline-none focus:border-[#282C3F]"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="sm:col-span-2 h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] text-sm text-[#282C3F] focus:outline-none focus:border-[#282C3F]"
            />
            <input
              type="text"
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="Flat, House No., Street"
              className="sm:col-span-2 h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] text-sm text-[#282C3F] focus:outline-none focus:border-[#282C3F]"
            />
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] text-sm text-[#282C3F] focus:outline-none focus:border-[#282C3F]"
            />
            <input
              type="text"
              value={stateVal}
              onChange={(e) => setStateVal(e.target.value)}
              placeholder="State"
              className="h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] text-sm text-[#282C3F] focus:outline-none focus:border-[#282C3F]"
            />
            <input
              type="text"
              required
              maxLength={6}
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
              placeholder="6-digit PIN Code"
              className="h-10 px-3 rounded-xl bg-[#F5F5F6] border border-[#EDEBED] font-mono text-sm text-[#282C3F] focus:outline-none focus:border-[#282C3F]"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-[#282C3F]">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="accent-[#EA580C]"
              />
              Set as default address
            </label>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer transition-colors"
          >
            {editingId ? 'Save Changes' : 'Save Address'}
          </button>
        </form>
      </div>
    </main>
  );
}
