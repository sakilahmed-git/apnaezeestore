/**
 * Starter multi-brand + deals data for the prototype (demo content, owner-editable).
 * Money fields here are integer minor units (paise); see toMinor() in lib/commerce.
 * Product ids must match SEED_PRODUCTS in ./seed (checked by commerceSeed.test.ts).
 */
import type { Brand, BrandApplication, Bundle, Campaign, CartRewardTier } from '../types/commerce';

export const SEED_BRANDS: Brand[] = [
  {
    id: 'brand-apnaezee-atelier',
    slug: 'apnaezee-atelier',
    name: 'ApnaEzee Atelier',
    tagline: 'Precision objects for the carried and the listened.',
    tier: 'in_house',
    status: 'active',
    accentHex: '#1D4ED8',
    commissionBps: 0,
  },
  {
    id: 'brand-apnaezee-home',
    slug: 'apnaezee-home',
    name: 'ApnaEzee Home',
    tagline: 'Quiet, well-made things for the desk and the kitchen.',
    tier: 'in_house',
    status: 'active',
    accentHex: '#B45309',
    commissionBps: 0,
  },
  {
    id: 'brand-tajimi-kiln',
    slug: 'tajimi-kiln-works',
    name: 'Tajimi Kiln Works',
    tagline: 'High-fired stoneware from Gifu, Japan.',
    tier: 'partner',
    status: 'active',
    accentHex: '#44403C',
    commissionBps: 1200,
    contactEmail: 'orders@tajimikiln.jp',
  },
];

/** productId -> brandId. Applied to SEED_PRODUCTS in INITIAL_STORE_STATE. */
export const PRODUCT_BRAND_IDS: Record<string, string> = {
  'prod-monolith-headphones': 'brand-apnaezee-atelier',
  'prod-monolith-dock': 'brand-apnaezee-atelier',
  'prod-transit-pack': 'brand-apnaezee-atelier',
  'prod-aether-chrono': 'brand-apnaezee-atelier',
  'prod-kuro-carafe': 'brand-tajimi-kiln',
  'prod-precision-scale': 'brand-apnaezee-home',
  'prod-slate-desk-tray': 'brand-apnaezee-home',
  'prod-cantilever-lamp': 'brand-apnaezee-home',
};

/** No fabricated applicants: real submissions arrive through the seller onboarding form. */
export const SEED_BRAND_APPLICATIONS: BrandApplication[] = [];

export const SEED_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-winter-edit',
    slug: 'winter-edit',
    title: 'Winter Edit',
    type: 'seasonal',
    tagline: 'Desk and home pieces, seasonally priced.',
    accentHex: '#1D4ED8',
    discountKind: 'percentage',
    discountValue: 15,
    startsAt: '2026-12-01T00:00:00.000Z',
    endsAt: '2027-01-15T00:00:00.000Z',
    published: true,
    items: [
      { productId: 'prod-cantilever-lamp', dealStockCap: 8, dealSold: 0 },
      { productId: 'prod-slate-desk-tray', dealSold: 0 },
      { productId: 'prod-precision-scale', dealSold: 0 },
    ],
  },
];

export const SEED_BUNDLES: Bundle[] = [
  {
    id: 'bundle-desk-setup',
    slug: 'desk-setup',
    title: 'The Desk Setup',
    description: 'Lamp, valet tray and desk dock, together.',
    discountKind: 'percentage',
    discountValue: 10,
    active: true,
    items: [
      { productId: 'prod-cantilever-lamp', quantity: 1 },
      { productId: 'prod-slate-desk-tray', quantity: 1 },
      { productId: 'prod-monolith-dock', quantity: 1 },
    ],
  },
];

/** thresholdMinor in paise: 15000 = 150.00 (matches FREE_SHIPPING_THRESHOLD in lib/pricing). */
export const SEED_REWARD_TIERS: CartRewardTier[] = [
  {
    id: 'tier-free-shipping',
    thresholdMinor: 15000,
    rewardType: 'free_shipping',
    rewardValue: 0,
    label: 'Free shipping',
    active: true,
  },
  {
    id: 'tier-five-off',
    thresholdMinor: 50000,
    rewardType: 'percent_off',
    rewardValue: 5,
    label: '5% off your order',
    active: true,
  },
];
