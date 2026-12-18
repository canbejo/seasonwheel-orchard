/**
 * Pure deterministic game state & rules for Seasonwheel Orchard.
 * Zero Math.random or Date.now usage.
 */

import {
  BOONS,
  BOON_BY_ID,
  CARDS,
  COMBOS,
  OPPOSITE_SUIT,
  SUITS,
  SUIT_INDEX,
} from './card-catalog.js';
import { createRng, parseSeed } from './rng.js';
import { chooseKeeperIntent, computeKeeperIntentProjection } from './ai.js';

export const MAX_ROUNDS = 5;
export const TARGET_APPLES = 3;
export const ROW_SLOTS = 4;
export const START_HAND_SIZE = 5;
export const MAX_HAND_SIZE = 6;
export const BASE_SAP = 3;

export function hasBoon(boons, boonId) {
  return Array.isArray(boons) && boons.includes(boonId);
}

export function getBaseSapForSide(side) {
  return BASE_SAP + (hasBoon(side.boons, 'rich_sapwood') ? 1 : 0);
}

export function getRepriceDelta(cardSuit, activeSeason, boons = []) {
  if (cardSuit === activeSeason) {
    return hasBoon(boons, 'sunlit_graft') ? 3 : 2;
  }
  if (cardSuit === OPPOSITE_SUIT[activeSeason]) {
    return hasBoon(boons, 'frosthardy_bark') ? 0 : -1;
  }
  return 0;
}

export function getCardEffectiveValue(card, activeSeason, boons = []) {
  const base = card.base;
  const delta = getRepriceDelta(card.suit, activeSeason, boons);
  const prunerBonus = hasBoon(boons, 'pruners_rhythm') && card.cost <= 1 ? 1 : 0;
  const finalValue = Math.max(0, base + delta + prunerBonus);
  return {
    base,
    delta,
    prunerBonus,
    finalValue,
  };
}

/**
 * Evaluate all 12 named combos for one side (Player or Keeper).
 * Honest status: 'achieved' | 'open' | 'impossible'.
 * Season Turner uses side.seasonShifts strictly per side (not global).
 */
