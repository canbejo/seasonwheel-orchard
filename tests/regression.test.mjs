// Regression tests for the round-1 Reality Checker fixes.
// Lives OUTSIDE game/ so it never enters the make.fun dossier.
// Run: node tests/regression.test.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import { CARD_BY_ID, COMBO_CATALOG, evaluateCombos, suitDelta } from '../game/src/card-catalog.js';
import {
  createGameState, instantiateCard, repriceAllCards, turnSeasonWheel,
  playPlayerCard, endPlayerTurn, canEndPlayerTurn, hasPlayableCard,
  executeKeeperTurn, simulateFullMatch,
} from '../game/src/state.js';
import { planKeeperIntent, scoreKeeperCandidate } from '../game/src/ai.js';
import { buildShotState } from '../game/src/shot-presets.js';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log(`PASS ${name}`); }
const card = (id, uid, owner) => instantiateCard(CARD_BY_ID[id], uid, owner);
const comboIds = (list) => list.map((c) => c.id);

// --- 1. Pass exploit: repeated End Turn without playing is rejected ---
check('pass-repeat rejected while playable cards exist', () => {
  const s = createGameState(1, { startImmediately: true });
  assert.equal(s.phase, 'player_turn');
  assert.ok(hasPlayableCard(s));
  const sapBefore = s.sap;
  for (let i = 0; i < 5; i++) assert.equal(endPlayerTurn(s), false);
  assert.equal(s.phase, 'player_turn');
  assert.equal(s.keeperRow.length, 0);
  assert.equal(s.sap, sapBefore);
  assert.equal(s.eventLog.filter((e) => e.startsWith('PASS_REJECTED')).length, 5);
  assert.match(s.bannerText, /Play at least 1 card/);
  assert.ok(s.soundQueue.includes('denied'));
  // After actually playing 1 card, End Turn is legal again.
  const idx = s.playerHand.findIndex((c) => c.cost <= s.sap);
  assert.ok(playPlayerCard(s, idx));
  assert.equal(s.cardsPlayedThisTurn, 1);
  if (s.phase === 'player_turn') assert.equal(endPlayerTurn(s), true);
});

check('keeper-full Sap-reset farm blocked: must play every turn', () => {
  const s = createGameState(7, { startImmediately: true });
  s.keeperRow = [card('ran_01','kf1','keeper'), card('ran_02','kf2','keeper'),
                 card('frs_01','kf3','keeper'), card('frs_02','kf4','keeper')];
  s.playerRow = [];
  repriceAllCards(s, false);
  let turns = 0;
  while (s.phase === 'player_turn' && turns < 10) {
    turns += 1;
    assert.equal(endPlayerTurn(s), false, `turn ${turns}: free pass must be rejected`);
    s.playerHand = [card('blm_01', `farm${turns}`, 'player')]; // 0-cost, always playable
    s.sap = s.maxSap;
    assert.ok(playPlayerCard(s, 0));
    // Either still our turn (End Turn now legal) or the empty hand already
    // auto-advanced to a fresh turn, where the pass lock applies again.
    if (s.phase === 'player_turn' && s.cardsPlayedThisTurn > 0) {
      assert.equal(endPlayerTurn(s), true);
    }
  }
  assert.equal(s.playerRow.length, 4);
  assert.equal(s.phase, 'harvest'); // both rows full -> harvest, no infinite farm
});

check('forced pass allowed (no soft-lock) and logged', () => {
  const s = createGameState(3, { startImmediately: true });
  s.playerHand = [card('blm_09', 'expensive', 'player')]; // cost 3
  s.sap = 0; s.cardsPlayedThisTurn = 0;
  assert.equal(hasPlayableCard(s), false);
  assert.equal(canEndPlayerTurn(s), true);
  assert.equal(endPlayerTurn(s), true);
  assert.ok(s.eventLog.includes('PASS_FORCED:no_playable_card'));

  const s2 = createGameState(3, { startImmediately: true });
  s2.playerHand = []; s2.cardsPlayedThisTurn = 0;
  assert.equal(endPlayerTurn(s2), true); // empty hand
  assert.ok(s2.eventLog.includes('PASS_FORCED:no_playable_card'));
});

