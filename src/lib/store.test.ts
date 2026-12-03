import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBundleSubtotal,
  calculateCart,
  evaluateOfferForSubtotal,
  FREE_SHIPPING_THRESHOLD,
  getActiveCampaignForProduct,
  getCampaignRemainingUnits,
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
import {
  INITIAL_STORE_STATE,
  SEED_BRAND_APPLICATIONS,
  SEED_BRANDS,
  SEED_BUNDLES,
  SEED_CAMPAIGNS,
  SEED_EMPLOYEES,
  SEED_OFFERS,
  SEED_PRODUCTS,
  SEED_REWARD_TIERS,
} from '../data/seed';

const TEST_NOW = '2026-12-02T10:00:00.000Z';

test('calculateCart computes subtotal, percentage discount, and free shipping accurately', () => {
  const result = calculateCart(
    [{ productId: 'prod-monolith-headphones', variantId: 'var-m1-obsidian', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    'EZEE15',
    TEST_NOW,
    SEED_CAMPAIGNS,
    SEED_BUNDLES,
    SEED_REWARD_TIERS
  );

  assert.equal(result.subtotal, 340);
  assert.equal(result.discountAmount, 51);
  assert.equal(result.shippingCost, 0);
  assert.equal(result.total, 289);
  assert.equal(result.promoError, null);
});

test('calculateCart applies active campaign pricing and honest stock cap check', () => {
  const lampCampaign = getActiveCampaignForProduct(
    'prod-cantilever-lamp',
    SEED_CAMPAIGNS,
    TEST_NOW
  );
  assert.ok(lampCampaign);
  assert.equal(getCampaignRemainingUnits(lampCampaign), 26);

  const calc = calculateCart(
    [{ productId: 'prod-cantilever-lamp', variantId: 'var-lamp-silver', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    null,
    TEST_NOW,
    SEED_CAMPAIGNS,
    SEED_BUNDLES,
    SEED_REWARD_TIERS
  );

  // 295 with 10% off -> 265.50
  assert.equal(calc.lineItems[0].campaignUnitPrice, 265.5);
  assert.equal(calc.subtotal, 265.5);
  assert.equal(calc.shippingCost, 0);
});

test('calculateCart detects curated bundle savings and automatic collector reward tier', () => {
  const architectBundle = SEED_BUNDLES[0];
  const bundleStats = calculateBundleSubtotal(architectBundle, SEED_PRODUCTS);
  // 165 + 88 = 253, 12% off = 30.36
  assert.equal(bundleStats.regularTotal, 253);
  assert.equal(bundleStats.savings, 30.36);

  const calcWithBundle = calculateCart(
    [
      { productId: 'prod-monolith-dock', variantId: 'var-dock-titanium', quantity: 1 },
      { productId: 'prod-slate-desk-tray', variantId: 'var-tray-graphite', quantity: 1 },
    ],
    SEED_PRODUCTS,
    SEED_OFFERS,
    null,
    TEST_NOW,
    SEED_CAMPAIGNS,
    SEED_BUNDLES,
    SEED_REWARD_TIERS
  );

  assert.equal(calcWithBundle.matchedBundles.length, 1);
  assert.equal(calcWithBundle.bundleDiscountAmount, 30.36);
  assert.equal(calcWithBundle.total, 222.64);

  // Collector tier (10% off >= $420) unlocks automatically when no promo code overrides it
  const calcWithTier = calculateCart(
    [{ productId: 'prod-aether-chrono', variantId: 'var-watch-slate', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    null,
    TEST_NOW,
    SEED_CAMPAIGNS,
    SEED_BUNDLES,
    SEED_REWARD_TIERS
  );
  assert.equal(calcWithTier.tierDiscountAmount, 46);
  assert.equal(calcWithTier.total, 414);
});

test('calculateCart charges standard shipping below free shipping threshold', () => {
  const result = calculateCart(
    [{ productId: 'prod-kuro-carafe', variantId: 'var-kuro-charcoal', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    null,
    TEST_NOW,
    SEED_CAMPAIGNS,
    SEED_BUNDLES,
    SEED_REWARD_TIERS
  );

  assert.equal(result.subtotal, 118);
  assert.equal(result.shippingCost, 14);
  assert.equal(result.freeShippingRemaining, FREE_SHIPPING_THRESHOLD - 118);
  assert.equal(result.total, 132);
});

test('evaluateOfferForSubtotal rejects minimum spend shortfall and paused offers', () => {
  const minSpend = evaluateOfferForSubtotal('EZEE15', 100, SEED_OFFERS);
  assert.equal(minSpend.offer, null);
  assert.ok(minSpend.error?.includes('more to unlock'));

  const pausedOffers = SEED_OFFERS.map((o) =>
    o.code === 'EZEE15' ? { ...o, active: false } : o
  );
  const paused = evaluateOfferForSubtotal('EZEE15', 200, pausedOffers);
  assert.equal(paused.offer, null);
  assert.ok(paused.error?.includes('paused'));
});

test('executeOrderPlacement deducts inventory, records stock movements, and increments campaign allocation', () => {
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
    promoCode: 'EZEE15',
    address: {
      fullName: 'Test Customer',
      email: 'customer@example.com',
      phone: '+1 415 555 0100',
      street: '100 Market St',
      city: 'San Francisco',
      postalCode: '94105',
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
    assert.equal(res.order.events.length, 1);
    assert.equal(res.stockMovements.length, 1);
    assert.equal(res.stockMovements[0].delta, -2);
    assert.equal(res.stockMovements[0].reason, 'SOLD');

    const updatedProduct = res.updatedProducts.find((p) => p.id === targetProduct.id)!;
    const updatedVariant = updatedProduct.variants.find((v) => v.id === targetVariant.id)!;
    assert.equal(updatedVariant.stock, initialStock - 2);

    const updatedCampaign = res.updatedCampaigns.find((c) => c.id === 'camp-winter-drop')!;
    assert.equal(updatedCampaign.dealSold, SEED_CAMPAIGNS[0].dealSold + 2);
  }
});

test('order fulfillment transitions enforce valid state progression', () => {
  assert.equal(getNextFulfillmentStatus('Confirmed'), 'Packed');
  assert.equal(getNextFulfillmentStatus('Packed'), 'In Transit');
  assert.equal(getNextFulfillmentStatus('In Transit'), 'Delivered');
  assert.equal(getNextFulfillmentStatus('Delivered'), null);

  assert.equal(canTransitionOrderStatus('Confirmed', 'Packed'), true);
  assert.equal(canTransitionOrderStatus('Confirmed', 'Delivered'), false);
  assert.equal(canTransitionOrderStatus('Delivered', 'Return Requested'), true);
  assert.equal(canTransitionOrderStatus('Return Requested', 'Refunded'), true);
});

test('RBAC permission evaluation enforces all 13 permissions and studio tab gating', () => {
  assert.equal(ALL_PERMISSIONS.length, 13);

  const owner = SEED_EMPLOYEES.find((e) => e.role === 'owner')!;
  const merch = SEED_EMPLOYEES.find((e) => e.role === 'merchandiser')!;
  const support = SEED_EMPLOYEES.find((e) => e.role === 'support_specialist')!;

  assert.equal(hasPermission(owner, 'team:manage'), true);
  assert.equal(hasPermission(owner, 'brands:manage'), true);
  assert.equal(hasPermission(merch, 'campaigns:manage'), true);
  assert.equal(hasPermission(merch, 'brands:manage'), true);
  assert.equal(hasPermission(merch, 'orders:fulfill'), false);
  assert.equal(hasPermission(support, 'orders:refund'), true);
  assert.equal(hasPermission(support, 'pricing:write'), false);

  assert.equal(canAccessStudioTab(merch, 'team'), false);
  assert.equal(canAccessStudioTab(merch, 'campaigns'), true);
  assert.equal(canAccessStudioTab(merch, 'brands'), true);

  const suspended = { ...owner, active: false, permissions: ROLE_DEFAULT_PERMISSIONS.owner };
  assert.equal(hasPermission(suspended, 'analytics:view'), false);
});

test('computeStoreMetrics derives accurate revenue, low stock, brands, and pending applications', () => {
  const metrics = computeStoreMetrics(
    INITIAL_STORE_STATE.orders,
    SEED_PRODUCTS,
    SEED_BRANDS,
    SEED_BRAND_APPLICATIONS
  );
  assert.equal(metrics.totalOrders, 4);
  assert.equal(metrics.pendingFulfillmentCount, 3);
  assert.ok(metrics.grossRevenue > 1100);
  assert.equal(metrics.lowStockSkus, 2); // var-kuro-ash (4) and var-watch-obsidian (3)
  assert.equal(metrics.activeBrandsCount, 4);
  assert.equal(metrics.pendingApplicationsCount, 2);
});