export function evaluateCombos(side, activeSeason, opponentRowFull = false) {
  const row = side.row;
  const len = row.length;
  const rem = ROW_SLOTS - len;

  const suitCounts = { Bloom: 0, Sun: 0, Rain: 0, Frost: 0 };
  let zeroCostCount = 0;
  let sumCost = 0;
  for (const card of row) {
    suitCounts[card.suit]++;
    if (card.cost === 0) zeroCostCount++;
    sumCost += card.cost;
  }

  const uniqueSuits = SUITS.filter((s) => suitCounts[s] > 0);
  const maxSuitCount = Math.max(...SUITS.map((s) => suitCounts[s]));
  const ownShifts = side.seasonShifts || 0;

  return COMBOS.map((combo) => {
    let achieved = false;
    let impossible = false;
    let progressText = '';

    switch (combo.id) {
      case 'full_cycle': {
        achieved = len === ROW_SLOTS && uniqueSuits.length === 4;
        impossible = !achieved && uniqueSuits.length + rem < 4;
        progressText = achieved ? `+${combo.points}` : impossible ? 'DUP SUIT' : `${uniqueSuits.length}/4`;
        break;
      }
      case 'pure_orchard': {
        achieved = len === ROW_SLOTS && uniqueSuits.length === 1;
        impossible = uniqueSuits.length > 1;
        progressText = achieved ? `+${combo.points}` : impossible ? 'MIXED' : `${maxSuitCount}/4`;
        break;
      }
      case 'triple_bough': {
        achieved = maxSuitCount >= 3;
        impossible = !achieved && maxSuitCount + rem < 3;
        progressText = achieved ? `+${combo.points}` : impossible ? 'NO ROOM' : `${maxSuitCount}/3`;
        break;
      }
      case 'twin_groves': {
        const counts = uniqueSuits.map((s) => suitCounts[s]);
        achieved = len === ROW_SLOTS && uniqueSuits.length === 2 && counts[0] === 2 && counts[1] === 2;
        impossible = uniqueSuits.length > 2 || maxSuitCount > 2;
        progressText = achieved ? `+${combo.points}` : impossible ? 'BROKEN' : `${len}/4`;
        break;
      }
      case 'equinox_flip': {
        const hasOpposite =
          (suitCounts.Bloom > 0 && suitCounts.Rain > 0) ||
          (suitCounts.Sun > 0 && suitCounts.Frost > 0);
        achieved = hasOpposite;
        impossible = !achieved && rem === 0;
        progressText = achieved ? `+${combo.points}` : impossible ? 'NO PAIR' : '0/1';
        break;
      }
      case 'zero_cost_bloom': {
        achieved = zeroCostCount >= 2;
        impossible = !achieved && zeroCostCount + rem < 2;
        progressText = achieved ? `+${combo.points}` : impossible ? 'NO ROOM' : `${zeroCostCount}/2`;
        break;
      }
      case 'season_chorus': {
        const activeCount = suitCounts[activeSeason] || 0;
        achieved = activeCount >= 2;
        // Impossible if no single suit can reach 2 cards, OR both rows are full at harvest and <2 match
        const canAnySuitReach2 = maxSuitCount + rem >= 2;
        const seasonLocked = rem === 0 && opponentRowFull;
        impossible = !achieved && (!canAnySuitReach2 || seasonLocked);
        progressText = achieved ? `+${combo.points}` : impossible ? 'LOCKED' : `${activeCount}/2`;
        break;
      }
      case 'ascending_sap': {
        // Costs are in 0..3 across 4 slots, so strictly ascending means slot i must have cost === i
        let validPrefix = true;
        for (let i = 0; i < len; i++) {
          if (row[i].cost !== i) {
            validPrefix = false;
            break;
          }
        }
        achieved = len === ROW_SLOTS && validPrefix;
        impossible = !validPrefix;
        progressText = achieved ? `+${combo.points}` : impossible ? 'ORDER X' : `${len}/4`;
        break;
      }
      case 'frugal_pruner': {
        achieved = len === ROW_SLOTS && sumCost <= 3;
        impossible = sumCost > 3;
        progressText = achieved ? `+${combo.points}` : impossible ? `SAP ${sumCost}>3` : `${sumCost}/3`;
        break;
      }
      case 'warm_canopy': {
        const hasCold = suitCounts.Rain > 0 || suitCounts.Frost > 0;
        const hasBothWarm = suitCounts.Bloom > 0 && suitCounts.Sun > 0;
        achieved = len === ROW_SLOTS && !hasCold && hasBothWarm;
        impossible = hasCold || (rem === 0 && !achieved);
        progressText = achieved ? `+${combo.points}` : impossible ? 'COLD SUIT' : `${suitCounts.Bloom + suitCounts.Sun}/4`;
        break;
      }
      case 'mist_and_rime': {
        const hasWarm = suitCounts.Bloom > 0 || suitCounts.Sun > 0;
        const hasBothCold = suitCounts.Rain > 0 && suitCounts.Frost > 0;
        achieved = len === ROW_SLOTS && !hasWarm && hasBothCold;
        impossible = hasWarm || (rem === 0 && !achieved);
        progressText = achieved ? `+${combo.points}` : impossible ? 'WARM SUIT' : `${suitCounts.Rain + suitCounts.Frost}/4`;
        break;
      }
      case 'season_turner': {
        achieved = ownShifts >= 3;
        impossible = !achieved && ownShifts + rem < 3;
        progressText = achieved ? `+${combo.points}` : impossible ? 'NO ROOM' : `${ownShifts}/3`;
        break;
      }
      default:
        break;
    }

    return {
      ...combo,
      achieved,
      impossible,
      status: achieved ? 'achieved' : impossible ? 'impossible' : 'open',
      progressText,
    };
  });
}

