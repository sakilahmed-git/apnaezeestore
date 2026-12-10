import test from 'node:test';
import assert from 'node:assert/strict';
import { priceCartWithDeals, promoFromOffer } from './dealPricing';
import type { Bundle, Campaign, CartRewardTier } from '../types/commerce';

const NOW = '2026-12-10T10:00:00.000Z';

const campaign: Campaign = {
  id: 'c1',
  slug: 'winter',
  title: 'Winter',
  type: 'seasonal',
  discountKind: 'percentage',
  discountValue: 20,
  startsAt: '2026-12-01T00:00:00.000Z',
  endsAt: '2027-01-15T00:00:00.000Z',
  published: true,
  items: [{ productId: 'p1', dealStockCap: 3, dealSold: 0 }],
};

const bundle: Bundle = {
  id: 'b1',
  slug: 'set',
  title: 'Set',
  discountKind: 'percentage',
  discountValue: 10,
  active: true,
  items: [
    { productId: 'p1', quantity: 1 },
    { productId: 'p2', quantity: 1 },
  ],
};

const noDealBundle: Bundle = {
  id: 'b2',
  slug: 'pair',
  title: 'Pair',
  discountKind: 'percentage',
  discountValue: 10,
  active: true,
  items: [
    { productId: 'p2', quantity: 1 },
    { productId: 'p3', quantity: 1 },
  ],
};

const tiers: CartRewardTier[] = [
  { id: 't1', thresholdMinor: 15000, rewardType: 'free_shipping', rewardValue: 0, label: 'Free shipping', active: true },
  { id: 't2', thresholdMinor: 30000, rewardType: 'percent_off', rewardValue: 5, label: '5% off', active: true },
];

const baseInput = {
  campaigns: [campaign],
  bundles: [bundle],
  rewardTiers: tiers,
  freeShippingThresholdMinor: 15000,
  shippingFeeMinor: 1400,
  nowIso: NOW,
};

test('without active campaigns or unlocked tiers, base price and shipping apply', () => {
  const r = priceCartWithDeals({
    ...baseInput,
    campaigns: [],
    bundles: [],
    rewardTiers: [],
    lines: [{ productId: 'p1', unitPriceMinor: 10000, quantity: 1 }],
  });
  assert.equal(r.listSubtotalMinor, 10000);
  assert.equal(r.campaignSavingsMinor, 0);
  assert.equal(r.shippingMinor, 1400);
  assert.equal(r.totalMinor, 11400);
});

test('live campaign applies deal price and free-shipping tier', () => {
  const r = priceCartWithDeals({
    ...baseInput,
    lines: [{ productId: 'p1', unitPriceMinor: 10000, quantity: 2 }],
  });
  assert.equal(r.dealSubtotalMinor, 16000);
  assert.equal(r.campaignSavingsMinor, 4000);
  assert.equal(r.lines[0].dealUnits, 2);
  assert.equal(r.shippingMinor, 0);
  assert.equal(r.totalMinor, 16000);
});

test('deal cap: units beyond cap sell at base price and reward tier applies', () => {
  const r = priceCartWithDeals({
    ...baseInput,
    lines: [{ productId: 'p1', unitPriceMinor: 10000, quantity: 5 }],
  });
  // 3 x 8000 + 2 x 10000 = 44000; 5% tier discount = 2200
  assert.equal(r.dealSubtotalMinor, 44000);
  assert.equal(r.lines[0].dealUnits, 3);
  assert.equal(r.cartDiscountMinor, 2200);
  assert.equal(r.cartDiscountSource, 'reward');
  assert.equal(r.totalMinor, 41800);
});

test('sold-out deal cap falls back to base price', () => {
  const soldOutCampaign: Campaign = {
    ...campaign,
    items: [{ productId: 'p1', dealStockCap: 3, dealSold: 3 }],
  };
  const r = priceCartWithDeals({
    ...baseInput,
    campaigns: [soldOutCampaign],
    lines: [{ productId: 'p1', unitPriceMinor: 10000, quantity: 1 }],
  });
  assert.equal(r.dealSubtotalMinor, 10000);
  assert.equal(r.campaignSavingsMinor, 0);
});

test('campaign outside its window does not discount', () => {
  const r = priceCartWithDeals({
    ...baseInput,
    nowIso: '2027-02-01T00:00:00.000Z',
    lines: [{ productId: 'p1', unitPriceMinor: 10000, quantity: 1 }],
  });
  assert.equal(r.dealSubtotalMinor, 10000);
  assert.equal(r.campaignSavingsMinor, 0);
});

test('bundle applies when complete and beats existing campaign savings', () => {
  const withBundle = priceCartWithDeals({
    ...baseInput,
    bundles: [noDealBundle],
    lines: [
      { productId: 'p2', unitPriceMinor: 5000, quantity: 1 },
      { productId: 'p3', unitPriceMinor: 8000, quantity: 1 },
    ],
  });
  assert.equal(withBundle.listSubtotalMinor, 13000);
  assert.equal(withBundle.bundleSavingsMinor, 1300);
  assert.equal(withBundle.appliedBundles.length, 1);
  assert.equal(withBundle.shippingMinor, 1400);
  assert.equal(withBundle.totalMinor, 13100);

  const incomplete = priceCartWithDeals({
    ...baseInput,
    bundles: [noDealBundle],
    lines: [{ productId: 'p2', unitPriceMinor: 5000, quantity: 1 }],
  });
  assert.equal(incomplete.bundleSavingsMinor, 0);
  assert.equal(incomplete.appliedBundles.length, 0);
});

test('promo is clamped so payable amount never goes below zero', () => {
  const promo = promoFromOffer(
    { code: 'BIG', type: 'fixed', value: 1000, minSubtotal: 0 },
    (n) => Math.round(n * 100)
  );
  const r = priceCartWithDeals({
    ...baseInput,
    promo,
    lines: [{ productId: 'p2', unitPriceMinor: 5000, quantity: 1 }],
  });
  assert.equal(r.cartDiscountMinor, 5000);
  assert.equal(r.cartDiscountSource, 'promo');
  assert.equal(r.totalMinor, 1400);
});

test('free-shipping progress reflects the active threshold', () => {
  const r = priceCartWithDeals({
    ...baseInput,
    lines: [{ productId: 'p2', unitPriceMinor: 5000, quantity: 1 }],
  });
  assert.equal(r.freeShippingRemainingMinor, 10000);
  assert.equal(r.nextReward?.tier.id, 't1');
});
