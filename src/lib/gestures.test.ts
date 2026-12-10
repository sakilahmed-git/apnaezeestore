import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPanOffset,
  clampZoomScale,
  getTouchDistance,
  getTouchMidpoint,
  MAX_ZOOM_SCALE,
  MIN_ZOOM_SCALE,
  resolveSwipeIndex,
} from './gestures';

test('getTouchDistance calculates Euclidean distance between two fingers', () => {
  assert.equal(getTouchDistance({ x: 0, y: 0 }, { x: 30, y: 40 }), 50);
  assert.equal(getTouchDistance({ x: 100, y: 100 }, { x: 100, y: 100 }), 0);
});

test('getTouchMidpoint returns exact center between two touches', () => {
  assert.deepEqual(getTouchMidpoint({ x: 10, y: 20 }, { x: 30, y: 60 }), { x: 20, y: 40 });
});

test('clampZoomScale enforces MIN_ZOOM_SCALE..MAX_ZOOM_SCALE range', () => {
  assert.equal(clampZoomScale(0.4), MIN_ZOOM_SCALE);
  assert.equal(clampZoomScale(1.8), 1.8);
  assert.equal(clampZoomScale(6.0), MAX_ZOOM_SCALE);
  assert.equal(clampZoomScale(Number.NaN), MIN_ZOOM_SCALE);
});

test('clampPanOffset resets at 1x and bounds pan strictly within zoomed image edges', () => {
  assert.deepEqual(clampPanOffset({ x: 50, y: -50 }, 1, 300, 400), { x: 0, y: 0 });
  assert.deepEqual(clampPanOffset({ x: 500, y: -500 }, 2, 300, 400), { x: 150, y: -200 });
  assert.deepEqual(clampPanOffset({ x: -80, y: 90 }, 2, 300, 400), { x: -80, y: 90 });
});

test('resolveSwipeIndex moves left/right across slides safely without out-of-bounds', () => {
  assert.equal(resolveSwipeIndex(0, 3, -60), 1);
  assert.equal(resolveSwipeIndex(2, 3, -60), 2);
  assert.equal(resolveSwipeIndex(1, 3, 60), 0);
  assert.equal(resolveSwipeIndex(0, 3, 60), 0);
  assert.equal(resolveSwipeIndex(1, 3, -20), 1);
});