// --- 2. Season Turner: only own turns count, starting season counts for nobody ---
check('Season Turner not earned from opponent turns or starting season', () => {
  const s = createGameState(1, { startImmediately: true });
  assert.deepEqual(s.playerWheelHistory, []);
  assert.deepEqual(s.keeperWheelHistory, []);
  assert.ok(!comboIds(s.playerCombos).includes('wheel_master'));
  // Keeper turns wheel to 3 suits; player never turns it.
  turnSeasonWheel(s, 'rain', 'keeper');
  turnSeasonWheel(s, 'frost', 'keeper');
  turnSeasonWheel(s, 'sun', 'keeper');
  assert.deepEqual(s.playerWheelHistory, []);
  assert.ok(!comboIds(s.playerCombos).includes('wheel_master'),
    'player must not inherit Keeper turns');
  assert.ok(comboIds(s.keeperCombos).includes('wheel_master'),
    'keeper earned it with own 3 turns');
  // Player turns to 2 suits: still not enough. Third own suit: earned.
  turnSeasonWheel(s, 'bloom', 'player');
  turnSeasonWheel(s, 'sun', 'player');
  assert.ok(!comboIds(s.playerCombos).includes('wheel_master'));
  turnSeasonWheel(s, 'rain', 'player');
  assert.ok(comboIds(s.playerCombos).includes('wheel_master'));
});

// --- 3. Keeper combos: all count (no top-2 cap), AI consistent ---
check('Keeper >2 combos counted in full; AI projection matches real score', () => {
  const s = createGameState(1, { startImmediately: true });
  s.activeSeason = 'frost';
  s.playerRow = [];
  s.keeperRow = [card('blm_01','k1','keeper'), card('sun_01','k2','keeper'),
                 card('ran_01','k3','keeper')];
  s.keeperHand = [card('frs_01','k4','keeper')];
  s.keeperWheelHistory = ['bloom', 'sun', 'rain'];
  s.playerWheelHistory = [];
  s.playerShield = 0;
  repriceAllCards(s, false);

  const simRow = [...s.keeperRow, s.keeperHand[0]];
  const full = evaluateCombos(simRow, 'frost', [...s.keeperWheelHistory, 'frost']);
  assert.ok(full.achieved.length > 2, `expected >2 combos, got ${full.achieved.length}`);
  const top2 = full.achieved.map((c) => c.bonus).sort((a,b)=>b-a).slice(0,2)
    .reduce((a,b)=>a+b,0);
  assert.ok(full.totalBonus > top2, 'full total must exceed old top-2 cap');

  // AI intent projection = card sum + FULL combo bonus (26 for this fixture).
  const intent = planKeeperIntent(s);
  let cardSum = 0;
  for (const c of simRow) cardSum += Math.max(0, c.baseValue + suitDelta(c.suit, 'frost'));
  assert.equal(intent.projectedRowTotal, cardSum + full.totalBonus);
  assert.equal(intent.projectedRowTotal, 26);
  assert.equal(intent.projectedSwing, intent.projectedRowTotal - s.keeperRawScore);

  // AI candidate score also uses the full total (player row empty => no
  // disruption; finisher bonus = baseValue*0.45 on the last slot).
  const score = scoreKeeperCandidate(s.keeperHand[0], s, 1.0);
  assert.ok(Math.abs(score - (cardSum + full.totalBonus + 2 * 0.45)) < 1e-9,
    `AI score ${score} must include full combo bonus`);

  // Real scoring after the Keeper actually plays it: same full bonus.
  s.keeperRow = simRow; s.keeperHand = [];
  s.keeperWheelHistory = [...s.keeperWheelHistory, 'frost'];
  repriceAllCards(s, false);
  assert.equal(s.keeperComboBonus, full.totalBonus);
  assert.equal(s.keeperRawScore, s.keeperCardSum + full.totalBonus);
});

