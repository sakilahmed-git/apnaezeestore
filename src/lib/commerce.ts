/**
 * Pure commerce logic: campaigns, deals, bundles, tiered cart rewards,
 * honest urgency, and the seller-application workflow.
 * No I/O, no browser APIs: usable from the Vite app, Next.js server and client.
 * ALL money is integer minor units (paise).
 */
import type {
  ApplicationStatus,
  Brand,
  BrandApplication,
  Bundle,
  Campaign,
  CampaignPhase,
  CampaignProduct,
  CartRewardTier,
  DiscountKind,
  UrgencyCue,
} from '../types/commerce';

/** Show "x left" only when genuinely scarce. */
export const LOW_STOCK_CUE_THRESHOLD = 10;
/** Show a countdown only inside the final 48 hours of a live campaign. */
export const ENDING_SOON_WINDOW_MS = 48 * 60 * 60 * 1000;
export const DEFAULT_EXTERNAL_COMMISSION_BPS = 1500;

// ───────────────────────── Money ─────────────────────────

/**
 * Unit boundary. The Vite prototype (types/store.ts, lib/pricing.ts) prices in whole
 * currency units (e.g. 340); the commerce layer and database use integer minor units
 * (paise). Convert ONLY at this boundary, never inside commerce functions.
 */
export function toMinor(wholeUnits: number): number {
  return Number.isFinite(wholeUnits) ? Math.round(wholeUnits * 100) : 0;
}

export function fromMinor(minor: number): number {
  return Number.isFinite(minor) ? minor / 100 : 0;
}

/** Apply a percent (1-100) or fixed (minor units) discount. Result is an integer in [0, amount]. */
export function computeDiscountMinor(amountMinor: number, kind: DiscountKind, value: number): number {
  if (!Number.isFinite(amountMinor) || !Number.isFinite(value) || amountMinor <= 0 || value <= 0) return 0;
  const raw = kind === 'percentage' ? Math.round((amountMinor * Math.min(value, 100)) / 100) : Math.round(value);
  return Math.max(0, Math.min(amountMinor, raw));
}

// ───────────────────────── Campaigns ─────────────────────────

export function getCampaignPhase(campaign: Campaign, nowIso: string): CampaignPhase {
  if (!campaign.published) return 'draft';
  const now = Date.parse(nowIso);
  const start = Date.parse(campaign.startsAt);
  const end = Date.parse(campaign.endsAt);
  if (Number.isNaN(now) || Number.isNaN(start) || Number.isNaN(end)) return 'draft';
  if (now < start) return 'scheduled';
  if (now >= end) return 'ended';
  return 'live';
}

export function getDealRemaining(item: CampaignProduct): number | null {
  if (item.dealStockCap === undefined) return null;
  return Math.max(0, item.dealStockCap - item.dealSold);
}

/**
 * Price a product would sell at under a campaign right now.
 * Falls back to the base price when the campaign is not live or the deal cap is sold out.
 */
export function getCampaignPriceMinor(
  basePriceMinor: number,
  campaign: Campaign,
  productId: string,
  nowIso: string
): { priceMinor: number; onDeal: boolean } {
  const item = campaign.items.find((i) => i.productId === productId);
  if (!item || getCampaignPhase(campaign, nowIso) !== 'live') return { priceMinor: basePriceMinor, onDeal: false };
  if (getDealRemaining(item) === 0) return { priceMinor: basePriceMinor, onDeal: false };

  const dealPrice =
    item.dealPriceMinor !== undefined
      ? Math.min(basePriceMinor, Math.max(0, Math.round(item.dealPriceMinor)))
      : basePriceMinor - computeDiscountMinor(basePriceMinor, campaign.discountKind, campaign.discountValue);

  return { priceMinor: dealPrice, onDeal: dealPrice < basePriceMinor };
}

/**
 * Honest urgency: cues come ONLY from real counts and real end times.
 * Returns null when there is nothing true worth saying.
 */
