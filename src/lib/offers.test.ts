import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRotatingPromos } from './offers';
import { SEED_CAMPAIGNS, SEED_OFFERS } from '../data/seed';

test('buildRotatingPromos includes campaigns, multiple active coupon codes, and free shipping perks', () => {
  const promos = buildRotatingPromos(SEED_OFFERS, SEED_CAMPAIGNS, 2999);
  assert.ok(promos.length >= 5, 'Should surface multiple diverse offers beyond a single static code');

  const codes = promos.map((p) => p.code).filter(Boolean);
  assert.ok(codes.includes('EZEE15'));
  assert.ok(codes.includes('WELCOME500'));
  assert.ok(codes.includes('STUDIO1000'));

  const flashPromo = promos.find((p) => p.href === '/flash-sales');
  assert.ok(flashPromo, 'Should include live flash campaign route');

  const shipPromo = promos.find((p) => p.id === 'free-express-shipping');
  assert.ok(shipPromo?.shortLabel.includes('2,999'));
});
