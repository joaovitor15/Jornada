import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_VISIBLE_UPGRADE_STEPS,
  getVisibleUpgradeSlice,
} from './trackerUpgradeSteps';

test('getVisibleUpgradeSlice returns empty slice for 0 levels', () => {
  const res = getVisibleUpgradeSlice([]);
  assert.deepEqual(res.visible, []);
  assert.equal(res.hiddenCount, 0);
});

test('getVisibleUpgradeSlice keeps all levels when count is <= max visible', () => {
  assert.equal(MAX_VISIBLE_UPGRADE_STEPS, 8);

  const five = [2, 3, 4, 5, 6];
  assert.deepEqual(getVisibleUpgradeSlice(five), {
    visible: five,
    hiddenCount: 0,
  });

  const eight = [2, 3, 4, 5, 6, 7, 8, 9];
  assert.deepEqual(getVisibleUpgradeSlice(eight), {
    visible: eight,
    hiddenCount: 0,
  });
});

test('getVisibleUpgradeSlice caps visible levels at 8 and counts remaining levels', () => {
  const nine = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  assert.deepEqual(getVisibleUpgradeSlice(nine), {
    visible: [2, 3, 4, 5, 6, 7, 8, 9],
    hiddenCount: 1,
  });

  // Simulates Sgt. Brick (1/28 -> 27 upgrades remaining)
  const brick = Array.from({ length: 27 }, (_, i) => i + 2);
  const slice = getVisibleUpgradeSlice(brick);
  assert.equal(slice.visible.length, 8);
  assert.deepEqual(slice.visible, [2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(slice.hiddenCount, 19);
});