export function computeSideHarvestBreakdown(side, opponentWard, activeSeason, opponentRowFull = false) {
  let cardSum = 0;
  let baseSum = 0;
  let deltaSum = 0;
  for (const card of side.row) {
    const info = getCardEffectiveValue(card, activeSeason, side.boons);
    cardSum += info.finalValue;
    baseSum += info.base;
    deltaSum += info.delta + info.prunerBonus;
  }
  const combos = evaluateCombos(side, activeSeason, opponentRowFull);
  let comboPoints = 0;
  let achievedCount = 0;
  for (const c of combos) {
    if (c.achieved) {
      comboPoints += c.points;
      achievedCount++;
    }
  }
  const boonPoints = hasBoon(side.boons, 'harvest_tithe') ? achievedCount * 2 : 0;
  const rawTotal = cardSum + comboPoints + boonPoints;
  const wardBlocked = Math.max(0, opponentWard || 0);
  const total = Math.max(0, rawTotal - wardBlocked);

  return {
    baseSum,
    deltaSum,
    cardSum,
    comboPoints,
    achievedCount,
    boonPoints,
    rawTotal,
    wardBlocked,
    total,
    combos,
  };
}

function drawCardsIntoSide(side, count, rng) {
  const drawn = [];
  for (let i = 0; i < count; i++) {
    if (side.hand.length >= MAX_HAND_SIZE) break;
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = rng.shuffle(side.discard);
      side.discard = [];
    }
    const card = side.deck.shift();
    if (card) {
      side.hand.push(card);
      drawn.push(card);
    }
  }
  return drawn;
}

function createSideState(rng) {
  return {
    deck: rng.shuffle(CARDS),
    discard: [],
    hand: [],
    row: [],
    ward: 0,
    sap: BASE_SAP,
    maxSap: BASE_SAP,
    apples: 0,
    seasonShifts: 0,
    boons: [],
    hasPlayedThisTurn: false,
    usedEquinoxCompassThisRound: false,
    forcedPassesThisRound: 0,
    peekRevealedCount: 0,
  };
}

export function createMatch(seedInput = 1, options = {}) {
  const seed = parseSeed(seedInput);
  const rng = createRng(seed);
  const startPhase = options.startPhase === 'PLAY' ? 'PLAY' : 'START';

  const playerRng = rng.fork(101);
  const keeperRng = rng.fork(202);
  const initialSeason = SUITS[rng.int(0, SUITS.length - 1)];

  const state = {
    seed,
    rngState: rng.getState(),
    _rng: rng,
    _playerRng: playerRng,
    _keeperRng: keeperRng,
    phase: startPhase,
    round: 1,
    turnNumber: 1,
    turnOwner: 'player',
    activeSeason: initialSeason,
    previousSeason: initialSeason,
    wheelAngle: SUIT_INDEX[initialSeason] * (-Math.PI / 2),
    wheelTargetAngle: SUIT_INDEX[initialSeason] * (-Math.PI / 2),
    wheelAngularVel: 0,
    lastCausalStep: 0, // 0=idle, 1=play, 2=turn, 3=reprice
    causalTimer: 0,
    repriceFlashTimer: 0,
    forcedPasses: 0,
    player: createSideState(playerRng),
    keeper: {
      ...createSideState(keeperRng),
      intent: null,
    },
    roundHistory: [],
    achievedCombosHistory: [],
    boonChoices: [],
    lastHarvest: null,
    matchWinner: null,
    feedbackMessage: 'Play a card (1-6 or click) to turn the Season Wheel.',
    feedbackKind: 'info',
    log: [],
    events: [],
  };

  setupRound(state, true);
  if (startPhase === 'START') {
    state.phase = 'START';
  }
  return state;
}

function resetSideForRound(side, rng) {
  // Move row + leftover hand into discard, then reshuffle entire 36-card catalog cleanly for fresh round variety
  const allCards = [...side.deck, ...side.discard, ...side.hand, ...side.row];
  side.deck = rng.shuffle(allCards.length === CARDS.length ? allCards : CARDS);
  side.discard = [];
  side.hand = [];
  side.row = [];
  side.ward = hasBoon(side.boons, 'thornward_hedge') ? 2 : 0;
  side.maxSap = getBaseSapForSide(side);
  side.sap = side.maxSap;
  side.seasonShifts = 0;
  side.hasPlayedThisTurn = false;
  side.usedEquinoxCompassThisRound = false;
  side.forcedPassesThisRound = 0;
  side.peekRevealedCount = 0;
  drawCardsIntoSide(side, START_HAND_SIZE, rng);
}

