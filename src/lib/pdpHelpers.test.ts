import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBestOfferForUnitPrice,
  computeMonthlyEmiInr,
  computeRatingDistribution,
} from './pdpHelpers';
import type { Offer } from '../types/store';

const SAMPLE_OFFERS: Offer[] = [
  {
    id: 'o1',
    code: 'WELCOME500',
    title: 'Welcome Credit',
    description: '₹500 off orders above ₹2,500',
    type: 'flat',
    value: 500,
    minSubtotal: 2500,
    active: true,
    expiresAt: '2028-12-31T00:00:00.000Z',
    redemptions: 12,
  },
  {
    id: 'o2',
    code: 'EZEE15',
    title: 'Festive 15%',
    description: '15% off above ₹3,500',
    type: 'percentage',
    value: 15,
    minSubtotal: 3500,
    active: true,
    expiresAt: '2028-12-31T00:00:00.000Z',
    redemptions: 34,
  },
];

test('computeBestOfferForUnitPrice picks highest savings unlocked offer', () => {
  const res = computeBestOfferForUnitPrice(6990, SAMPLE_OFFERS, '2026-12-01T00:00:00.000Z');
  assert.ok(res);
  assert.equal(res.unlocked, true);
  assert.equal(res.offer.code, 'EZEE15');
  assert.equal(res.savingsAmount, 1049);
  assert.equal(res.netPrice, 5941);
});

test('computeMonthlyEmiInr returns no-cost EMI estimate above threshold', () => {
  assert.equal(computeMonthlyEmiInr(2400).eligible, false);
  const emi = computeMonthlyEmiInr(6990, 3);
  assert.equal(emi.eligible, true);
  assert.equal(emi.monthlyAmount, 2330);
});

test('computeRatingDistribution bars always sum cleanly to 100', () => {
  const bars = computeRatingDistribution(4.9);
  assert.equal(bars.length, 5);
  const total = bars.reduce((acc, b) => acc + b.percent, 0);
  assert.equal(total, 100);
});
