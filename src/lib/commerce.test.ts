import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canTransitionApplication,
  computeDiscountMinor,
  evaluateRewardTiers,
  getCampaignPhase,
  getCampaignPriceMinor,
  getUrgencyCue,
  quoteBundle,
  reviewApplication,
  slugify,
  submitApplication,
  uniqueSlug,
  validateApplication,
} from './commerce';
import type { ApplicationInput } from './commerce';
import type { BrandApplication, Bundle, Campaign, CartRewardTier } from '../types/commerce';

const campaign: Campaign = {
  id: 'c1',
  slug: 'winter-edit',
  title: 'Winter Edit',
  type: 'seasonal',
  discountKind: 'percentage',
  discountValue: 20,
  startsAt: '2026-12-01T00:00:00.000Z',
  endsAt: '2026-12-31T00:00:00.000Z',
  published: true,
  items: [
    { productId: 'p1', dealSold: 0 },
    { productId: 'p2', dealPriceMinor: 50000, dealStockCap: 5, dealSold: 3 },
    { productId: 'p3', dealStockCap: 2, dealSold: 2 },
  ],
};
const NOW = '2026-12-10T10:00:00.000Z';

test('computeDiscountMinor rounds to integers and clamps', () => {
  assert.equal(computeDiscountMinor(99999, 'percentage', 15), 15000);
  assert.equal(computeDiscountMinor(1000, 'fixed', 5000), 1000);
  assert.equal(computeDiscountMinor(1000, 'percentage', 250), 1000);
  assert.equal(computeDiscountMinor(0, 'percentage', 10), 0);
  assert.equal(computeDiscountMinor(1000, 'fixed', -5), 0);
});

test('campaign phase follows publish flag and real dates', () => {
  assert.equal(getCampaignPhase({ ...campaign, published: false }, NOW), 'draft');
  assert.equal(getCampaignPhase(campaign, '2026-11-30T00:00:00.000Z'), 'scheduled');
  assert.equal(getCampaignPhase(campaign, NOW), 'live');
  assert.equal(getCampaignPhase(campaign, '2026-12-31T00:00:00.000Z'), 'ended');
});

test('campaign pricing: percent, fixed deal price, sold-out cap, not live', () => {
  assert.deepEqual(getCampaignPriceMinor(100000, campaign, 'p1', NOW), { priceMinor: 80000, onDeal: true });
  assert.deepEqual(getCampaignPriceMinor(100000, campaign, 'p2', NOW), { priceMinor: 50000, onDeal: true });
  assert.deepEqual(getCampaignPriceMinor(100000, campaign, 'p3', NOW), { priceMinor: 100000, onDeal: false });
  assert.deepEqual(getCampaignPriceMinor(100000, campaign, 'p1', '2026-11-01T00:00:00.000Z'), {
    priceMinor: 100000,
    onDeal: false,
  });
  assert.deepEqual(getCampaignPriceMinor(100000, campaign, 'unknown', NOW), { priceMinor: 100000, onDeal: false });
});

test('urgency is honest: only real scarcity or real ending-soon', () => {
  assert.equal(getUrgencyCue(campaign, 'p1', NOW), null);
  assert.deepEqual(getUrgencyCue(campaign, 'p2', NOW)?.value, 2);
  assert.equal(getUrgencyCue(campaign, 'p2', NOW)?.kind, 'stock_left');
  assert.equal(getUrgencyCue(campaign, 'p3', NOW), null); // sold out: no fake cue
  assert.equal(getUrgencyCue(campaign, 'p1', NOW, 4)?.label, '4 left'); // real variant stock
  const ending = getUrgencyCue(campaign, 'p1', '2026-12-30T00:00:00.000Z');
  assert.equal(ending?.kind, 'ends_in');
  assert.equal(ending?.label, '24h 0m left');
  assert.equal(getUrgencyCue(campaign, 'p1', '2026-11-01T00:00:00.000Z'), null);
});

test('bundle quote uses integer math and rejects unknown prices', () => {
  const bundle: Bundle = {
    id: 'b1',
    slug: 'desk-set',
    title: 'Desk Set',
    discountKind: 'percentage',
    discountValue: 10,
    active: true,
    items: [
      { productId: 'p1', quantity: 2 },
      { productId: 'p2', quantity: 1 },
    ],
  };
  assert.deepEqual(quoteBundle(bundle, { p1: 100000, p2: 50000 }), {
    fullPriceMinor: 250000,
    discountMinor: 25000,
    bundlePriceMinor: 225000,
  });
  assert.equal(quoteBundle(bundle, { p1: 100000 }), null);
  assert.equal(quoteBundle({ ...bundle, active: false }, { p1: 1, p2: 1 }), null);
});

