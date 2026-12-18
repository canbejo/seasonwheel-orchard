// The Keeper AI — deterministic opponent planning and visible intent projection.

import { SUITS, oppositeSuit, suitDelta, evaluateCombos, GAME_CONSTANTS } from './card-catalog.js';

export function scoreKeeperCandidate(card, state, aggression = 1.0) {
  const newSeason = card.suit;
  const simKeeperRow = [...state.keeperRow, card];

  let keeperTotal = 0;
  for (const c of simKeeperRow) {
    const delta = suitDelta(c.suit, newSeason, {
      activeBonus: GAME_CONSTANTS.ACTIVE_SUIT_BONUS,
      oppositePenalty: GAME_CONSTANTS.OPPOSITE_SUIT_PENALTY,
    });
    keeperTotal += Math.max(0, c.baseValue + delta);
  }
  const keeperCombos = evaluateCombos(
    simKeeperRow,
    newSeason,
    [...state.keeperWheelHistory, newSeason]
  );
  keeperTotal += keeperCombos.totalBonus;

  const hasDeepRoots = state.boons.includes('deep_roots');
  const hasMulchCloak = state.boons.includes('mulch_cloak');
  const playerOpts = {
    activeBonus: hasDeepRoots ? 3 : GAME_CONSTANTS.ACTIVE_SUIT_BONUS,
    oppositePenalty: hasMulchCloak ? 0 : GAME_CONSTANTS.OPPOSITE_SUIT_PENALTY,
  };

  let playerBefore = 0;
  let playerAfter = 0;
  for (const c of state.playerRow) {
    playerBefore += Math.max(0, c.baseValue + suitDelta(c.suit, state.activeSeason, playerOpts));
    playerAfter += Math.max(0, c.baseValue + suitDelta(c.suit, newSeason, playerOpts));
  }
  const disruption = playerBefore - playerAfter;

  // Only effects executeKeeperTurn actually resolves may score here.
  // Keeper has no Sap economy and no shield against the player, so
  // shield/sap/peek cards are plain harvest cards in Keeper hands;
  // draw is the one effect the Keeper really triggers.
  const effectScore = card.effect === 'draw' ? 0.8 : 0;

  const remainingSlots = GAME_CONSTANTS.ROW_SLOTS - state.keeperRow.length;
  const finisherBonus = remainingSlots === 1 ? card.baseValue * 0.45 : 0;

  return keeperTotal + disruption * (0.85 * aggression) + effectScore + finisherBonus;
}

export function planKeeperIntent(state) {
  if (state.keeperRow.length >= GAME_CONSTANTS.ROW_SLOTS || state.keeperHand.length === 0) {
    return {
      nextCard: null,
      secondCard: null,
      projectedCardValue: 0,
      projectedRowTotal: 0,
      projectedRawRowTotal: 0,
      wardApplied: state.playerShield ?? 0,
      projectedSwing: 0,
      targetSeason: state.activeSeason,
    };
  }

  const aggression = state.roundInfo?.keeperAggression ?? 1.0;

  const scored = state.keeperHand.map((card, handIndex) => ({
    card,
    handIndex,
    score: scoreKeeperCandidate(card, state, aggression),
  }));

  scored.sort((a, b) => {
    if (Math.abs(b.score - a.score) > 1e-6) return b.score - a.score;
    return a.card.id < b.card.id ? -1 : a.card.id > b.card.id ? 1 : 0;
  });

  const best = scored[0].card;
  const second = scored.length > 1 ? scored[1].card : null;
  const targetSeason = best.suit;

  const projectedCardValue = Math.max(
    0,
    best.baseValue + suitDelta(best.suit, targetSeason, {
      activeBonus: GAME_CONSTANTS.ACTIVE_SUIT_BONUS,
      oppositePenalty: GAME_CONSTANTS.OPPOSITE_SUIT_PENALTY,
    })
  );

  const simRow = [...state.keeperRow, best];
  let projectedRawRowTotal = 0;
  for (const c of simRow) {
    projectedRawRowTotal += Math.max(
      0,
      c.baseValue + suitDelta(c.suit, targetSeason, {
        activeBonus: GAME_CONSTANTS.ACTIVE_SUIT_BONUS,
        oppositePenalty: GAME_CONSTANTS.OPPOSITE_SUIT_PENALTY,
      })
    );
  }
  const simCombos = evaluateCombos(simRow, targetSeason, [
    ...state.keeperWheelHistory,
    targetSeason,
  ]);
  // Full combo total, exactly as recomputeScores will award it (no cap).
  projectedRawRowTotal += simCombos.totalBonus;
  // The player's Ward (playerShield) cuts the Keeper's real score in
  // recomputeScores, so the projection must apply it too: the HUD number
  // is the score the Keeper will actually have after this play.
  const wardApplied = state.playerShield ?? 0;
  const projectedRowTotal = Math.max(0, projectedRawRowTotal - wardApplied);

  const oppToTarget = oppositeSuit(targetSeason);
  const hurtPlayerCount = state.playerRow.filter((c) => c.suit === oppToTarget).length;
  const boostKeeperCount = simRow.filter((c) => c.suit === targetSeason).length;

  return {
    nextCard: best,
    secondCard: second,
    projectedCardValue,
    projectedRowTotal,
    projectedRawRowTotal,
    wardApplied,
    // Swing is measured against the Keeper's current real (post-Ward)
    // score, the same basis as projectedRowTotal.
    projectedSwing: projectedRowTotal - state.keeperScore,
    targetSeason,
    hurtPlayerCount,
    boostKeeperCount,
    suitName: SUITS[targetSeason].name,
  };
}
