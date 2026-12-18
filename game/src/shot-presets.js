/**
 * Deterministic ?shot=start|play|end&seed=1 presets built via real game engine actions.
 */

import {
  ROW_SLOTS,
  computeSideHarvestBreakdown,
  createMatch,
  drainEvents,
  endPlayerTurn,
  getCardEffectiveValue,
  pickBoon,
  playPlayerCard,
  proceedAfterHarvest,
  startGameFromTitle,
} from './state.js';

function chooseBestPlayableIndex(state) {
  let bestIdx = -1;
  let bestGain = -Infinity;

  for (let i = 0; i < state.player.hand.length; i++) {
    const card = state.player.hand[i];
    if (card.cost > state.player.sap) continue;

    // Evaluate real projected swing if player plays this card
    const simSeason = card.suit;
    const simPlayer = {
      ...state.player,
      row: [...state.player.row, card],
      seasonShifts: state.player.seasonShifts + (card.suit !== state.activeSeason ? 1 : 0),
    };
    const simWard = state.player.ward + (card.effect?.type === 'ward' ? card.effect.amount : 0);
    const pAfter = computeSideHarvestBreakdown(simPlayer, state.keeper.ward, simSeason, state.keeper.row.length >= ROW_SLOTS);
    const kAfter = computeSideHarvestBreakdown(state.keeper, simWard, simSeason, simPlayer.row.length >= ROW_SLOTS);
    const fxBonus =
      (card.effect?.type === 'draw' ? 1.5 : 0) +
      (card.effect?.type === 'sap' ? 1.2 : 0) +
      (card.effect?.type === 'ward' ? 2.0 : 0);
    const gain = pAfter.total - kAfter.total + fxBonus + getCardEffectiveValue(card, simSeason, state.player.boons).finalValue * 0.1;
    if (gain > bestGain) {
      bestGain = gain;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function buildPlayShot(seed) {
  const state = createMatch(seed, { startPhase: 'START' });
  startGameFromTitle(state);

  // Play Round 1 cleanly to completion so Round 2 has a drafted Boon + Golden Apple tally
  let guard = 0;
  while (state.phase === 'PLAY' && guard++ < 20) {
    if (state.player.row.length < ROW_SLOTS) {
      const idx = chooseBestPlayableIndex(state);
      if (idx >= 0) playPlayerCard(state, idx);
    }
    endPlayerTurn(state);
  }
  if (state.phase === 'HARVEST') {
    proceedAfterHarvest(state);
  }
  if (state.phase === 'BOON_DRAFT') {
    // Prefer Thornward Hedge or Rich Sapwood if offered, else first choice
    const prefIdx = state.boonChoices.findIndex(
      (b) => b.id === 'thornward_hedge' || b.id === 'rich_sapwood' || b.id === 'sunlit_graft'
    );
    pickBoon(state, prefIdx >= 0 ? prefIdx : 0);
  }

  // In Round 2: play Turn 1 & Turn 2 so both rows hold 2 cards, then play Turn 3 card mid-action
  for (let t = 0; t < 2 && state.phase === 'PLAY'; t++) {
    const idx = chooseBestPlayableIndex(state);
    if (idx >= 0) playPlayerCard(state, idx);
    endPlayerTurn(state);
  }

  if (state.phase === 'PLAY' && state.player.row.length < ROW_SLOTS) {
    // Pick a card that turns the wheel and preferably grants Ward or spends Sap so NEED X SAP + badges shine
    let chosenIdx = state.player.hand.findIndex(
      (c) => c.cost <= state.player.sap && c.suit !== state.activeSeason && c.effect?.type === 'ward'
    );
    if (chosenIdx < 0) {
      chosenIdx = state.player.hand.findIndex(
        (c) => c.cost <= state.player.sap && c.suit !== state.activeSeason && c.cost >= 2
      );
    }
    if (chosenIdx < 0) {
      chosenIdx = chooseBestPlayableIndex(state);
    }
    if (chosenIdx >= 0) {
      playPlayerCard(state, chosenIdx);
    }
    // Snap wheel smoothly to target so 1-play screenshot shows exact aligned rotation
    state.wheelAngle = state.wheelTargetAngle;
    state.wheelAngularVel = 0;
    state.lastCausalStep = 3;
    state.causalTimer = 3.5;
    state.repriceFlashTimer = 0.8;
  }

  drainEvents(state);
  return state;
}

function buildEndShot(seed) {
  const state = createMatch(seed, { startPhase: 'START' });
  startGameFromTitle(state);

  let guard = 0;
  while (state.phase !== 'WIN' && state.phase !== 'LOSS' && guard++ < 200) {
    if (state.phase === 'PLAY') {
      if (state.player.row.length < ROW_SLOTS) {
        // Play up to 2 strong cards if affordable so player utilizes Sap well
        for (let p = 0; p < 2 && state.player.row.length < ROW_SLOTS; p++) {
          const idx = chooseBestPlayableIndex(state);
          if (idx >= 0) {
            playPlayerCard(state, idx);
          } else {
            break;
          }
        }
      }
      endPlayerTurn(state);
    } else if (state.phase === 'HARVEST') {
      proceedAfterHarvest(state);
    } else if (state.phase === 'BOON_DRAFT') {
      const prefIdx = state.boonChoices.findIndex(
        (b) => b.id === 'sunlit_graft' || b.id === 'rich_sapwood' || b.id === 'harvest_tithe'
      );
      pickBoon(state, prefIdx >= 0 ? prefIdx : 0);
    }
  }

  drainEvents(state);
  return state;
}

export function createShotState(shotName, seed) {
  if (shotName === 'play') return buildPlayShot(seed);
  if (shotName === 'end') return buildEndShot(seed);
  return createMatch(seed, { startPhase: 'START' });
}
