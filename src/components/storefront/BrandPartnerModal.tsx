'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { ProductCategory } from '../../types/store';

export function BrandPartnerModal() {
  const { isPartnerModalOpen, setIsPartnerModalOpen, submitBrandApplication } = useStore();
  const [brandName, setBrandName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [gstin, setGstin] = useState('');
  const [categoryFocus, setCategoryFocus] = useState<ProductCategory>('Men');
  const [catalogSize, setCatalogSize] = useState('6');
  const [pitch, setPitch] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isPartnerModalOpen) {
      setSubmittedId(null);
      setErrorMsg(null);
    }
  }, [isPartnerModalOpen]);

  useEffect(() => {
    if (!isPartnerModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPartnerModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isPartnerModalOpen, setIsPartnerModalOpen]);

  if (!isPartnerModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await submitBrandApplication({
      brandName,
      contactName,
      contactEmail,
      websiteUrl: websiteUrl || undefined,
      gstin: gstin || undefined,
      categoryFocus,
      catalogSize: Math.max(1, Number(catalogSize) || 1),
      pitch,
    });
    setSubmitting(false);
    if (!res.ok || !res.application) {
      setErrorMsg(res.error ?? 'Could not submit application.');
      return;
    }
    setSubmittedId(res.application.id);
    setBrandName('');
    setContactName('');
    setContactEmail('');
    setWebsiteUrl('');
    setGstin('');
    setPitch('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsPartnerModalOpen(false);
      }}
    >
      <div className="w-full max-w-[580px] bg-white border border-[#F1E2D0] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-[#0B1936]">
        <div className="px-6 py-4 bg-sunset-header border-b border-[#FED7AA] flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
              Partner Brand Onboarding
            </p>
            <h2 id="partner-modal-title" className="font-display text-xl font-bold text-[#0B1936]">
              Apply to Sell on ApnaEzeeStore
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsPartnerModalOpen(false)}
            aria-label="Close partner dialog"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4E5B73] hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {submittedId ? (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]">
                <div className="flex items-center gap-2 text-[#047857] font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Application Submitted to Store Studio</span>
                </div>
                <p className="mt-2 text-xs text-[#065F46] leading-relaxed">
                  Reference <strong className="font-mono">{submittedId}</strong> is now queued in
                  the Store Studio Brands &amp; Sellers review board.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPartnerModalOpen(false)}
                className="btn-sheen w-full h-11 rounded-full bg-[#0B1936] text-white text-sm font-semibold cursor-pointer"
              >
                Return to Storefront
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <p className="p-3 rounded-lg bg-[#FFE4E6] border border-[#FECDD3] text-xs font-medium text-[#E11D48]">
                  {errorMsg}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="partner-brand" className="block text-xs font-medium text-[#4E5B73] mb-1">
                    Brand / Studio Name
                  </label>
                  <input
                    id="partner-brand"
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Deccan Loom Works"
                    className="w-full h-10 px-3 rounded-lg bg-[#FFFBF5] border border-[#F1E2D0] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="partner-contact" className="block text-xs font-medium text-[#4E5B73] mb-1">
                    Founder / Contact Name
                  </label>
                  <input
                    id="partner-contact"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Nandini Rao"
                    className="w-full h-10 px-3 rounded-lg bg-[#FFFBF5] border border-[#F1E2D0] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="partner-email" className="block text-xs font-medium text-[#4E5B73] mb-1">
                    Work Email
                  </label>
                  <input
                    id="partner-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="founder@brand.in"
                    className="w-full h-10 px-3 rounded-lg bg-[#FFFBF5] border border-[#F1E2D0] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="partner-gst" className="block text-xs font-medium text-[#4E5B73] mb-1">
                    GSTIN (Optional)
                  </label>
                  <input
                    id="partner-gst"
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    placeholder="29ABCDE1234F1Z5"
                    className="w-full h-10 px-3 rounded-lg bg-[#FFFBF5] border border-[#F1E2D0] font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label htmlFor="partner-category" className="block text-xs font-medium text-[#4E5B73] mb-1">
                    Primary Department
                  </label>
                  <select
                    id="partner-category"
                    value={categoryFocus}
                    onChange={(e) => setCategoryFocus(e.target.value as ProductCategory)}
                    className="w-full h-10 px-3 rounded-lg bg-[#FFFBF5] border border-[#F1E2D0] text-sm"
                  >
                    <option value="Men">Men&apos;s Apparel</option>
                    <option value="Women">Women&apos;s Fashion</option>
                    <option value="Footwear & Carry">Footwear &amp; Carry</option>
                    <option value="Audio & Tech">Audio &amp; Tech</option>
                    <option value="Workspace">Workspace</option>
                    <option value="Home & Living">Home &amp; Living</option>
                    <option value="Grooming & Fragrance">Grooming &amp; Fragrance</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="partner-skus" className="block text-xs font-medium text-[#4E5B73] mb-1">
                    Launch SKUs
                  </label>
                  <input
                    id="partner-skus"
                    type="number"
                    min="1"
                    required
                    value={catalogSize}
                    onChange={(e) => setCatalogSize(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#FFFBF5] border border-[#F1E2D0] font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="partner-pitch" className="block text-xs font-medium text-[#4E5B73] mb-1">
                  Materials, Origin &amp; Craft Pitch
                </label>
                <textarea
                  id="partner-pitch"
                  rows={3}
                  required
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="Tell us about your craft origin, batch production, and hero products..."
                  className="w-full p-3 rounded-lg bg-[#FFFBF5] border border-[#F1E2D0] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-sheen w-full h-11 rounded-full bg-gradient-to-r from-[#F97316] to-[#C2410C] text-white text-sm font-semibold hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Brand Application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
