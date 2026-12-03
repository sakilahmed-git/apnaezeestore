import type {
  Brand,
  BrandApplication,
  Bundle,
  Campaign,
  CartItem,
  CartRewardTier,
  CustomerNotification,
  Offer,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentConfig,
  PaymentMethod,
  Product,
  ShippingAddress,
  ShippingConfig,
  ShippingSpeed,
  StockMovement,
  StoreMetrics,
  SupportTicket,
  ReturnRequest,
} from '../types/store';
import { calculateCart } from './pricing';

export const ORDER_FLOW_SEQUENCE: OrderStatus[] = [
  'Confirmed',
  'Packed',
  'In Transit',
  'Delivered',
];

export function getNextFulfillmentStatus(current: OrderStatus): OrderStatus | null {
  if (current === 'Pending Payment') return 'Confirmed';
  const index = ORDER_FLOW_SEQUENCE.indexOf(current);
  if (index === -1 || index >= ORDER_FLOW_SEQUENCE.length - 1) {
    return null;
  }
  return ORDER_FLOW_SEQUENCE[index + 1];
}

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return false;
  if (from === 'Pending Payment') {
    return to === 'Confirmed' || to === 'Cancelled';
  }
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
  shippingConfig?: ShippingConfig;
  paymentConfig?: PaymentConfig;
  shippingSpeed?: ShippingSpeed;
  giftNote?: string;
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
  notification: CustomerNotification;
}

export interface PlaceOrderError {
  ok: false;
  error: string;
}

