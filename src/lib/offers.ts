import type { Campaign, Offer } from '../types/store';

export interface RotatingPromo {
  id: string;
  badge: string;
  shortLabel: string;
  bannerText: string;
  code?: string;
  href: string;
  tone: 'orange' | 'sunshine' | 'coral' | 'navy';
}

export function buildRotatingPromos(
  offers: Offer[],
  campaigns: Campaign[],
  freeShippingThresholdInr: number
): RotatingPromo[] {
  const promos: RotatingPromo[] = [];
  const activeOffers = offers.filter((o) => o.active);
  const activeCampaigns = campaigns.filter((c) => c.published);

  activeCampaigns.forEach((camp) => {
    const offLabel =
      camp.discountType === 'percentage'
        ? `${camp.discountValue}% OFF`
        : `₹${camp.discountValue.toLocaleString('en-IN')} OFF`;
    promos.push({
      id: `camp-${camp.id}`,
      badge: camp.type === 'FLASH' ? 'FLASH DROP' : offLabel,
      shortLabel: camp.type === 'FLASH' ? `Flash · ${offLabel}` : `Festive · ${offLabel}`,
      bannerText: `${camp.name} · ${camp.headline}`,
      href: camp.type === 'FLASH' ? '/flash-sales' : '/deals',
      tone: camp.type === 'FLASH' ? 'coral' : 'orange',
    });
  });

  activeOffers.forEach((offer, idx) => {
    const valueLabel =
      offer.type === 'percentage'
        ? `${offer.value}% OFF`
        : `₹${offer.value.toLocaleString('en-IN')} OFF`;
    promos.push({
      id: `offer-${offer.id}`,
      badge: `${offer.code} · ${valueLabel}`,
      shortLabel: `${offer.code} · ${valueLabel}`,
      bannerText: `${offer.title} · Use ${offer.code} for ${valueLabel} above ₹${offer.minSubtotal.toLocaleString('en-IN')}`,
      code: offer.code,
      href: '/deals',
      tone: idx % 2 === 0 ? 'sunshine' : 'navy',
    });
  });

  promos.push({
    id: 'free-express-shipping',
    badge: 'FREE EXPRESS',
    shortLabel: `Free Express ₹${freeShippingThresholdInr.toLocaleString('en-IN')}+`,
    bannerText: `Complimentary Insured Express Shipping on orders above ₹${freeShippingThresholdInr.toLocaleString('en-IN')}`,
    href: '/shop',
    tone: 'navy',
  });

  return promos;
}

export function formatCompactOfferLabel(offer: Offer): string {
  if (offer.type === 'percentage') {
    return `${offer.value}% off`;
  }
  return `₹${offer.value.toLocaleString('en-IN')} off`;
}

