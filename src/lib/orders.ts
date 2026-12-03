import type {
  Brand,
  BrandApplication,
  Bundle,
  Campaign,
  CartItem,
  CartRewardTier,
  Offer,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  Product,
  ShippingAddress,
  StockMovement,
  StoreMetrics,
} from '../types/store';
import { calculateCart } from './pricing';

export const ORDER_FLOW_SEQUENCE: OrderStatus[] = [
  'Confirmed',
  'Packed',
  'In Transit',
  'Delivered',
];

export function getNextFulfillmentStatus(current: OrderStatus): OrderStatus | null {
  const index = ORDER_FLOW_SEQUENCE.indexOf(current);
  if (index === -1 || index >= ORDER_FLOW_SEQUENCE.length - 1) {
    return null;
  }
  return ORDER_FLOW_SEQUENCE[index + 1];
}

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return false;
  if (to === 'Return Requested') {
    return from === 'Delivered' || from === 'In Transit';
  }
  if (to === 'Refunded') {
    return from === 'Return Requested' || from === 'Delivered' || from === 'Confirmed';
  }
  const fromIdx = ORDER_FLOW_SEQUENCE.indexOf(from);
  const toIdx = ORDER_FLOW_SEQUENCE.indexOf(to);
  return fromIdx !== -1 && toIdx === fromIdx + 1;
}

export interface PlaceOrderInput {
  cart: CartItem[];
  products: Product[];
  offers: Offer[];
  campaigns?: Campaign[];
  bundles?: Bundle[];
  rewardTiers?: CartRewardTier[];
  promoCode: string | null;
  address: ShippingAddress;
  paymentMethod: PaymentMethod;
  existingOrdersCount: number;
  nowIso: string;
}

export interface PlaceOrderResult {
  ok: true;
  order: Order;
  updatedProducts: Product[];
  updatedOffers: Offer[];
  updatedCampaigns: Campaign[];
  stockMovements: StockMovement[];
}

export interface PlaceOrderError {
  ok: false;
  error: string;
}

export function validateShippingAddress(address: ShippingAddress): string | null {
  if (!address.fullName.trim()) return 'Full name is required.';
  if (!address.email.trim() || !address.email.includes('@')) {
    return 'A valid email address is required.';
  }
  if (address.phone.replace(/\D/g, '').length < 7) {
    return 'A valid phone number is required.';
  }
  if (!address.street.trim()) return 'Street address is required.';
  if (!address.city.trim()) return 'City is required.';
  if (address.postalCode.trim().length < 3) return 'Postal code is required.';
  return null;
}

