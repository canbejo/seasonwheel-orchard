/**
 * Procedural Canvas 2D rendering for Hand Cards, Orchard Row Cards,
 * Reprice Badges (+2 ▲ / -1 ▼), Strikethrough Old Numbers, and Unaffordable Labels.
 */

import { PALETTE, SUIT_META } from './card-catalog.js';
import { getCardEffectiveValue, ROW_SLOTS } from './state.js';
import { drawCardIcon, drawSapDrop, drawSuitGlyph, roundRectPath } from './render-icons.js';

export const KEEPER_ROW_LAYOUT = { x: 286, y: 80, cardW: 164, cardH: 88, gap: 14 };
export const PLAYER_ROW_LAYOUT = { x: 286, y: 460, cardW: 164, cardH: 88, gap: 14 };
export const HAND_CARD_SIZE = { w: 164, h: 204, gap: 12 };

export function drawRepriceValueCluster(ctx, x, y, base, delta, finalValue, compact = false) {
  ctx.save();
  // Reprice delta pill (+2 ▲ or -1 ▼)
  if (delta !== 0) {
    const isUp = delta > 0;
    const pillW = compact ? 42 : 48;
    const pillH = compact ? 18 : 20;
    const pillX = x - pillW - (compact ? 26 : 32);
    const pillY = y - (compact ? 9 : 10);

    roundRectPath(ctx, pillX, pillY, pillW, pillH, 9);
    ctx.fillStyle = isUp ? '#115831' : '#701826';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = isUp ? PALETTE.greenBright : PALETTE.redBright;
    ctx.stroke();

    ctx.fillStyle = isUp ? PALETTE.greenBright : PALETTE.redBright;
    ctx.font = `bold ${compact ? 10 : 11}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isUp ? `+${delta} ▲` : `${delta} ▼`, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
  }

  // Value pill background
  const boxW = compact ? 46 : 54;
  const boxH = compact ? 24 : 28;
  const boxX = x - boxW / 2;
  const boxY = y - boxH / 2;

  roundRectPath(ctx, boxX, boxY, boxW, boxH, 7);
  ctx.fillStyle =
    delta > 0 ? '#dff7e9' : delta < 0 ? '#fde4e7' : PALETTE.creamWarm;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle =
    delta > 0 ? PALETTE.green : delta < 0 ? PALETTE.red : '#b8a38b';
  ctx.stroke();

  if (delta !== 0 || finalValue !== base) {
    // Small crossed-out base number next to new repriced value
    const oldStr = String(base);
    ctx.font = `bold ${compact ? 10 : 11}px system-ui, sans-serif`;
    const oldX = boxX + (compact ? 11 : 13);
    const oldY = y + 1;
    ctx.fillStyle = '#7b687e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(oldStr, oldX, oldY);
    const tw = ctx.measureText(oldStr).width;
    ctx.strokeStyle = PALETTE.red;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(oldX - tw / 2 - 2, oldY);
    ctx.lineTo(oldX + tw / 2 + 2, oldY);
    ctx.stroke();

    // New repriced value bold
    ctx.fillStyle = delta > 0 ? PALETTE.greenInk : PALETTE.redInk;
    ctx.font = `bold ${compact ? 15 : 18}px Georgia, serif`;
    ctx.fillText(String(finalValue), boxX + boxW - (compact ? 13 : 15), y);
  } else {
    ctx.fillStyle = PALETTE.creamInk;
    ctx.font = `bold ${compact ? 15 : 18}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(finalValue), x, y);
  }

  ctx.restore();
}

export function drawOrchardCard(ctx, card, x, y, w, h, activeSeason, boons, ownerLabel) {
  const meta = SUIT_META[card.suit];
  const val = getCardEffectiveValue(card, activeSeason, boons);

  ctx.save();
  // Drop shadow
  roundRectPath(ctx, x + 2, y + 3, w, h, 9);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fill();

  // Cream card body
  roundRectPath(ctx, x, y, w, h, 9);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.lineWidth = val.delta > 0 ? 2.4 : 1.8;
  ctx.strokeStyle = val.delta > 0 ? PALETTE.green : val.delta < 0 ? PALETTE.red : meta.accent;
  ctx.stroke();

  // Left suit stripe
  roundRectPath(ctx, x + 1, y + 1, 7, h - 2, 4);
  ctx.fillStyle = meta.accent;
  ctx.fill();

  // Top row: Card Name + Cost badge
  ctx.fillStyle = PALETTE.creamInk;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, x + 13, y + 14, w - 52);

  // Sap cost mini pill
  roundRectPath(ctx, x + w - 34, y + 5, 28, 16, 8);
  ctx.fillStyle = '#25172e';
  ctx.fill();
  ctx.fillStyle = PALETTE.sap;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${card.cost}S`, x + w - 20, y + 13.5);

  // Procedural Card Icon
  drawCardIcon(ctx, card.icon, card.suit, x + 31, y + 48, 19);

  // Suit + Effect tag
  ctx.fillStyle = meta.ink;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(card.suit.toUpperCase(), x + 56, y + 36);

  if (card.effect) {
    roundRectPath(ctx, x + 55, y + 45, 56, 17, 5);
    ctx.fillStyle = meta.tint;
    ctx.fill();
    ctx.fillStyle = PALETTE.creamInk;
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(card.effect.label, x + 83, y + 54);
  } else {
    ctx.fillStyle = PALETTE.mutedInk;
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Pure Yield', x + 56, y + 54);
  }

  // Reprice delta + value at bottom-right
  drawRepriceValueCluster(
    ctx,
    x + w - 28,
    y + h - 17,
    val.base,
    val.delta + val.prunerBonus,
    val.finalValue,
    true
  );

  // Subtle owner tag bottom-left
  ctx.fillStyle = PALETTE.mutedInk;
  ctx.font = '9px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(ownerLabel, x + 13, y + h - 11);

  ctx.restore();
}

export function drawEmptyOrchardSlot(ctx, x, y, w, h, slotIndex, isPlayer) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 9);
  ctx.fillStyle = 'rgba(43, 27, 54, 0.48)';
  ctx.fill();
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = isPlayer ? 'rgba(215, 168, 79, 0.35)' : 'rgba(185, 166, 199, 0.24)';
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(246, 239, 226, 0.3)';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SLOT ${slotIndex + 1}`, x + w / 2, y + h / 2 - 7);
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillText(isPlayer ? 'Play a Suit' : 'Keeper Slot', x + w / 2, y + h / 2 + 10);
  ctx.restore();
}

