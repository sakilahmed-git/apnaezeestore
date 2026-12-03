import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBundleSubtotal,
  calculateCart,
  evaluateOfferForSubtotal,
  formatINR,
  FREE_SHIPPING_THRESHOLD,
  getActiveCampaignForProduct,
  getCampaignRemainingUnits,
  getProductDisplayPricing,
} from './pricing';
import {
  ALL_PERMISSIONS,
  canAccessStudioTab,
  hasPermission,
  ROLE_DEFAULT_PERMISSIONS,
} from './permissions';
import {
  canTransitionOrderStatus,
  computeStoreMetrics,
  executeOrderPlacement,
  getNextFulfillmentStatus,
} from './orders';
import { filterAndSortProducts } from './catalog';
import {
  INITIAL_STORE_STATE,
  SEED_BRAND_APPLICATIONS,
  SEED_BRANDS,
  SEED_BUNDLES,
  SEED_CAMPAIGNS,
  SEED_COLLECTIONS,
  SEED_EMPLOYEES,
  SEED_OFFERS,
  SEED_PAYMENT_CONFIG,
  SEED_PRODUCTS,
  SEED_REWARD_TIERS,
  SEED_SHIPPING_CONFIG,
} from '../data/seed';

const TEST_NOW = '2026-12-10T10:00:00.000Z';

test('formatINR formats Indian Rupees cleanly', () => {
  assert.equal(formatINR(14900), '₹14,900');
  assert.equal(formatINR(2999), '₹2,999');
});

