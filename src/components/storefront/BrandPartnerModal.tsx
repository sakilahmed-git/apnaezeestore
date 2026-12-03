'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { BrandApplication, ProductCategory } from '../../types/store';

interface BrandPartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitApplication: (application: BrandApplication) => void;
}

export function BrandPartnerModal({
  isOpen,
  onClose,
  onSubmitApplication,
}: BrandPartnerModalProps) {
  const [brandName, setBrandName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [categoryFocus, setCategoryFocus] = useState<ProductCategory>('Workspace');
  const [catalogSize, setCatalogSize] = useState('5');
  const [pitch, setPitch] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSubmittedId(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !contactName.trim() || !contactEmail.trim() || !pitch.trim()) {
      return;
    }
    const created: BrandApplication = {
      id: `app-${Date.now()}`,
      brandName: brandName.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      websiteUrl: websiteUrl.trim() || undefined,
      categoryFocus,
      catalogSize: Math.max(1, Number(catalogSize) || 1),
      pitch: pitch.trim(),
      status: 'SUBMITTED',
      createdAt: new Date().toISOString(),
    };
    onSubmitApplication(created);
    setSubmittedId(created.id);
    setBrandName('');
    setContactName('');
    setContactEmail('');
    setWebsiteUrl('');
    setPitch('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[560px] bg-white border border-[#E6E4DD] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-[#111111]">
        <div className="px-6 py-4 border-b border-[#E6E4DD] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
              Partner Brand Onboarding
            </p>
            <h2
              id="partner-modal-title"
              className="font-serif text-xl font-semibold text-[#111111]"
            >
              Apply to Sell on ApnaEzeeStore
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close partner application dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#52525B] hover:bg-[#F4F3EF] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {submittedId ? (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0]">
                <div className="flex items-center gap-2 text-[#15803D] font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Application Submitted to Store Studio</span>
                </div>
                <p className="mt-2 text-xs text-[#166534] leading-relaxed">
                  Reference <strong className="font-mono text-[#111111]">{submittedId}</strong> is
                  now live in the Store Studio Brands review queue.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="btn-sheen w-full h-[44px] rounded-full bg-[#111111] text-white text-sm font-medium cursor-pointer"
              >
                Return to Storefront
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="partner-brand" className="block text-xs font-medium text-[#52525B] mb-1">
                    Brand / Studio Name
                  </label>
                  <input
                    id="partner-brand"
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Kanso Tactile Studio"
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label htmlFor="partner-contact" className="block text-xs font-medium text-[#52525B] mb-1">
                    Founder / Contact Name
                  </label>
                  <input
                    id="partner-contact"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Kenji Takahashi"
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="partner-email" className="block text-xs font-medium text-[#52525B] mb-1">
                    Work Email
                  </label>
                  <input
                    id="partner-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="kenji@studio.jp"
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label htmlFor="partner-url" className="block text-xs font-medium text-[#52525B] mb-1">
                    Portfolio / Lookbook URL
                  </label>
                  <input
                    id="partner-url"
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://studio.example.com"
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="partner-category" className="block text-xs font-medium text-[#52525B] mb-1">
                    Primary Category
                  </label>
                  <select
                    id="partner-category"
                    value={categoryFocus}
                    onChange={(e) => setCategoryFocus(e.target.value as ProductCategory)}
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  >
                    <option value="Audio & Tech">Audio &amp; Tech</option>
                    <option value="Homeware">Homeware</option>
                    <option value="Carry & Travel">Carry &amp; Travel</option>
                    <option value="Workspace">Workspace</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="partner-skus" className="block text-xs font-medium text-[#52525B] mb-1">
                    Launch SKU Count
                  </label>
                  <input
                    id="partner-skus"
                    type="number"
                    min="1"
                    required
                    value={catalogSize}
                    onChange={(e) => setCatalogSize(e.target.value)}
                    className="w-full h-[42px] px-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="partner-pitch" className="block text-xs font-medium text-[#52525B] mb-1">
                  Materials, Craft &amp; Production Pitch
                </label>
                <textarea
                  id="partner-pitch"
                  rows={3}
                  required
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="Describe your manufacturing origin, batch sizes, and flagship objects..."
                  className="w-full p-3.5 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-sm text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <button
                type="submit"
                className="btn-sheen w-full h-[46px] rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#27272A] cursor-pointer"
              >
                Submit Brand Application
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
