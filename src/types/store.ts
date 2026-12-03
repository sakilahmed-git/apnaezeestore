export type ProductCategory =
  | 'Men'
  | 'Women'
  | 'Footwear & Carry'
  | 'Audio & Tech'
  | 'Workspace'
  | 'Home & Living'
  | 'Grooming & Fragrance';

export type DepartmentSlug =
  | 'mens-fashion'
  | 'womens-fashion'
  | 'footwear-carry'
  | 'audio-tech'
  | 'workspace-stationery'
  | 'home-living'
  | 'grooming-fragrance';

export type OccasionKey =
  | 'workday'
  | 'festive'
  | 'weekend'
  | 'evening'
  | 'everyday'
  | 'gifting';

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
  accentHex?: string;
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
  gstin?: string;
  status: ApplicationStatus;
  reviewNote?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  colorName?: string;
  size?: string;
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
  departmentSlug: DepartmentSlug;
  subcategory: string;
  price: number;
  compareAtPrice?: number;
  imageUrl?: string;
  galleryImages?: string[];
  svgVisualKey?: 'scale' | 'tray' | 'dock';
  editorialNote: string;
  materials: string[];
  dimensions: string;
  warranty: string;
  statusTag?: 'Limited Run' | 'In Stock' | 'New Release';
  occasions?: OccasionKey[];
  giftable?: boolean;
  giftRecipients?: Array<'For Her' | 'For Him' | 'For Home' | 'For Creators'>;
  newArrival?: boolean;
  trending?: boolean;
  bestseller?: boolean;
  rating?: number;
  reviewCount?: number;
  deliveryDays?: number;
  active: boolean;
  featured: boolean;
  channels: ChannelId[];
  variants: ProductVariant[];
}

export interface DepartmentConfig {
  slug: DepartmentSlug;
  category: ProductCategory;
  name: string;
  tagline: string;
  description: string;
  subcategories: string[];
  paletteBg: string;
  paletteBorder: string;
  paletteAccent: string;
  heroImageUrl: string;
  featured: boolean;
}

export interface EditorialCollection {
  id: string;
  slug: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  essay: string;
  occasion: OccasionKey;
  paletteBg: string;
  paletteAccent: string;
  bannerGradientClass: string;
  heroImageUrl: string;
  productIds: string[];
  featured: boolean;
  active: boolean;
}

export interface HeroHotspotConfig {
  id: string;
  productId: string;
  xPercent: number;
  yPercent: number;
  label: string;
}

export interface HeroSlideConfig {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
  badgeTone: 'cobalt' | 'saffron' | 'emerald' | 'plum';
  hotspots: HeroHotspotConfig[];
}

export interface HomepageConfig {
  announcementActive: boolean;
  announcementText: string;
  announcementHref: string;
  heroSlides: HeroSlideConfig[];
  featuredCollectionSlugs: string[];
}

export interface PaymentConfig {
  upiAndCardsEnabled: boolean;
  gatewayLabel: string;
  gatewayMode: 'sandbox' | 'live_webhook';
  codEnabled: boolean;
  codMinOrderInr: number;
  codMaxOrderInr: number;
  codFeeInr: number;
}

export interface ShippingConfig {
  standardFeeInr: number;
  expressFeeInr: number;
  freeShippingThresholdInr: number;
  standardEtaDays: string;
  expressEtaDays: string;
  courierPartner: string;
  serviceableRegionsLabel: string;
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
  | 'Pending Payment'
  | 'Confirmed'
  | 'Packed'
  | 'In Transit'
  | 'Delivered'
  | 'Cancelled'
  | 'Return Requested'
  | 'Refunded';

export type PaymentMethod = 'Card' | 'UPI' | 'Cash on Delivery';
export type PaymentStatus = 'PENDING' | 'VERIFIED' | 'COD_DUE' | 'FAILED' | 'REFUNDED';
export type ShippingSpeed = 'standard' | 'express';

export interface OrderItemSnapshot {
  productId: string;
  brandId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  unitPrice: number;
  originalUnitPrice?: number;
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
  id?: string;
  label?: 'Home' | 'Work' | 'Other';
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface Order {
  id: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentStatus?: PaymentStatus;
  paymentReference?: string;
  shippingSpeed?: ShippingSpeed;
  giftNote?: string;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  events: OrderEvent[];
  subtotal: number;
  dealSavings?: number;
  bundleDiscountAmount: number;
  tierDiscountAmount: number;
  discountAmount: number;
  promoCode?: string;
  shippingCost: number;
  codFee?: number;
  total: number;
  trackingCode: string;
  returnReason?: string;
  channel: ChannelId;
  notes?: string;
}

export type ReturnStatus = 'Requested' | 'Approved' | 'Completed' | 'Rejected';

export interface ReturnRequest {
  id: string;
  orderId: string;
  customerEmail: string;
  customerName: string;
  items: Array<{
    productId: string;
    variantId: string;
    productName: string;
    variantLabel: string;
    quantity: number;
    refundAmount: number;
  }>;
  reason: string;
  resolution: 'Refund' | 'Exchange';
  status: ReturnStatus;
  staffNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerNotification {
  id: string;
  type: 'order' | 'price_drop' | 'reward' | 'return' | 'support' | 'campaign';
  title: string;
  message: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';

export interface SupportTicket {
  id: string;
  customerName: string;
  customerEmail: string;
  orderId?: string;
  topic: 'Order & Delivery' | 'Returns & Refunds' | 'Sizing & Product Care' | 'Payments & Offers' | 'General';
  subject: string;
  message: string;
  status: TicketStatus;
  staffReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  defaultAddress: ShippingAddress;
  addresses: ShippingAddress[];
  wishlistProductIds: string[];
  recentlyViewedIds: string[];
  preferredPaymentMethod?: PaymentMethod;
  createdAt: string;
}

export type StockReason = 'RECEIVED' | 'SOLD' | 'RESERVED' | 'RELEASED' | 'RETURNED' | 'ADJUSTMENT';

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
  | 'campaigns:manage'
  | 'content:manage'
  | 'shipping:manage'
  | 'payments:manage'
  | 'support:manage';

export type RoleId = 'owner' | 'operations_lead' | 'merchandiser' | 'support_specialist';

export interface EmployeeAccount {
  id: string;
  name: string;
  email: string;
  title: string;
  role: RoleId;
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
  openTicketsCount: number;
  pendingReturnsCount: number;
}

export interface StorePersistedState {
  brands: Brand[];
  brandApplications: BrandApplication[];
  departments: DepartmentConfig[];
  collections: EditorialCollection[];
  homepage: HomepageConfig;
  paymentConfig: PaymentConfig;
  shippingConfig: ShippingConfig;
  products: Product[];
  campaigns: Campaign[];
  bundles: Bundle[];
  rewardTiers: CartRewardTier[];
  offers: Offer[];
  orders: Order[];
  returns: ReturnRequest[];
  notifications: CustomerNotification[];
  supportTickets: SupportTicket[];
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