export function renderOrchardRows(ctx, state, activeSeasonOverride = null) {
  const effectiveSeason = activeSeasonOverride || state.activeSeason;

  // Keeper Row (Top of Center Arena)
  for (let i = 0; i < ROW_SLOTS; i++) {
    const x = KEEPER_ROW_LAYOUT.x + i * (KEEPER_ROW_LAYOUT.cardW + KEEPER_ROW_LAYOUT.gap);
    const y = KEEPER_ROW_LAYOUT.y;
    const card = state.keeper.row[i];
    if (card) {
      drawOrchardCard(
        ctx,
        card,
        x,
        y,
        KEEPER_ROW_LAYOUT.cardW,
        KEEPER_ROW_LAYOUT.cardH,
        effectiveSeason,
        state.keeper.boons,
        `Slot ${i + 1}`
      );
    } else {
      drawEmptyOrchardSlot(ctx, x, y, KEEPER_ROW_LAYOUT.cardW, KEEPER_ROW_LAYOUT.cardH, i, false);
    }
  }

  // Player Row (Bottom of Center Arena)
  for (let i = 0; i < ROW_SLOTS; i++) {
    const x = PLAYER_ROW_LAYOUT.x + i * (PLAYER_ROW_LAYOUT.cardW + PLAYER_ROW_LAYOUT.gap);
    const y = PLAYER_ROW_LAYOUT.y;
    const card = state.player.row[i];
    if (card) {
      drawOrchardCard(
        ctx,
        card,
        x,
        y,
        PLAYER_ROW_LAYOUT.cardW,
        PLAYER_ROW_LAYOUT.cardH,
        effectiveSeason,
        state.player.boons,
        `Slot ${i + 1}`
      );
    } else {
      drawEmptyOrchardSlot(ctx, x, y, PLAYER_ROW_LAYOUT.cardW, PLAYER_ROW_LAYOUT.cardH, i, true);
    }
  }
}

export function getHandCardRects(handLength) {
  const count = Math.max(0, handLength);
  const { w, h, gap } = HAND_CARD_SIZE;
  const totalW = count * w + Math.max(0, count - 1) * gap;
  const startX = Math.round((1280 - totalW) / 2);
  const baseY = 574;
  const rects = [];
  for (let i = 0; i < count; i++) {
    rects.push({ x: startX + i * (w + gap), y: baseY, w, h });
  }
  return rects;
}

