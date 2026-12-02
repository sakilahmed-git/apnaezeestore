import type { CartItem, Offer, Product, ProductVariant } from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_FEE = 14;

export interface CartCalculation {
  lineItems: Array<{
    cartItem: CartItem;
    product: Product;
    variant: ProductVariant;
    unitPrice: number;
    lineTotal: number;
    availableStock: number;
  }>;
  itemCount: number;
  subtotal: number;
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

export function calculateCart(
  cart: CartItem[],
  products: Product[],
  offers: Offer[],
  promoCode: string | null,
  nowIso?: string
): CartCalculation {
  const lineItems: CartCalculation['lineItems'] = [];

  for (const cartItem of cart) {
    if (cartItem.quantity <= 0) continue;
    const product = products.find((p) => p.id === cartItem.productId && p.active);
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === cartItem.variantId);
    if (!variant) continue;

    const unitPrice = getEffectiveUnitPrice(product, variant);
    const clampedQty = Math.min(cartItem.quantity, Math.max(1, variant.stock));
    const lineTotal = Number((unitPrice * clampedQty).toFixed(2));

    lineItems.push({
      cartItem: { ...cartItem, quantity: clampedQty },
      product,
      variant,
      unitPrice,
      lineTotal,
      availableStock: variant.stock,
    });
  }

  const itemCount = lineItems.reduce((sum, li) => sum + li.cartItem.quantity, 0);
  const subtotal = Number(lineItems.reduce((sum, li) => sum + li.lineTotal, 0).toFixed(2));

  const { offer: appliedOffer, discountAmount, error: promoError } = evaluateOfferForSubtotal(
    promoCode,
    subtotal,
    offers,
    nowIso
  );

  const discountedSubtotal = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
  const shippingCost =
    subtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const freeShippingRemaining =
    subtotal === 0
      ? FREE_SHIPPING_THRESHOLD
      : Math.max(0, Number((FREE_SHIPPING_THRESHOLD - discountedSubtotal).toFixed(2)));
  const total = Number((discountedSubtotal + shippingCost).toFixed(2));

  return {
    lineItems,
    itemCount,
    subtotal,
    discountAmount,
    appliedOffer,
    promoError,
    shippingCost,
    freeShippingRemaining,
    total,
  };
}