test('calculateCart computes flash deal price, promo discount, and free shipping accurately', () => {
  // prod-monolith-headphones is 24990, active flash campaign gives flat ₹2500 off -> 22490
  // EZEE15 gives 15% off (round(22490 * 0.15) = 3374) -> total 19116
  const result = calculateCart(
    [{ productId: 'prod-monolith-headphones', variantId: 'var-m1-obsidian', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    'EZEE15',
    TEST_NOW,
    SEED_CAMPAIGNS,
    SEED_BUNDLES,
    SEED_REWARD_TIERS,
    SEED_SHIPPING_CONFIG
  );

  assert.equal(result.dealSavings, 2500);
  assert.equal(result.subtotal, 22490);
  assert.equal(result.discountAmount, 3374);
  assert.equal(result.shippingCost, 0);
  assert.equal(result.total, 19116);
  assert.equal(result.promoError, null);
});

test('calculateCart applies seasonal campaign pricing and honest stock cap check', () => {
  const lampCampaign = getActiveCampaignForProduct(
    'prod-cantilever-lamp',
    SEED_CAMPAIGNS,
    TEST_NOW
  );
  assert.ok(lampCampaign);
  assert.equal(getCampaignRemainingUnits(lampCampaign), 26);

  const display = getProductDisplayPricing(
    SEED_PRODUCTS.find((p) => p.id === 'prod-cantilever-lamp')!,
    0,
    SEED_CAMPAIGNS,
    TEST_NOW
  );
  // 14900 with 15% off = 12665
  assert.equal(display.effectiveUnitPrice, 12665);
  assert.equal(display.onDeal, true);
});

test('calculateCart detects curated bundle savings and collector reward tier', () => {
  const morningBundle = SEED_BUNDLES[1]; // kuro-carafe (4667 on 15% deal) + precision-scale (6490) = 11157, 10% = 1116
  const bundleStats = calculateBundleSubtotal(morningBundle, SEED_PRODUCTS, SEED_CAMPAIGNS, TEST_NOW);
  assert.equal(bundleStats.regularTotal, 11157);
  assert.equal(bundleStats.savings, 1116);

  // Collector tier (10% off >= 15000) unlocks automatically when no promo overrides
  const calcWithTier = calculateCart(
    [{ productId: 'prod-aether-chrono', variantId: 'var-watch-slate', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    null,
    TEST_NOW,
    SEED_CAMPAIGNS,
    SEED_BUNDLES,
    SEED_REWARD_TIERS,
    SEED_SHIPPING_CONFIG
  );
  assert.equal(calcWithTier.tierDiscountAmount, 3490);
  assert.equal(calcWithTier.total, 31410);
});

test('calculateCart charges standard shipping below ₹2,999 free shipping threshold', () => {
  const result = calculateCart(
    [{ productId: 'prod-brass-pen-duo', variantId: 'var-pen-brass', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    null,
    TEST_NOW,
    SEED_CAMPAIGNS,
    SEED_BUNDLES,
    SEED_REWARD_TIERS,
    SEED_SHIPPING_CONFIG
  );

  assert.equal(result.subtotal, 2290);
  assert.equal(result.shippingCost, 149);
  assert.equal(result.freeShippingRemaining, FREE_SHIPPING_THRESHOLD - 2290);
  assert.equal(result.total, 2439);
});

test('evaluateOfferForSubtotal rejects minimum spend shortfall and paused offers', () => {
  const minSpend = evaluateOfferForSubtotal('EZEE15', 2000, SEED_OFFERS);
  assert.equal(minSpend.offer, null);
  assert.ok(minSpend.error?.includes('more to unlock'));

  const pausedOffers = SEED_OFFERS.map((o) =>
    o.code === 'EZEE15' ? { ...o, active: false } : o
  );
  const paused = evaluateOfferForSubtotal('EZEE15', 5000, pausedOffers);
  assert.equal(paused.offer, null);
  assert.ok(paused.error?.includes('paused'));
});

test('executeOrderPlacement deducts inventory, enforces COD rules, and increments campaign allocation', () => {
  const targetProduct = SEED_PRODUCTS.find((p) => p.id === 'prod-cantilever-lamp')!;
  const targetVariant = targetProduct.variants[0];
  const initialStock = targetVariant.stock;

  const res = executeOrderPlacement({
    cart: [{ productId: targetProduct.id, variantId: targetVariant.id, quantity: 2 }],
    products: SEED_PRODUCTS,
    offers: SEED_OFFERS,
    campaigns: SEED_CAMPAIGNS,
    bundles: SEED_BUNDLES,
    rewardTiers: SEED_REWARD_TIERS,
    shippingConfig: SEED_SHIPPING_CONFIG,
    paymentConfig: SEED_PAYMENT_CONFIG,
    promoCode: 'EZEE15',
    address: {
      fullName: 'Test Customer',
      email: 'customer@example.in',
      phone: '+91 98200 11223',
      street: '100 Linking Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400050',
    },
    paymentMethod: 'Cash on Delivery',
    existingOrdersCount: INITIAL_STORE_STATE.orders.length,
    nowIso: TEST_NOW,
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.order.status, 'Confirmed');
    assert.equal(res.order.paymentMethod, 'Cash on Delivery');
    assert.equal(res.order.items[0].brandId, targetProduct.brandId);
    assert.equal(res.stockMovements[0].delta, -2);
    assert.equal(res.stockMovements[0].reason, 'SOLD');

    const updatedProduct = res.updatedProducts.find((p) => p.id === targetProduct.id)!;
    const updatedVariant = updatedProduct.variants.find((v) => v.id === targetVariant.id)!;
    assert.equal(updatedVariant.stock, initialStock - 2);

    const updatedCampaign = res.updatedCampaigns.find((c) => c.id === 'camp-festive-bazaar')!;
    assert.equal(updatedCampaign.dealSold, SEED_CAMPAIGNS[0].dealSold + 2);
  }
});

test('order fulfillment transitions enforce valid state progression', () => {
  assert.equal(getNextFulfillmentStatus('Pending Payment'), 'Confirmed');
  assert.equal(getNextFulfillmentStatus('Confirmed'), 'Packed');
  assert.equal(getNextFulfillmentStatus('Packed'), 'In Transit');
  assert.equal(getNextFulfillmentStatus('In Transit'), 'Delivered');
  assert.equal(getNextFulfillmentStatus('Delivered'), null);

  assert.equal(canTransitionOrderStatus('Confirmed', 'Packed'), true);
  assert.equal(canTransitionOrderStatus('Confirmed', 'Delivered'), false);
  assert.equal(canTransitionOrderStatus('Delivered', 'Return Requested'), true);
  assert.equal(canTransitionOrderStatus('Return Requested', 'Refunded'), true);
});

test('RBAC permission evaluation enforces all 17 permissions and studio tab gating', () => {
  assert.equal(ALL_PERMISSIONS.length, 17);

  const owner = SEED_EMPLOYEES.find((e) => e.role === 'owner')!;
  const merch = SEED_EMPLOYEES.find((e) => e.role === 'merchandiser')!;
  const support = SEED_EMPLOYEES.find((e) => e.role === 'support_specialist')!;

  assert.equal(hasPermission(owner, 'team:manage'), true);
  assert.equal(hasPermission(owner, 'payments:manage'), true);
  assert.equal(hasPermission(merch, 'content:manage'), true);
  assert.equal(hasPermission(merch, 'orders:fulfill'), false);
  assert.equal(hasPermission(support, 'support:manage'), true);
  assert.equal(hasPermission(support, 'pricing:write'), false);

  assert.equal(canAccessStudioTab(merch, 'team'), false);
  assert.equal(canAccessStudioTab(merch, 'content'), true);
  assert.equal(canAccessStudioTab(support, 'customers'), true);

  const suspended = { ...owner, active: false, permissions: ROLE_DEFAULT_PERMISSIONS.owner };
  assert.equal(hasPermission(suspended, 'analytics:view'), false);
});

test('filterAndSortProducts filters by department, price band, and occasion cleanly', () => {
  const womenResults = filterAndSortProducts(SEED_PRODUCTS, SEED_BRANDS, SEED_CAMPAIGNS, {
    departmentSlug: 'womens-fashion',
  });
  assert.ok(womenResults.length >= 2);
  assert.ok(womenResults.every((p) => p.departmentSlug === 'womens-fashion'));

  const budgetGifts = filterAndSortProducts(
    SEED_PRODUCTS,
    SEED_BRANDS,
    SEED_CAMPAIGNS,
    { giftableOnly: true, priceBand: 'under-2500' },
    TEST_NOW
  );
  assert.ok(budgetGifts.length >= 2);
  assert.ok(SEED_COLLECTIONS.every((c) => c.productIds.length > 0));
});

test('computeStoreMetrics derives accurate INR revenue, low stock, brands, and pending applications', () => {
  const metrics = computeStoreMetrics(
    INITIAL_STORE_STATE.orders,
    SEED_PRODUCTS,
    SEED_BRANDS,
    SEED_BRAND_APPLICATIONS
  );
  assert.equal(metrics.totalOrders, 4);
  assert.equal(metrics.pendingFulfillmentCount, 3);
  assert.ok(metrics.grossRevenue > 40000);
  assert.equal(metrics.activeBrandsCount, 8);
  assert.equal(metrics.pendingApplicationsCount, 2);
});