export function executeOrderPlacement(
  input: PlaceOrderInput
): PlaceOrderResult | PlaceOrderError {
  const addressError = validateShippingAddress(input.address);
  if (addressError) {
    return { ok: false, error: addressError };
  }

  const campaigns = input.campaigns ?? [];
  const bundles = input.bundles ?? [];
  const rewardTiers = input.rewardTiers ?? [];

  const calc = calculateCart(
    input.cart,
    input.products,
    input.offers,
    input.promoCode,
    input.nowIso,
    campaigns,
    bundles,
    rewardTiers
  );

  if (calc.lineItems.length === 0) {
    return { ok: false, error: 'Your bag is empty or selected items are unavailable.' };
  }

  for (const li of calc.lineItems) {
    if (li.variant.stock < li.cartItem.quantity) {
      return {
        ok: false,
        error: `Insufficient stock for ${li.product.name} (${li.variant.label}).`,
      };
    }
  }

  const orderNumber = 1046 + input.existingOrdersCount;
  const orderId = `AEZ-${orderNumber}`;
  const trackingCode = `AZX${orderNumber}892US`;

  const snapshots: OrderItemSnapshot[] = calc.lineItems.map((li) => ({
    productId: li.product.id,
    brandId: li.product.brandId,
    productName: li.product.name,
    variantId: li.variant.id,
    variantLabel: li.variant.label,
    sku: li.variant.sku,
    unitPrice: li.unitPrice,
    quantity: li.cartItem.quantity,
  }));

  const updatedProducts = input.products.map((product) => {
    const matchingLines = calc.lineItems.filter((li) => li.product.id === product.id);
    if (matchingLines.length === 0) return product;
    return {
      ...product,
      variants: product.variants.map((variant) => {
        const line = matchingLines.find((li) => li.variant.id === variant.id);
        if (!line) return variant;
        return {
          ...variant,
          stock: Math.max(0, variant.stock - line.cartItem.quantity),
        };
      }),
    };
  });

  const updatedOffers = input.offers.map((offer) => {
    if (calc.appliedOffer && offer.id === calc.appliedOffer.id) {
      return { ...offer, redemptions: offer.redemptions + 1 };
    }
    return offer;
  });

  const updatedCampaigns = campaigns.map((campaign) => {
    const campaignUnitsSold = calc.lineItems
      .filter((li) => li.campaignUnitPrice !== null && campaign.productIds.includes(li.product.id))
      .reduce((sum, li) => sum + li.cartItem.quantity, 0);
    if (campaignUnitsSold === 0) return campaign;
    return { ...campaign, dealSold: campaign.dealSold + campaignUnitsSold };
  });

  const stockMovements: StockMovement[] = calc.lineItems.map((li, idx) => ({
    id: `mov-${Date.now()}-${idx}`,
    productId: li.product.id,
    variantId: li.variant.id,
    sku: li.variant.sku,
    delta: -li.cartItem.quantity,
    reason: 'SOLD',
    note: `Allocated to order ${orderId}`,
    actorName: input.address.fullName.trim(),
    createdAt: input.nowIso,
  }));

  const order: Order = {
    id: orderId,
    createdAt: input.nowIso,
    updatedAt: input.nowIso,
    customerName: input.address.fullName.trim(),
    customerEmail: input.address.email.trim(),
    shippingAddress: {
      fullName: input.address.fullName.trim(),
      email: input.address.email.trim(),
      phone: input.address.phone.trim(),
      street: input.address.street.trim(),
      city: input.address.city.trim(),
      postalCode: input.address.postalCode.trim(),
    },
    paymentMethod: input.paymentMethod,
    status: 'Confirmed',
    items: snapshots,
    events: [
      {
        id: `evt-${Date.now()}`,
        status: 'Confirmed',
        note: `Order placed via ${input.paymentMethod}`,
        actorName: input.address.fullName.trim(),
        createdAt: input.nowIso,
      },
    ],
    subtotal: calc.subtotal,
    bundleDiscountAmount: calc.bundleDiscountAmount,
    tierDiscountAmount: calc.tierDiscountAmount,
    discountAmount: calc.discountAmount,
    promoCode: calc.appliedOffer?.code,
    shippingCost: calc.shippingCost,
    total: calc.total,
    trackingCode,
    channel: 'web',
  };

  return {
    ok: true,
    order,
    updatedProducts,
    updatedOffers,
    updatedCampaigns,
    stockMovements,
  };
}

export function computeStoreMetrics(
  orders: Order[],
  products: Product[],
  brands: Brand[] = [],
  brandApplications: BrandApplication[] = []
): StoreMetrics {
  const grossRevenue = Number(
    orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)
  );
  const refundedRevenue = orders
    .filter((o) => o.status === 'Refunded')
    .reduce((sum, order) => sum + order.total, 0);
  const netRevenue = Math.max(0, Number((grossRevenue - refundedRevenue).toFixed(2)));
  const totalOrders = orders.length;
  const pendingFulfillmentCount = orders.filter(
    (o) => o.status === 'Confirmed' || o.status === 'Packed' || o.status === 'In Transit'
  ).length;
  const averageOrderValue =
    totalOrders > 0 ? Number((grossRevenue / totalOrders).toFixed(2)) : 0;

  let lowStockSkus = 0;
  for (const product of products) {
    if (!product.active) continue;
    for (const variant of product.variants) {
      if (variant.stock <= 5) {
        lowStockSkus += 1;
      }
    }
  }

  const returnCount = orders.filter(
    (o) => o.status === 'Return Requested' || o.status === 'Refunded'
  ).length;
  const returnRatePercent =
    totalOrders > 0 ? Number(((returnCount / totalOrders) * 100).toFixed(1)) : 0;

  const activeBrandsCount = brands.filter((b) => b.status === 'ACTIVE').length;
  const pendingApplicationsCount = brandApplications.filter(
    (a) => a.status === 'SUBMITTED' || a.status === 'IN_REVIEW'
  ).length;

  return {
    grossRevenue,
    netRevenue,
    totalOrders,
    pendingFulfillmentCount,
    averageOrderValue,
    lowStockSkus,
    returnRatePercent,
    activeBrandsCount,
    pendingApplicationsCount,
  };
}