export function validateShippingAddress(address: ShippingAddress): string | null {
  if (!address.fullName?.trim()) return 'Full name is required.';
  if (!address.email?.trim() || !address.email.includes('@')) {
    return 'A valid email address is required.';
  }
  if ((address.phone ?? '').replace(/\D/g, '').length < 10) {
    return 'A valid 10-digit phone number is required.';
  }
  if (!address.street?.trim()) return 'Street address is required.';
  if (!address.city?.trim()) return 'City is required.';
  if ((address.postalCode ?? '').trim().length < 5) {
    return 'A valid postal / PIN code is required.';
  }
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
  const shippingSpeed = input.shippingSpeed ?? 'standard';

  const calc = calculateCart(
    input.cart,
    input.products,
    input.offers,
    input.promoCode,
    input.nowIso,
    campaigns,
    bundles,
    rewardTiers,
    input.shippingConfig,
    shippingSpeed,
    input.paymentMethod,
    input.paymentConfig
  );

  if (calc.lineItems.length === 0) {
    return { ok: false, error: 'Your bag is empty or selected items are unavailable.' };
  }

  if (input.paymentMethod === 'Cash on Delivery' && input.paymentConfig) {
    if (!input.paymentConfig.codEnabled) {
      return { ok: false, error: 'Cash on Delivery is currently disabled.' };
    }
    if (calc.total < input.paymentConfig.codMinOrderInr) {
      return {
        ok: false,
        error: `Cash on Delivery requires a minimum order of ₹${input.paymentConfig.codMinOrderInr}.`,
      };
    }
    if (calc.total > input.paymentConfig.codMaxOrderInr) {
      return {
        ok: false,
        error: `Cash on Delivery is available up to ₹${input.paymentConfig.codMaxOrderInr}. Please pay via UPI or Card.`,
      };
    }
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
  const trackingCode = `AZX${orderNumber}892IN`;
  const isOnline = input.paymentMethod === 'Card' || input.paymentMethod === 'UPI';
  const initialStatus: OrderStatus = isOnline ? 'Pending Payment' : 'Confirmed';

  const snapshots: OrderItemSnapshot[] = calc.lineItems.map((li) => ({
    productId: li.product.id,
    brandId: li.product.brandId,
    productName: li.product.name,
    variantId: li.variant.id,
    variantLabel: li.variant.label,
    sku: li.variant.sku,
    unitPrice: li.unitPrice,
    originalUnitPrice: li.regularUnitPrice,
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
      .filter((li) => li.dealUnits > 0 && campaign.productIds.includes(li.product.id))
      .reduce((sum, li) => sum + li.dealUnits, 0);
    if (campaignUnitsSold === 0) return campaign;
    return { ...campaign, dealSold: campaign.dealSold + campaignUnitsSold };
  });

  const stockMovements: StockMovement[] = calc.lineItems.map((li, idx) => ({
    id: `mov-${Date.now()}-${idx}`,
    productId: li.product.id,
    variantId: li.variant.id,
    sku: li.variant.sku,
    delta: -li.cartItem.quantity,
    reason: isOnline ? 'RESERVED' : 'SOLD',
    note: isOnline
      ? `Reserved pending online payment for ${orderId}`
      : `Allocated to COD order ${orderId}`,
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
      state: input.address.state?.trim() || '',
      postalCode: input.address.postalCode.trim(),
    },
    paymentMethod: input.paymentMethod,
    paymentStatus: isOnline ? 'PENDING' : 'COD_DUE',
    shippingSpeed,
    giftNote: input.giftNote?.trim() || undefined,
    status: initialStatus,
    items: snapshots,
    events: [
      {
        id: `evt-${Date.now()}`,
        status: initialStatus,
        note: isOnline
          ? `Checkout initiated via ${input.paymentMethod} — awaiting verification`
          : `Order confirmed via Cash on Delivery (${shippingSpeed === 'express' ? 'Express' : 'Standard'})`,
        actorName: input.address.fullName.trim(),
        createdAt: input.nowIso,
      },
    ],
    subtotal: calc.subtotal,
    dealSavings: calc.dealSavings,
    bundleDiscountAmount: calc.bundleDiscountAmount,
    tierDiscountAmount: calc.tierDiscountAmount,
    discountAmount: calc.discountAmount,
    promoCode: calc.appliedOffer?.code,
    shippingCost: calc.shippingCost,
    codFee: calc.codFee,
    total: calc.total,
    trackingCode,
    channel: 'web',
  };

  const notification: CustomerNotification = {
    id: `notif-${Date.now()}`,
    type: 'order',
    title: isOnline ? `Payment pending for ${orderId}` : `Order ${orderId} confirmed`,
    message: isOnline
      ? `Complete verification for ₹${calc.total.toLocaleString('en-IN')} to release dispatch.`
      : `Your ${snapshots.length} item(s) are confirmed for dispatch. Tracking: ${trackingCode}.`,
    href: `/orders/track?orderId=${orderId}`,
    read: false,
    createdAt: input.nowIso,
  };

  return {
    ok: true,
    order,
    updatedProducts,
    updatedOffers,
    updatedCampaigns,
    stockMovements,
    notification,
  };
}

export function computeStoreMetrics(
  orders: Order[],
  products: Product[],
  brands: Brand[] = [],
  brandApplications: BrandApplication[] = [],
  tickets: SupportTicket[] = [],
  returns: ReturnRequest[] = []
): StoreMetrics {
  const validOrders = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Pending Payment');
  const grossRevenue = validOrders.reduce((sum, order) => sum + order.total, 0);
  const refundedRevenue = orders
    .filter((o) => o.status === 'Refunded')
    .reduce((sum, order) => sum + order.total, 0);
  const netRevenue = Math.max(0, grossRevenue - refundedRevenue);
  const totalOrders = orders.length;
  const pendingFulfillmentCount = orders.filter(
    (o) => o.status === 'Confirmed' || o.status === 'Packed' || o.status === 'In Transit'
  ).length;
  const averageOrderValue =
    validOrders.length > 0 ? Math.round(grossRevenue / validOrders.length) : 0;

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

  const openTicketsCount = tickets.filter((t) => t.status !== 'Resolved').length;
  const pendingReturnsCount = returns.filter((r) => r.status === 'Requested' || r.status === 'Approved').length;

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
    openTicketsCount,
    pendingReturnsCount,
  };
}
