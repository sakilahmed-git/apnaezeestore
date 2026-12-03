export type ProductCategory =
  | 'Audio & Tech'
  | 'Homeware'
  | 'Carry & Travel'
  | 'Workspace';

export type ChannelId = 'web' | 'mobile_api' | 'social' | 'marketplace';

export type BrandTier = 'IN_HOUSE' | 'PARTNER' | 'EXTERNAL';
export type BrandStatus = 'DRAFT' | 'PENDING_REVIEW' | 'ACTIVE' | 'SUSPENDED';
export type ApplicationStatus =
  | 'SUBMITTED'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'NEEDS_CHANGES';

export interface Brand {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  story: string;
  tier: BrandTier;
  status: BrandStatus;
  origin: string;
  commissionBps: number;
  contactEmail: string;
  createdAt: string;
}

export interface BrandApplication {
  id: string;
  brandName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  websiteUrl?: string;
  categoryFocus: ProductCategory;
  catalogSize: number;
  pitch: string;
  status: ApplicationStatus;
  reviewNote?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  createdAt: string;
}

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
  brandId: string;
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

export type CampaignType = 'SEASONAL' | 'FESTIVE' | 'FLASH';

export interface Campaign {
  id: string;
  slug: string;
  name: string;
  type: CampaignType;
  headline: string;
  discountType: OfferType;
  discountValue: number;
  startsAt: string;
  endsAt: string;
  published: boolean;
  productIds: string[];
  dealStockCap?: number;
  dealSold: number;
}

export interface BundleItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface Bundle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  discountPercent: number;
  active: boolean;
  items: BundleItem[];
}

export interface CartRewardTier {
  id: string;
  threshold: number;
  rewardType: 'free_shipping' | 'percent_off';
  rewardValue: number;
  label: string;
  active: boolean;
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
  brandId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderEvent {
  id: string;
  status: OrderStatus;
  note: string;
  actorName: string;
  createdAt: string;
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
  events: OrderEvent[];
  subtotal: number;
  bundleDiscountAmount: number;
  tierDiscountAmount: number;
  discountAmount: number;
  promoCode?: string;
  shippingCost: number;
  total: number;
  trackingCode: string;
  returnReason?: string;
  channel: ChannelId;
  notes?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  defaultAddress: ShippingAddress;
  wishlistProductIds: string[];
  createdAt: string;
}

export type StockReason = 'RECEIVED' | 'SOLD' | 'RETURNED' | 'ADJUSTMENT';

export interface StockMovement {
  id: string;
  productId: string;
  variantId: string;
  sku: string;
  delta: number;
  reason: StockReason;
  note: string;
  actorName: string;
  createdAt: string;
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
  | 'team:manage'
  | 'brands:manage'
  | 'campaigns:manage';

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
  actorRole: RoleId | 'customer' | 'partner_applicant';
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
  activeBrandsCount: number;
  pendingApplicationsCount: number;
}

export interface StorePersistedState {
  brands: Brand[];
  brandApplications: BrandApplication[];
  products: Product[];
  campaigns: Campaign[];
  bundles: Bundle[];
  rewardTiers: CartRewardTier[];
  offers: Offer[];
  orders: Order[];
  customerProfile: CustomerProfile;
  stockMovements: StockMovement[];
  employees: EmployeeAccount[];
  suppliers: Supplier[];
  channels: ChannelConfig[];
  auditLog: AuditLogEntry[];
  cart: CartItem[];
  appliedPromoCode: string | null;
  activeEmployeeId: string;
}
