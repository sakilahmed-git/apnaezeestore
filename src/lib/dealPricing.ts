/**
 * NOT WIRED IN. The live pricing path is `calculateCart` in ./pricing.ts (used by the bag, checkout and
 * `executeOrderPlacement`). This module is an earlier standalone draft with a DIFFERENT precedence
 * (best-of promo vs reward, bundle only when it beats campaign savings). Do not import it until the two
 * rules are deliberately reconciled; otherwise delete it. See PROJECT_STATUS.md.
 *
 * One pure pricing pass for deals. ALL money is integer minor units (paise);
 * convert prototype whole-unit prices with toMinor() before calling.
 *
 * Precedence (documented so storefront, checkout and the future server agree):
 *  1. Campaign price per unit (best live campaign; deal-stock cap respected, shared across lines).
 *  2. Bundles on complete sets. Never stacked with campaign savings: a bundle is applied only if it
 *     saves MORE than the campaign already saved on those units, and then only the difference is added.
 *  3. ONE cart-level discount: the larger of promo code and reward-tier money-off (not stacked).
 *  4. Shipping: free if a free-shipping tier is earned or the discounted subtotal reaches the threshold.
 */
import type { Bundle, Campaign, CartRewardTier, DiscountKind } from '../types/commerce';
import { computeDiscountMinor, evaluateRewardTiers, getCampaignPriceMinor, getDealRemaining } from './commerce';
import type { RewardEvaluation } from './commerce';

export interface DealLineInput {
  productId: string;
  /** Effective unit price including any variant delta, minor units. */
  unitPriceMinor: number;
  quantity: number;
}

export interface PromoInput {
  code: string;
  kind: DiscountKind;
  /** percent (1-100) or minor units */
  value: number;
  minSubtotalMinor: number;
}

/** Adapt the prototype's whole-unit Offer shape to PromoInput (structural, no store.ts import). */
export function promoFromOffer(
  offer: { code: string; type: DiscountKind; value: number; minSubtotal: number },
  toMinorFn: (n: number) => number
): PromoInput {
  return {
    code: offer.code,
    kind: offer.type,
    value: offer.type === 'fixed' ? toMinorFn(offer.value) : offer.value,
    minSubtotalMinor: toMinorFn(offer.minSubtotal),
  };
}

export interface DealPricingInput {
  lines: DealLineInput[];
  campaigns: Campaign[];
  bundles: Bundle[];
  rewardTiers: CartRewardTier[];
  promo?: PromoInput | null;
  freeShippingThresholdMinor: number;
  shippingFeeMinor: number;
  nowIso: string;
}

export interface DealLineResult {
  productId: string;
  quantity: number;
  unitPriceMinor: number;
  /** Units sold at the campaign price (rest at unitPriceMinor). */
  dealUnits: number;
  campaignId: string | null;
  lineTotalMinor: number;
}

export interface DealPricingResult {
  lines: DealLineResult[];
  listSubtotalMinor: number;
  campaignSavingsMinor: number;
  bundleSavingsMinor: number;
  appliedBundles: Array<{ bundleId: string; sets: number; savingMinor: number }>;
  dealSubtotalMinor: number;
  cartDiscountMinor: number;
  cartDiscountSource: 'promo' | 'reward' | null;
  promoCode: string | null;
  giftProductIds: string[];
  nextReward: RewardEvaluation['next'];
  shippingMinor: number;
  freeShippingRemainingMinor: number;
  /** = list - campaign - bundle - cartDiscount + shipping */
  totalMinor: number;
}

