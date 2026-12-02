export type ProductCategory =
  | 'Audio & Tech'
  | 'Homeware'
  | 'Carry & Travel'
  | 'Workspace';

export type ChannelId = 'web' | 'mobile_api' | 'social' | 'marketplace';

export interface ProductVariant {
  id: string;
  label: string;
  swatchHex: string;
  priceDelta: number;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  imageUrl?: string;
  svgVisualKey?: 'scale' | 'tray' | 'dock';
  editorialNote: string;
  materials: string[];
  dimensions: string;
  warranty: string;
  statusTag?: 'Limited Run' | 'In Stock' | 'New Release';
  active: boolean;
  featured: boolean;
  channels: ChannelId[];
  variants: ProductVariant[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type OfferType = 'percentage' | 'fixed';

export interface Offer {
  id: string;
  code: string;
  title: string;
  description: string;
  type: OfferType;
  value: number;
  minSubtotal: number;
  active: boolean;
  expiresAt: string;
  redemptions: number;
}

export type OrderStatus =
  | 'Confirmed'
  | 'Packed'
  | 'In Transit'
  | 'Delivered'
  | 'Return Requested'
  | 'Refunded';

export type PaymentMethod = 'Card' | 'Cash on Delivery';

export interface OrderItemSnapshot {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  unitPrice: number;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
}

export interface Order {
  id: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  subtotal: number;
  discountAmount: number;
  promoCode?: string;
  shippingCost: number;
  total: number;
  trackingCode: string;
  returnReason?: string;
  channel: ChannelId;
  notes?: string;
}

export type Permission =
  | 'analytics:view'
  | 'catalog:read'
  | 'catalog:write'
  | 'pricing:write'
  | 'offers:manage'
  | 'orders:read'
  | 'orders:fulfill'
  | 'orders:refund'
  | 'suppliers:manage'
  | 'channels:manage'
  | 'team:manage';

export type RoleId = 'owner' | 'operations_lead' | 'merchandiser' | 'support_specialist';

export interface EmployeeAccount {
  id: string;
  name: string;
  email: string;
  title: string;
  role: RoleId;
  passcode: string;
  active: boolean;
  permissions: Permission[];
  createdAt: string;
  lastActiveAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  location: string;
  specialty: string;
  leadTimeDays: number;
  contactEmail: string;
  reliabilityRate: number;
  activeOrdersCount: number;
}

export interface ChannelConfig {
  id: ChannelId;
  name: string;
  description: string;
  enabled: boolean;
  endpointHint: string;
  lastSyncedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: RoleId | 'customer';
  action: string;
  target: string;
}

export interface StoreMetrics {
  grossRevenue: number;
  netRevenue: number;
  totalOrders: number;
  pendingFulfillmentCount: number;
  averageOrderValue: number;
  lowStockSkus: number;
  returnRatePercent: number;
}

export interface StorePersistedState {
  products: Product[];
  offers: Offer[];
  orders: Order[];
  employees: EmployeeAccount[];
  suppliers: Supplier[];
  channels: ChannelConfig[];
  auditLog: AuditLogEntry[];
  cart: CartItem[];
  appliedPromoCode: string | null;
  activeEmployeeId: string;
}
