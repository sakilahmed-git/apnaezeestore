'use client';

import React from 'react';
import { ArrowUpRight, Check, Layers, Plus, Tag } from 'lucide-react';
import type { Brand, Bundle, Offer, Product } from '../../types/store';
import { calculateBundleSubtotal, formatCurrency } from '../../lib/pricing';
import { ProductVisual } from './ProductVisual';

interface OffersAndCraftSectionProps {
  offers: Offer[];
  bundles: Bundle[];
  products: Product[];
  brands: Brand[];
  appliedPromoCode: string | null;
  onApplyOfferCode: (code: string) => void;
  onAddBundleToBag: (bundle: Bundle) => void;
  onOpenPartnerModal: () => void;
}

export function OffersAndCraftSection({
  offers,
  bundles,
  products,
  brands,
  appliedPromoCode,
  onApplyOfferCode,
  onAddBundleToBag,
  onOpenPartnerModal,
}: OffersAndCraftSectionProps) {
  const activeOffers = offers.filter((o) => o.active);
  const activeBundles = bundles.filter((b) => b.active);
  const activeBrands = brands.filter((b) => b.status === 'ACTIVE');

  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className="scroll-mt-20 max-w-[1280px] mx-auto px-4 md:px-8 py-12 md:py-16 border-t border-[#E6E4DD] space-y-12"
    >
      {/* Curated Hardware Sets with Visual Thumbnails */}
      {activeBundles.length > 0 && (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B45309]">
                Paired Releases
              </p>
              <h2 className="mt-1.5 font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#111111]">
                Curated Hardware Sets
              </h2>
            </div>
            <p className="text-xs text-[#52525B]">
              Paired reductions apply automatically inside your shopping bag.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeBundles.map((bundle) => {
              const { regularTotal, bundleTotal, savings } = calculateBundleSubtotal(
                bundle,
                products
              );
              const bundleProducts = bundle.items
                .map((item) => products.find((p) => p.id === item.productId))
                .filter((p): p is Product => Boolean(p));

              return (
                <article
                  key={bundle.id}
                  className="bg-white border border-[#E6E4DD] hover:border-[#C5C2B8] transition-colors rounded-2xl p-6 md:p-7 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#52525B]">
                      <Layers className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                      <span className="font-mono font-semibold text-[#111111]">
                        Save {bundle.discountPercent}%
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#15803D] font-medium tabular-nums">
                        {formatCurrency(savings)} off set
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-serif text-xl font-semibold text-[#111111]">
                      {bundle.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#52525B]">{bundle.subtitle}</p>

                    {/* Included Object Thumbnails */}
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {bundleProducts.map((prod) => (
                        <div
                          key={prod.id}
                          className="flex items-center gap-2.5 pr-3 p-1.5 rounded-xl bg-[#F8F7F4] border border-[#E6E4DD]"
                        >
                          <div className="w-11 h-9 rounded-lg overflow-hidden bg-[#F4F3EF] shrink-0">
                            <ProductVisual
                              product={prod}
                              zoomOnHover={false}
                              className="w-full h-full"
                            />
                          </div>
                          <span className="text-xs font-medium text-[#111111]">{prod.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#ECEAE3] flex items-center justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xl font-semibold text-[#111111] tabular-nums">
                        {formatCurrency(bundleTotal)}
                      </span>
                      <span className="font-mono text-xs text-[#71717A] line-through tabular-nums">
                        {formatCurrency(regularTotal)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddBundleToBag(bundle)}
                      className="btn-sheen inline-flex items-center gap-1.5 px-5 h-[42px] rounded-full bg-[#111111] text-white text-xs font-semibold hover:bg-[#27272A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Complete Set</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Split: Active Seasonal Promo Codes + Curated Design Houses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pt-8 border-t border-[#E6E4DD]">
        <div className="lg:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B45309]">
            Checkout Privileges
          </p>
          <h2
            id="offers-heading"
            className="mt-1.5 font-serif text-2xl md:text-3xl font-semibold tracking-tight text-[#111111]"
          >
            Seasonal Promo Offers
          </h2>
          <p className="mt-1.5 text-sm text-[#52525B] max-w-[54ch]">
            Tap any code below to apply it directly to your shopping bag.
          </p>

          {activeOffers.length === 0 ? (
            <div className="mt-6 bg-white border border-[#E6E4DD] rounded-2xl p-6 text-sm text-[#52525B]">
              No active promo codes right now. Complimentary express delivery on orders over $150 remains active.
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {activeOffers.map((offer) => {
                const isApplied =
                  appliedPromoCode?.toUpperCase() === offer.code.toUpperCase();
                return (
                  <div
                    key={offer.id}
                    className="bg-white border border-[#E6E4DD] hover:border-[#C5C2B8] transition-colors rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#52525B]">
                        <span className="font-mono font-semibold text-[#B45309]">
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
                      <h3 className="mt-1 font-display text-base font-semibold text-[#111111]">
                        {offer.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#52525B]">{offer.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onApplyOfferCode(offer.code)}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 h-[40px] rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                        isApplied
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#F4F3EF] border border-[#E2DFD7] text-[#111111] hover:bg-[#111111] hover:text-white hover:border-[#111111]'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <>
                          <Tag className="w-3.5 h-3.5 text-[#B45309]" aria-hidden="true" />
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

        {/* Curated Brand Directory & Partner With Us */}
        <div className="lg:col-span-5 bg-[#F8F7F4] border border-[#E6E4DD] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B45309]">
              Partner Brand House
            </p>
            <h3 className="mt-2 font-serif text-xl md:text-2xl font-semibold text-[#111111] text-balance">
              Independent studios unified under one fulfillment standard.
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
              Alongside ApnaEzee Atelier in-house editions, select acoustic, ceramic, and horology houses distribute directly here.
            </p>

            <ul className="mt-5 divide-y divide-[#E6E4DD] border-t border-b border-[#E6E4DD]">
              {activeBrands.slice(0, 4).map((brand) => (
                <li
                  key={brand.id}
                  className="py-3 flex items-baseline justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#111111]">{brand.name}</span>
                    <span className="block text-[11px] text-[#71717A]">{brand.origin}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#52525B] shrink-0">
                    {brand.tier === 'IN_HOUSE' ? 'In-House' : 'Partner Studio'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onOpenPartnerModal}
            className="w-full h-[44px] px-5 rounded-full bg-white border border-[#D4D2CA] text-[#111111] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors cursor-pointer"
          >
            <span>Apply as a Partner Brand</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