export function setupRound(state, isInitial = false) {
  if (!isInitial) {
    state.previousSeason = state.activeSeason;
    const nextSeason = SUITS[state._rng.int(0, SUITS.length - 1)];
    state.activeSeason = nextSeason;
    setWheelTargetToSuit(state, nextSeason);
  }
  state.turnNumber = 1;
  state.turnOwner = 'player';
  state.lastCausalStep = 0;
  state.causalTimer = 0;
  state.repriceFlashTimer = 0;
  state.lastHarvest = null;
  state.boonChoices = [];

  resetSideForRound(state.player, state._playerRng);
  resetSideForRound(state.keeper, state._keeperRng);

  state.phase = 'PLAY';
  refreshKeeperIntent(state);
  pushLog(state, `Round ${state.round} begins — Season starts on ${state.activeSeason}.`);
  state.feedbackMessage = `Round ${state.round}: Keeper plans ${state.keeper.intent?.card?.name || 'next card'}. Play a card!`;
  state.feedbackKind = 'info';
}

export function setWheelTargetToSuit(state, suit) {
  const idx = SUIT_INDEX[suit];
  // Top needle is at -PI/2 visually; rotating wheel by -idx * PI/2 brings quadrant idx to the top
  const baseTarget = -idx * (Math.PI / 2);
  let target = baseTarget;
  while (target > state.wheelTargetAngle) target -= Math.PI * 2;
  while (target <= state.wheelTargetAngle - Math.PI * 2) target += Math.PI * 2;
  // Spin clockwise at least a quarter turn if changing to same angle shouldn't happen; if different, rotate smoothly
  if (Math.abs(target - state.wheelTargetAngle) < 0.01) {
    target = state.wheelTargetAngle;
  }
  state.wheelTargetAngle = target;
}

export function startGameFromTitle(state) {
  if (state.phase !== 'START') return false;
  state.phase = 'PLAY';
  state.feedbackMessage = `Round 1: Play a suit to turn the Season Wheel!`;
  state.feedbackKind = 'info';
  emitEvent(state, { type: 'start' });
  return true;
}

function pushLog(state, entry) {
  state.log.unshift(entry);
  if (state.log.length > 10) state.log.length = 10;
}

function emitEvent(state, ev) {
  state.events.push(ev);
  if (state.events.length > 24) state.events.shift();
}

export function drainEvents(state) {
  const copy = state.events.slice();
  state.events.length = 0;
  return copy;
}

export function refreshKeeperIntent(state) {
  if (state.keeper.row.length >= ROW_SLOTS) {
    state.keeper.intent = null;
    return null;
  }
  if (state.keeper.hand.length === 0) {
    drawCardsIntoSide(state.keeper, 1, state._keeperRng);
  }
  const chosen = chooseKeeperIntent(state);
  state.keeper.intent = chosen;
  return chosen;
}

export function refreshKeeperProjectionOnly(state) {
  if (!state.keeper.intent || !state.keeper.intent.card) return null;
  state.keeper.intent = computeKeeperIntentProjection(state, state.keeper.intent.card);
  return state.keeper.intent;
}

export function getPlayableHandIndices(state) {
  if (state.phase !== 'PLAY' || state.turnOwner !== 'player') return [];
  if (state.player.row.length >= ROW_SLOTS) return [];
  const indices = [];
  for (let i = 0; i < state.player.hand.length; i++) {
    if (state.player.hand[i].cost <= state.player.sap) {
      indices.push(i);
    }
  }
  return indices;
}

