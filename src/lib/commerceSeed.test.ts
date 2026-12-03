import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STORE_STATE, SEED_PRODUCTS } from '../data/seed';
import {
  PRODUCT_BRAND_IDS,
  SEED_BRANDS,
  SEED_BUNDLES,
  SEED_CAMPAIGNS,
  SEED_REWARD_TIERS,
} from '../data/commerceSeed';
import {
  evaluateRewardTiers,
  fromMinor,
  getCampaignPhase,
  getCampaignPriceMinor,
  quoteBundle,
  toMinor,
} from './commerce';

const productIds = new Set(SEED_PRODUCTS.map((p) => p.id));
const brandIds = new Set(SEED_BRANDS.map((b) => b.id));

test('toMinor / fromMinor convert at the unit boundary without float drift', () => {
  assert.equal(toMinor(340), 34000);
  assert.equal(toMinor(19.99), 1999);
  assert.equal(toMinor(0.29), 29);
  assert.equal(fromMinor(34000), 340);
  assert.equal(toMinor(Number.NaN), 0);
});

test('every seed product has exactly one valid brand, and no mapping is orphaned', () => {
  for (const id of productIds) {
    assert.ok(PRODUCT_BRAND_IDS[id], `product ${id} has no brand`);
    assert.ok(brandIds.has(PRODUCT_BRAND_IDS[id]), `product ${id} points to unknown brand`);
  }
  for (const id of Object.keys(PRODUCT_BRAND_IDS)) {
    assert.ok(productIds.has(id), `brand mapping for unknown product ${id}`);
  }
});

test('brand slugs and ids are unique', () => {
  assert.equal(new Set(SEED_BRANDS.map((b) => b.slug)).size, SEED_BRANDS.length);
  assert.equal(brandIds.size, SEED_BRANDS.length);
});

test('campaigns and bundles reference real products', () => {
  for (const c of SEED_CAMPAIGNS) {
    for (const item of c.items) assert.ok(productIds.has(item.productId), `${c.slug}: ${item.productId}`);
  }
  for (const b of SEED_BUNDLES) {
    for (const item of b.items) assert.ok(productIds.has(item.productId), `${b.slug}: ${item.productId}`);
  }
});

test('seed Winter Edit and Desk Setup price correctly', () => {
  const winter = SEED_CAMPAIGNS[0];
  const now = '2026-12-03T10:00:00.000Z';
  assert.equal(getCampaignPhase(winter, now), 'live');
  const lamp = SEED_PRODUCTS.find((p) => p.id === 'prod-cantilever-lamp')!;
  // 295.00 less 15% = 250.75
  assert.deepEqual(getCampaignPriceMinor(toMinor(lamp.price), winter, lamp.id, now), {
    priceMinor: 25075,
    onDeal: true,
  });

  const unit: Record<string, number> = {};
  for (const p of SEED_PRODUCTS) unit[p.id] = toMinor(p.price);
  // lamp 295 + tray 88 + dock 165 = 548.00; 10% off = 54.80
  assert.deepEqual(quoteBundle(SEED_BUNDLES[0], unit), {
    fullPriceMinor: 54800,
    discountMinor: 5480,
    bundlePriceMinor: 49320,
  });
});

test('seed reward tiers: free shipping threshold matches the prototype and tiers ascend', () => {
  const sorted = [...SEED_REWARD_TIERS].sort((a, b) => a.thresholdMinor - b.thresholdMinor);
  assert.deepEqual(SEED_REWARD_TIERS, sorted);
  const atThreshold = evaluateRewardTiers(toMinor(150), SEED_REWARD_TIERS);
  assert.equal(atThreshold.freeShipping, true);
  assert.equal(evaluateRewardTiers(toMinor(149.99), SEED_REWARD_TIERS).freeShipping, false);
});

test('INITIAL_STORE_STATE carries commerce data and branded products', () => {
  assert.equal(INITIAL_STORE_STATE.brands.length, SEED_BRANDS.length);
  assert.equal(INITIAL_STORE_STATE.campaigns.length, SEED_CAMPAIGNS.length);
  assert.equal(INITIAL_STORE_STATE.rewardTiers.length, SEED_REWARD_TIERS.length);
  assert.deepEqual(INITIAL_STORE_STATE.brandApplications, []);
  for (const p of INITIAL_STORE_STATE.products) {
    assert.ok(p.brandId && brandIds.has(p.brandId), `${p.id} missing brand`);
  }
});
