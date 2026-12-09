'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Flame, Heart, ShoppingBag, Trash2 } from 'lucide-react';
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
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <h1 className="font-display text-lg sm:text-3xl font-bold text-[#0B1936]">
              Wishlist
            </h1>
            <span className="font-mono text-xs font-bold text-[#EA580C]">
              ({savedProducts.length})
            </span>
          </div>
          <Link href="/shop" className="text-xs font-bold text-[#EA580C] hover:underline">
            Browse Store →
          </Link>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {savedProducts.length === 0 ? (
          <div className="bg-white border border-[#F1E2D0] rounded-2xl p-10 text-center space-y-3">
            <Heart className="w-9 h-9 text-[#FB7185] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#0B1936]">
              No saved items yet
            </h2>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 h-10 px-6 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white text-xs font-bold"
            >
              <span>Explore Store</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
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
                    className="aspect-[4/3.4] bg-[#FFF8F0] overflow-hidden block relative"
                  >
                    <ProductVisual product={product} className="w-full h-full" />
                    {pricing.discountPercent > 0 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#EA580C] to-[#FB7185] text-white font-mono text-[9.5px] font-bold inline-flex items-center gap-1">
                        <Flame className="w-2.5 h-2.5" aria-hidden="true" />
                        {pricing.discountPercent}% OFF
                      </span>
                    )}
                  </Link>
                  <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                    <div>
                      <Link
                        href={`/product/${product.slug}`}
                        className="font-bold text-xs sm:text-sm text-[#0B1936] hover:text-[#EA580C] line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-[11px] text-[#4E5B73] truncate mt-0.5">
                        {firstAvailable?.label}
                      </p>
                      <div className="mt-1.5 flex items-baseline gap-1.5">
                        <span className="font-mono text-sm sm:text-base font-bold text-[#0B1936] tabular-nums">
                          {formatINR(pricing.effectiveUnitPrice)}
                        </span>
                        {pricing.compareAtPrice && (
                          <span className="font-mono text-[10.5px] text-[#94A3B8] line-through tabular-nums">
                            {formatINR(pricing.compareAtPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1.5 pt-2 border-t border-[#F7EAD9]">
                      <button
                        type="button"
                        disabled={!firstAvailable || firstAvailable.stock <= 0}
                        onClick={() => {
                          if (!firstAvailable) return;
                          addToBag(product.id, firstAvailable.id, 1, true);
                        }}
                        className="flex-1 h-8 rounded-full bg-gradient-to-r from-[#EA580C] to-[#C2410C] text-white hover:from-[#C2410C] hover:to-[#9A3412] disabled:opacity-45 text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="w-8 h-8 rounded-full border border-[#F1E2D0] hover:border-[#E11D48] text-[#4E5B73] hover:text-[#E11D48] flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