export function canEndTurn(state) {
  if (state.phase !== 'PLAY' || state.turnOwner !== 'player') {
    return { allowed: false, reason: 'NOT_PLAY_PHASE', playableCount: 0, isForcedPass: false };
  }
  if (state.player.row.length >= ROW_SLOTS) {
    return { allowed: true, reason: 'ROW_FULL', playableCount: 0, isForcedPass: false };
  }
  const playableCount = getPlayableHandIndices(state).length;
  if (state.player.hasPlayedThisTurn) {
    return { allowed: true, reason: 'PLAYED', playableCount, isForcedPass: false };
  }
  if (playableCount > 0) {
    return { allowed: false, reason: 'MUST_PLAY', playableCount, isForcedPass: false };
  }
  return { allowed: true, reason: 'FORCED_PASS', playableCount: 0, isForcedPass: true };
}

export function playPlayerCard(state, handIndex) {
  if (state.phase !== 'PLAY' || state.turnOwner !== 'player') {
    return { ok: false, reason: 'NOT_PLAY_PHASE' };
  }
  if (state.player.row.length >= ROW_SLOTS) {
    state.feedbackMessage = 'Your orchard row is full (4/4). End turn for Keeper.';
    state.feedbackKind = 'warn';
    emitEvent(state, { type: 'blocked' });
    return { ok: false, reason: 'ROW_FULL' };
  }
  const card = state.player.hand[handIndex];
  if (!card) {
    return { ok: false, reason: 'INVALID_CARD' };
  }
  if (card.cost > state.player.sap) {
    state.feedbackMessage = `${card.name} requires ${card.cost} Sap (you have ${state.player.sap}).`;
    state.feedbackKind = 'warn';
    emitEvent(state, { type: 'blocked' });
    return { ok: false, reason: 'INSUFFICIENT_SAP' };
  }

  state.player.hand.splice(handIndex, 1);
  state.player.sap -= card.cost;
  state.player.row.push(card);
  state.player.hasPlayedThisTurn = true;

  const prevSeason = state.activeSeason;
  const shifted = card.suit !== prevSeason;
  if (shifted) {
    state.previousSeason = prevSeason;
    state.activeSeason = card.suit;
    state.player.seasonShifts += 1;
    setWheelTargetToSuit(state, card.suit);
    if (hasBoon(state.player.boons, 'equinox_compass') && !state.player.usedEquinoxCompassThisRound) {
      state.player.usedEquinoxCompassThisRound = true;
      state.player.sap += 1;
    }
  }

  // Execute card's own real effect
  let fxNote = '';
  if (card.effect) {
    if (card.effect.type === 'draw') {
      const drawn = drawCardsIntoSide(state.player, card.effect.amount, state._playerRng);
      fxNote = drawn.length > 0 ? ` (+${drawn.length} Card)` : ' (Hand full)';
    } else if (card.effect.type === 'sap') {
      state.player.sap += card.effect.amount;
      fxNote = ` (+${card.effect.amount} Sap)`;
    } else if (card.effect.type === 'ward') {
      state.player.ward += card.effect.amount;
      fxNote = ` (+${card.effect.amount} Ward)`;
    } else if (card.effect.type === 'peek') {
      state.player.peekRevealedCount = Math.min(2, state.player.peekRevealedCount + card.effect.amount);
      fxNote = ` (Peek +${card.effect.amount} Keeper cards)`;
    }
  }

  // Update Keeper visible intent projection immediately (Ward & activeSeason may have changed!)
  refreshKeeperProjectionOnly(state);

  state.lastCausalStep = 3;
  state.causalTimer = 3.5;
  state.repriceFlashTimer = 1.4;

  const msg = shifted
    ? `Played ${card.name} -> Wheel turned ${prevSeason} to ${card.suit}! All cards repriced.${fxNote}`
    : `Played ${card.name} (Season holds ${card.suit}).${fxNote}`;
  state.feedbackMessage = msg;
  state.feedbackKind = 'good';
  pushLog(state, `You: ${card.name} [${card.suit}]${fxNote}`);

  emitEvent(state, { type: 'play_card', suit: card.suit, shifted });
  if (shifted) {
    emitEvent(state, { type: 'wheel_turn', suit: card.suit });
  }
  emitEvent(state, { type: 'reprice', suit: state.activeSeason });

  return { ok: true, card, shifted };
}

