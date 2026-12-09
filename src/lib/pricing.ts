import type {
  Bundle,
  Campaign,
  CartItem,
  CartRewardTier,
  Offer,
  PaymentConfig,
  PaymentMethod,
  Product,
  ProductVariant,
  ShippingConfig,
  ShippingSpeed,
} from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_SHIPPING_FEE = 149;
export const EXPRESS_SHIPPING_FEE = 299;

export interface ProductDisplayPricing {
  baseUnitPrice: number;
  effectiveUnitPrice: number;
  compareAtPrice: number | null;
  activeCampaign: Campaign | null;
  discountPercent: number;
  dealUnitsRemaining: number | null;
  onDeal: boolean;
}

export interface CartCalculation {
  lineItems: Array<{
    cartItem: CartItem;
    product: Product;
    variant: ProductVariant;
    regularUnitPrice: number;
    unitPrice: number;
    campaignUnitPrice: number | null;
    dealUnits: number;
    lineTotal: number;
    availableStock: number;
  }>;
  itemCount: number;
  regularSubtotal: number;
  dealSavings: number;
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
  codFee: number;
  freeShippingRemaining: number;
  total: number;
}

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.abs(safeAmount - Math.round(safeAmount)) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(safeAmount);
}

export const formatINR = formatCurrency;

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

