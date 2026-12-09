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

export interface ColorSwatchFacet {
  name: string;
  hex: string;
}

export function extractCatalogFacets(products: Product[]) {
  const sizes = new Set<string>();
  const colors = new Set<string>();
  const swatchMap = new Map<string, string>();
  const subcategories = new Set<string>();

  for (const p of products) {
    if (!p.active) continue;
    subcategories.add(p.subcategory);
    for (const v of p.variants) {
      if (v.size) sizes.add(v.size);
      if (v.colorName) {
        colors.add(v.colorName);
        if (!swatchMap.has(v.colorName) && v.swatchHex) {
          swatchMap.set(v.colorName, v.swatchHex);
        }
      }
    }
  }

  return {
    sizes: Array.from(sizes),
    colors: Array.from(colors),
    colorSwatches: Array.from(swatchMap.entries()).map(([name, hex]) => ({ name, hex })),
    subcategories: Array.from(subcategories).sort(),
  };
}

export interface ActiveFilterChip {
  id: string;
  label: string;
  clearPatch: Partial<CatalogFilterCriteria>;
}

const PRICE_BAND_LABELS: Record<Exclude<PriceBand, 'all'>, string> = {
  'under-2500': 'Under ₹2,500',
  '2500-7500': '₹2,500 – ₹7,500',
  '7500-15000': '₹7,500 – ₹15,000',
  '15000-plus': '₹15,000+',
};

export function getActiveFilterChips(
  criteria: CatalogFilterCriteria,
  brands: Brand[]
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (criteria.query?.trim()) {
    chips.push({
      id: 'query',
      label: `"${criteria.query.trim()}"`,
      clearPatch: { query: '' },
    });
  }
  if (criteria.departmentSlug && criteria.departmentSlug !== 'all') {
    chips.push({
      id: 'dept',
      label: criteria.departmentSlug.replace(/-/g, ' '),
      clearPatch: { departmentSlug: 'all', subcategory: 'all' },
    });
  }
  if (criteria.subcategory && criteria.subcategory !== 'all') {
    chips.push({
      id: 'subcat',
      label: criteria.subcategory,
      clearPatch: { subcategory: 'all' },
    });
  }
  if (criteria.brandId && criteria.brandId !== 'all') {
    const brandName = brands.find((b) => b.id === criteria.brandId)?.name ?? criteria.brandId;
    chips.push({
      id: 'brand',
      label: brandName,
      clearPatch: { brandId: 'all' },
    });
  }
  if (criteria.priceBand && criteria.priceBand !== 'all') {
    chips.push({
      id: 'price',
      label: PRICE_BAND_LABELS[criteria.priceBand],
      clearPatch: { priceBand: 'all' },
    });
  }
  if (criteria.colorName && criteria.colorName !== 'all') {
    chips.push({
      id: 'color',
      label: `Color: ${criteria.colorName}`,
      clearPatch: { colorName: 'all' },
    });
  }
  if (criteria.size && criteria.size !== 'all') {
    chips.push({
      id: 'size',
      label: `Size: ${criteria.size}`,
      clearPatch: { size: 'all' },
    });
  }
  if (criteria.minDiscount && criteria.minDiscount > 0) {
    chips.push({
      id: 'discount',
      label: `${criteria.minDiscount}%+ Off`,
      clearPatch: { minDiscount: 0 },
    });
  }
  if (criteria.inStockOnly) {
    chips.push({
      id: 'stock',
      label: 'In Stock Only',
      clearPatch: { inStockOnly: false },
    });
  }
  if (criteria.minRating && criteria.minRating > 0) {
    chips.push({
      id: 'rating',
      label: `${criteria.minRating}★ & above`,
      clearPatch: { minRating: 0 },
    });
  }
  if (criteria.occasion && criteria.occasion !== 'all') {
    chips.push({
      id: 'occasion',
      label: `Edit: ${criteria.occasion}`,
      clearPatch: { occasion: 'all' },
    });
  }

  return chips;
}

export function computeExploreBarVisibility(options: {
  scrollY: number;
  prevScrollY: number;
  currentVisible: boolean;
  isOverlayOpen: boolean;
  itemCount: number;
}): boolean {
  if (options.isOverlayOpen || options.itemCount <= 0) {
    return false;
  }
  if (options.scrollY < 48) {
    return true;
  }
  const delta = options.scrollY - options.prevScrollY;
  if (delta > 6) {
    return false;
  }
  if (delta < -4) {
    return true;
  }
  return options.currentVisible;
}

