// SEASONWHEEL ORCHARD — Core Deterministic Game State Machine

import { SeededRNG, normalizeSeed } from './rng.js';
import {
  CARD_CATALOG,
  CARD_BY_ID,
  COMBO_CATALOG,
  BOON_CATALOG,
  BOON_BY_ID,
  ORCHARD_ROUNDS,
  SUITS,
  SUIT_ORDER,
  GAME_CONSTANTS,
  suitDelta,
  oppositeSuit,
  evaluateCombos,
} from './card-catalog.js';
import { planKeeperIntent } from './ai.js';

const STORAGE_KEY = 'seasonwheel_orchard_best_v1';

export function instantiateCard(cardDef, uid, owner = 'player') {
  return {
    uid,
    id: cardDef.id,
    name: cardDef.name,
    suit: cardDef.suit,
    cost: cardDef.cost,
    baseValue: cardDef.baseValue,
    effect: cardDef.effect,
    art: cardDef.art,
    flavor: cardDef.flavor,
    owner,
    effectiveBase: cardDef.baseValue,
    seasonDelta: 0,
    boonBonus: 0,
    currentValue: cardDef.baseValue,
    previousValue: cardDef.baseValue,
    lastDeltaChange: 0,
    repricePulse: 0,
    isFirstInRound: false,
  };
}

export function computeCardPricing(card, activeSeason, owner, boons = []) {
  let effectiveBase = card.baseValue;
  let boonBonus = 0;

  if (owner === 'player') {
    if (boons.includes('silver_shears') && card.cost <= 1) {
      effectiveBase += 1;
    }
    if (boons.includes('golden_graft') && card.isFirstInRound) {
      boonBonus += 2;
    }
  }

  const activeBonus =
    owner === 'player' && boons.includes('deep_roots')
      ? 3
      : GAME_CONSTANTS.ACTIVE_SUIT_BONUS;
  const oppositePenalty =
    owner === 'player' && boons.includes('mulch_cloak')
      ? 0
      : GAME_CONSTANTS.OPPOSITE_SUIT_PENALTY;

  const seasonDelta = suitDelta(card.suit, activeSeason, { activeBonus, oppositePenalty });
  const currentValue = Math.max(0, effectiveBase + boonBonus + seasonDelta);

  return {
    effectiveBase,
    boonBonus,
    seasonDelta,
    currentValue,
  };
}

export function repriceAllCards(state, triggerPulse = false) {
  const applyList = (list, owner) => {
    for (const card of list) {
      const prev = card.currentValue;
      const pricing = computeCardPricing(card, state.activeSeason, owner, state.boons);
      card.previousValue = prev;
      card.effectiveBase = pricing.effectiveBase;
      card.boonBonus = pricing.boonBonus;
      card.seasonDelta = pricing.seasonDelta;
      card.currentValue = pricing.currentValue;
      card.lastDeltaChange = pricing.currentValue - prev;
      if (triggerPulse && card.lastDeltaChange !== 0) {
        card.repricePulse = 1.0;
      }
    }
  };

  applyList(state.playerHand, 'player');
  applyList(state.playerRow, 'player');
  applyList(state.keeperRow, 'keeper');
  applyList(state.keeperHand, 'keeper');

  recomputeScores(state);
}

