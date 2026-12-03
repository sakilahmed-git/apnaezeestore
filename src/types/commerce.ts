/**
 * Multi-brand, deals and seasonal commerce types.
 * Mirrors prisma/schema.prisma (Brand, BrandApplication, Campaign, Bundle, CartRewardTier).
 * ALL money here is integer minor units (paise). Never floats.
 * Pure types only: safe for Next.js server and client components.
 */

export type BrandTier = 'in_house' | 'partner' | 'external';
export type BrandStatus = 'draft' | 'pending_review' | 'active' | 'suspended' | 'rejected';

export interface Brand {
  id: string;
  slug: string;
  name: string;
  tagline?: string;
  story?: string;
  tier: BrandTier;
  status: BrandStatus;
  accentHex?: string;
  /** Platform commission in basis points (external brands). 1000 = 10%. */
  commissionBps: number;
  contactEmail?: string;
}

export type ApplicationStatus = 'submitted' | 'in_review' | 'approved' | 'rejected' | 'needs_changes';

export interface BrandApplication {
  id: string;
  brandName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  websiteUrl?: string;
  categoryFocus: string;
  catalogSize?: number;
  pitch: string;
  gstin?: string;
  status: ApplicationStatus;
  reviewNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  /** Set when an approval creates the Brand. */
  brandId?: string;
}

export type DiscountKind = 'percentage' | 'fixed';

export type CampaignType = 'seasonal' | 'festive' | 'flash';
export type CampaignPhase = 'draft' | 'scheduled' | 'live' | 'ended';

export interface CampaignProduct {
  productId: string;
  /** Fixed deal price in minor units; overrides the campaign discount. */
  dealPriceMinor?: number;
  /** Max units sellable at the deal price. Drives honest "x left". */
  dealStockCap?: number;
  dealSold: number;
}

export interface Campaign {
  id: string;
  slug: string;
  title: string;
  type: CampaignType;
  tagline?: string;
  accentHex?: string;
  discountKind: DiscountKind;
  /** percent (1-100) or minor units, per discountKind */
  discountValue: number;
  startsAt: string;
  endsAt: string;
  published: boolean;
  items: CampaignProduct[];
}

export interface BundleItem {
  productId: string;
  quantity: number;
}

export interface Bundle {
  id: string;
  slug: string;
  title: string;
  description?: string;
  discountKind: DiscountKind;
  discountValue: number;
  active: boolean;
  items: BundleItem[];
}

export type RewardType = 'percent_off' | 'fixed_off' | 'free_shipping' | 'free_gift';

export interface CartRewardTier {
  id: string;
  thresholdMinor: number;
  rewardType: RewardType;
  /** percent (1-100) or minor units; ignored for free_shipping / free_gift */
  rewardValue: number;
  label: string;
  giftProductId?: string;
  active: boolean;
}

export interface UrgencyCue {
  kind: 'stock_left' | 'ends_in';
  /** Real number: units left, or milliseconds until the real end time. */
  value: number;
  label: string;
}
