import type {
  Bundle,
  Campaign,
  CartItem,
  CartRewardTier,
  Offer,
  Product,
  ProductVariant,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_FEE = 14;

export interface CartCalculation {
  lineItems: Array<{
    cartItem: CartItem;
    product: Product;
    variant: ProductVariant;
    unitPrice: number;
    campaignUnitPrice: number | null;
    lineTotal: number;
    availableStock: number;
  }>;
  itemCount: number;
  subtotal: number;
  matchedBundles: Array<{ bundle: Bundle; savings: number }>;
  bundleDiscountAmount: number;
  unlockedRewardTiers: CartRewardTier[];
  nextRewardTier: CartRewardTier | null;
  tierDiscountAmount: number;
  discountAmount: number;
  appliedOffer: Offer | null;
  promoError: string | null;
  shippingCost: number;
  freeShippingRemaining: number;
  total: number;
}

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function getProductTotalStock(product: Product): number {
  return product.variants.reduce((sum, variant) => sum + Math.max(0, variant.stock), 0);
}

export function getEffectiveUnitPrice(product: Product, variant: ProductVariant): number {
  return Math.max(0, Number((product.price + variant.priceDelta).toFixed(2)));
}

export function getActiveCampaignForProduct(
  productId: string,
  campaigns: Campaign[],
  nowIso?: string
): Campaign | null {
  const nowMs = nowIso ? Date.parse(nowIso) : Date.now();
  for (const campaign of campaigns) {
    if (!campaign.published) continue;
    if (!campaign.productIds.includes(productId)) continue;
    const startMs = Date.parse(campaign.startsAt);
    const endMs = Date.parse(campaign.endsAt);
    if (!Number.isNaN(startMs) && nowMs < startMs) continue;
    if (!Number.isNaN(endMs) && nowMs > endMs) continue;
    if (
      typeof campaign.dealStockCap === 'number' &&
      campaign.dealSold >= campaign.dealStockCap
    ) {
      continue;
    }
    return campaign;
  }
  return null;
}

export function getCampaignRemainingUnits(campaign: Campaign): number | null {
  if (typeof campaign.dealStockCap !== 'number') return null;
  return Math.max(0, campaign.dealStockCap - campaign.dealSold);
}

export function getCampaignAdjustedPrice(
  baseUnitPrice: number,
  campaign: Campaign | null
): number {
  if (!campaign) return baseUnitPrice;
  const raw =
    campaign.discountType === 'percentage'
      ? baseUnitPrice * (1 - campaign.discountValue / 100)
      : baseUnitPrice - campaign.discountValue;
  return Math.max(0, Number(raw.toFixed(2)));
}

export function evaluateOfferForSubtotal(
  code: string | null | undefined,
  subtotal: number,
  offers: Offer[],
  nowIso?: string
): { offer: Offer | null; discountAmount: number; error: string | null } {
  const normalized = (code ?? '').trim().toUpperCase();
  if (!normalized) {
    return { offer: null, discountAmount: 0, error: null };
  }

  const offer = offers.find((o) => o.code.toUpperCase() === normalized);
  if (!offer) {
    return { offer: null, discountAmount: 0, error: `Offer code "${normalized}" was not found.` };
  }

  if (!offer.active) {
    return { offer: null, discountAmount: 0, error: `Offer "${offer.code}" is currently paused.` };
  }

  if (nowIso) {
    const expiryMs = Date.parse(offer.expiresAt);
    const nowMs = Date.parse(nowIso);
    if (!Number.isNaN(expiryMs) && !Number.isNaN(nowMs) && nowMs > expiryMs) {
      return { offer: null, discountAmount: 0, error: `Offer "${offer.code}" has expired.` };
    }
  }

  if (subtotal < offer.minSubtotal) {
    return {
      offer: null,
      discountAmount: 0,
      error: `Add ${formatCurrency(offer.minSubtotal - subtotal)} more to unlock ${offer.code}.`,
    };
  }

  const rawDiscount =
    offer.type === 'percentage' ? subtotal * (offer.value / 100) : offer.value;
  const discountAmount = Math.min(subtotal, Number(rawDiscount.toFixed(2)));

  return { offer, discountAmount, error: null };
}

export function calculateBundleSubtotal(
  bundle: Bundle,
  products: Product[]
): { regularTotal: number; bundleTotal: number; savings: number } {
  let regularTotal = 0;
  for (const item of bundle.items) {
    const product = products.find((p) => p.id === item.productId && p.active);
    if (!product) continue;
    const variant =
      product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
    if (!variant) continue;
    regularTotal += getEffectiveUnitPrice(product, variant) * item.quantity;
  }
  regularTotal = Number(regularTotal.toFixed(2));
  const savings = Number((regularTotal * (bundle.discountPercent / 100)).toFixed(2));
  const bundleTotal = Math.max(0, Number((regularTotal - savings).toFixed(2)));
  return { regularTotal, bundleTotal, savings };
}

export function calculateCart(
  cart: CartItem[],
  products: Product[],
  offers: Offer[],
  promoCode: string | null,
  nowIso?: string,
  campaigns: Campaign[] = [],
  bundles: Bundle[] = [],
  rewardTiers: CartRewardTier[] = []
): CartCalculation {
  const lineItems: CartCalculation['lineItems'] = [];

  for (const cartItem of cart) {
    if (cartItem.quantity <= 0) continue;
    const product = products.find((p) => p.id === cartItem.productId && p.active);
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === cartItem.variantId);
    if (!variant) continue;

    const regularUnitPrice = getEffectiveUnitPrice(product, variant);
    const activeCampaign = getActiveCampaignForProduct(product.id, campaigns, nowIso);
    const campaignUnitPrice = activeCampaign
      ? getCampaignAdjustedPrice(regularUnitPrice, activeCampaign)
      : null;
    const unitPrice = campaignUnitPrice ?? regularUnitPrice;
    const clampedQty = Math.min(cartItem.quantity, Math.max(1, variant.stock));
    const lineTotal = Number((unitPrice * clampedQty).toFixed(2));

    lineItems.push({
      cartItem: { ...cartItem, quantity: clampedQty },
      product,
      variant,
      unitPrice,
      campaignUnitPrice,
      lineTotal,
      availableStock: variant.stock,
    });
  }

  const itemCount = lineItems.reduce((sum, li) => sum + li.cartItem.quantity, 0);
  const subtotal = Number(lineItems.reduce((sum, li) => sum + li.lineTotal, 0).toFixed(2));

  // Evaluate curated bundles matched inside cart
  const matchedBundles: Array<{ bundle: Bundle; savings: number }> = [];
  let bundleDiscountAmount = 0;
  for (const bundle of bundles) {
    if (!bundle.active || bundle.items.length === 0) continue;
    const matchesAll = bundle.items.every((req) => {
      const qtyInCart = lineItems
        .filter((li) => li.product.id === req.productId)
        .reduce((sum, li) => sum + li.cartItem.quantity, 0);
      return qtyInCart >= req.quantity;
    });
    if (matchesAll) {
      const { savings } = calculateBundleSubtotal(bundle, products);
      if (savings > 0) {
        matchedBundles.push({ bundle, savings });
        bundleDiscountAmount = Number((bundleDiscountAmount + savings).toFixed(2));
      }
    }
  }
  bundleDiscountAmount = Math.min(subtotal, bundleDiscountAmount);

  const afterBundleSubtotal = Math.max(
    0,
    Number((subtotal - bundleDiscountAmount).toFixed(2))
  );

  // Evaluate promo code
  const { offer: appliedOffer, discountAmount, error: promoError } = evaluateOfferForSubtotal(
    promoCode,
    afterBundleSubtotal,
    offers,
    nowIso
  );

  // Evaluate tiered cart rewards (sorted ascending by threshold)
  const sortedTiers = [...rewardTiers]
    .filter((t) => t.active)
    .sort((a, b) => a.threshold - b.threshold);
  const unlockedRewardTiers = sortedTiers.filter((t) => subtotal >= t.threshold);
  const nextRewardTier = sortedTiers.find((t) => subtotal < t.threshold) ?? null;

  // Apply highest unlocked percent_off tier only if no promo code overrides it
  let tierDiscountAmount = 0;
  if (!appliedOffer) {
    const percentTiers = unlockedRewardTiers.filter((t) => t.rewardType === 'percent_off');
    const bestPercentTier = percentTiers[percentTiers.length - 1];
    if (bestPercentTier) {
      tierDiscountAmount = Number(
        (afterBundleSubtotal * (bestPercentTier.rewardValue / 100)).toFixed(2)
      );
    }
  }

  const netSubtotal = Math.max(
    0,
    Number((afterBundleSubtotal - discountAmount - tierDiscountAmount).toFixed(2))
  );

  const freeShippingThreshold =
    sortedTiers.find((t) => t.rewardType === 'free_shipping')?.threshold ??
    FREE_SHIPPING_THRESHOLD;

  const unlockedFreeShipping = unlockedRewardTiers.some(
    (t) => t.rewardType === 'free_shipping'
  );

  const shippingCost =
    subtotal === 0 || unlockedFreeShipping || netSubtotal >= freeShippingThreshold
      ? 0
      : STANDARD_SHIPPING_FEE;

  const freeShippingRemaining =
    subtotal === 0
      ? freeShippingThreshold
      : Math.max(0, Number((freeShippingThreshold - subtotal).toFixed(2)));

  const total = Number((netSubtotal + shippingCost).toFixed(2));

  return {
    lineItems,
    itemCount,
    subtotal,
    matchedBundles,
    bundleDiscountAmount,
    unlockedRewardTiers,
    nextRewardTier,
    tierDiscountAmount,
    discountAmount,
    appliedOffer,
    promoError,
    shippingCost,
    freeShippingRemaining,
    total,
  };
}