export function formatCountdownParts(endsAtIso: string, nowMs = Date.now()): CountdownParts {
  const endMs = Date.parse(endsAtIso);
  if (Number.isNaN(endMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const diffSec = Math.max(0, Math.floor((endMs - nowMs) / 1000));
  if (diffSec === 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return { days, hours, minutes, seconds, expired: false };
}

export function getProductTotalStock(product: Product): number {
  return product.variants.reduce((sum, variant) => sum + Math.max(0, variant.stock), 0);
}

export function getEffectiveUnitPrice(product: Product, variant: ProductVariant): number {
  return Math.max(0, Math.round(product.price + variant.priceDelta));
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
  return Math.max(0, Math.round(raw));
}

export function getProductDisplayPricing(
  product: Product,
  priceDelta = 0,
  campaigns: Campaign[] = [],
  nowIso?: string
): ProductDisplayPricing {
  const baseUnitPrice = Math.max(0, Math.round(product.price + priceDelta));
  const activeCampaign = getActiveCampaignForProduct(product.id, campaigns, nowIso);
  const effectiveUnitPrice = activeCampaign
    ? getCampaignAdjustedPrice(baseUnitPrice, activeCampaign)
    : baseUnitPrice;

  const referenceOriginal =
    product.compareAtPrice && product.compareAtPrice > effectiveUnitPrice
      ? Math.round(product.compareAtPrice + priceDelta)
      : activeCampaign && effectiveUnitPrice < baseUnitPrice
        ? baseUnitPrice
        : null;

  const discountPercent =
    referenceOriginal && referenceOriginal > effectiveUnitPrice
      ? Math.round(((referenceOriginal - effectiveUnitPrice) / referenceOriginal) * 100)
      : 0;

  return {
    baseUnitPrice,
    effectiveUnitPrice,
    compareAtPrice: referenceOriginal,
    activeCampaign,
    discountPercent,
    dealUnitsRemaining: activeCampaign ? getCampaignRemainingUnits(activeCampaign) : null,
    onDeal: Boolean(activeCampaign && effectiveUnitPrice < baseUnitPrice),
  };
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
  const discountAmount = Math.min(subtotal, Math.round(rawDiscount));

  return { offer, discountAmount, error: null };
}

export function calculateBundleSubtotal(
  bundle: Bundle,
  products: Product[],
  campaigns: Campaign[] = [],
  nowIso?: string
): { regularTotal: number; bundleTotal: number; savings: number } {
  let regularTotal = 0;
  for (const item of bundle.items) {
    const product = products.find((p) => p.id === item.productId && p.active);
    if (!product) continue;
    const variant =
      product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
    if (!variant) continue;
    const pricing = getProductDisplayPricing(product, variant.priceDelta, campaigns, nowIso);
    regularTotal += pricing.effectiveUnitPrice * item.quantity;
  }
  regularTotal = Math.round(regularTotal);
  const savings = Math.round(regularTotal * (bundle.discountPercent / 100));
  const bundleTotal = Math.max(0, regularTotal - savings);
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
  rewardTiers: CartRewardTier[] = [],
  shippingConfig?: ShippingConfig,
  shippingSpeed: ShippingSpeed = 'standard',
  paymentMethod?: PaymentMethod,
  paymentConfig?: PaymentConfig
): CartCalculation {
  const lineItems: CartCalculation['lineItems'] = [];
  const dealUsedByCampaign = new Map<string, number>();

  for (const cartItem of cart) {
    if (cartItem.quantity <= 0) continue;
    const product = products.find((p) => p.id === cartItem.productId && p.active);
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === cartItem.variantId);
    if (!variant || variant.stock <= 0) continue;

    const regularUnitPrice = getEffectiveUnitPrice(product, variant);
    const activeCampaign = getActiveCampaignForProduct(product.id, campaigns, nowIso);
    const clampedQty = Math.min(cartItem.quantity, Math.max(1, variant.stock));

    let campaignUnitPrice: number | null = null;
    let dealUnits = 0;

    if (activeCampaign) {
      const capLeft =
        typeof activeCampaign.dealStockCap === 'number'
          ? Math.max(
              0,
              activeCampaign.dealStockCap -
                activeCampaign.dealSold -
                (dealUsedByCampaign.get(activeCampaign.id) ?? 0)
            )
          : Infinity;
      dealUnits = Math.min(clampedQty, capLeft);
      if (dealUnits > 0) {
        dealUsedByCampaign.set(
          activeCampaign.id,
          (dealUsedByCampaign.get(activeCampaign.id) ?? 0) + dealUnits
        );
        campaignUnitPrice = getCampaignAdjustedPrice(regularUnitPrice, activeCampaign);
      }
    }

    const lineTotal =
      dealUnits > 0 && campaignUnitPrice !== null
        ? dealUnits * campaignUnitPrice + (clampedQty - dealUnits) * regularUnitPrice
        : regularUnitPrice * clampedQty;

    const unitPrice = Math.round(lineTotal / clampedQty);

    lineItems.push({
      cartItem: { ...cartItem, quantity: clampedQty },
      product,
      variant,
      regularUnitPrice,
      unitPrice,
      campaignUnitPrice,
      dealUnits,
      lineTotal,
      availableStock: variant.stock,
    });
  }

  const itemCount = lineItems.reduce((sum, li) => sum + li.cartItem.quantity, 0);
  const regularSubtotal = lineItems.reduce(
    (sum, li) => sum + li.regularUnitPrice * li.cartItem.quantity,
    0
  );
  const subtotal = lineItems.reduce((sum, li) => sum + li.lineTotal, 0);
  const dealSavings = Math.max(0, regularSubtotal - subtotal);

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
      const { savings } = calculateBundleSubtotal(bundle, products, campaigns, nowIso);
      if (savings > 0) {
        matchedBundles.push({ bundle, savings });
        bundleDiscountAmount += savings;
      }
    }
  }
  bundleDiscountAmount = Math.min(subtotal, bundleDiscountAmount);

  const afterBundleSubtotal = Math.max(0, subtotal - bundleDiscountAmount);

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
      tierDiscountAmount = Math.round(afterBundleSubtotal * (bestPercentTier.rewardValue / 100));
    }
  }

  const netSubtotal = Math.max(0, afterBundleSubtotal - discountAmount - tierDiscountAmount);

  const baseThreshold = shippingConfig?.freeShippingThresholdInr ?? FREE_SHIPPING_THRESHOLD;
  const freeShippingThreshold =
    sortedTiers.find((t) => t.rewardType === 'free_shipping')?.threshold ?? baseThreshold;

  const unlockedFreeShipping = unlockedRewardTiers.some(
    (t) => t.rewardType === 'free_shipping'
  );

  const standardFee = shippingConfig?.standardFeeInr ?? STANDARD_SHIPPING_FEE;
  const expressFee = shippingConfig?.expressFeeInr ?? EXPRESS_SHIPPING_FEE;

  const shippingCost =
    subtotal === 0
      ? 0
      : shippingSpeed === 'express'
        ? unlockedFreeShipping || netSubtotal >= freeShippingThreshold
          ? Math.max(0, expressFee - standardFee)
          : expressFee
        : unlockedFreeShipping || netSubtotal >= freeShippingThreshold
          ? 0
          : standardFee;

  const codFee =
    subtotal > 0 && paymentMethod === 'Cash on Delivery'
      ? paymentConfig?.codFeeInr ?? 0
      : 0;

  const freeShippingRemaining =
    subtotal === 0
      ? freeShippingThreshold
      : Math.max(0, freeShippingThreshold - subtotal);

  const total = Math.max(0, netSubtotal + shippingCost + codFee);

  return {
    lineItems,
    itemCount,
    regularSubtotal,
    dealSavings,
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
    codFee,
    freeShippingRemaining,
    total,
  };
}
