/**
 * Master Canvas 2D Frame Renderer for Seasonwheel Orchard.
 * Coordinates Orchard Dusk background, Giant Season Wheel, Orchard Rows,
 * Player Hand, HUD Panels, 1->2->3 Causal Callout Badges, Tooltips, and Overlays.
 */

import { PALETTE, SUIT_META } from './card-catalog.js';
import { ROW_SLOTS, computeSideHarvestBreakdown } from './state.js';
import { roundRectPath } from './render-icons.js';
import { WHEEL_CENTER, renderSeasonWheel } from './render-wheel.js';
import {
  PLAYER_ROW_LAYOUT,
  renderOrchardRows,
  renderPlayerHand,
} from './render-cards.js';
import {
  renderArenaSideCallouts,
  renderBoonDraftOverlay,
  renderComboLedger,
  renderEndScreenOverlay,
  renderHandMarginStats,
  renderHarvestOverlay,
  renderHelpOverlay,
  renderRightCommandPanel,
  renderStartOverlay,
  renderTopBar,
} from './hud.js';

function renderOrchardBackdrop(ctx, state, timeSec) {
  const activeMeta = SUIT_META[state.activeSeason];

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 800);
  bgGrad.addColorStop(0, '#140b1a');
  bgGrad.addColorStop(0.5, '#21132b');
  bgGrad.addColorStop(1, '#120a18');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1280, 800);

  // Subtle seasonal horizon glow behind center wheel
  const glow = ctx.createRadialGradient(640, 310, 40, 640, 310, 520);
  glow.addColorStop(0, activeMeta.tint);
  glow.addColorStop(1, 'rgba(20, 11, 26, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 800);

  // Deterministic twilight firefly motes (zero Math.random)
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const px = ((i * 193 + 71) % 1200) + 40 + Math.sin(timeSec * 0.6 + i) * 14;
    const py = ((i * 137 + 53) % 720) + 40 + Math.cos(timeSec * 0.5 + i * 1.3) * 10;
    const alpha = 0.14 + 0.14 * Math.sin(timeSec * 1.7 + i * 2.1);
    ctx.fillStyle = i % 3 === 0 ? activeMeta.bright : PALETTE.gold;
    ctx.globalAlpha = Math.max(0.05, alpha);
    ctx.beginPath();
    ctx.arc(px, py, (i % 3) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderCausalPlayAnnotations(ctx, state) {
  if (state.phase !== 'PLAY') return;

  // Draw crisp mid-action numbered causal callout pins: ① near played slot, ② on wheel, ③ near repriced tally
  const lastSlotIdx = Math.max(0, state.player.row.length - 1);
  const pin1X = PLAYER_ROW_LAYOUT.x + lastSlotIdx * (PLAYER_ROW_LAYOUT.cardW + PLAYER_ROW_LAYOUT.gap) + 18;
  const pin1Y = PLAYER_ROW_LAYOUT.y + 4;

  const pin2X = WHEEL_CENTER.x + 68;
  const pin2Y = WHEEL_CENTER.y - 68;

  const pin3X = 772;
  const pin3Y = 208;

  ctx.save();
  // Subtle dashed curved connectors linking 1 -> 2 -> 3
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(244, 197, 91, 0.55)';
  ctx.beginPath();
  ctx.moveTo(pin1X, pin1Y);
  ctx.quadraticCurveTo(510, 420, pin2X - 18, pin2Y + 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(pin2X + 12, pin2Y);
  ctx.quadraticCurveTo(735, 210, pin3X - 14, pin3Y);
  ctx.stroke();
  ctx.setLineDash([]);

  const pins = [
    { x: pin1X, y: pin1Y, text: '1', label: 'PLAY SUIT' },
    { x: pin2X, y: pin2Y, text: '2', label: 'TURN WHEEL' },
    { x: pin3X, y: pin3Y, text: '3', label: 'REPRICE ALL' },
  ];

  for (let i = 0; i < pins.length; i++) {
    const p = pins[i];
    const lit = state.lastCausalStep >= i + 1;
    ctx.fillStyle = lit ? PALETTE.greenBright : PALETTE.gold;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#180f20';
    ctx.stroke();

    ctx.fillStyle = '#180f20';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.text, p.x, p.y + 0.5);
  }
  ctx.restore();
}

function renderFeedbackBanner(ctx, state) {
  if (!state.feedbackMessage || state.phase !== 'PLAY') return;
  const color =
    state.feedbackKind === 'warn'
      ? PALETTE.redBright
      : state.feedbackKind === 'good'
        ? PALETTE.greenBright
        : PALETTE.cream;

  ctx.save();
  roundRectPath(ctx, 286, 554, 702, 17, 6);
  ctx.fillStyle = 'rgba(20, 12, 27, 0.85)';
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = 'bold 10.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.feedbackMessage, 637, 562.5, 684);
  ctx.restore();
}

function renderHoverTooltip(ctx, ui) {
  if (!ui.tooltip) return;
  const { title, body, x, y } = ui.tooltip;
  const w = 250;
  const h = 64;
  const tx = Math.min(1260 - w, Math.max(16, x + 14));
  const ty = Math.min(780 - h, Math.max(60, y - 16));

  ctx.save();
  roundRectPath(ctx, tx, ty, w, h, 8);
  ctx.fillStyle = 'rgba(22, 13, 30, 0.96)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();

  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, tx + 10, ty + 16, w - 20);

  ctx.fillStyle = PALETTE.cream;
  ctx.font = '10.5px system-ui, sans-serif';
  const words = body.split(' ');
  let line = '';
  let ly = ty + 34;
  for (const word of words) {
    if (ctx.measureText(line + word).width > w - 20) {
      ctx.fillText(line.trim(), tx + 10, ly);
      line = word + ' ';
      ly += 14;
    } else {
      line += word + ' ';
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), tx + 10, ly);
  ctx.restore();
}

export function renderFrame(ctx, state, ui, timeSec) {
  ui.hitboxes = [];
  const registerHitbox = (box) => ui.hitboxes.push(box);

  renderOrchardBackdrop(ctx, state, timeSec);

  const hoverHandCard =
    state.phase === 'PLAY' && ui.hoverHandIndex !== null
      ? state.player.hand[ui.hoverHandIndex] || null
      : null;

  const previewSeason = hoverHandCard ? hoverHandCard.suit : state.activeSeason;
  const playerBreakdown = computeSideHarvestBreakdown(
    state.player,
    state.keeper.ward,
    previewSeason,
    state.keeper.row.length >= ROW_SLOTS
  );
  const keeperBreakdown = computeSideHarvestBreakdown(
    state.keeper,
    state.player.ward,
    previewSeason,
    state.player.row.length >= ROW_SLOTS
  );

  // Main Playfield Layer
  renderTopBar(ctx, state, ui, registerHitbox);
  renderComboLedger(ctx, state, playerBreakdown, registerHitbox);
  renderOrchardRows(ctx, state, previewSeason);
  renderSeasonWheel(ctx, state, hoverHandCard, timeSec);
  renderArenaSideCallouts(ctx, state, playerBreakdown, keeperBreakdown);
  renderCausalPlayAnnotations(ctx, state);
  renderRightCommandPanel(ctx, state, playerBreakdown, keeperBreakdown, registerHitbox);
  renderHandMarginStats(ctx, state, ui);
  renderPlayerHand(ctx, state, ui.hoverHandIndex, registerHitbox);
  renderFeedbackBanner(ctx, state);

  // Modal Screens & Overlays
  if (state.phase === 'START') {
    renderStartOverlay(ctx, state, ui, timeSec, registerHitbox);
  } else if (state.phase === 'HARVEST') {
    renderHarvestOverlay(ctx, state, registerHitbox);
  } else if (state.phase === 'BOON_DRAFT') {
    renderBoonDraftOverlay(ctx, state, ui.hoverBoonIndex, registerHitbox);
  } else if (state.phase === 'WIN' || state.phase === 'LOSS') {
    renderEndScreenOverlay(ctx, state, ui, registerHitbox);
  }

  if (ui.showHelp) {
    renderHelpOverlay(ctx, registerHitbox);
  } else {
    renderHoverTooltip(ctx, ui);
  }
}
