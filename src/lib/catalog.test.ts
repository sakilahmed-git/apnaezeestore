import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeExploreBarVisibility,
  extractCatalogFacets,
  filterAndSortProducts,
  getActiveFilterChips,
} from './catalog';
import { formatCountdownParts } from './pricing';
import { SEED_BRANDS, SEED_CAMPAIGNS, SEED_PRODUCTS } from '../data/seed';

test('formatCountdownParts breaks remaining milliseconds cleanly into days, hours, minutes, seconds', () => {
  const nowMs = Date.parse('2026-12-10T00:00:00.000Z');
  const twoDaysLater = '2026-12-12T04:05:09.000Z';
  const parts = formatCountdownParts(twoDaysLater, nowMs);
  assert.equal(parts.expired, false);
  assert.equal(parts.days, 2);
  assert.equal(parts.hours, 4);
  assert.equal(parts.minutes, 5);
  assert.equal(parts.seconds, 9);

  const expired = formatCountdownParts('2026-12-09T23:59:59.000Z', nowMs);
  assert.equal(expired.expired, true);
  assert.equal(expired.days, 0);
});

test('extractCatalogFacets extracts unique color swatches with hex codes and sizes', () => {
  const mensProducts = SEED_PRODUCTS.filter((p) => p.departmentSlug === 'mens-fashion');
  const facets = extractCatalogFacets(mensProducts);
  assert.ok(facets.colorSwatches.length >= 2);
  assert.ok(facets.colorSwatches.every((s) => s.name.length > 0 && s.hex.startsWith('#')));
  assert.ok(facets.sizes.includes('M'));
});

test('getActiveFilterChips builds clearable filter chips and matches filtered products', () => {
  const criteria = {
    departmentSlug: 'mens-fashion' as const,
    colorName: 'Ivory',
    inStockOnly: true,
    minRating: 4.5,
  };
  const chips = getActiveFilterChips(criteria, SEED_BRANDS);
  assert.equal(chips.length, 4);
  assert.ok(chips.some((c) => c.id === 'color' && c.label === 'Color: Ivory'));

  const results = filterAndSortProducts(SEED_PRODUCTS, SEED_BRANDS, SEED_CAMPAIGNS, criteria);
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'prod-merino-tee');
});

test('all seed products have unique primary images across same department', () => {
  const seenImages = new Set<string>();
  for (const p of SEED_PRODUCTS) {
    assert.ok(!seenImages.has(p.imageUrl), `Duplicate primary image found on ${p.id}: ${p.imageUrl}`);
    seenImages.add(p.imageUrl);
  }
});

test('computeExploreBarVisibility hides while scrolling down and reveals at top or scrolling up', () => {
  assert.equal(
    computeExploreBarVisibility({
      scrollY: 12,
      prevScrollY: 80,
      currentVisible: false,
      isOverlayOpen: false,
      itemCount: 8,
    }),
    true
  );
  assert.equal(
    computeExploreBarVisibility({
      scrollY: 220,
      prevScrollY: 140,
      currentVisible: true,
      isOverlayOpen: false,
      itemCount: 8,
    }),
    false
  );
  assert.equal(
    computeExploreBarVisibility({
      scrollY: 180,
      prevScrollY: 210,
      currentVisible: false,
      isOverlayOpen: false,
      itemCount: 8,
    }),
    true
  );
  assert.equal(
    computeExploreBarVisibility({
      scrollY: 12,
      prevScrollY: 0,
      currentVisible: true,
      isOverlayOpen: true,
      itemCount: 8,
    }),
    false
  );
  assert.equal(
    computeExploreBarVisibility({
      scrollY: 0,
      prevScrollY: 0,
      currentVisible: true,
      isOverlayOpen: false,
      itemCount: 0,
    }),
    false
  );
});

