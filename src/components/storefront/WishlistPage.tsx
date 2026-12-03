import React from 'react';
import { ArrowRight, Heart, ShoppingBag } from 'lucide-react';
import type { Brand, Campaign, Product } from '../../types/store';
import type { StorefrontRoute } from '../../types/navigation';
import { ProductCard } from './ProductCard';

interface WishlistPageProps {
  products: Product[];
  brands: Brand[];
  campaigns: Campaign[];
  wishlistProductIds: string[];
  onNavigate: (route: StorefrontRoute) => void;
  onOpenProduct: (product: Product, variantId?: string) => void;
  onQuickView: (product: Product, variantId?: string) => void;
  onQuickAdd: (product: Product, variantId?: string) => void;
  onToggleWishlist: (productId: string) => void;
  onMoveAllToBag: () => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  products,
  brands,
  campaigns,
  wishlistProductIds,
  onNavigate,
  onOpenProduct,
  onQuickView,
  onQuickAdd,
  onToggleWishlist,
  onMoveAllToBag,
}) => {
  const savedProducts = products.filter(
    (p) => p.active && wishlistProductIds.includes(p.id)
  );
  const recommendedProducts = products
    .filter((p) => p.active && !wishlistProductIds.includes(p.id))
    .slice(0, 4);

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-16">
      {/* Page Header */}
      <section className="bg-[#F2EFE8] border-b border-[#E5E2DA]">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A2B1F]">
              Saved Collection
            </p>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#141210]">
              Your Wishlist ({savedProducts.length})
            </h1>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Track limited studio runs and move favorites straight into your bag when ready.
            </p>
          </div>

          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={onMoveAllToBag}
              className="btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Move All to Bag</span>
            </button>
          )}
        </div>
      </section>

      {/* Saved Items */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-10">
        {savedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                brands={brands}
                campaigns={campaigns}
                isWishlisted
                onOpenProduct={onOpenProduct}
                onQuickView={onQuickView}
                onQuickAdd={onQuickAdd}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white border border-[#E5E2DA] p-12 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#FAF2F0] text-[#9A2B1F] flex items-center justify-center mx-auto mb-4">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#141210]">
              Your wishlist is waiting
            </h2>
            <p className="mt-2 text-sm text-[#57534E]">
              Tap the heart icon on any studio piece to save finishes you want to compare or collect later.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'catalog', category: 'All' })}
              className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141210] text-white text-xs font-semibold hover:bg-[#0F3D33] transition-colors cursor-pointer"
            >
              <span>Explore Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Complementary Discovery */}
      {recommendedProducts.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-14">
          <div className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F3D33]">
              Discover More
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#141210]">
              Objects You Might Also Like
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                brands={brands}
                campaigns={campaigns}
                isWishlisted={false}
                onOpenProduct={onOpenProduct}
                onQuickView={onQuickView}
                onQuickAdd={onQuickAdd}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
