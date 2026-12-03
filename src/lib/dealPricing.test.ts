import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCart } from './pricing';
import type { CommerceContext } from './pricing';
import { executeOrderPlacement } from './orders';
import type { Offer, Product } from '../types/store';
import type { Bundle, Campaign, CartRewardTier } from '../types/commerce';

// Self-contained fixtures (do not depend on data/seed.ts).
const mkProduct = (id: string, price: number): Product => ({
  id,
  slug: id,
  name: id,
  subtitle: '',
  category: 'Homeware',
  price,
  editorialNote: '',
  materials: [],
  dimensions: '',
  warranty: '',
  active: true,
  featured: false,
  channels: ['web'],
  variants: [{ id: `${id}-v`, label: 'Std', swatchHex: '#000', priceDelta: 0, stock: 50, sku: `${id}-sku` }],
});

const P1 = mkProduct('p1', 100);
const P2 = mkProduct('p2', 50);
const PRODUCTS = [P1, P2];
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
const tiers: CartRewardTier[] = [
  { id: 't1', thresholdMinor: 15000, rewardType: 'free_shipping', rewardValue: 0, label: 'Free shipping', active: true },
  { id: 't2', thresholdMinor: 30000, rewardType: 'percent_off', rewardValue: 5, label: '5% off', active: true },
];
const ctx: CommerceContext = { campaigns: [campaign], bundles: [bundle], rewardTiers: tiers };
const line = (productId: string, quantity: number) => ({ productId, variantId: `${productId}-v`, quantity });

test('without commerce context pricing is unchanged (base price, constant shipping rule)', () => {
  const r = calculateCart([line('p1', 1)], PRODUCTS, [], null, NOW);
  assert.equal(r.subtotal, 100);
  assert.equal(r.shippingCost, 14);
  assert.equal(r.dealSavings, 0);
  assert.equal(r.rewards, null);
});

test('live campaign applies deal price and tier free shipping', () => {
  const r = calculateCart([line('p1', 2)], PRODUCTS, [], null, NOW, ctx);
  assert.equal(r.subtotal, 160);
  assert.equal(r.dealSavings, 40);
  assert.equal(r.lineItems[0].dealUnits, 2);
  assert.equal(r.shippingCost, 0);
  assert.equal(r.total, 160);
});

test('deal cap: units beyond the cap sell at base price, reward tier applies', () => {
  const r = calculateCart([line('p1', 5)], PRODUCTS, [], null, NOW, ctx);
  assert.equal(r.subtotal, 440); // 3 x 80 + 2 x 100
  assert.equal(r.lineItems[0].dealUnits, 3);
  assert.equal(r.lineItems[0].unitPrice, 88);
  assert.equal(r.rewardDiscount, 22); // 5% of 440
  assert.equal(r.total, 418);
  assert.deepEqual(r.dealUnitUsage, [{ campaignId: 'c1', productId: 'p1', units: 3 }]);
});

test('sold-out deal cap falls back to base price', () => {
  const soldOut: CommerceContext = {
    ...ctx,
    campaigns: [{ ...campaign, items: [{ productId: 'p1', dealStockCap: 3, dealSold: 3 }] }],
  };
  const r = calculateCart([line('p1', 1)], PRODUCTS, [], null, NOW, soldOut);
  assert.equal(r.subtotal, 100);
  assert.equal(r.dealSavings, 0);
});

test('campaign outside its window does not discount', () => {
  const r = calculateCart([line('p1', 1)], PRODUCTS, [], null, '2027-02-01T00:00:00.000Z', ctx);
  assert.equal(r.subtotal, 100);
});

test('complete bundle discounts post-deal prices; incomplete bundle does not', () => {
  const both = calculateCart([line('p1', 1), line('p2', 1)], PRODUCTS, [], null, NOW, ctx);
  assert.equal(both.subtotal, 130); // 80 + 50
  assert.equal(both.bundleDiscount, 13);
  assert.equal(both.appliedBundles[0].count, 1);
  assert.equal(both.shippingCost, 14); // 117 < 150 tier
  assert.equal(both.total, 131);

  const single = calculateCart([line('p2', 1)], PRODUCTS, [], null, NOW, ctx);
  assert.equal(single.bundleDiscount, 0);
  assert.equal(single.appliedBundles.length, 0);
});

test('promo is clamped so the payable amount never goes below zero', () => {
  const huge: Offer = {
    id: 'o1', code: 'BIG', title: '', description: '', type: 'fixed', value: 1000,
    minSubtotal: 0, active: true, expiresAt: '2027-12-31T00:00:00.000Z', redemptions: 0,
  };
  const r = calculateCart([line('p2', 1)], PRODUCTS, [huge], 'BIG', NOW, ctx);
  assert.equal(r.discountAmount, 50);
  assert.equal(r.total, 14); // only shipping remains
});

test('free-shipping progress reflects the owner-editable tier', () => {
  const r = calculateCart([line('p2', 1)], PRODUCTS, [], null, NOW, ctx);
  assert.equal(r.freeShippingRemaining, 100); // 150 - 50
  assert.equal(r.rewards?.next?.tier.id, 't1');
});

test('executeOrderPlacement charges deal prices, advances dealSold and keeps totals consistent', () => {
  const res = executeOrderPlacement({
    cart: [line('p1', 2), line('p2', 1)],
    products: PRODUCTS,
    offers: [],
    promoCode: null,
    address: { fullName: 'A B', email: 'a@b.co', phone: '9999999999', street: 's', city: 'c', postalCode: '1234' },
    paymentMethod: 'Cash on Delivery',
    existingOrdersCount: 0,
    nowIso: NOW,
    commerce: ctx,
  });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  const { order } = res;
  assert.equal(order.subtotal, 210); // 2 x 80 + 50
  assert.equal(order.dealSavings, 40);
  assert.equal(order.bundleDiscount, 13); // one complete set: avg p1 80 + p2 50 = 130, 10% off
  assert.equal(Number((order.subtotal - order.discountAmount + order.shippingCost).toFixed(2)), order.total);
  assert.equal(res.updatedCampaigns[0].items[0].dealSold, 2);
});