function executeKeeperTurn(state) {
  if (state.keeper.row.length >= ROW_SLOTS) return { played: false };

  let planned = state.keeper.intent?.card || null;
  if (!planned) {
    refreshKeeperIntent(state);
    planned = state.keeper.intent?.card || null;
  }
  if (!planned) {
    state.keeper.forcedPassesThisRound += 1;
    state.forcedPasses += 1;
    pushLog(state, 'Keeper forced pass (no card available).');
    return { played: false, forcedPass: true };
  }

  const handIdx = state.keeper.hand.findIndex((c) => c.id === planned.id);
  if (handIdx >= 0) {
    state.keeper.hand.splice(handIdx, 1);
  }
  state.keeper.sap = Math.max(0, state.keeper.sap - planned.cost);
  state.keeper.row.push(planned);

  const prevSeason = state.activeSeason;
  const shifted = planned.suit !== prevSeason;
  if (shifted) {
    state.previousSeason = prevSeason;
    state.activeSeason = planned.suit;
    state.keeper.seasonShifts += 1;
    setWheelTargetToSuit(state, planned.suit);
  }

  let fxNote = '';
  if (planned.effect) {
    if (planned.effect.type === 'ward') {
      state.keeper.ward += planned.effect.amount;
      fxNote = ` (+${planned.effect.amount} Ward)`;
    } else if (planned.effect.type === 'draw') {
      drawCardsIntoSide(state.keeper, planned.effect.amount, state._keeperRng);
      fxNote = ' (+1 Card)';
    } else if (planned.effect.type === 'sap') {
      state.keeper.sap += planned.effect.amount;
      fxNote = ' (+1 Sap)';
    }
    // Peek +2 is not executed by Keeper (player-facing intel effect)
  }

  state.lastCausalStep = 3;
  state.causalTimer = 3.0;
  state.repriceFlashTimer = 1.2;

  pushLog(state, `Keeper: ${planned.name} [${planned.suit}]${fxNote}`);
  emitEvent(state, { type: 'keeper_play', suit: planned.suit, shifted });
  if (shifted) {
    emitEvent(state, { type: 'wheel_turn', suit: planned.suit });
  }

  return { played: true, card: planned, shifted };
}

export function endPlayerTurn(state) {
  const gate = canEndTurn(state);
  if (!gate.allowed) {
    state.feedbackMessage = `Anti-Pass: Play at least 1 card first (${gate.playableCount} playable in hand).`;
    state.feedbackKind = 'warn';
    emitEvent(state, { type: 'blocked' });
    return { ok: false, reason: gate.reason, playableCount: gate.playableCount };
  }

  if (gate.isForcedPass) {
    state.forcedPasses += 1;
    state.player.forcedPassesThisRound += 1;
    pushLog(state, 'You: Forced Pass (0 playable cards).');
  }

  const keeperAct = executeKeeperTurn(state);

  // Check if both rows have reached 4 slots -> Harvest!
  if (state.player.row.length >= ROW_SLOTS && state.keeper.row.length >= ROW_SLOTS) {
    resolveHarvest(state);
    return { ok: true, harvested: true, forcedPass: gate.isForcedPass };
  }

  // Also safeguard against double forced-pass deadlock if hands & decks somehow empty
  if (gate.isForcedPass && keeperAct.forcedPass) {
    resolveHarvest(state);
    return { ok: true, harvested: true, forcedPass: true };
  }

  // Advance to next turn in current round
  state.turnNumber += 1;
  state.turnOwner = 'player';
  state.player.hasPlayedThisTurn = false;

  // Player Sap refresh (plus Deep Roots carryover up to 2)
  const carrySap = hasBoon(state.player.boons, 'deep_roots')
    ? Math.min(2, state.player.sap)
    : 0;
  state.player.maxSap = getBaseSapForSide(state.player);
  state.player.sap = state.player.maxSap + carrySap;

  // Draw 1 card (2 with Bountiful Canopy)
  const playerDrawCount = hasBoon(state.player.boons, 'bountiful_canopy') ? 2 : 1;
  drawCardsIntoSide(state.player, playerDrawCount, state._playerRng);

  // Keeper Sap refresh + 1 draw + new visible intent
  state.keeper.maxSap = BASE_SAP;
  state.keeper.sap = BASE_SAP;
  drawCardsIntoSide(state.keeper, 1, state._keeperRng);
  refreshKeeperIntent(state);

  state.feedbackMessage =
    state.player.row.length >= ROW_SLOTS
      ? `Your row is full (4/4). Press Space / End Turn for Keeper's remaining play.`
      : `Turn ${state.turnNumber}: Keeper now plans ${state.keeper.intent?.card?.name || 'next card'} (${state.keeper.intent?.suitShift || '-'}).`;
  state.feedbackKind = 'info';

  return { ok: true, harvested: false, forcedPass: gate.isForcedPass };
}

