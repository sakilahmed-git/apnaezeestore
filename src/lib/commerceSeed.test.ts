import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_STORE_STATE, SEED_BRANDS, SEED_DEPARTMENTS, SEED_PRODUCTS } from '../data/seed';
import { fromMinor, toMinor } from './commerce';

const productIds = new Set(SEED_PRODUCTS.map((p) => p.id));
const brandIds = new Set(SEED_BRANDS.map((b) => b.id));
const deptSlugs = new Set(SEED_DEPARTMENTS.map((d) => d.slug));

test('toMinor / fromMinor convert at the unit boundary without float drift', () => {
  assert.equal(toMinor(340), 34000);
  assert.equal(toMinor(19.99), 1999);
  assert.equal(toMinor(0.29), 29);
  assert.equal(fromMinor(34000), 340);
  assert.equal(toMinor(Number.NaN), 0);
});

test('every seed product maps to a valid brand and department', () => {
  for (const p of INITIAL_STORE_STATE.products) {
    assert.ok(brandIds.has(p.brandId), `product ${p.id} points to unknown brand ${p.brandId}`);
    assert.ok(deptSlugs.has(p.departmentSlug), `product ${p.id} points to unknown department ${p.departmentSlug}`);
    assert.ok(productIds.has(p.id));
  }
});

test('brand and department slugs are unique', () => {
  assert.equal(new Set(SEED_BRANDS.map((b) => b.slug)).size, SEED_BRANDS.length);
  assert.equal(new Set(SEED_DEPARTMENTS.map((d) => d.slug)).size, SEED_DEPARTMENTS.length);
});