export function recomputeScores(state) {
  let playerCardSum = 0;
  for (const c of state.playerRow) playerCardSum += c.currentValue;

  const playerComboEval = evaluateCombos(
    state.playerRow,
    state.activeSeason,
    state.playerWheelHistory
  );
  state.playerCombos = playerComboEval.achieved;
  let playerComboBonus = playerComboEval.totalBonus;

  const ciderBonus = state.boons.includes('cider_press')
    ? state.playerCombos.length
    : 0;

  const bearingsBonus = state.boons.includes('brass_bearings')
    ? state.playerTurnedSuits.length
    : 0;

  const spyglassBonus = state.boons.includes('orchard_spyglass')
    ? state.spyglassCounterBonus
    : 0;

  state.playerCardSum = playerCardSum;
  state.playerComboBonus = playerComboBonus;
  state.playerBoonBonus = ciderBonus + bearingsBonus + spyglassBonus;
  state.playerScore = playerCardSum + playerComboBonus + state.playerBoonBonus;

  let keeperCardSum = 0;
  for (const c of state.keeperRow) keeperCardSum += c.currentValue;
  const keeperComboEval = evaluateCombos(
    state.keeperRow,
    state.activeSeason,
    state.keeperWheelHistory
  );
  state.keeperCombos = keeperComboEval.achieved;
  state.keeperCardSum = keeperCardSum;
  // Same rule for both sides: every achieved combo counts, no cap.
  state.keeperComboBonus = keeperComboEval.totalBonus;

  const rawKeeper = keeperCardSum + state.keeperComboBonus;
  state.keeperScore = Math.max(0, rawKeeper - state.playerShield);
  state.keeperRawScore = rawKeeper;

  state.keeperIntent = planKeeperIntent(state);
}

export function loadBestRecord() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.bestScore === 'number') return parsed;
  } catch {
  }
  return null;
}

export function saveBestRecord(record) {
  try {
    if (typeof localStorage === 'undefined') return;
    const existing = loadBestRecord();
    const merged = {
      wins: (existing?.wins ?? 0) + (record.won ? 1 : 0),
      matches: (existing?.matches ?? 0) + 1,
      bestScore: Math.max(existing?.bestScore ?? 0, record.totalScore),
      bestRoundScore: Math.max(existing?.bestRoundScore ?? 0, record.bestRoundScore),
      mostCombos: Math.max(existing?.mostCombos ?? 0, record.uniqueCombos),
      lastSeed: record.seed,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch {
    return null;
  }
}

export function createGameState(seed = 1, options = {}) {
  const normSeed = normalizeSeed(seed);
  const rng = new SeededRNG(normSeed);
  let nextUid = 1;

  const buildDeck = (owner) => {
    const cards = CARD_CATALOG.map((def) => instantiateCard(def, `${owner}_${nextUid++}`, owner));
    return rng.shuffle(cards);
  };

  const state = {
    seed: normSeed,
    rng,
    phase: options.startImmediately ? 'player_turn' : 'start',
    roundIndex: 0,
    roundInfo: ORCHARD_ROUNDS[0],
    turnNumber: 1,

    activeSeason: ORCHARD_ROUNDS[0].startingSeason,
    previousSeason: ORCHARD_ROUNDS[0].startingSeason,
    wheelAngle: SUITS[ORCHARD_ROUNDS[0].startingSeason].angle,
    wheelTargetAngle: SUITS[ORCHARD_ROUNDS[0].startingSeason].angle,
    wheelAngularVel: 0,
    wheelSpinFlash: 0,
    // Per-side wheel-turn histories: only suits that side actually played.
    // The round's starting season counts for nobody (Season Turner fairness).
    playerWheelHistory: [],
    keeperWheelHistory: [],
    playerTurnedSuits: [],
    cardsPlayedThisTurn: 0,

    playerApples: 0,
    keeperApples: 0,
    roundResults: [],
    matchCombosAchieved: [],
    totalPlayerMatchScore: 0,
    totalKeeperMatchScore: 0,

    sap: GAME_CONSTANTS.BASE_SAP_PER_TURN,
    maxSap: GAME_CONSTANTS.BASE_SAP_PER_TURN,
    playerDeck: buildDeck('p'),
    playerDiscard: [],
    playerHand: [],
    playerRow: [],
    playerShield: 0,
    peekCharges: 0,
    spyglassCounterBonus: 0,
    boons: [],
    boonChoices: [],

    keeperDeck: buildDeck('k'),
    keeperDiscard: [],
    keeperHand: [],
    keeperRow: [],
    keeperIntent: null,

    playerCardSum: 0,
    playerComboBonus: 0,
    playerBoonBonus: 0,
    playerScore: 0,
    playerCombos: [],
    keeperCardSum: 0,
    keeperComboBonus: 0,
    keeperRawScore: 0,
    keeperScore: 0,
    keeperCombos: [],

    simTime: 0,
    phaseTimer: 0,
    lastAction: null,
    causalHighlightTimer: 0,
    showCausalCallouts: false,
    floatingBadges: [],
    particles: [],
    bannerText: '',
    bannerTimer: 0,

    hoveredHandIndex: -1,
    hoveredBoonIndex: -1,
    hoveredComboIndex: -1,
    showHelpOverlay: false,
    muted: false,
    bestRecord: loadBestRecord(),

    eventLog: [],
    soundQueue: [],
  };

  setupRound(state, 0, true);
  if (!options.startImmediately) {
    state.phase = 'start';
  }
  return state;
}

function drawCards(deck, discard, hand, count, maxHand, rng) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (hand.length >= maxHand) break;
    if (deck.length === 0) {
      if (discard.length === 0) break;
      const reshuffled = rng.shuffle(discard);
      discard.length = 0;
      for (const c of reshuffled) deck.push(c);
    }
    const card = deck.pop();
    if (card) {
      card.isFirstInRound = false;
      hand.push(card);
      drawn += 1;
    }
  }
  return drawn;
}

