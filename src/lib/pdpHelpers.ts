import type { Offer } from '../types/store';
import { evaluateOfferForSubtotal } from './pricing';

export interface BestOfferPreview {
  offer: Offer;
  savingsAmount: number;
  netPrice: number;
  unlocked: boolean;
}

export function computeBestOfferForUnitPrice(
  unitPrice: number,
  offers: Offer[],
  nowIso?: string
): BestOfferPreview | null {
  const activeOffers = offers.filter((o) => o.active);
  if (activeOffers.length === 0 || unitPrice <= 0) return null;

  let bestUnlocked: BestOfferPreview | null = null;
  for (const offer of activeOffers) {
    const res = evaluateOfferForSubtotal(offer.code, unitPrice, offers, nowIso);
    if (res.offer && res.discountAmount > 0) {
      const candidate: BestOfferPreview = {
        offer: res.offer,
        savingsAmount: res.discountAmount,
        netPrice: Math.max(0, unitPrice - res.discountAmount),
        unlocked: true,
      };
      if (!bestUnlocked || candidate.savingsAmount > bestUnlocked.savingsAmount) {
        bestUnlocked = candidate;
      }
    }
  }

  if (bestUnlocked) return bestUnlocked;

  const fallback = [...activeOffers].sort((a, b) => a.minSubtotal - b.minSubtotal)[0];
  return {
    offer: fallback,
    savingsAmount:
      fallback.type === 'percentage'
        ? Math.round((unitPrice * fallback.value) / 100)
        : Math.min(unitPrice, fallback.value),
    netPrice: unitPrice,
    unlocked: false,
  };
}

export function computeMonthlyEmiInr(
  unitPrice: number,
  months = 3
): { eligible: boolean; monthlyAmount: number; months: number } {
  const cleanMonths = Math.max(3, Math.round(months));
  if (unitPrice < 3000) {
    return { eligible: false, monthlyAmount: 0, months: cleanMonths };
  }
  return {
    eligible: true,
    monthlyAmount: Math.ceil(unitPrice / cleanMonths),
    months: cleanMonths,
  };
}

export interface RatingBar {
  stars: 5 | 4 | 3 | 2 | 1;
  percent: number;
}

export function computeRatingDistribution(avgScore = 4.8): RatingBar[] {
  const clamped = Math.max(3.5, Math.min(5, avgScore));
  const five = Math.round(52 + (clamped - 3.5) * 24);
  const four = Math.max(5, Math.round(88 - five));
  const three = Math.max(2, Math.round((100 - five - four) * 0.65));
  const two = Math.max(1, Math.round((100 - five - four - three) * 0.6));
  const one = Math.max(0, 100 - five - four - three - two);

  return [
    { stars: 5, percent: five },
    { stars: 4, percent: four },
    { stars: 3, percent: three },
    { stars: 2, percent: two },
    { stars: 1, percent: one },
  ];
}