export function priceCartWithDeals(input: DealPricingInput): DealPricingResult {
  const usedDeal = new Map<string, number>();
  const lines: DealLineResult[] = [];

  for (const l of input.lines) {
    if (!Number.isInteger(l.quantity) || l.quantity <= 0 || !(l.unitPriceMinor >= 0)) continue;
    let best: { campaign: Campaign; priceMinor: number } | null = null;
    for (const c of input.campaigns) {
      const q = getCampaignPriceMinor(l.unitPriceMinor, c, l.productId, input.nowIso);
      if (q.onDeal && (!best || q.priceMinor < best.priceMinor)) best = { campaign: c, priceMinor: q.priceMinor };
    }
    if (!best) {
      lines.push({ ...l, dealUnits: 0, campaignId: null, lineTotalMinor: l.unitPriceMinor * l.quantity });
      continue;
    }
    const item = best.campaign.items.find((i) => i.productId === l.productId)!;
    const key = `${best.campaign.id}:${l.productId}`;
    const cap = getDealRemaining(item);
    const left = cap === null ? Infinity : Math.max(0, cap - (usedDeal.get(key) ?? 0));
    const dealUnits = Math.min(l.quantity, left);
    usedDeal.set(key, (usedDeal.get(key) ?? 0) + dealUnits);
    lines.push({
      ...l,
      dealUnits,
      campaignId: dealUnits > 0 ? best.campaign.id : null,
      lineTotalMinor: dealUnits * best.priceMinor + (l.quantity - dealUnits) * l.unitPriceMinor,
    });
  }

  const listSubtotalMinor = lines.reduce((s, l) => s + l.unitPriceMinor * l.quantity, 0);
  const afterCampaign = lines.reduce((s, l) => s + l.lineTotalMinor, 0);

  // Per-product pools so a unit can only belong to one bundle set.
  const pool = new Map<string, { qty: number; list: number; total: number }>();
  for (const l of lines) {
    const p = pool.get(l.productId) ?? { qty: 0, list: 0, total: 0 };
    p.qty += l.quantity;
    p.list += l.unitPriceMinor * l.quantity;
    p.total += l.lineTotalMinor;
    pool.set(l.productId, p);
  }

  let bundleSavingsMinor = 0;
  const appliedBundles: DealPricingResult['appliedBundles'] = [];
  for (const b of input.bundles) {
    if (!b.active || b.items.length === 0) continue;
    const sets = Math.min(
      ...b.items.map((i) => {
        const p = pool.get(i.productId);
        return p && Number.isInteger(i.quantity) && i.quantity >= 1 ? Math.floor(p.qty / i.quantity) : 0;
      })
    );
    if (!(sets > 0)) continue;

    const shares = b.items.map((i) => {
      const p = pool.get(i.productId)!;
      const used = i.quantity * sets;
      return {
        productId: i.productId,
        used,
        list: Math.round((p.list * used) / p.qty),
        total: Math.round((p.total * used) / p.qty),
      };
    });
    const setList = shares.reduce((s, x) => s + x.list, 0);
    const campaignSaved = shares.reduce((s, x) => s + (x.list - x.total), 0);
    const bundleSaving =
      b.discountKind === 'fixed'
        ? Math.max(0, Math.min(setList, Math.round(b.discountValue) * sets))
        : computeDiscountMinor(setList, 'percentage', b.discountValue);

    if (bundleSaving > campaignSaved) {
      const extra = bundleSaving - campaignSaved;
      bundleSavingsMinor += extra;
      appliedBundles.push({ bundleId: b.id, sets, savingMinor: extra });
      for (const x of shares) {
        const p = pool.get(x.productId)!;
        p.qty -= x.used;
        p.list -= x.list;
        p.total -= x.total;
      }
    }
  }

  const dealSubtotalMinor = Math.max(0, afterCampaign - bundleSavingsMinor);

  const promo = input.promo ?? null;
  const promoDiscount =
    promo && dealSubtotalMinor >= promo.minSubtotalMinor
      ? computeDiscountMinor(dealSubtotalMinor, promo.kind, promo.value)
      : 0;
  const rewards = evaluateRewardTiers(dealSubtotalMinor, input.rewardTiers);
  const cartDiscountMinor = Math.min(dealSubtotalMinor, Math.max(promoDiscount, rewards.discountMinor));
  const cartDiscountSource: DealPricingResult['cartDiscountSource'] =
    cartDiscountMinor === 0 ? null : promoDiscount >= rewards.discountMinor ? 'promo' : 'reward';

  const discounted = dealSubtotalMinor - cartDiscountMinor;
  const freeShipping = rewards.freeShipping || discounted >= input.freeShippingThresholdMinor;
  const shippingMinor = dealSubtotalMinor === 0 || freeShipping ? 0 : input.shippingFeeMinor;
  const freeShippingRemainingMinor =
    dealSubtotalMinor === 0
      ? input.freeShippingThresholdMinor
      : rewards.freeShipping
        ? 0
        : Math.max(0, input.freeShippingThresholdMinor - discounted);

  return {
    lines,
    listSubtotalMinor,
    campaignSavingsMinor: listSubtotalMinor - afterCampaign,
    bundleSavingsMinor,
    appliedBundles,
    dealSubtotalMinor,
    cartDiscountMinor,
    cartDiscountSource,
    promoCode: cartDiscountSource === 'promo' && promo ? promo.code : null,
    giftProductIds: rewards.giftProductIds,
    nextReward: rewards.next,
    shippingMinor,
    freeShippingRemainingMinor,
    totalMinor: discounted + shippingMinor,
  };
}