test('reward tiers: earned, best discount, free shipping, next tier', () => {
  const tiers: CartRewardTier[] = [
    { id: 't1', thresholdMinor: 150000, rewardType: 'free_shipping', rewardValue: 0, label: 'Free shipping', active: true },
    { id: 't2', thresholdMinor: 300000, rewardType: 'percent_off', rewardValue: 10, label: '10% off', active: true },
    { id: 't3', thresholdMinor: 500000, rewardType: 'free_gift', rewardValue: 0, label: 'Gift', giftProductId: 'g1', active: true },
    { id: 't4', thresholdMinor: 100000, rewardType: 'fixed_off', rewardValue: 5000, label: 'off', active: false },
  ];
  const low = evaluateRewardTiers(100000, tiers);
  assert.equal(low.earned.length, 0);
  assert.equal(low.next?.tier.id, 't1');
  assert.equal(low.next?.remainingMinor, 50000);

  const mid = evaluateRewardTiers(320000, tiers);
  assert.equal(mid.freeShipping, true);
  assert.equal(mid.discountMinor, 32000);
  assert.equal(mid.next?.remainingMinor, 180000);

  const top = evaluateRewardTiers(500000, tiers);
  assert.deepEqual(top.giftProductIds, ['g1']);
  assert.equal(top.next, null);
});

test('slugify and uniqueSlug', () => {
  assert.equal(slugify('  Café Nōir & Co.  '), 'cafe-noir-co');
  assert.equal(uniqueSlug('Acme', ['acme', 'acme-2']), 'acme-3');
  assert.equal(uniqueSlug('!!!', []), 'brand');
});

const validInput: ApplicationInput = {
  brandName: 'Kora Ceramics',
  contactName: 'Asha Rao',
  contactEmail: 'Asha@Kora.in',
  categoryFocus: 'Homeware',
  pitch: 'Hand-thrown stoneware made in small batches in Jaipur.',
  gstin: '27aapfu0939f1zv',
  websiteUrl: 'https://kora.in',
  catalogSize: 24,
};

test('application validation and normalisation', () => {
  assert.deepEqual(validateApplication(validInput), []);
  const bad = validateApplication({ ...validInput, contactEmail: 'nope', pitch: 'short', gstin: 'XYZ' });
  assert.equal(bad.length, 3);
  const res = submitApplication(validInput, 'app1', NOW);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.application.contactEmail, 'asha@kora.in');
    assert.equal(res.application.gstin, '27AAPFU0939F1ZV');
    assert.equal(res.application.status, 'submitted');
  }
  assert.equal(submitApplication({ ...validInput, brandName: '' }, 'app2', NOW).ok, false);
});

test('owner review workflow: notes required, approval creates active external brand', () => {
  const sub = submitApplication(validInput, 'app1', NOW);
  assert.ok(sub.ok);
  const application: BrandApplication = sub.ok ? sub.application : (null as never);

  const noNote = reviewApplication({ application, decision: 'rejected', reviewer: 'Owner', nowIso: NOW, existingBrandSlugs: [] });
  assert.equal(noNote.ok, false);

  const approved = reviewApplication({
    application,
    decision: 'approved',
    reviewer: 'Owner',
    nowIso: NOW,
    existingBrandSlugs: ['kora-ceramics'],
  });
  assert.ok(approved.ok);
  if (approved.ok) {
    assert.equal(approved.brand?.slug, 'kora-ceramics-2');
    assert.equal(approved.brand?.tier, 'external');
    assert.equal(approved.brand?.status, 'active');
    assert.equal(approved.brand?.commissionBps, 1500);
    assert.equal(approved.application.brandId, approved.brand?.id);
    // terminal state cannot be re-reviewed
    const again = reviewApplication({
      application: approved.application,
      decision: 'rejected',
      reviewer: 'Owner',
      note: 'x',
      nowIso: NOW,
      existingBrandSlugs: [],
    });
    assert.equal(again.ok, false);
  }
  assert.equal(canTransitionApplication('needs_changes', 'submitted'), true);
  assert.equal(canTransitionApplication('approved', 'rejected'), false);
});