export function renderPlayerHand(ctx, state, hoverHandIndex, registerHitbox) {
  const hand = state.player.hand;
  const rects = getHandCardRects(hand.length);
  const previewSeason =
    hoverHandIndex !== null && hand[hoverHandIndex]
      ? hand[hoverHandIndex].suit
      : state.activeSeason;
  const rowFull = state.player.row.length >= ROW_SLOTS;

  for (let i = 0; i < hand.length; i++) {
    const card = hand[i];
    const baseRect = rects[i];
    const isHovered = hoverHandIndex === i && state.phase === 'PLAY';
    const affordable = card.cost <= state.player.sap && !rowFull;
    const lift = isHovered ? (affordable ? -12 : -4) : 0;
    const x = baseRect.x;
    const y = baseRect.y + lift;
    const w = baseRect.w;
    const h = baseRect.h;

    if (state.phase === 'PLAY') {
      registerHitbox({
        id: `hand_${i}`,
        type: 'hand_card',
        index: i,
        x,
        y,
        w,
        h,
      });
    }

    const meta = SUIT_META[card.suit];
    const effective = getCardEffectiveValue(card, previewSeason, state.player.boons);
    const totalDelta = effective.delta + effective.prunerBonus;

    ctx.save();
    // Card shadow
    roundRectPath(ctx, x + 3, y + 5, w, h, 11);
    ctx.fillStyle = isHovered ? 'rgba(0, 0, 0, 0.56)' : 'rgba(0, 0, 0, 0.36)';
    ctx.fill();

    // Cream card body (NEVER greyed out even when unaffordable!)
    roundRectPath(ctx, x, y, w, h, 11);
    ctx.fillStyle = PALETTE.cream;
    ctx.fill();

    // Border highlight
    ctx.lineWidth = isHovered ? 3 : 2;
    ctx.strokeStyle = !affordable
      ? PALETTE.red
      : isHovered
        ? PALETTE.gold
        : meta.accent;
    ctx.stroke();

    // Top suit header band
    roundRectPath(ctx, x + 2, y + 2, w - 4, 30, 9);
    ctx.fillStyle = meta.accent;
    ctx.fill();

    // Hotkey badge [1-6]
    roundRectPath(ctx, x + 7, y + 6, 20, 20, 5);
    ctx.fillStyle = 'rgba(22, 14, 28, 0.85)';
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), x + 17, y + 16.5);

    // Suit label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(card.suit.toUpperCase(), x + 33, y + 16.5);

    // Sap Cost Badge (Red when unaffordable, Teal/Dark when affordable)
    const costW = 46;
    const costX = x + w - costW - 6;
    roundRectPath(ctx, costX, y + 6, costW, 21, 10);
    ctx.fillStyle = card.cost > state.player.sap ? '#94192a' : '#1b1123';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = card.cost > state.player.sap ? PALETTE.redBright : PALETTE.sap;
    ctx.stroke();
    drawSapDrop(ctx, costX + 11, y + 16.5, 5.5, true, card.cost > state.player.sap);
    ctx.fillStyle = card.cost > state.player.sap ? '#ffd9de' : PALETTE.cream;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(card.cost), costX + 22, y + 17);

    // Card Name
    ctx.fillStyle = PALETTE.creamInk;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(card.name, x + w / 2, y + 46, w - 14);

    // Procedural Art Illustration Medallion
    drawCardIcon(ctx, card.icon, card.suit, x + w / 2, y + 95, 32);

    // Unaffordable clear label (NEED X SAP) OR Effect Pill
    if (card.cost > state.player.sap) {
      roundRectPath(ctx, x + 14, y + 133, w - 28, 22, 6);
      ctx.fillStyle = '#9e192b';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = PALETTE.redBright;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`NEED ${card.cost} SAP`, x + w / 2, y + 144.5);
    } else if (card.effect) {
      roundRectPath(ctx, x + 20, y + 133, w - 40, 22, 6);
      ctx.fillStyle = meta.tint;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = meta.accent;
      ctx.stroke();
      ctx.fillStyle = PALETTE.creamInk;
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(card.effect.label, x + w / 2, y + 144.5);
    } else {
      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = 'italic 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Pure Harvest', x + w / 2, y + 144);
    }

    // Divider line
    ctx.strokeStyle = 'rgba(35, 23, 43, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 162);
    ctx.lineTo(x + w - 12, y + 162);
    ctx.stroke();

    // Bottom left: Suit icon + Wheel shift indicator
    drawSuitGlyph(ctx, card.suit, x + 22, y + 182, 8, meta.accent);
    ctx.fillStyle = PALETTE.mutedInk;
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'left';
    // The reprice cluster at bottom-right needs the room when a delta applies;
    // the HOLD/TURNS label only fits beside it when the value is unchanged.
    if (totalDelta === 0) {
      ctx.fillText(card.suit !== state.activeSeason ? 'TURNS' : 'HOLD', x + 34, y + 182.5);
    }

    // Bottom right: Reprice badge + Strikethrough old value + Final value
    drawRepriceValueCluster(
      ctx,
      x + w - 34,
      y + 182,
      effective.base,
      totalDelta,
      effective.finalValue,
      false
    );

    ctx.restore();
  }
}

export function renderKeeperIntentCard(ctx, card, x, y, w, h) {
  const meta = SUIT_META[card.suit];
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = meta.accent;
  ctx.stroke();

  roundRectPath(ctx, x + 1, y + 1, 6, h - 2, 3);
  ctx.fillStyle = meta.accent;
  ctx.fill();

  drawCardIcon(ctx, card.icon, card.suit, x + 32, y + h / 2, 18);

  ctx.fillStyle = PALETTE.creamInk;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, x + 58, y + 18, w - 98);

  ctx.fillStyle = meta.ink;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText(
    `${card.suit.toUpperCase()}  ·  BASE ${card.base}${card.effect ? `  ·  ${card.effect.label}` : ''}`,
    x + 58,
    y + 38,
    w - 64
  );

  // Cost pill
  roundRectPath(ctx, x + w - 36, y + 8, 28, 17, 8);
  ctx.fillStyle = '#24172d';
  ctx.fill();
  ctx.fillStyle = PALETTE.sap;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${card.cost}S`, x + w - 22, y + 16.5);

  ctx.restore();
}