export function getUrgencyCue(
  campaign: Campaign,
  productId: string,
  nowIso: string,
  availableStock?: number
): UrgencyCue | null {
  if (getCampaignPhase(campaign, nowIso) !== 'live') return null;
  const item = campaign.items.find((i) => i.productId === productId);
  if (!item) return null;

  const remainingCap = getDealRemaining(item);
  const candidates = [remainingCap, availableStock].filter((n): n is number => typeof n === 'number');
  if (candidates.length > 0) {
    const left = Math.min(...candidates);
    if (left > 0 && left <= LOW_STOCK_CUE_THRESHOLD) {
      return { kind: 'stock_left', value: left, label: `${left} left` };
    }
  }

  const msLeft = Date.parse(campaign.endsAt) - Date.parse(nowIso);
  if (msLeft > 0 && msLeft <= ENDING_SOON_WINDOW_MS) {
    return { kind: 'ends_in', value: msLeft, label: formatTimeLeft(msLeft) };
  }
  return null;
}

export function formatTimeLeft(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m left` : `${minutes}m left`;
}

// ───────────────────────── Bundles ─────────────────────────

export interface BundleQuote {
  fullPriceMinor: number;
  discountMinor: number;
  bundlePriceMinor: number;
}

/** Null when the bundle is inactive, empty, or any item's price is unknown. */
export function quoteBundle(bundle: Bundle, unitPriceMinorByProductId: Record<string, number>): BundleQuote | null {
  if (!bundle.active || bundle.items.length === 0) return null;
  let full = 0;
  for (const item of bundle.items) {
    const unit = unitPriceMinorByProductId[item.productId];
    if (unit === undefined || !Number.isInteger(item.quantity) || item.quantity < 1) return null;
    full += unit * item.quantity;
  }
  const discountMinor = computeDiscountMinor(full, bundle.discountKind, bundle.discountValue);
  return { fullPriceMinor: full, discountMinor, bundlePriceMinor: full - discountMinor };
}

// ───────────────────────── Cart reward tiers ─────────────────────────

export interface RewardEvaluation {
  earned: CartRewardTier[];
  /** Best single money-off reward earned (percent/fixed), in minor units. */
  discountMinor: number;
  freeShipping: boolean;
  giftProductIds: string[];
  next: { tier: CartRewardTier; remainingMinor: number } | null;
}

export function evaluateRewardTiers(subtotalMinor: number, tiers: CartRewardTier[]): RewardEvaluation {
  const active = tiers.filter((t) => t.active).sort((a, b) => a.thresholdMinor - b.thresholdMinor);
  const earned = active.filter((t) => subtotalMinor >= t.thresholdMinor);

  let discountMinor = 0;
  for (const tier of earned) {
    if (tier.rewardType === 'percent_off') {
      discountMinor = Math.max(discountMinor, computeDiscountMinor(subtotalMinor, 'percentage', tier.rewardValue));
    } else if (tier.rewardType === 'fixed_off') {
      discountMinor = Math.max(discountMinor, computeDiscountMinor(subtotalMinor, 'fixed', tier.rewardValue));
    }
  }

  const nextTier = active.find((t) => subtotalMinor < t.thresholdMinor) ?? null;
  return {
    earned,
    discountMinor,
    freeShipping: earned.some((t) => t.rewardType === 'free_shipping'),
    giftProductIds: earned
      .filter((t) => t.rewardType === 'free_gift' && t.giftProductId)
      .map((t) => t.giftProductId as string),
    next: nextTier ? { tier: nextTier, remainingMinor: nextTier.thresholdMinor - subtotalMinor } : null,
  };
}

// ───────────────────────── Seller applications ─────────────────────────

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function uniqueSlug(base: string, existing: string[]): string {
  const root = slugify(base) || 'brand';
  const taken = new Set(existing);
  if (!taken.has(root)) return root;
  let n = 2;
  while (taken.has(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

export interface ApplicationInput {
  brandName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  websiteUrl?: string;
  categoryFocus: string;
  catalogSize?: number;
  pitch: string;
  gstin?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// 15-char Indian GSTIN shape (format only; not a registry check).
const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export function validateApplication(input: ApplicationInput): string[] {
  const errors: string[] = [];
  if (input.brandName.trim().length < 2) errors.push('Brand name is required.');
  if (input.contactName.trim().length < 2) errors.push('Contact name is required.');
  if (!EMAIL_RE.test(input.contactEmail.trim())) errors.push('A valid contact email is required.');
  if (input.categoryFocus.trim().length < 2) errors.push('Tell us your main product category.');
  if (input.pitch.trim().length < 30) errors.push('Pitch must be at least 30 characters.');
  if (input.websiteUrl && !/^https?:\/\/\S+\.\S+/.test(input.websiteUrl.trim())) {
    errors.push('Website must start with http:// or https://.');
  }
  if (input.gstin && !GSTIN_RE.test(input.gstin.trim().toUpperCase())) errors.push('GSTIN format looks invalid.');
  if (input.catalogSize !== undefined && (!Number.isInteger(input.catalogSize) || input.catalogSize < 0)) {
    errors.push('Catalog size must be a whole number.');
  }
  return errors;
}

export function submitApplication(
  input: ApplicationInput,
  id: string,
  nowIso: string
): { ok: true; application: BrandApplication } | { ok: false; errors: string[] } {
  const errors = validateApplication(input);
  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    application: {
      id,
      brandName: input.brandName.trim(),
      contactName: input.contactName.trim(),
      contactEmail: input.contactEmail.trim().toLowerCase(),
      contactPhone: input.contactPhone?.trim() || undefined,
      websiteUrl: input.websiteUrl?.trim() || undefined,
      categoryFocus: input.categoryFocus.trim(),
      catalogSize: input.catalogSize,
      pitch: input.pitch.trim(),
      gstin: input.gstin?.trim().toUpperCase() || undefined,
      status: 'submitted',
      createdAt: nowIso,
    },
  };
}

const APPLICATION_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  submitted: ['in_review', 'approved', 'rejected', 'needs_changes'],
  in_review: ['approved', 'rejected', 'needs_changes'],
  needs_changes: ['submitted', 'rejected'],
  approved: [],
  rejected: [],
};

export function canTransitionApplication(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return APPLICATION_TRANSITIONS[from].includes(to);
}

export type ReviewDecision = 'in_review' | 'approved' | 'rejected' | 'needs_changes';

export type ReviewResult =
  | { ok: true; application: BrandApplication; brand?: Brand }
  | { ok: false; error: string };

/**
 * Owner review step. Approval creates an ACTIVE external Brand; rejection and
 * change requests require a note the applicant can act on.
 */
export function reviewApplication(params: {
  application: BrandApplication;
  decision: ReviewDecision;
  reviewer: string;
  note?: string;
  nowIso: string;
  existingBrandSlugs: string[];
  commissionBps?: number;
}): ReviewResult {
  const { application, decision, reviewer, nowIso } = params;
  const note = params.note?.trim();

  if (!canTransitionApplication(application.status, decision)) {
    return { ok: false, error: `Cannot move an application from ${application.status} to ${decision}.` };
  }
  if ((decision === 'rejected' || decision === 'needs_changes') && !note) {
    return { ok: false, error: 'A note is required so the applicant knows why.' };
  }

  const reviewed: BrandApplication = {
    ...application,
    status: decision,
    reviewNote: note || application.reviewNote,
    reviewedBy: reviewer,
    reviewedAt: nowIso,
  };

  if (decision !== 'approved') return { ok: true, application: reviewed };

  const commissionBps = params.commissionBps ?? DEFAULT_EXTERNAL_COMMISSION_BPS;
  if (!Number.isInteger(commissionBps) || commissionBps < 0 || commissionBps > 10000) {
    return { ok: false, error: 'Commission must be between 0 and 10000 basis points.' };
  }

  const brand: Brand = {
    id: `brand-${application.id}`,
    slug: uniqueSlug(application.brandName, params.existingBrandSlugs),
    name: application.brandName,
    tier: 'external',
    status: 'active',
    commissionBps,
    contactEmail: application.contactEmail,
  };
  return { ok: true, application: { ...reviewed, brandId: brand.id }, brand };
}