export function setupRound(state, index, isInitial = false) {
  state.roundIndex = index;
  state.roundInfo = ORCHARD_ROUNDS[index];
  state.turnNumber = 1;

  if (!isInitial) {
    while (state.playerRow.length > 0) state.playerDiscard.push(state.playerRow.pop());
    while (state.playerHand.length > 0) state.playerDiscard.push(state.playerHand.pop());
    while (state.keeperRow.length > 0) state.keeperDiscard.push(state.keeperRow.pop());
    while (state.keeperHand.length > 0) state.keeperDiscard.push(state.keeperHand.pop());
  }

  state.activeSeason = state.roundInfo.startingSeason;
  state.previousSeason = state.activeSeason;
  state.wheelAngle = SUITS[state.activeSeason].angle;
  state.wheelTargetAngle = state.wheelAngle;
  state.wheelAngularVel = 0;
  state.playerWheelHistory = [];
  state.keeperWheelHistory = [];
  state.playerTurnedSuits = [];
  state.cardsPlayedThisTurn = 0;
  state.playerShield = 0;
  state.peekCharges = state.boons.includes('orchard_spyglass') ? 99 : 0;
  state.spyglassCounterBonus = 0;
  state.lastAction = null;
  state.causalHighlightTimer = 0;
  state.showCausalCallouts = false;

  state.maxSap = state.boons.includes('rich_sapwood')
    ? GAME_CONSTANTS.BASE_SAP_PER_TURN + 1
    : GAME_CONSTANTS.BASE_SAP_PER_TURN;
  state.sap = state.maxSap;

  const startDraw =
    GAME_CONSTANTS.START_HAND_SIZE + (state.boons.includes('wide_basket') ? 1 : 0);
  drawCards(
    state.playerDeck,
    state.playerDiscard,
    state.playerHand,
    startDraw,
    GAME_CONSTANTS.MAX_HAND_SIZE,
    state.rng
  );
  drawCards(
    state.keeperDeck,
    state.keeperDiscard,
    state.keeperHand,
    GAME_CONSTANTS.START_HAND_SIZE,
    GAME_CONSTANTS.START_HAND_SIZE,
    state.rng
  );

  repriceAllCards(state, false);
  state.phase = 'player_turn';
  state.bannerText = `Round ${state.roundInfo.round}: ${state.roundInfo.name} — ${SUITS[state.activeSeason].name} Active (+2)`;
  state.bannerTimer = 2.4;
  state.eventLog.push(`ROUND_START:${state.roundInfo.round}:${state.activeSeason}`);
}

