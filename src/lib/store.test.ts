import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCart, evaluateOfferForSubtotal, FREE_SHIPPING_THRESHOLD } from './pricing';
import { canAccessStudioTab, hasPermission, ROLE_DEFAULT_PERMISSIONS } from './permissions';
import { canTransitionOrderStatus, computeStoreMetrics, executeOrderPlacement, getNextFulfillmentStatus } from './orders';
import { INITIAL_STORE_STATE, SEED_EMPLOYEES, SEED_OFFERS, SEED_PRODUCTS } from '../data/seed';

test('calculateCart computes subtotal, percentage discount, and free shipping accurately', () => {
  const result = calculateCart(
    [{ productId: 'prod-monolith-headphones', variantId: 'var-m1-obsidian', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    'EZEE15',
    '2026-12-02T10:00:00.000Z'
  );

  assert.equal(result.subtotal, 340);
  assert.equal(result.discountAmount, 51);
  assert.equal(result.shippingCost, 0);
  assert.equal(result.total, 289);
  assert.equal(result.promoError, null);
});

test('calculateCart charges standard shipping below free shipping threshold', () => {
  const result = calculateCart(
    [{ productId: 'prod-kuro-carafe', variantId: 'var-kuro-charcoal', quantity: 1 }],
    SEED_PRODUCTS,
    SEED_OFFERS,
    null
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

test('executeOrderPlacement validates address, deducts inventory, and creates order', () => {
  const targetProduct = SEED_PRODUCTS[0];
  const targetVariant = targetProduct.variants[0];
  const initialStock = targetVariant.stock;

  const res = executeOrderPlacement({
    cart: [{ productId: targetProduct.id, variantId: targetVariant.id, quantity: 2 }],
    products: SEED_PRODUCTS,
    offers: SEED_OFFERS,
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
    nowIso: '2026-12-02T12:00:00.000Z',
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.order.status, 'Confirmed');
    assert.equal(res.order.paymentMethod, 'Cash on Delivery');
    assert.equal(res.order.subtotal, 680);
    assert.equal(res.order.discountAmount, 102);
    assert.equal(res.order.total, 578);

    const updatedProduct = res.updatedProducts.find((p) => p.id === targetProduct.id)!;
    const updatedVariant = updatedProduct.variants.find((v) => v.id === targetVariant.id)!;
    assert.equal(updatedVariant.stock, initialStock - 2);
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

test('RBAC permission evaluation enforces role permissions and suspended state', () => {
  const owner = SEED_EMPLOYEES.find((e) => e.role === 'owner')!;
  const merch = SEED_EMPLOYEES.find((e) => e.role === 'merchandiser')!;
  const support = SEED_EMPLOYEES.find((e) => e.role === 'support_specialist')!;

  assert.equal(hasPermission(owner, 'team:manage'), true);
  assert.equal(hasPermission(merch, 'catalog:write'), true);
  assert.equal(hasPermission(merch, 'orders:fulfill'), false);
  assert.equal(hasPermission(support, 'orders:refund'), true);
  assert.equal(hasPermission(support, 'pricing:write'), false);

  assert.equal(canAccessStudioTab(merch, 'team'), false);
  assert.equal(canAccessStudioTab(merch, 'catalog'), true);

  const suspended = { ...owner, active: false, permissions: ROLE_DEFAULT_PERMISSIONS.owner };
  assert.equal(hasPermission(suspended, 'analytics:view'), false);
});

test('computeStoreMetrics derives accurate revenue and low stock counts', () => {
  const metrics = computeStoreMetrics(INITIAL_STORE_STATE.orders, SEED_PRODUCTS);
  assert.equal(metrics.totalOrders, 4);
  assert.equal(metrics.pendingFulfillmentCount, 3);
  assert.ok(metrics.grossRevenue > 1100);
  assert.equal(metrics.lowStockSkus, 2); // var-kuro-ash (4) and var-watch-obsidian (3)
});