export function resolveHarvest(state) {
  const playerBreakdown = computeSideHarvestBreakdown(
    state.player,
    state.keeper.ward,
    state.activeSeason,
    true
  );
  const keeperBreakdown = computeSideHarvestBreakdown(
    state.keeper,
    state.player.ward,
    state.activeSeason,
    true
  );

  let winner = 'tie';
  if (playerBreakdown.total > keeperBreakdown.total) {
    winner = 'player';
  } else if (keeperBreakdown.total > playerBreakdown.total) {
    winner = 'keeper';
  } else if (playerBreakdown.cardSum !== keeperBreakdown.cardSum) {
    winner = playerBreakdown.cardSum > keeperBreakdown.cardSum ? 'player' : 'keeper';
  } else if (playerBreakdown.achievedCount !== keeperBreakdown.achievedCount) {
    winner = playerBreakdown.achievedCount > keeperBreakdown.achievedCount ? 'player' : 'keeper';
  }

  if (winner === 'player') {
    state.player.apples += 1;
  } else if (winner === 'keeper') {
    state.keeper.apples += 1;
  }

  const achievedNames = playerBreakdown.combos.filter((c) => c.achieved).map((c) => c.name);
  for (const name of achievedNames) {
    state.achievedCombosHistory.push({ round: state.round, name });
  }

  const summary = {
    round: state.round,
    activeSeason: state.activeSeason,
    winner,
    player: playerBreakdown,
    keeper: keeperBreakdown,
    playerWard: state.player.ward,
    keeperWard: state.keeper.ward,
    achievedNames,
  };

  state.lastHarvest = summary;
  state.roundHistory.push(summary);
  state.keeper.intent = null;

  pushLog(
    state,
    `Harvest R${state.round} (${state.activeSeason}): You ${playerBreakdown.total} vs Keeper ${keeperBreakdown.total} -> ${
      winner === 'player' ? 'Golden Apple!' : winner === 'keeper' ? 'Keeper Apple' : 'Draw'
    }`
  );

  emitEvent(state, { type: 'harvest', won: winner === 'player' });

  // Determine if match is over
  if (state.player.apples >= TARGET_APPLES) {
    state.phase = 'WIN';
    state.matchWinner = 'player';
    state.feedbackMessage = `Victory! You gathered ${state.player.apples} Golden Apples!`;
    return summary;
  }
  if (state.keeper.apples >= TARGET_APPLES) {
    state.phase = 'LOSS';
    state.matchWinner = 'keeper';
    state.feedbackMessage = `Defeat! The Keeper gathered ${state.keeper.apples} Golden Apples.`;
    return summary;
  }
  if (state.round >= MAX_ROUNDS) {
    if (state.player.apples > state.keeper.apples) {
      state.phase = 'WIN';
      state.matchWinner = 'player';
    } else if (state.keeper.apples > state.player.apples) {
      state.phase = 'LOSS';
      state.matchWinner = 'keeper';
    } else {
      const pSum = state.roundHistory.reduce((acc, r) => acc + r.player.total, 0);
      const kSum = state.roundHistory.reduce((acc, r) => acc + r.keeper.total, 0);
      if (pSum >= kSum) {
        state.phase = 'WIN';
        state.matchWinner = 'player';
      } else {
        state.phase = 'LOSS';
        state.matchWinner = 'keeper';
      }
    }
    return summary;
  }

  state.phase = 'HARVEST';
  state.feedbackMessage = `Round ${state.round} Harvest complete! Press Space/Enter to draft a Boon.`;
  return summary;
}