// --- 4. Honest combo progress labels ---
check('combo progress never claims unachieved completion', () => {
  const byId = Object.fromEntries(COMBO_CATALOG.map((c) => [c.id, c]));
  const mk = (suit, cost) => ({ suit, cost });
  const asc = byId.rising_sap;
  const notRising = [mk('sun',1), mk('bloom',0), mk('bloom',2)];
  assert.equal(asc.check({ row: notRising }), false);
  assert.notEqual(asc.progress({ row: notRising }), '3/3 rising');
  assert.equal(asc.progress({ row: notRising }), '2/3 rising');
  const rising = [mk('bloom',0), mk('sun',1), mk('rain',2)];
  assert.equal(asc.check({ row: rising }), true);
  assert.equal(asc.progress({ row: rising }), '3/3 rising');

  const flip = byId.opposite_flip;
  const noFlip = [mk('bloom',1), mk('sun',1)];
  assert.equal(flip.check({ row: noFlip }), false);
  assert.equal(flip.progress({ row: noFlip }), 'no flip yet');
  assert.equal(flip.check({ row: [mk('bloom',1), mk('rain',1)] }), true);

  const frugal = byId.frugal_pruner;
  const pricey = [mk('bloom',2), mk('sun',2), mk('rain',2), mk('frost',2)];
  assert.equal(frugal.check({ row: pricey }), false);
  assert.match(frugal.progress({ row: pricey }), /over cap/);
});

// --- Round 2 BLOCKER: projected Keeper score applies the player's Ward ---
check('projected Keeper score = real score after Ward (shot fixture)', () => {
  const s = buildShotState('play', 1);
  assert.equal(s.playerShield, 2);
  const intent = planKeeperIntent(s);
  assert.equal(intent.wardApplied, 2);
  assert.equal(intent.projectedRawRowTotal, 25);
  assert.equal(intent.projectedRowTotal, 23); // max(0, 25 - Ward 2)
  assert.equal(intent.projectedRowTotal,
    Math.max(0, intent.projectedRawRowTotal - s.playerShield));
  assert.equal(intent.projectedSwing, intent.projectedRowTotal - s.keeperScore);
  // The projection is the score the Keeper actually ends up with.
  assert.equal(executeKeeperTurn(s), true);
  assert.equal(s.keeperScore, 23);
  assert.equal(s.keeperScore, intent.projectedRowTotal);
  assert.equal(s.keeperRawScore, intent.projectedRawRowTotal);
});

check('Ward larger than raw projection floors at 0, matching real score', () => {
  const s = buildShotState('play', 1);
  s.playerShield = 99;
  repriceAllCards(s, false);
  const intent = planKeeperIntent(s);
  assert.equal(intent.projectedRowTotal, 0);
  assert.equal(executeKeeperTurn(s), true);
  assert.equal(s.keeperScore, 0);
});

// --- Round 2 MINOR: no phantom shield/sap bonus in Keeper AI scoring ---
check('Keeper AI scores only effects it really executes (draw)', () => {
  const s = createGameState(1, { startImmediately: true });
  const base = card('blm_04', 'phantom', 'keeper'); // effect: none
  const withEffect = (effect) => ({ ...base, effect });
  const noneScore = scoreKeeperCandidate(withEffect('none'), s, 1.0);
  assert.equal(scoreKeeperCandidate(withEffect('shield'), s, 1.0), noneScore);
  assert.equal(scoreKeeperCandidate(withEffect('sap'), s, 1.0), noneScore);
  assert.equal(scoreKeeperCandidate(withEffect('peek'), s, 1.0), noneScore);
  assert.ok(Math.abs(
    scoreKeeperCandidate(withEffect('draw'), s, 1.0) - (noneScore + 0.8)) < 1e-9);
});