export function turnSeasonWheel(state, targetSuit, actor) {
  const fromSeason = state.activeSeason;
  state.previousSeason = fromSeason;
  state.activeSeason = targetSuit;

  const targetAngle = SUITS[targetSuit].angle;
  let diff = targetAngle - state.wheelTargetAngle;
  while (diff <= -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;
  if (Math.abs(diff) < 0.01) {
    state.wheelSpinFlash = 0.8;
  } else {
    state.wheelTargetAngle += diff;
    state.wheelSpinFlash = 1.0;
  }

  if (actor === 'player') state.playerWheelHistory.push(targetSuit);
  else if (actor === 'keeper') state.keeperWheelHistory.push(targetSuit);
  if (actor === 'player' && targetSuit !== fromSeason) {
    if (!state.playerTurnedSuits.includes(targetSuit)) {
      state.playerTurnedSuits.push(targetSuit);
    }
    if (
      state.boons.includes('orchard_spyglass') &&
      state.keeperIntent &&
      state.keeperIntent.targetSeason === fromSeason
    ) {
      state.spyglassCounterBonus += 2;
    }
  }

  repriceAllCards(state, true);

  const allVisible = [...state.playerRow, ...state.keeperRow, ...state.playerHand];
  let boostedCount = 0;
  let cutCount = 0;
  for (const c of allVisible) {
    if (c.seasonDelta > 0) boostedCount += 1;
    else if (c.seasonDelta < 0) cutCount += 1;
  }

  state.soundQueue.push(targetSuit !== fromSeason ? 'wheel_turn' : 'wheel_pulse');
  if (boostedCount > 0) state.soundQueue.push('reprice_up');
  else if (cutCount > 0) state.soundQueue.push('reprice_down');

  return { fromSeason, toSeason: targetSuit, boostedCount, cutCount };
}

export function canPlayHandCard(state, handIndex) {
  if (state.phase !== 'player_turn') return false;
  if (state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS) return false;
  const card = state.playerHand[handIndex];
  if (!card) return false;
  return state.sap >= card.cost;
}

export function hasPlayableCard(state) {
  if (state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS) return false;
  return state.playerHand.some((c) => state.sap >= c.cost);
}

export function startGame(state) {
  if (state.phase !== 'start') return false;
  state.phase = 'player_turn';
  state.soundQueue.push('card_play');
  state.eventLog.push('GAME_START');
  return true;
}

export function playPlayerCard(state, handIndex) {
  if (!canPlayHandCard(state, handIndex)) return false;

  const [card] = state.playerHand.splice(handIndex, 1);
  state.sap -= card.cost;
  state.cardsPlayedThisTurn += 1;
  if (state.playerRow.length === 0) {
    card.isFirstInRound = true;
  }

  const slotIndex = state.playerRow.length;
  state.playerRow.push(card);
  state.soundQueue.push('card_play');

  let effectNote = '';
  if (card.effect === 'draw') {
    const drawn = drawCards(
      state.playerDeck,
      state.playerDiscard,
      state.playerHand,
      1,
      GAME_CONSTANTS.MAX_HAND_SIZE,
      state.rng
    );
    if (drawn > 0) effectNote = ' · Drew +1 card';
  } else if (card.effect === 'sap') {
    state.sap += 1;
    effectNote = ' · +1 Sap';
  } else if (card.effect === 'shield') {
    state.playerShield += 2;
    effectNote = ' · Ward −2 to Keeper';
  } else if (card.effect === 'peek') {
    state.peekCharges += 2;
    effectNote = ' · Keeper plan revealed';
  }

  const wheelResult = turnSeasonWheel(state, card.suit, 'player');

  state.lastAction = {
    actor: 'player',
    card,
    slotIndex,
    fromSeason: wheelResult.fromSeason,
    toSeason: wheelResult.toSeason,
    boostedCount: wheelResult.boostedCount,
    cutCount: wheelResult.cutCount,
  };
  state.causalHighlightTimer = 3.2;
  state.showCausalCallouts = true;

  const oppName = SUITS[oppositeSuit(card.suit)].name;
  state.bannerText = `Played ${card.name} → Wheel turns to ${SUITS[card.suit].name} (+2 ${SUITS[card.suit].name}, −1 ${oppName})${effectNote}`;
  state.bannerTimer = 3.0;
  state.eventLog.push(
    `PLAYER_PLAY:${card.id}:${card.suit}:VAL=${card.currentValue}:P=${state.playerScore}:K=${state.keeperScore}`
  );

  if (
    state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS &&
    state.keeperRow.length >= GAME_CONSTANTS.ROW_SLOTS
  ) {
    triggerHarvest(state);
  } else if (
    state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS ||
    !hasPlayableCard(state)
  ) {
    queueKeeperTurn(state);
  }

  return true;
}

export function canEndPlayerTurn(state) {
  if (state.phase !== 'player_turn') return false;
  // Anti-pass rule: you must play at least 1 card per turn while any card
  // is playable. Passing is only legal when nothing can be played at all
  // (empty hand, nothing affordable, or a full row) so it can never
  // soft-lock, and it can never be farmed for free Sap resets.
  return state.cardsPlayedThisTurn > 0 || !hasPlayableCard(state);
}

export function endPlayerTurn(state) {
  if (state.phase !== 'player_turn') return false;
  if (
    state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS &&
    state.keeperRow.length >= GAME_CONSTANTS.ROW_SLOTS
  ) {
    triggerHarvest(state);
    return true;
  }
  if (!canEndPlayerTurn(state)) {
    state.bannerText =
      'Play at least 1 card first — End Turn is locked while you can play.';
    state.bannerTimer = 2.6;
    state.soundQueue.push('denied');
    state.eventLog.push('PASS_REJECTED:playable_cards_remain');
    return false;
  }
  if (state.cardsPlayedThisTurn === 0) {
    state.eventLog.push('PASS_FORCED:no_playable_card');
  }
  queueKeeperTurn(state);
  return true;
}

function queueKeeperTurn(state) {
  if (state.keeperRow.length >= GAME_CONSTANTS.ROW_SLOTS) {
    if (state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS) {
      triggerHarvest(state);
    } else {
      beginNextPlayerTurn(state);
    }
    return;
  }
  state.phase = 'keeper_delay';
  state.phaseTimer = 0.72;
}

export function executeKeeperTurn(state) {
  if (state.keeperRow.length >= GAME_CONSTANTS.ROW_SLOTS) {
    if (state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS) {
      triggerHarvest(state);
    } else {
      beginNextPlayerTurn(state);
    }
    return false;
  }

  const intent = planKeeperIntent(state);
  const chosen = intent.nextCard;
  if (!chosen) {
    triggerHarvest(state);
    return false;
  }

  const idx = state.keeperHand.findIndex((c) => c.uid === chosen.uid);
  if (idx >= 0) state.keeperHand.splice(idx, 1);

  const slotIndex = state.keeperRow.length;
  state.keeperRow.push(chosen);
  state.soundQueue.push('card_play');

  if (chosen.effect === 'draw') {
    drawCards(
      state.keeperDeck,
      state.keeperDiscard,
      state.keeperHand,
      1,
      GAME_CONSTANTS.MAX_HAND_SIZE,
      state.rng
    );
  }

  const wheelResult = turnSeasonWheel(state, chosen.suit, 'keeper');

  state.lastAction = {
    actor: 'keeper',
    card: chosen,
    slotIndex,
    fromSeason: wheelResult.fromSeason,
    toSeason: wheelResult.toSeason,
    boostedCount: wheelResult.boostedCount,
    cutCount: wheelResult.cutCount,
  };
  state.causalHighlightTimer = 2.4;

  state.bannerText = `Keeper played ${chosen.name} → Wheel turns to ${SUITS[chosen.suit].name}!`;
  state.bannerTimer = 2.6;
  state.eventLog.push(
    `KEEPER_PLAY:${chosen.id}:${chosen.suit}:VAL=${chosen.currentValue}:P=${state.playerScore}:K=${state.keeperScore}`
  );

  drawCards(
    state.keeperDeck,
    state.keeperDiscard,
    state.keeperHand,
    1,
    GAME_CONSTANTS.MAX_HAND_SIZE,
    state.rng
  );

  if (
    state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS &&
    state.keeperRow.length >= GAME_CONSTANTS.ROW_SLOTS
  ) {
    triggerHarvest(state);
  } else if (state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS) {
    state.phase = 'keeper_delay';
    state.phaseTimer = 0.72;
  } else {
    beginNextPlayerTurn(state);
  }

  return true;
}

function beginNextPlayerTurn(state) {
  state.turnNumber += 1;
  state.cardsPlayedThisTurn = 0;
  state.sap = state.maxSap;
  drawCards(
    state.playerDeck,
    state.playerDiscard,
    state.playerHand,
    1,
    GAME_CONSTANTS.MAX_HAND_SIZE,
    state.rng
  );
  repriceAllCards(state, false);
  state.phase = 'player_turn';
}

export function triggerHarvest(state) {
  repriceAllCards(state, false);

  const pScore = state.playerScore;
  const kScore = state.keeperScore;

  let winner = 'player';
  if (pScore > kScore) {
    winner = 'player';
  } else if (kScore > pScore) {
    winner = 'keeper';
  } else {
    const pActive = state.playerRow.filter((c) => c.suit === state.activeSeason).length;
    const kActive = state.keeperRow.filter((c) => c.suit === state.activeSeason).length;
    winner = pActive >= kActive ? 'player' : 'keeper';
  }

  if (winner === 'player') {
    state.playerApples += 1;
    state.soundQueue.push('harvest_win');
  } else {
    state.keeperApples += 1;
    state.soundQueue.push('harvest_lose');
  }

  state.totalPlayerMatchScore += pScore;
  state.totalKeeperMatchScore += kScore;

  const comboNames = state.playerCombos.map((c) => c.name);
  for (const c of state.playerCombos) {
    if (!state.matchCombosAchieved.includes(c.id)) {
      state.matchCombosAchieved.push(c.id);
    }
  }

  const result = {
    round: state.roundInfo.round,
    name: state.roundInfo.name,
    playerScore: pScore,
    keeperScore: kScore,
    winner,
    combos: comboNames,
    comboBonus: state.playerComboBonus,
    finalSeason: state.activeSeason,
  };
  state.roundResults.push(result);
  state.phase = 'harvest';
  state.phaseTimer = 0;
  state.eventLog.push(
    `HARVEST:R${result.round}:P=${pScore}:K=${kScore}:WIN=${winner}:APPLES=${state.playerApples}-${state.keeperApples}`
  );
}

export function proceedFromHarvest(state) {
  if (state.phase !== 'harvest') return false;

  const matchOver =
    state.playerApples >= GAME_CONSTANTS.APPLES_TO_WIN ||
    state.keeperApples >= GAME_CONSTANTS.APPLES_TO_WIN ||
    state.roundIndex + 1 >= GAME_CONSTANTS.MAX_ROUNDS;

  if (matchOver) {
    finalizeMatch(state);
    return true;
  }

  const available = BOON_CATALOG.filter((b) => !state.boons.includes(b.id));
  state.boonChoices = state.rng.sample(available, GAME_CONSTANTS.BOON_DRAFT_CHOICES);
  state.hoveredBoonIndex = -1;
  state.phase = 'boon_draft';
  state.eventLog.push(`BOON_OFFER:${state.boonChoices.map((b) => b.id).join(',')}`);
  return true;
}

export function chooseBoon(state, choiceIndex) {
  if (state.phase !== 'boon_draft') return false;
  const boon = state.boonChoices[choiceIndex];
  if (!boon) return false;

  state.boons.push(boon.id);
  state.boonChoices = [];
  state.soundQueue.push('boon_pick');
  state.eventLog.push(`BOON_PICK:${boon.id}`);

  setupRound(state, state.roundIndex + 1, false);
  return true;
}

function finalizeMatch(state) {
  state.phase = 'end';
  const won = state.playerApples >= state.keeperApples;
  state.soundQueue.push(won ? 'match_win' : 'match_lose');

  const bestRoundScore = state.roundResults.reduce(
    (m, r) => Math.max(m, r.playerScore),
    0
  );
  const updated = saveBestRecord({
    won,
    totalScore: state.totalPlayerMatchScore,
    bestRoundScore,
    uniqueCombos: state.matchCombosAchieved.length,
    seed: state.seed,
  });
  if (updated) state.bestRecord = updated;
  state.eventLog.push(
    `MATCH_END:${won ? 'WIN' : 'LOSS'}:APPLES=${state.playerApples}-${state.keeperApples}:SCORE=${state.totalPlayerMatchScore}`
  );
}

export function stepState(state, dt) {
  state.simTime += dt;

  const stiffness = 110;
  const damping = 17;
  const displacement = state.wheelTargetAngle - state.wheelAngle;
  const accel = displacement * stiffness - state.wheelAngularVel * damping;
  state.wheelAngularVel += accel * dt;
  state.wheelAngle += state.wheelAngularVel * dt;
  if (Math.abs(displacement) < 0.001 && Math.abs(state.wheelAngularVel) < 0.001) {
    state.wheelAngle = state.wheelTargetAngle;
    state.wheelAngularVel = 0;
  }

  if (state.wheelSpinFlash > 0) {
    state.wheelSpinFlash = Math.max(0, state.wheelSpinFlash - dt * 1.4);
  }
  if (state.causalHighlightTimer > 0) {
    state.causalHighlightTimer = Math.max(0, state.causalHighlightTimer - dt);
  }
  if (state.bannerTimer > 0) {
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  }

  const decayList = (list) => {
    for (const c of list) {
      if (c.repricePulse > 0) {
        c.repricePulse = Math.max(0, c.repricePulse - dt * 1.8);
      }
    }
  };
  decayList(state.playerHand);
  decayList(state.playerRow);
  decayList(state.keeperRow);

  if (state.phase === 'keeper_delay') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      executeKeeperTurn(state);
    }
  }
}

