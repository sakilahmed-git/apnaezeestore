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
    <main className="min-h-screen bg-[#FFFBF5] pb-16">
      <section className="bg-sunset-aura border-b border-[#F1E2D0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-9">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#EA580C]">
            Saved Items &amp; Price Alerts
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1936] mt-1">
            Your Wishlist ({savedProducts.length})
          </h1>
          <p className="text-xs sm:text-sm text-[#4E5B73] mt-1">
            Live stock alerts and markdowns update automatically.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {savedProducts.length === 0 ? (
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-12 text-center space-y-4">
            <Heart className="w-10 h-10 text-[#FB7185] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#0B1936]">
              No saved items yet
            </h2>
            <p className="text-sm text-[#4E5B73] max-w-md mx-auto">
              Tap the heart icon on any product card to track stock levels and price drops.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs font-bold"
            >
              <span>Explore Store</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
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
                  className="bg-white border border-[#F1E2D0] rounded-2xl overflow-hidden flex flex-col"
                >
                  <Link
                    href={`/product/${product.slug}`}
                    className="aspect-[4/3] bg-[#FFF8F0] overflow-hidden block"
                  >
                    <ProductVisual product={product} className="w-full h-full" />
                  </Link>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      {pricing.discountPercent > 0 && (
                        <p className="text-[11px] font-mono font-bold text-[#EA580C] flex items-center gap-1 mb-1">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          Price Drop: {pricing.discountPercent}% OFF
                        </p>
                      )}
                      <Link
                        href={`/product/${product.slug}`}
                        className="font-bold text-sm text-[#0B1936] hover:text-[#EA580C] line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#4E5B73] mt-0.5">
                        {firstAvailable?.label} ·{' '}
                        {firstAvailable && firstAvailable.stock <= 4
                          ? `Only ${firstAvailable.stock} left`
                          : 'In Stock'}
                      </p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-mono text-base font-bold text-[#0B1936] tabular-nums">
                          {formatINR(pricing.effectiveUnitPrice)}
                        </span>
                        {pricing.compareAtPrice && (
                          <span className="font-mono text-xs text-[#94A3B8] line-through tabular-nums">
                            {formatINR(pricing.compareAtPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-[#F7EAD9]">
                      <button
                        type="button"
                        disabled={!firstAvailable || firstAvailable.stock <= 0}
                        onClick={() => {
                          if (!firstAvailable) return;
                          addToBag(product.id, firstAvailable.id, 1, true);
                        }}
                        className="flex-1 h-9 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white hover:from-[#C2410C] hover:to-[#9A3412] disabled:opacity-45 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Move to Bag</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="w-9 h-9 rounded-full border border-[#F1E2D0] hover:border-[#E11D48] text-[#4E5B73] hover:text-[#E11D48] flex items-center justify-center cursor-pointer"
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