// --- Round 2 MINOR: impossible combo progress labels are honest ---
check('Twin Groves / Frugal Pruner impossible states labelled honestly', () => {
  const byId = Object.fromEntries(COMBO_CATALOG.map((c) => [c.id, c]));
  const mk = (suit, cost) => ({ suit, cost });

  const twin = byId.twin_groves;
  const threePlusOne = [mk('bloom',1), mk('bloom',1), mk('bloom',1), mk('sun',1)];
  assert.equal(twin.check({ row: threePlusOne }), false);
  assert.equal(twin.progress({ row: threePlusOne }), 'no longer possible');
  const threeSuits = [mk('bloom',1), mk('sun',1), mk('rain',1)];
  assert.equal(twin.progress({ row: threeSuits }), 'no longer possible');
  const pairPlusOne = [mk('bloom',1), mk('bloom',1), mk('sun',1)];
  assert.equal(twin.progress({ row: pairPlusOne }), '1/2 pairs'); // still possible
  const twoPairs = [mk('bloom',1), mk('bloom',1), mk('sun',1), mk('sun',1)];
  assert.equal(twin.check({ row: twoPairs }), true);
  assert.equal(twin.progress({ row: twoPairs }), '2/2 pairs');

  const frugal = byId.frugal_pruner;
  const twoPricey = [mk('bloom',3), mk('sun',3)]; // 2 cards, 6 Sap total
  assert.equal(frugal.check({ row: twoPricey }), false);
  assert.equal(frugal.progress({ row: twoPricey }), '6s over cap');
  const twoCheap = [mk('bloom',1), mk('sun',1)];
  assert.equal(frugal.progress({ row: twoCheap }), '2/3 (2s)'); // still possible
});

// --- Shot preset stays truthful under per-side histories ---
check('shot=play preset: own histories match rows, no free Season Turner', () => {
  const s = buildShotState('play', 1);
  assert.deepEqual(s.playerWheelHistory, ['sun', 'bloom', 'bloom']);
  assert.deepEqual(s.keeperWheelHistory, ['rain', 'frost']);
  assert.ok(!comboIds(s.playerCombos).includes('wheel_master'));
  assert.equal(s.cardsPlayedThisTurn, 1);
  assert.equal(canEndPlayerTurn(s), true);
});

// --- Full-match simulation still terminates deterministically ---
check('simulateFullMatch deterministic + terminates for seeds 1..20', () => {
  const a = simulateFullMatch(1); const b = simulateFullMatch(1);
  assert.deepEqual(a.eventLog, b.eventLog);
  assert.equal(a.phase, 'end');
  for (let seed = 1; seed <= 20; seed++) {
    assert.equal(simulateFullMatch(seed).phase, 'end', `seed ${seed}`);
  }
});

// --- 5. serve.ts hardening (live raw HTTP) ---
function rawGet(port, path) {
  return new Promise((resolveReq, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path, method: 'GET' },
      (res) => { res.resume(); res.on('end', () => resolveReq(res.statusCode)); });
    req.on('error', reject); req.end();
  });
}
const port = 4199;
const server = spawn(process.execPath, ['serve.ts'],
  { cwd: new URL('..', import.meta.url), env: { ...process.env, PORT: String(port) },
    stdio: 'ignore' });
try {
  let up = false;
  for (let i = 0; i < 50 && !up; i++) {
    try { up = (await rawGet(port, '/')) === 200; } catch { /* retry */ }
    if (!up) await new Promise((r) => setTimeout(r, 100));
  }
  assert.ok(up, 'serve.ts did not come up');
  assert.equal(await rawGet(port, '/%E0%A4%A'), 400, 'malformed percent-encoding');
  assert.equal(await rawGet(port, '/..%2fserve.ts'), 403, 'traversal to parent');
  assert.equal(await rawGet(port, '/..%2fgame-evil%2fx.txt'), 403, 'sibling prefix');
  assert.equal(await rawGet(port, '/%00'), 400, 'null byte');
  assert.equal(await rawGet(port, '/src/state.js'), 200, 'normal file still served');
  passed += 1; console.log('PASS serve.ts decode/traversal/sibling-prefix hardening');
} finally {
  server.kill();
}

console.log(`\nALL ${passed} CHECKS PASSED`);
