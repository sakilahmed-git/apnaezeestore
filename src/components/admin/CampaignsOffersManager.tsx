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
  formatINR,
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
  onCreateCampaign: (campaign: Omit<Campaign, 'id' | 'dealSold'>) => void;
  onToggleBundleActive: (bundleId: string) => void;
  onToggleRewardTierActive: (tierId: string) => void;
  onCreateOffer: (offer: Omit<Offer, 'id' | 'redemptions'>) => void;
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
  const [campDiscountValue, setCampDiscountValue] = useState('15');
  const [campStockCap, setCampStockCap] = useState('30');
  const [campProductId, setCampProductId] = useState(products[0]?.id ?? '');

  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerCode, setOfferCode] = useState('');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerType, setOfferType] = useState<OfferType>('percentage');
  const [offerValue, setOfferValue] = useState('10');
  const [offerMinSpend, setOfferMinSpend] = useState('3000');

  const handleCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageCampaigns || !campName.trim() || !campProductId) return;
    onCreateCampaign({
      slug: campName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: campName.trim(),
      type: campType,
      headline: `${campDiscountValue}% promotional pricing on curated release`,
      discountType: 'percentage',
      discountValue: Math.max(1, Math.min(80, Number(campDiscountValue) || 10)),
      startsAt: new Date().toISOString(),
      endsAt: '2027-06-30T23:59:59.000Z',
      published: true,
      productIds: [campProductId],
      dealStockCap: Math.max(1, Number(campStockCap) || 25),
    });
    setCampName('');
    setShowCampaignForm(false);
  };

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageOffers || !offerCode.trim() || !offerTitle.trim()) return;
    onCreateOffer({
      code: offerCode.trim().toUpperCase(),
      title: offerTitle.trim(),
      description: `${
        offerType === 'percentage'
          ? `${offerValue}% off`
          : `${formatINR(Number(offerValue) || 0)} off`
      } on orders of ${formatINR(Number(offerMinSpend) || 0)} or more.`,
      type: offerType,
      value: Math.max(1, Number(offerValue) || 10),
      minSubtotal: Math.max(0, Number(offerMinSpend) || 0),
      active: true,
      expiresAt: '2027-12-31T23:59:59.000Z',
    });
    setOfferCode('');
    setOfferTitle('');
    setShowOfferForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Campaigns */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#111113]">
              Seasonal Campaigns &amp; Flash Drops
            </h2>
            <p className="text-xs text-[#52525B] mt-0.5">
              Time-bounded campaigns adjust unit INR pricing across storefront cards and bags.
            </p>
          </div>
          <button
            type="button"
            disabled={!canManageCampaigns}
            onClick={() => setShowCampaignForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-[#111113] text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Campaign</span>
          </button>
        </div>

        {showCampaignForm && canManageCampaigns && (
          <form
            onSubmit={handleCampaignSubmit}
            className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={campName}
                onChange={(e) => setCampName(e.target.value)}
                placeholder="Monsoon Acoustic Week"
                className="lg:col-span-2 h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
              <select
                value={campType}
                onChange={(e) => setCampType(e.target.value as CampaignType)}
                className="h-10 px-3 rounded-lg border border-[#E5E1D8] text-xs bg-[#FAF9F6]"
              >
                <option value="SEASONAL">SEASONAL</option>
                <option value="FESTIVE">FESTIVE</option>
                <option value="FLASH">FLASH</option>
              </select>
              <input
                type="number"
                min="1"
                max="80"
                required
                value={campDiscountValue}
                onChange={(e) => setCampDiscountValue(e.target.value)}
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
              <input
                type="number"
                min="1"
                required
                value={campStockCap}
                onChange={(e) => setCampStockCap(e.target.value)}
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <select
                value={campProductId}
                onChange={(e) => setCampProductId(e.target.value)}
                className="h-10 px-3 rounded-lg border border-[#E5E1D8] text-xs bg-[#FAF9F6] max-w-sm flex-1"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatINR(p.price)})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-5 h-10 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
              >
                Publish Campaign
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {campaigns.map((camp) => {
            const rem = getCampaignRemainingUnits(camp);
            return (
              <div
                key={camp.id}
                className="bg-white border border-[#E5E1D8] rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#71717A]">
                    <CalendarClock className="w-3.5 h-3.5 text-[#C2410C]" aria-hidden="true" />
                    <span className="font-mono font-semibold text-[#111113]">{camp.type}</span> ·{' '}
                    <span className="tabular-nums text-[#52525B]">
                      {camp.discountType === 'percentage'
                        ? `${camp.discountValue}% off`
                        : `${formatINR(camp.discountValue)} off`}
                    </span>
                    {rem !== null && (
                      <span className="font-mono tabular-nums text-[#C2410C]">
                        · {camp.dealSold}/{camp.dealStockCap} sold
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#111113]">
                    {camp.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#52525B]">{camp.headline}</p>
                </div>

                <button
                  type="button"
                  disabled={!canManageCampaigns}
                  onClick={() => onToggleCampaignPublished(camp.id)}
                  className={`px-3 h-8 rounded-full text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-45 ${
                    camp.published
                      ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                      : 'bg-[#F3F1EC] text-[#52525B] border border-[#E5E1D8]'
                  }`}
                >
                  {camp.published ? 'Live' : 'Draft'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bundles & Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-[#111113]">
              Curated Studio Bundles
            </h3>
          </div>
          <div className="divide-y divide-[#F3F1EC]">
            {bundles.map((bundle) => {
              const { bundleTotal, savings } = calculateBundleSubtotal(bundle, products);
              return (
                <div key={bundle.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#111113]">{bundle.title}</p>
                    <p className="font-mono text-[11px] text-[#71717A] tabular-nums">
                      {formatINR(bundleTotal)} (Save {bundle.discountPercent}% · {formatINR(savings)})
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!canManageCampaigns}
                    onClick={() => onToggleBundleActive(bundle.id)}
                    className={`px-3 h-8 rounded-full font-semibold cursor-pointer disabled:opacity-45 ${
                      bundle.active
                        ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                        : 'bg-[#F3F1EC] text-[#52525B] border border-[#E5E1D8]'
                    }`}
                  >
                    {bundle.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-[#111113]">
              Spend &amp; Save Cart Tiers
            </h3>
          </div>
          <div className="divide-y divide-[#F3F1EC]">
            {rewardTiers.map((tier) => (
              <div key={tier.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-[#111113]">{tier.label}</p>
                  <p className="font-mono text-[11px] text-[#71717A] tabular-nums">
                    Unlocks at {formatINR(tier.threshold)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!canManageCampaigns}
                  onClick={() => onToggleRewardTierActive(tier.id)}
                  className={`px-3 h-8 rounded-full font-semibold cursor-pointer disabled:opacity-45 ${
                    tier.active
                      ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                      : 'bg-[#F3F1EC] text-[#52525B] border border-[#E5E1D8]'
                  }`}
                >
                  {tier.active ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Promo Codes */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold text-[#111113]">Promotional Codes</h3>
          </div>
          <button
            type="button"
            disabled={!canManageOffers}
            onClick={() => setShowOfferForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full bg-white border border-[#E5E1D8] hover:bg-[#111113] hover:text-white text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Promo Offer</span>
          </button>
        </div>

        {showOfferForm && canManageOffers && (
          <form
            onSubmit={handleOfferSubmit}
            className="bg-white border border-[#E5E1D8] rounded-2xl p-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={offerCode}
                onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                placeholder="DIWALI20"
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs uppercase"
              />
              <input
                type="text"
                required
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                placeholder="Festive Privilege"
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] text-xs"
              />
              <select
                value={offerType}
                onChange={(e) => setOfferType(e.target.value as OfferType)}
                className="h-10 px-3 rounded-lg border border-[#E5E1D8] text-xs bg-[#FAF9F6]"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed INR (₹)</option>
              </select>
              <input
                type="number"
                min="1"
                required
                value={offerValue}
                onChange={(e) => setOfferValue(e.target.value)}
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
              <input
                type="number"
                min="0"
                required
                value={offerMinSpend}
                onChange={(e) => setOfferMinSpend(e.target.value)}
                placeholder="Min ₹"
                className="h-10 px-3 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] font-mono text-xs"
              />
            </div>
            <button
              type="submit"
              className="px-5 h-9 rounded-full bg-[#111113] text-white text-xs font-semibold cursor-pointer"
            >
              Launch Offer
            </button>
          </form>
        )}

        <div className="bg-white border border-[#E5E1D8] rounded-2xl divide-y divide-[#F3F1EC]">
          {offers.map((offer) => (
            <div key={offer.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#C2410C]">{offer.code}</span> ·{' '}
                  <span className="text-[#52525B]">
                    {offer.type === 'percentage'
                      ? `${offer.value}% off`
                      : `${formatINR(offer.value)} off`}
                  </span>{' '}
                  ·{' '}
                  <span className="font-mono text-[#71717A] tabular-nums">
                    {offer.redemptions} redemptions
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#111113]">{offer.title}</p>
                <p className="text-xs text-[#52525B]">{offer.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={!canManageOffers}
                  onClick={() => onToggleOfferActive(offer.id)}
                  className={`px-3 h-8 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-45 ${
                    offer.active
                      ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                      : 'bg-[#F3F1EC] text-[#52525B] border border-[#E5E1D8]'
                  }`}
                >
                  {offer.active ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  disabled={!canManageOffers}
                  onClick={() => onDeleteOffer(offer.id)}
                  aria-label={`Delete offer ${offer.code}`}
                  className="p-2 rounded-lg text-[#71717A] hover:text-[#BE123C] disabled:opacity-40 cursor-pointer"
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