export function proceedAfterHarvest(state) {
  if (state.phase !== 'HARVEST') return false;
  const available = BOONS.filter((b) => !state.player.boons.includes(b.id));
  const pool = available.length >= 3 ? available : BOONS;
  const choices = state._rng.shuffle(pool).slice(0, 3);
  state.boonChoices = choices;
  state.phase = 'BOON_DRAFT';
  state.feedbackMessage = 'Draft 1 of 3 Orchard Boons (keys 1-3 or click).';
  state.feedbackKind = 'info';
  return true;
}

export function pickBoon(state, choiceIndex) {
  if (state.phase !== 'BOON_DRAFT') return { ok: false, reason: 'NOT_BOON_DRAFT' };
  const boon = state.boonChoices[choiceIndex];
  if (!boon) return { ok: false, reason: 'INVALID_BOON' };

  if (!state.player.boons.includes(boon.id)) {
    state.player.boons.push(boon.id);
  }
  pushLog(state, `Drafted Boon: ${boon.name} (${boon.shortRule})`);
  emitEvent(state, { type: 'boon' });

  state.round += 1;
  setupRound(state, false);
  return { ok: true, boon };
}

export function stepAnimationState(state, dt) {
  // Smooth fixed-timestep wheel rotation toward wheelTargetAngle
  const diff = state.wheelTargetAngle - state.wheelAngle;
  if (Math.abs(diff) > 0.0008) {
    const spring = 14.0;
    const damping = 0.78;
    state.wheelAngularVel = (state.wheelAngularVel + diff * spring * dt) * damping;
    state.wheelAngle += state.wheelAngularVel * dt * 10;
    if (Math.abs(state.wheelTargetAngle - state.wheelAngle) < 0.002 && Math.abs(state.wheelAngularVel) < 0.02) {
      state.wheelAngle = state.wheelTargetAngle;
      state.wheelAngularVel = 0;
    }
  } else {
    state.wheelAngle = state.wheelTargetAngle;
    state.wheelAngularVel = 0;
  }

  if (state.causalTimer > 0) {
    state.causalTimer = Math.max(0, state.causalTimer - dt);
  }
  if (state.repriceFlashTimer > 0) {
    state.repriceFlashTimer = Math.max(0, state.repriceFlashTimer - dt);
  }
}

export function getMatchTotalScore(state) {
  return state.roundHistory.reduce((acc, r) => acc + r.player.total, 0);
}

export function serializeSnapshot(state) {
  return {
    seed: state.seed,
    phase: state.phase,
    round: state.round,
    turnNumber: state.turnNumber,
    activeSeason: state.activeSeason,
    forcedPasses: state.forcedPasses,
    player: {
      apples: state.player.apples,
      sap: state.player.sap,
      ward: state.player.ward,
      seasonShifts: state.player.seasonShifts,
      boons: state.player.boons.slice(),
      hand: state.player.hand.map((c) => c.id),
      row: state.player.row.map((c) => c.id),
    },
    keeper: {
      apples: state.keeper.apples,
      ward: state.keeper.ward,
      seasonShifts: state.keeper.seasonShifts,
      row: state.keeper.row.map((c) => c.id),
      intentCard: state.keeper.intent?.card?.id || null,
      intentProjected: state.keeper.intent?.projectedScore ?? null,
    },
    roundScores: state.roundHistory.map((r) => ({
      round: r.round,
      player: r.player.total,
      keeper: r.keeper.total,
      winner: r.winner,
    })),
  };
}

export { BOON_BY_ID };
