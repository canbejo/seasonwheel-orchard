// Regression checks for Seasonwheel Orchard logic. Run: node tests/regression.test.mjs
import assert from 'node:assert/strict';
import { CARDS, COMBOS, BOONS, SUITS } from '../game/src/card-catalog.js';
import { getRepriceDelta, MAX_ROUNDS, TARGET_APPLES, ROW_SLOTS } from '../game/src/state.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

check('catalog counts match the title: 36 cards, 4 suits, 12 combos, 9 boons', () => {
  assert.equal(CARDS.length, 36);
  assert.equal(SUITS.length, 4);
  assert.equal(COMBOS.length, 12);
  assert.equal(BOONS.length, 9);
  for (const suit of SUITS) assert.equal(CARDS.filter((c) => c.suit === suit).length, 9);
});

check('card names are unique and costs/values are in range', () => {
  assert.equal(new Set(CARDS.map((c) => c.name)).size, 36);
  for (const c of CARDS) {
    assert.ok(c.cost >= 0 && c.cost <= 3, `${c.name} cost`);
    assert.ok(c.base >= 2 && c.base <= 7, `${c.name} value`);
  }
});

check('reprice: active suit +2, opposite suit -1, others 0', () => {
  assert.equal(getRepriceDelta('Sun', 'Sun'), 2);
  assert.equal(getRepriceDelta('Frost', 'Sun'), -1);
  assert.equal(getRepriceDelta('Bloom', 'Sun'), 0);
  assert.equal(getRepriceDelta('Rain', 'Bloom'), -1);
});

check('match shape: 5 rounds, first to 3 apples, 4 row slots', () => {
  assert.equal(MAX_ROUNDS, 5);
  assert.equal(TARGET_APPLES, 3);
  assert.equal(ROW_SLOTS, 4);
});

console.log(`${passed}/4 regression checks passed`);
