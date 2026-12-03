'use client';

import React, { useState } from 'react';
import { CalendarClock, Layers, Plus, Sparkles, Tag, Trash2 } from 'lucide-react';
import type {
  Bundle,
  Campaign,
  CampaignType,
  CartRewardTier,
  EmployeeAccount,
  Offer,
  OfferType,
  Product,
} from '../../types/store';
import {
  calculateBundleSubtotal,
  formatCurrency,
  getCampaignRemainingUnits,
} from '../../lib/pricing';
import { hasPermission } from '../../lib/permissions';

interface CampaignsOffersManagerProps {
  campaigns: Campaign[];
  bundles: Bundle[];
  rewardTiers: CartRewardTier[];
  offers: Offer[];
  products: Product[];
  activeEmployee: EmployeeAccount;
  onToggleCampaignPublished: (campaignId: string) => void;
  onCreateCampaign: (campaign: Campaign) => void;
  onToggleBundleActive: (bundleId: string) => void;
  onToggleRewardTierActive: (tierId: string) => void;
  onCreateOffer: (offer: Offer) => void;
  onToggleOfferActive: (offerId: string) => void;
  onDeleteOffer: (offerId: string) => void;
}

export function CampaignsOffersManager({
  campaigns,
  bundles,
  rewardTiers,
  offers,
  products,
  activeEmployee,
  onToggleCampaignPublished,
  onCreateCampaign,
  onToggleBundleActive,
  onToggleRewardTierActive,
  onCreateOffer,
  onToggleOfferActive,
  onDeleteOffer,
}: CampaignsOffersManagerProps) {
  const canManageOffers = hasPermission(activeEmployee, 'offers:manage');
  const canManageCampaigns = hasPermission(activeEmployee, 'campaigns:manage');

  const [showCampaignForm, setShowCampaignForm] = useState(false);
  const [campName, setCampName] = useState('');
  const [campType, setCampType] = useState<CampaignType>('SEASONAL');
  const [campDiscountValue, setCampDiscountValue] = useState('12');
  const [campStockCap, setCampStockCap] = useState('30');
  const [campProductId, setCampProductId] = useState(products[0]?.id ?? '');

  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerCode, setOfferCode] = useState('');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerType, setOfferType] = useState<OfferType>('percentage');
  const [offerValue, setOfferValue] = useState('10');
  const [offerMinSpend, setOfferMinSpend] = useState('100');

  const handleCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageCampaigns || !campName.trim() || !campProductId) return;
    const created: Campaign = {
      id: `camp-${Date.now()}`,
      slug: campName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: campName.trim(),
      type: campType,
      headline: `${campDiscountValue}% seasonal pricing on curated release`,
      discountType: 'percentage',
      discountValue: Math.max(1, Math.min(80, Number(campDiscountValue) || 10)),
      startsAt: new Date().toISOString(),
      endsAt: '2027-06-30T23:59:59.000Z',
      published: true,
      productIds: [campProductId],
      dealStockCap: Math.max(1, Number(campStockCap) || 25),
      dealSold: 0,
    };
    onCreateCampaign(created);
    setCampName('');
    setShowCampaignForm(false);
  };

  const handleOfferSubmit = (e: React.FormEvent) => {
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
    onCreateOffer(created);
    setOfferCode('');
    setOfferTitle('');
    setShowOfferForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Seasonal Campaigns */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#111111]">
              Seasonal Campaigns &amp; Drop Allocations
            </h2>
            <p className="text-xs text-[#52525B] mt-0.5">
              Time-bounded campaigns adjust unit pricing live across storefront cards and bags.
            </p>
          </div>
          <button
            type="button"
            disabled={!canManageCampaigns}
            onClick={() => setShowCampaignForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 h-[40px] rounded-full bg-[#111111] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#27272A] disabled:bg-[#E4E4E7] disabled:text-[#71717A] disabled:cursor-not-allowed cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Campaign</span>
          </button>
        </div>

        {showCampaignForm && canManageCampaigns && (
          <form
            onSubmit={handleCampaignSubmit}
            className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2">
                <label htmlFor="camp-name" className="block text-xs font-medium text-[#52525B] mb-1">
                  Campaign Name
                </label>
                <input
                  id="camp-name"
                  type="text"
                  required
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  placeholder="Spring Acoustics Showcase"
                  className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A]"
                />
              </div>
              <div>
                <label htmlFor="camp-type" className="block text-xs font-medium text-[#52525B] mb-1">
                  Type
                </label>
                <select
                  id="camp-type"
                  value={campType}
                  onChange={(e) => setCampType(e.target.value as CampaignType)}
                  className="w-full h-[40px] px-3 rounded-xl border border-[#D4D2CA] text-xs bg-[#F8F7F4] text-[#111111]"
                >
                  <option value="SEASONAL">SEASONAL</option>
                  <option value="FESTIVE">FESTIVE</option>
                  <option value="FLASH">FLASH</option>
                </select>
              </div>
              <div>
                <label htmlFor="camp-pct" className="block text-xs font-medium text-[#52525B] mb-1">
                  Discount (%)
                </label>
                <input
                  id="camp-pct"
                  type="number"
                  min="1"
                  max="80"
                  required
                  value={campDiscountValue}
                  onChange={(e) => setCampDiscountValue(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs text-[#111111]"
                />
              </div>
              <div>
                <label htmlFor="camp-cap" className="block text-xs font-medium text-[#52525B] mb-1">
                  Unit Cap
                </label>
                <input
                  id="camp-cap"
                  type="number"
                  min="1"
                  required
                  value={campStockCap}
                  onChange={(e) => setCampStockCap(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs text-[#111111]"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex-1 max-w-sm">
                <label htmlFor="camp-prod" className="block text-xs font-medium text-[#52525B] mb-1">
                  Featured Object
                </label>
                <select
                  id="camp-prod"
                  value={campProductId}
                  onChange={(e) => setCampProductId(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-xl border border-[#D4D2CA] text-xs bg-[#F8F7F4] text-[#111111]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatCurrency(p.price)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 h-[40px] rounded-full bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold cursor-pointer"
                >
                  Publish Campaign
                </button>
                <button
                  type="button"
                  onClick={() => setShowCampaignForm(false)}
                  className="px-4 h-[40px] rounded-full border border-[#D4D2CA] text-xs text-[#52525B] hover:text-[#111111] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {campaigns.map((camp) => {
            const rem = getCampaignRemainingUnits(camp);
            return (
              <div
                key={camp.id}
                className="bg-white border border-[#E6E4DD] rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#71717A]">
                    <CalendarClock className="w-3.5 h-3.5 text-[#B45309]" aria-hidden="true" />
                    <span className="font-mono font-semibold text-[#111111]">{camp.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-[#52525B]">
                      {camp.discountType === 'percentage'
                        ? `${camp.discountValue}% off`
                        : `${formatCurrency(camp.discountValue)} off`}
                    </span>
                    {rem !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#B45309]">
                          {camp.dealSold}/{camp.dealStockCap} sold
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#111111]">
                    {camp.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">{camp.headline}</p>
                </div>

                <button
                  type="button"
                  disabled={!canManageCampaigns}
                  onClick={() => onToggleCampaignPublished(camp.id)}
                  className={`px-3 h-[34px] rounded-full text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-45 ${
                    camp.published
                      ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                      : 'bg-[#F4F3EF] text-[#52525B] border border-[#E6E4DD]'
                  }`}
                >
                  {camp.published ? 'Live' : 'Draft'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Curated Hardware Bundles & Tiered Cart Rewards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[#111111]">
              Curated Hardware Sets
            </h3>
          </div>
          <div className="divide-y divide-[#ECEAE3]">
            {bundles.map((bundle) => {
              const { bundleTotal, savings } = calculateBundleSubtotal(bundle, products);
              return (
                <div
                  key={bundle.id}
                  className="py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#111111]">{bundle.title}</p>
                    <p className="font-mono text-[11px] text-[#71717A] tabular-nums">
                      {formatCurrency(bundleTotal)} (Save {bundle.discountPercent}% ·{' '}
                      {formatCurrency(savings)})
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canManageCampaigns}
                    onClick={() => onToggleBundleActive(bundle.id)}
                    className={`px-3 h-8 rounded-full font-semibold cursor-pointer disabled:opacity-45 ${
                      bundle.active
                        ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                        : 'bg-[#F4F3EF] text-[#52525B] border border-[#E6E4DD]'
                    }`}
                  >
                    {bundle.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-[#111111]">
              Automated Cart Reward Tiers
            </h3>
          </div>
          <div className="divide-y divide-[#ECEAE3]">
            {rewardTiers.map((tier) => (
              <div
                key={tier.id}
                className="py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#111111]">{tier.label}</p>
                  <p className="font-mono text-[11px] text-[#71717A] tabular-nums">
                    Unlocks at {formatCurrency(tier.threshold)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!canManageCampaigns}
                  onClick={() => onToggleRewardTierActive(tier.id)}
                  className={`px-3 h-8 rounded-full font-semibold cursor-pointer disabled:opacity-45 ${
                    tier.active
                      ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                      : 'bg-[#F4F3EF] text-[#52525B] border border-[#E6E4DD]'
                  }`}
                >
                  {tier.active ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Promo Codes Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-[#111111]">
              Promotional Codes
            </h3>
          </div>
          <button
            type="button"
            disabled={!canManageOffers}
            onClick={() => setShowOfferForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 h-[38px] rounded-full bg-white border border-[#D4D2CA] text-[#111111] text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#111111] hover:text-white hover:border-[#111111] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Promo Offer</span>
          </button>
        </div>

        {showOfferForm && canManageOffers && (
          <form
            onSubmit={handleOfferSubmit}
            className="bg-white border border-[#E6E4DD] rounded-2xl p-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label htmlFor="off-code" className="block text-xs font-medium text-[#52525B] mb-1">
                  Code
                </label>
                <input
                  id="off-code"
                  type="text"
                  required
                  value={offerCode}
                  onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                  placeholder="WINTER20"
                  className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs uppercase text-[#111111] placeholder:text-[#71717A]"
                />
              </div>
              <div>
                <label htmlFor="off-title" className="block text-xs font-medium text-[#52525B] mb-1">
                  Campaign Title
                </label>
                <input
                  id="off-title"
                  type="text"
                  required
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  placeholder="Winter Archive Privilege"
                  className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] text-xs text-[#111111] placeholder:text-[#71717A]"
                />
              </div>
              <div>
                <label htmlFor="off-type" className="block text-xs font-medium text-[#52525B] mb-1">
                  Discount Type
                </label>
                <select
                  id="off-type"
                  value={offerType}
                  onChange={(e) => setOfferType(e.target.value as OfferType)}
                  className="w-full h-[40px] px-3 rounded-xl border border-[#D4D2CA] text-xs bg-[#F8F7F4] text-[#111111]"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed USD ($)</option>
                </select>
              </div>
              <div>
                <label htmlFor="off-val" className="block text-xs font-medium text-[#52525B] mb-1">
                  Value
                </label>
                <input
                  id="off-val"
                  type="number"
                  min="1"
                  required
                  value={offerValue}
                  onChange={(e) => setOfferValue(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs text-[#111111]"
                />
              </div>
              <div>
                <label htmlFor="off-min" className="block text-xs font-medium text-[#52525B] mb-1">
                  Min. Subtotal ($)
                </label>
                <input
                  id="off-min"
                  type="number"
                  min="0"
                  required
                  value={offerMinSpend}
                  onChange={(e) => setOfferMinSpend(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-xl bg-[#F8F7F4] border border-[#D4D2CA] font-mono text-xs text-[#111111]"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 h-[38px] rounded-full bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold cursor-pointer"
              >
                Launch Offer
              </button>
              <button
                type="button"
                onClick={() => setShowOfferForm(false)}
                className="px-4 h-[38px] rounded-full border border-[#D4D2CA] text-xs text-[#52525B] hover:text-[#111111] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="bg-white border border-[#E6E4DD] rounded-2xl divide-y divide-[#ECEAE3]">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#B45309]">{offer.code}</span>
                  <span aria-hidden="true" className="text-[#71717A]">·</span>
                  <span className="text-[#52525B]">
                    {offer.type === 'percentage'
                      ? `${offer.value}% off`
                      : `${formatCurrency(offer.value)} off`}
                  </span>
                  <span aria-hidden="true" className="text-[#71717A]">·</span>
                  <span className="font-mono text-[#71717A] tabular-nums">
                    {offer.redemptions} redemptions
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#111111]">{offer.title}</p>
                <p className="text-xs text-[#52525B]">{offer.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={!canManageOffers}
                  onClick={() => onToggleOfferActive(offer.id)}
                  className={`px-3 h-[34px] rounded-full text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                    offer.active
                      ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                      : 'bg-[#F4F3EF] text-[#52525B] border border-[#E6E4DD]'
                  }`}
                >
                  {offer.active ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  disabled={!canManageOffers}
                  onClick={() => onDeleteOffer(offer.id)}
                  aria-label={`Delete offer ${offer.code}`}
                  className="p-2 rounded-lg text-[#71717A] hover:text-[#DC2626] disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