export function simulateFullMatch(seed = 1) {
  const state = createGameState(seed, { startImmediately: true });
  let safety = 0;

  while (state.phase !== 'end' && safety < 500) {
    safety += 1;
    if (state.phase === 'player_turn') {
      let bestIdx = -1;
      let bestVal = -999;
      for (let i = 0; i < state.playerHand.length; i++) {
        if (!canPlayHandCard(state, i)) continue;
        const card = state.playerHand[i];
        const boosted =
          state.playerRow.filter((c) => c.suit === card.suit).length * 2 +
          card.baseValue +
          2;
        if (boosted > bestVal) {
          bestVal = boosted;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        playPlayerCard(state, bestIdx);
      } else {
        endPlayerTurn(state);
      }
    } else if (state.phase === 'keeper_delay') {
      executeKeeperTurn(state);
    } else if (state.phase === 'harvest') {
      proceedFromHarvest(state);
    } else if (state.phase === 'boon_draft') {
      chooseBoon(state, 0);
    } else {
      break;
    }
  }

  return {
    seed: state.seed,
    phase: state.phase,
    playerApples: state.playerApples,
    keeperApples: state.keeperApples,
    totalPlayerMatchScore: state.totalPlayerMatchScore,
    totalKeeperMatchScore: state.totalKeeperMatchScore,
    roundsPlayed: state.roundResults.length,
    boonsDrafted: state.boons.slice(),
    combosAchieved: state.matchCombosAchieved.slice(),
    eventLog: state.eventLog.slice(),
    rngSignature: state.rng.signature(),
  };
}

export { CARD_BY_ID, BOON_BY_ID, COMBO_CATALOG, SUIT_ORDER };
