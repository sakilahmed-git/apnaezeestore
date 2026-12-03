import type {
  Brand,
  Campaign,
  DepartmentSlug,
  OccasionKey,
  Product,
  ProductCategory,
} from '../types/store';
import { getProductDisplayPricing, getProductTotalStock } from './pricing';

export type SortMode =
  | 'featured'
  | 'popular'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'discount'
  | 'rating';

export type PriceBand = 'all' | 'under-2500' | '2500-7500' | '7500-15000' | '15000-plus';

export interface CatalogFilterCriteria {
  query?: string;
  departmentSlug?: DepartmentSlug | 'all';
  category?: ProductCategory | 'All';
  subcategory?: string | 'all';
  brandId?: string | 'all';
  priceBand?: PriceBand;
  colorName?: string | 'all';
  size?: string | 'all';
  minDiscount?: number;
  inStockOnly?: boolean;
  minRating?: number;
  occasion?: OccasionKey | 'all';
  onlyDeals?: boolean;
  onlyNew?: boolean;
  onlyTrending?: boolean;
  onlyBestseller?: boolean;
  giftableOnly?: boolean;
  giftRecipient?: 'For Her' | 'For Him' | 'For Home' | 'For Creators' | 'all';
  sort?: SortMode;
}

export function filterAndSortProducts(
  products: Product[],
  brands: Brand[],
  campaigns: Campaign[],
  criteria: CatalogFilterCriteria,
  nowIso?: string
): Product[] {
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const queryNorm = (criteria.query ?? '').trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (!product.active) return false;

    if (
      criteria.departmentSlug &&
      criteria.departmentSlug !== 'all' &&
      product.departmentSlug !== criteria.departmentSlug
    ) {
      return false;
    }

    if (criteria.category && criteria.category !== 'All' && product.category !== criteria.category) {
      return false;
    }

    if (
      criteria.subcategory &&
      criteria.subcategory !== 'all' &&
      product.subcategory.toLowerCase() !== criteria.subcategory.toLowerCase()
    ) {
      return false;
    }

    if (criteria.brandId && criteria.brandId !== 'all' && product.brandId !== criteria.brandId) {
      return false;
    }

    if (criteria.onlyNew && !product.newArrival) return false;
    if (criteria.onlyTrending && !product.trending) return false;
    if (criteria.onlyBestseller && !product.bestseller) return false;
    if (criteria.giftableOnly && !product.giftable) return false;

    if (
      criteria.giftRecipient &&
      criteria.giftRecipient !== 'all' &&
      !(product.giftRecipients ?? []).includes(criteria.giftRecipient)
    ) {
      return false;
    }

    if (
      criteria.occasion &&
      criteria.occasion !== 'all' &&
      !(product.occasions ?? []).includes(criteria.occasion)
    ) {
      return false;
    }

    if (criteria.inStockOnly && getProductTotalStock(product) <= 0) {
      return false;
    }

    if (criteria.minRating && (product.rating ?? 4.7) < criteria.minRating) {
      return false;
    }

    if (criteria.colorName && criteria.colorName !== 'all') {
      const targetColor = criteria.colorName.toLowerCase();
      const hasColor = product.variants.some(
        (v) =>
          (v.colorName ?? v.label).toLowerCase().includes(targetColor) ||
          v.label.toLowerCase().includes(targetColor)
      );
      if (!hasColor) return false;
    }

    if (criteria.size && criteria.size !== 'all') {
      const hasSize = product.variants.some(
        (v) => (v.size ?? 'One Size').toLowerCase() === criteria.size!.toLowerCase()
      );
      if (!hasSize) return false;
    }

    const pricing = getProductDisplayPricing(product, 0, campaigns, nowIso);

    if (criteria.onlyDeals && !pricing.onDeal && !pricing.compareAtPrice) {
      return false;
    }

    if (criteria.minDiscount && pricing.discountPercent < criteria.minDiscount) {
      return false;
    }

    if (criteria.priceBand && criteria.priceBand !== 'all') {
      const p = pricing.effectiveUnitPrice;
      if (criteria.priceBand === 'under-2500' && p >= 2500) return false;
      if (criteria.priceBand === '2500-7500' && (p < 2500 || p > 7500)) return false;
      if (criteria.priceBand === '7500-15000' && (p < 7500 || p > 15000)) return false;
      if (criteria.priceBand === '15000-plus' && p <= 15000) return false;
    }

    if (queryNorm) {
      const brand = brandById.get(product.brandId);
      const haystack = [
        product.name,
        product.subtitle,
        product.category,
        product.subcategory,
        product.editorialNote,
        brand?.name ?? '',
        ...(product.occasions ?? []),
        ...product.materials,
        ...product.variants.map((v) => `${v.label} ${v.sku}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(queryNorm)) return false;
    }

    return true;
  });

  const sortMode = criteria.sort ?? 'featured';

  return [...filtered].sort((a, b) => {
    const pA = getProductDisplayPricing(a, 0, campaigns, nowIso);
    const pB = getProductDisplayPricing(b, 0, campaigns, nowIso);

    switch (sortMode) {
      case 'price-asc':
        return pA.effectiveUnitPrice - pB.effectiveUnitPrice;
      case 'price-desc':
        return pB.effectiveUnitPrice - pA.effectiveUnitPrice;
      case 'discount':
        return pB.discountPercent - pA.discountPercent;
      case 'rating':
        return (b.rating ?? 4.7) - (a.rating ?? 4.7);
      case 'popular':
        return (b.reviewCount ?? 40) - (a.reviewCount ?? 40);
      case 'newest':
        return (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0);
      case 'featured':
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
    }
  });
}

export function extractCatalogFacets(products: Product[]) {
  const sizes = new Set<string>();
  const colors = new Set<string>();
  const subcategories = new Set<string>();

  for (const p of products) {
    if (!p.active) continue;
    subcategories.add(p.subcategory);
    for (const v of p.variants) {
      if (v.size) sizes.add(v.size);
      if (v.colorName) colors.add(v.colorName);
    }
  }

  return {
    sizes: Array.from(sizes),
    colors: Array.from(colors),
    subcategories: Array.from(subcategories).sort(),
  };
}
