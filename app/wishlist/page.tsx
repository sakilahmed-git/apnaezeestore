'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR, getProductDisplayPricing } from '@/src/lib/pricing';
import { ProductVisual } from '@/src/components/storefront/ProductVisual';

export default function WishlistPage() {
  const { store, addToBag, toggleWishlist } = useStore();
  const savedProducts = store.customerProfile.wishlistProductIds
    .map((id) => store.products.find((p) => p.id === id && p.active))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <main className="min-h-screen pb-16">
      <section className="bg-[#FAF9F6] border-b border-[#E5E1D8]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C2410C]">
            Saved Items &amp; Price Alerts
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111113] mt-1">
            Your Wishlist ({savedProducts.length})
          </h1>
          <p className="text-sm text-[#52525B] mt-1.5">
            Active deal savings and low-stock counts update dynamically as store pricing changes.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {savedProducts.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-2xl p-12 text-center space-y-4">
            <Heart className="w-10 h-10 text-[#52525B] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-[#111113]">
              No saved objects yet
            </h2>
            <p className="text-sm text-[#52525B] max-w-md mx-auto">
              Tap the heart icon on any piece while browsing to track stock levels and price drops.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#111113] text-white text-xs font-semibold"
            >
              <span>Explore Store</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {savedProducts.map((product) => {
              const firstAvailable =
                product.variants.find((v) => v.stock > 0) ?? product.variants[0];
              const pricing = getProductDisplayPricing(
                product,
                firstAvailable?.priceDelta ?? 0,
                store.campaigns
              );

              return (
                <div
                  key={product.id}
                  className="bg-white border border-[#E5E1D8] rounded-xl overflow-hidden flex flex-col"
                >
                  <Link
                    href={`/product/${product.slug}`}
                    className="aspect-[4/3] bg-[#F3F1EC] overflow-hidden block"
                  >
                    <ProductVisual product={product} className="w-full h-full" />
                  </Link>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      {pricing.discountPercent > 0 && (
                        <p className="text-[11px] font-mono font-semibold text-[#C2410C] flex items-center gap-1 mb-1">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          Price Drop: {pricing.discountPercent}% OFF
                        </p>
                      )}
                      <Link
                        href={`/product/${product.slug}`}
                        className="font-semibold text-sm text-[#111113] hover:text-[#1D4ED8] line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#52525B] mt-0.5">
                        {firstAvailable?.label} ·{' '}
                        {firstAvailable && firstAvailable.stock <= 4
                          ? `Only ${firstAvailable.stock} left`
                          : 'In Stock'}
                      </p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-mono text-base font-semibold text-[#111113] tabular-nums">
                          {formatINR(pricing.effectiveUnitPrice)}
                        </span>
                        {pricing.compareAtPrice && (
                          <span className="font-mono text-xs text-[#71717A] line-through tabular-nums">
                            {formatINR(pricing.compareAtPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-[#F3F1EC]">
                      <button
                        type="button"
                        disabled={!firstAvailable || firstAvailable.stock <= 0}
                        onClick={() => {
                          if (!firstAvailable) return;
                          addToBag(product.id, firstAvailable.id, 1, true);
                        }}
                        className="flex-1 h-9 rounded-lg bg-[#111113] text-white hover:bg-[#27272A] disabled:opacity-45 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Move to Bag</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="w-9 h-9 rounded-lg border border-[#E5E1D8] hover:border-[#BE123C] text-[#52525B] hover:text-[#BE123C] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
