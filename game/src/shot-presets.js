// Deterministic Screenshot State Presets for ?shot=start|play|end&seed=1.

import {
  CARD_BY_ID,
  ORCHARD_ROUNDS,
  SUITS,
} from './card-catalog.js';
import {
  createGameState,
  instantiateCard,
  repriceAllCards,
  turnSeasonWheel,
} from './state.js';

export function buildShotState(shotName, seed = 1) {
  const mode = String(shotName || '').toLowerCase();

  if (mode === 'start') {
    const state = createGameState(seed, { startImmediately: false });
    state.phase = 'start';
    state.activeSeason = 'bloom';
    state.wheelAngle = SUITS.bloom.angle;
    state.wheelTargetAngle = SUITS.bloom.angle;
    state.simTime = 1.25;
    repriceAllCards(state, false);
    return state;
  }

  if (mode === 'play') {
    const state = createGameState(seed, { startImmediately: true });
    state.phase = 'player_turn';
    state.roundIndex = 1;
    state.roundInfo = ORCHARD_ROUNDS[1];
    state.turnNumber = 3;
    state.playerApples = 1;
    state.keeperApples = 0;
    state.boons = ['cider_press'];
    state.sap = 2;
    state.maxSap = 3;
    state.playerShield = 2;
    state.peekCharges = 1;
    state.simTime = 2.4;

    state.activeSeason = 'sun';
    state.previousSeason = 'sun';
    state.wheelAngle = SUITS.sun.angle;
    state.wheelTargetAngle = SUITS.sun.angle;
    // Rows below are sun/bloom/bloom (player) and rain/frost (keeper), so
    // each side's own turn history matches its row. The turnSeasonWheel
    // call further down appends the player's latest bloom turn.
    state.playerWheelHistory = ['sun', 'bloom'];
    state.keeperWheelHistory = ['rain', 'frost'];
    state.playerTurnedSuits = ['sun', 'bloom'];
    state.cardsPlayedThisTurn = 1;

    const p1 = instantiateCard(CARD_BY_ID['sun_03'], 'shot_p1', 'player');
    p1.isFirstInRound = true;
    const p2 = instantiateCard(CARD_BY_ID['blm_02'], 'shot_p2', 'player');
    const p3 = instantiateCard(CARD_BY_ID['blm_06'], 'shot_p3', 'player');
    state.playerRow = [p1, p2, p3];

    const k1 = instantiateCard(CARD_BY_ID['ran_09'], 'shot_k1', 'keeper');
    const k2 = instantiateCard(CARD_BY_ID['frs_06'], 'shot_k2', 'keeper');
    state.keeperRow = [k1, k2];

    state.playerHand = [
      instantiateCard(CARD_BY_ID['blm_03'], 'shot_h1', 'player'),
      instantiateCard(CARD_BY_ID['ran_06'], 'shot_h2', 'player'),
      instantiateCard(CARD_BY_ID['sun_01'], 'shot_h3', 'player'),
      instantiateCard(CARD_BY_ID['frs_04'], 'shot_h4', 'player'),
      instantiateCard(CARD_BY_ID['blm_09'], 'shot_h5', 'player'),
    ];

    state.keeperHand = [
      instantiateCard(CARD_BY_ID['ran_07'], 'shot_kh1', 'keeper'),
      instantiateCard(CARD_BY_ID['ran_03'], 'shot_kh2', 'keeper'),
      instantiateCard(CARD_BY_ID['sun_06'], 'shot_kh3', 'keeper'),
    ];

    repriceAllCards(state, false);
    const wheelRes = turnSeasonWheel(state, 'bloom', 'player');

    state.wheelAngle = SUITS.bloom.angle;
    state.wheelTargetAngle = SUITS.bloom.angle;
    state.wheelSpinFlash = 0.85;
    state.lastAction = {
      actor: 'player',
      card: p3,
      slotIndex: 2,
      fromSeason: wheelRes.fromSeason,
      toSeason: wheelRes.toSeason,
      boostedCount: wheelRes.boostedCount,
      cutCount: wheelRes.cutCount,
    };
    state.showCausalCallouts = true;
    state.causalHighlightTimer = 3.0;
    state.bannerText =
      `Played Apple Coronet → Wheel turns Sun → Bloom (+2 Bloom ▲, −1 Rain ▼) · ${state.playerCombos.length} Combos Active (+${state.playerComboBonus} pts)!`;
    state.bannerTimer = 3.0;
    state.hoveredHandIndex = -1;

    return state;
  }

  if (mode === 'end') {
    const state = createGameState(seed, { startImmediately: true });
    state.phase = 'end';
    state.simTime = 4.0;
    state.activeSeason = 'bloom';
    state.wheelAngle = SUITS.bloom.angle;
    state.wheelTargetAngle = SUITS.bloom.angle;
    state.playerApples = 3;
    state.keeperApples = 1;
    state.boons = ['deep_roots', 'cider_press', 'rich_sapwood'];
    state.roundResults = [
      {
        round: 1,
        name: 'Vernal Thaw',
        playerScore: 27,
        keeperScore: 21,
        winner: 'player',
        combos: ['Zero-Cost Bloom', 'Season Chorus', 'Warm Canopy'],
        comboBonus: 7,
        finalSeason: 'bloom',
      },
      {
        round: 2,
        name: 'High Solstice',
        playerScore: 23,
        keeperScore: 26,
        winner: 'keeper',
        combos: ['Equinox Flip'],
        comboBonus: 3,
        finalSeason: 'rain',
      },
      {
        round: 3,
        name: 'Monsoon Bough',
        playerScore: 31,
        keeperScore: 24,
        winner: 'player',
        combos: ['Full Cycle', 'Season Turner', 'Mist & Rime'],
        comboBonus: 10,
        finalSeason: 'rain',
      },
      {
        round: 4,
        name: 'First Hoarfrost',
        playerScore: 34,
        keeperScore: 25,
        winner: 'player',
        combos: ['Triple Bough', 'Season Chorus', 'Ascending Sap'],
        comboBonus: 10,
        finalSeason: 'frost',
      },
    ];
    state.totalPlayerMatchScore = 115;
    state.totalKeeperMatchScore = 96;
    state.matchCombosAchieved = [
      'full_cycle',
      'same_suit_chain',
      'opposite_flip',
      'zero_cost_bloom',
      'season_finale',
      'rising_sap',
      'warm_canopy',
      'deep_dormancy',
      'wheel_master',
    ];
    state.bestRecord = {
      wins: 3,
      matches: 4,
      bestScore: 115,
      bestRoundScore: 34,
      mostCombos: 9,
      lastSeed: state.seed,
    };
    return state;
  }

  return null;
}
