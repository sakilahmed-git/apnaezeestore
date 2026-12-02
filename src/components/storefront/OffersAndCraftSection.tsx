'use client';

import React from 'react';
import { Check, Tag } from 'lucide-react';
import type { Offer } from '../../types/store';
import { formatCurrency } from '../../lib/pricing';

interface OffersAndCraftSectionProps {
  offers: Offer[];
  appliedPromoCode: string | null;
  onApplyOfferCode: (code: string) => void;
}

export function OffersAndCraftSection({
  offers,
  appliedPromoCode,
  onApplyOfferCode,
}: OffersAndCraftSectionProps) {
  const activeOffers = offers.filter((o) => o.active);

  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 md:py-14 border-t border-[#E3E3DE]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Active Privileges & Offers */}
        <div className="lg:col-span-7">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6E6D68]">
            Direct Commercial Privileges
          </p>
          <h2
            id="offers-heading"
            className="mt-2 font-display text-2xl md:text-3xl font-semibold tracking-tight text-[#111110]"
          >
            Active Seasonal Offers
          </h2>
          <p className="mt-2 text-sm text-[#575652] max-w-[54ch]">
            Every promotion below is synchronized live with Store Studio and applies instantly in your bag.
          </p>

          {activeOffers.length === 0 ? (
            <div className="mt-6 bg-white border border-[#E3E3DE] rounded-2xl p-6 text-sm text-[#575652]">
              No active seasonal promo codes right now. Standard free express shipping above $150 remains active.
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {activeOffers.map((offer) => {
                const isApplied =
                  appliedPromoCode?.toUpperCase() === offer.code.toUpperCase();
                return (
                  <div
                    key={offer.id}
                    className="bg-white border border-[#E3E3DE] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#6E6D68]">
                        <span className="font-mono font-semibold text-[#111110]">
                          {offer.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {offer.type === 'percentage'
                            ? `${offer.value}% off`
                            : `${formatCurrency(offer.value)} off`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Min. {formatCurrency(offer.minSubtotal)}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-semibold text-[#111110]">
                        {offer.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#575652]">{offer.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onApplyOfferCode(offer.code)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                        isApplied
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#111110] text-white hover:bg-[#1D4ED8]'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Applied to Bag</span>
                        </>
                      ) : (
                        <>
                          <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Apply {offer.code}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Craftsmanship & Ecosystem Foundation */}
        <div className="lg:col-span-5 bg-white border border-[#E3E3DE] rounded-2xl p-6 md:p-8">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6E6D68]">
            Connected Ecosystem
          </p>
          <h3 className="mt-2 font-display text-xl md:text-2xl font-semibold text-[#111110] text-balance">
            Built for direct retail, mobile clients, and real-time operations.
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#575652]">
            Every object in the ApnaEzeeStore catalog is sourced directly from audited partners in Germany, Japan, and Denmark—with synchronized inventory across web, mobile companion APIs, and warehouse fulfillment.
          </p>

          <dl className="mt-6 pt-6 border-t border-[#ECECE7] space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[#6E6D68]">Material Standards</dt>
              <dd className="text-sm font-medium text-[#111110] text-right">
                6061 Aluminum · 316L Steel · Stoneware
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[#6E6D68]">Checkout Options</dt>
              <dd className="text-sm font-medium text-[#111110] text-right">
                Instant Card &amp; Verified Cash on Delivery
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-[#6E6D68]">Partner Reliability</dt>
              <dd className="font-mono text-sm font-medium text-[#111110] tabular-nums">
                98.6% On-Time Fulfillment
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
