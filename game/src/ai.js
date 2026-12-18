/**
 * Keeper AI & Visible Intent Projection for Seasonwheel Orchard.
 *
 * Invariants:
 * 1. Keeper's visible projected score strictly uses computeSideHarvestBreakdown
 *    including Player's current active Ward (projected == actual post-Ward harvest).
 * 2. Keeper AI never scores bonus utility for card effects it does not actually execute
 *    (e.g., Peek +2, +1 Sap, +1 Card receive 0 utility bias; only executed Ward 2
 *    and real repriced/combo harvest points are evaluated).
 */

import { computeSideHarvestBreakdown, ROW_SLOTS } from './state.js';

export function computeKeeperIntentProjection(state, candidateCard) {
  if (!candidateCard) return null;

  const simSeason = candidateCard.suit;
  const shifted = simSeason !== state.activeSeason;
  const executedWardGain = candidateCard.effect?.type === 'ward' ? candidateCard.effect.amount : 0;

  const simKeeper = {
    ...state.keeper,
    row: [...state.keeper.row, candidateCard],
    seasonShifts: state.keeper.seasonShifts + (shifted ? 1 : 0),
    ward: state.keeper.ward + executedWardGain,
  };

  const playerRowFull = state.player.row.length >= ROW_SLOTS;
  const breakdown = computeSideHarvestBreakdown(
    simKeeper,
    state.player.ward,
    simSeason,
    playerRowFull
  );

  return {
    card: candidateCard,
    suitShift: simSeason,
    willShiftSeason: shifted,
    projectedBreakdown: breakdown,
    projectedScore: breakdown.total,
    projectedRawScore: breakdown.rawTotal,
    playerWardDeducted: breakdown.wardBlocked,
  };
}

/**
 * Pure heuristic evaluation for Keeper's candidate play.
 * Strictly evaluates:
 * - Keeper's actual projected Harvest score (repriced + combos - player.ward)
 * - Minus Player's actual repriced score under simSeason after Keeper's executed Ward
 * Zero score bonus for Peek +2, +1 Sap, or +1 Card.
 */
export function scoreKeeperCandidate(state, candidateCard) {
  const projection = computeKeeperIntentProjection(state, candidateCard);
  if (!projection) return -Infinity;

  const simSeason = candidateCard.suit;
  const executedWardGain = candidateCard.effect?.type === 'ward' ? candidateCard.effect.amount : 0;
  const simKeeperWard = state.keeper.ward + executedWardGain;

  const keeperRowFullAfter = state.keeper.row.length + 1 >= ROW_SLOTS;
  const playerBreakdown = computeSideHarvestBreakdown(
    state.player,
    simKeeperWard,
    simSeason,
    keeperRowFullAfter
  );

  // When player row is still empty on Turn 1, player will inevitably score >= 4 card points
  // at Harvest, so executed Keeper Ward will genuinely reduce player's Harvest score.
  const expectedPlayerRaw =
    state.player.row.length === 0 ? Math.max(playerBreakdown.rawTotal, 4) : playerBreakdown.rawTotal;
  const expectedPlayerNet = Math.max(0, expectedPlayerRaw - simKeeperWard);

  const openCombosCount = projection.projectedBreakdown.combos.filter(
    (c) => c.status === 'open'
  ).length;

  return (
    projection.projectedScore -
    expectedPlayerNet +
    openCombosCount * 0.05 +
    candidateCard.base * 0.001
  );
}

export function chooseKeeperIntent(state) {
  const affordable = state.keeper.hand.filter((c) => c.cost <= state.keeper.sap);
  const candidates = affordable.length > 0 ? affordable : state.keeper.hand;
  if (candidates.length === 0) return null;

  let bestCard = candidates[0];
  let bestScore = -Infinity;
  for (const card of candidates) {
    const score = scoreKeeperCandidate(state, card);
    if (score > bestScore) {
      bestScore = score;
      bestCard = card;
    }
  }

  return computeKeeperIntentProjection(state, bestCard);
}

export function getPeekPreviewCards(state) {
  const count = Math.min(2, state.player.peekRevealedCount || 0);
  if (count <= 0) return [];

  const plannedId = state.keeper.intent?.card?.id || null;
  const remaining = state.keeper.hand.filter((c) => c.id !== plannedId);
  const ranked = remaining
    .slice()
    .sort((a, b) => scoreKeeperCandidate(state, b) - scoreKeeperCandidate(state, a));
  return ranked.slice(0, count);
}
