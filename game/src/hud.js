// HUD Renderer & Shared Interactive Layout Geometry (1280x800 logical canvas).

import {
  PALETTE,
  SUITS,
  COMBO_CATALOG,
  BOON_BY_ID,
  GAME_CONSTANTS,
  oppositeSuit,
} from './card-catalog.js';
import {
  roundRectPath,
  drawSuitEmblem,
  drawGoldenApple,
  uiFont,
} from './render-cards.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const LAYOUT = Object.freeze({
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  btnMute: { x: 1122, y: 12, w: 42, h: 32 },
  btnHelp: { x: 1170, y: 12, w: 42, h: 32 },
  btnRestart: { x: 1218, y: 12, w: 46, h: 32 },

  intentPanel: { x: 16, y: 68, w: 228, h: 266 },
  rulePanel: { x: 16, y: 346, w: 228, h: 174 },
  boonsPanel: { x: 16, y: 532, w: 228, h: 252 },

  comboPanel: { x: 1036, y: 68, w: 228, h: 644 },
  btnEndTurn: { x: 1036, y: 722, w: 228, h: 62 },

  wheelCenter: { x: 640, y: 324, r: 108 },
  keeperRowY: 72,
  playerRowY: 454,
  rowCardW: 108,
  rowCardH: 122,
  rowGap: 14,
  rowStartX: 403,

  handY: 602,
  handCardW: 122,
  handCardH: 168,
  handGap: 14,

  btnStartPlay: { x: 480, y: 500, w: 320, h: 58 },

  btnHarvestNext: { x: 480, y: 620, w: 320, h: 54 },
  btnPlayAgain: { x: 420, y: 710, w: 210, h: 52 },
  btnNewSeed: { x: 650, y: 710, w: 210, h: 52 },
});

export function getRowSlotRect(isPlayer, slotIndex) {
  return {
    x: LAYOUT.rowStartX + slotIndex * (LAYOUT.rowCardW + LAYOUT.rowGap),
    y: isPlayer ? LAYOUT.playerRowY : LAYOUT.keeperRowY,
    w: LAYOUT.rowCardW,
    h: LAYOUT.rowCardH,
  };
}

export function getHandCardRects(handCount, customY = LAYOUT.handY) {
  if (handCount <= 0) return [];
  const gap = handCount > 5 ? 8 : LAYOUT.handGap;
  const cardW = handCount > 5 ? 114 : LAYOUT.handCardW;
  const totalW = handCount * cardW + (handCount - 1) * gap;
  const startX = Math.round(640 - totalW / 2);
  const rects = [];
  for (let i = 0; i < handCount; i++) {
    rects.push({
      x: startX + i * (cardW + gap),
      y: customY,
      w: cardW,
      h: LAYOUT.handCardH,
    });
  }
  return rects;
}

export function getBoonChoiceRects() {
  const cardW = 248;
  const cardH = 310;
  const gap = 28;
  const totalW = 3 * cardW + 2 * gap;
  const startX = Math.round(640 - totalW / 2);
  const y = 244;
  return [0, 1, 2].map((i) => ({
    x: startX + i * (cardW + gap),
    y,
    w: cardW,
    h: cardH,
  }));
}

export function drawTopBar(ctx, state) {
  const bar = LAYOUT.topBar;
  ctx.save();

  const grad = ctx.createLinearGradient(0, 0, 0, bar.h);
  grad.addColorStop(0, '#271633');
  grad.addColorStop(1, '#1a0f23');
  ctx.fillStyle = grad;
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);

  ctx.strokeStyle = PALETTE.borderGold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, bar.h - 0.5);
  ctx.lineTo(bar.w, bar.h - 0.5);
  ctx.stroke();

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(900, 16);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEASONWHEEL ORCHARD', 18, 20);

  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(700, 11.5);
  ctx.fillText(
    `ROUND ${state.roundInfo.round}/${GAME_CONSTANTS.MAX_ROUNDS} · ${state.roundInfo.name.toUpperCase()}  ·  SEED #${state.seed}`,
    18,
    40
  );

  const sbX = 438;
  const sbY = 8;
  const sbW = 384;
  const sbH = 40;
  roundRectPath(ctx, sbX, sbY, sbW, sbH, 10);
  ctx.fillStyle = 'rgba(15, 8, 22, 0.72)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderPlum;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.upGreenBright;
  ctx.font = uiFont(800, 11);
  ctx.textAlign = 'left';
  ctx.fillText('YOU', sbX + 14, sbY + 20);

  for (let i = 0; i < GAME_CONSTANTS.APPLES_TO_WIN; i++) {
    drawGoldenApple(ctx, sbX + 64 + i * 28, sbY + 20, 10, i < state.playerApples);
  }

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 10);
  ctx.textAlign = 'center';
  ctx.fillText('FIRST TO 3', sbX + sbW / 2, sbY + 14);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = uiFont(700, 9.5);
  ctx.fillText('GOLDEN APPLES', sbX + sbW / 2, sbY + 28);

  for (let i = 0; i < GAME_CONSTANTS.APPLES_TO_WIN; i++) {
    drawGoldenApple(ctx, sbX + sbW - 122 + i * 28, sbY + 20, 10, i < state.keeperApples);
  }

  ctx.fillStyle = PALETTE.downRedBright;
  ctx.font = uiFont(800, 11);
  ctx.textAlign = 'right';
  ctx.fillText('KEEPER', sbX + sbW - 14, sbY + 20);

  const sapBoxX = 842;
  const sapBoxY = 9;
  const sapBoxW = 166;
  const sapBoxH = 38;
  roundRectPath(ctx, sapBoxX, sapBoxY, sapBoxW, sapBoxH, 9);
  ctx.fillStyle = 'rgba(16, 36, 42, 0.8)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.sapCyan;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = PALETTE.sapCyan;
  ctx.font = uiFont(800, 11);
  ctx.textAlign = 'left';
  ctx.fillText('SAP', sapBoxX + 12, sapBoxY + 19);

  const maxDots = Math.max(state.maxSap, state.sap);
  for (let i = 0; i < maxDots; i++) {
    const filled = i < state.sap;
    const dx = sapBoxX + 56 + i * 20;
    const dy = sapBoxY + 19;
    ctx.beginPath();
    ctx.arc(dx, dy, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = filled ? PALETTE.sapCyan : 'rgba(82, 209, 198, 0.16)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.sapCyan;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(800, 12);
  ctx.textAlign = 'right';
  ctx.fillText(`${state.sap}/${state.maxSap}`, sapBoxX + sapBoxW - 10, sapBoxY + 19);

  const dkX = 1018;
  roundRectPath(ctx, dkX, 9, 94, 38, 9);
  ctx.fillStyle = 'rgba(38, 23, 49, 0.9)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderPlum;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(700, 10.5);
  ctx.textAlign = 'center';
  ctx.fillText(`DECK ${state.playerDeck.length}`, dkX + 47, 20);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = uiFont(700, 10);
  ctx.fillText(`DISC ${state.playerDiscard.length}`, dkX + 47, 36);

  drawIconButton(ctx, LAYOUT.btnMute, state.muted ? 'OFF' : 'SFX', !state.muted);
  drawIconButton(ctx, LAYOUT.btnHelp, '?', state.showHelpOverlay);
  drawIconButton(ctx, LAYOUT.btnRestart, 'NEW', false);

  ctx.restore();
}

function drawIconButton(ctx, rect, label, active) {
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 7);
  ctx.fillStyle = active ? 'rgba(216, 166, 75, 0.24)' : 'rgba(42, 25, 56, 0.9)';
  ctx.fill();
  ctx.strokeStyle = active ? PALETTE.borderGoldBright : PALETTE.borderPlum;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.fillStyle = active ? PALETTE.borderGoldBright : PALETTE.textLight;
  ctx.font = uiFont(800, 11);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
}

export function drawLeftSidebar(ctx, state) {
  drawKeeperIntentPanel(ctx, state);
  drawCausalLegendPanel(ctx, state);
  drawBoonsPanel(ctx, state);
}

function drawPanelFrame(ctx, rect, title, badgeText = '', badgeColor = PALETTE.borderGoldBright) {
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = 'rgba(30, 18, 40, 0.9)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderPlum;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, rect.x, rect.y, rect.w, 30, 12);
  ctx.fillStyle = 'rgba(54, 32, 70, 0.72)';
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(216, 166, 75, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(rect.x + 8, rect.y + 30);
  ctx.lineTo(rect.x + rect.w - 8, rect.y + 30);
  ctx.stroke();

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 11);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, rect.x + 12, rect.y + 15.5);

  if (badgeText) {
    ctx.fillStyle = badgeColor;
    ctx.font = uiFont(800, 10.5);
    ctx.textAlign = 'right';
    ctx.fillText(badgeText, rect.x + rect.w - 12, rect.y + 15.5);
  }
}

function drawKeeperIntentPanel(ctx, state) {
  const p = LAYOUT.intentPanel;
  const intent = state.keeperIntent;
  const peekActive = state.peekCharges > 0 || state.boons.includes('orchard_spyglass');

  ctx.save();
  drawPanelFrame(
    ctx,
    p,
    'KEEPER INTENT',
    peekActive ? 'PEEK ON' : 'VISIBLE',
    peekActive ? PALETTE.sapCyan : PALETTE.downRedBright
  );

  if (!intent || !intent.nextCard) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = uiFont(700, 12);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Keeper row is full.', p.x + p.w / 2, p.y + p.h / 2 - 8);
    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(600, 11);
    ctx.fillText('Fill your row to Harvest!', p.x + p.w / 2, p.y + p.h / 2 + 14);
    ctx.restore();
    return;
  }

  const card = intent.nextCard;
  const suit = SUITS[card.suit];
  const oppToTarget = SUITS[oppositeSuit(card.suit)];

  const cx = p.x + 14;
  const cy = p.y + 42;
  const cw = p.w - 28;
  const ch = 112;

  roundRectPath(ctx, cx, cy, cw, ch, 10);
  ctx.fillStyle = PALETTE.creamPaper;
  ctx.fill();
  ctx.strokeStyle = suit.color;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, cx + 1, cy + 1, cw - 2, 24, 9);
  ctx.fillStyle = suit.color;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(800, 10.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`NEXT: ${suit.name.toUpperCase()}`, cx + 10, cy + 13);

  ctx.textAlign = 'right';
  ctx.fillText(`COST ${card.cost}`, cx + cw - 10, cy + 13);

  drawSuitEmblem(ctx, card.suit, cx + 32, cy + 62, 20, card.art);

  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'left';
  ctx.fillText(card.name, cx + 60, cy + 48, cw - 68);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = uiFont(700, 11);
  ctx.fillText(`Base ${card.baseValue} →`, cx + 56, cy + 70);

  const bx = cx + 124;
  const by = cy + 70;
  roundRectPath(ctx, bx, by - 11, 56, 22, 6);
  ctx.fillStyle = PALETTE.upGreenBg;
  ctx.fill();
  ctx.strokeStyle = PALETTE.upGreen;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.upGreenBright;
  ctx.font = uiFont(900, 11.5);
  ctx.textAlign = 'center';
  ctx.fillText(`${intent.projectedCardValue} (+2)`, bx + 28, by + 0.5);

  ctx.fillStyle = '#573d66';
  ctx.font = uiFont(700, 10.5);
  ctx.textAlign = 'left';
  ctx.fillText(`Turns wheel → ${suit.name}`, cx + 60, cy + 95);

  const fx = p.x + 14;
  const fy = cy + ch + 10;
  const fw = p.w - 28;
  const fh = peekActive && intent.secondCard ? 58 : 88;

  roundRectPath(ctx, fx, fy, fw, fh, 8);
  ctx.fillStyle = 'rgba(18, 10, 26, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 82, 104, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(700, 11);
  ctx.textAlign = 'left';
  // projectedRowTotal already has the player's Ward subtracted (ai.js),
  // so name the Ward here when it is shaping the number.
  const projectedLabel =
    intent.wardApplied > 0
      ? `Projected (Ward −${intent.wardApplied}):`
      : 'Projected Keeper Score:';
  ctx.fillText(projectedLabel, fx + 10, fy + 18);

  ctx.fillStyle = PALETTE.downRedBright;
  ctx.font = uiFont(900, 13);
  ctx.textAlign = 'right';
  ctx.fillText(`${intent.projectedRowTotal} pts`, fx + fw - 10, fy + 18);

  ctx.fillStyle = intent.hurtPlayerCount > 0 ? PALETTE.downRedBright : PALETTE.textDim;
  ctx.font = uiFont(700, 10.5);
  ctx.textAlign = 'left';
  const warnText =
    intent.hurtPlayerCount > 0
      ? `⚠ Cuts ${intent.hurtPlayerCount} ${oppToTarget.name} card(s) by −1`
      : `Boosts ${intent.boostKeeperCount} Keeper ${suit.name} card(s)`;
  ctx.fillText(warnText, fx + 10, fy + 40, fw - 20);

  if (!peekActive || !intent.secondCard) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = uiFont(600, 10);
    ctx.fillText('Tip: Counter-shift after Keeper', fx + 10, fy + 64, fw - 20);
  } else {
    const s2 = intent.secondCard;
    const s2Suit = SUITS[s2.suit];
    const sy = fy + fh + 6;
    roundRectPath(ctx, fx, sy, fw, 26, 7);
    ctx.fillStyle = 'rgba(82, 209, 198, 0.14)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.sapCyan;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.sapCyan;
    ctx.font = uiFont(800, 10);
    ctx.textAlign = 'left';
    ctx.fillText(`THEN: ${s2.name}`, fx + 8, sy + 13.5, fw - 66);
    ctx.fillStyle = s2Suit.light;
    ctx.textAlign = 'right';
    ctx.fillText(`${s2Suit.name} (${s2.baseValue})`, fx + fw - 8, sy + 13.5);
  }

  ctx.restore();
}

function drawCausalLegendPanel(ctx, state) {
  const p = LAYOUT.rulePanel;
  ctx.save();
  drawPanelFrame(ctx, p, 'HOW THE WHEEL WORKS', '1→2→3', PALETTE.borderGoldBright);

  const steps = [
    { n: '1', title: 'PLAY A SUIT', desc: 'Spend Sap to place a card.', color: PALETTE.borderGoldBright },
    { n: '2', title: 'WHEEL TURNS', desc: 'Season shifts to that suit.', color: SUITS[state.activeSeason].color },
    { n: '3', title: 'ALL REPRICE', desc: 'Active +2 ▲ · Opposite −1 ▼', color: PALETTE.upGreenBright },
  ];

  let y = p.y + 42;
  for (const st of steps) {
    ctx.beginPath();
    ctx.arc(p.x + 24, y + 14, 11, 0, Math.PI * 2);
    ctx.fillStyle = st.color;
    ctx.fill();
    ctx.fillStyle = '#190f1f';
    ctx.font = uiFont(900, 12);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.n, p.x + 24, y + 14.5);

    ctx.fillStyle = st.color;
    ctx.font = uiFont(800, 11);
    ctx.textAlign = 'left';
    ctx.fillText(st.title, p.x + 42, y + 8);

    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(600, 10.5);
    ctx.fillText(st.desc, p.x + 42, y + 23);

    y += 43;
  }

  ctx.restore();
}

function drawBoonsPanel(ctx, state) {
  const p = LAYOUT.boonsPanel;
  ctx.save();
  drawPanelFrame(ctx, p, 'ORCHARD BOONS', `${state.boons.length}/4`, PALETTE.appleGold);

  if (state.boons.length === 0) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = uiFont(700, 11.5);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No Boons drafted yet.', p.x + p.w / 2, p.y + 106);
    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(600, 10.5);
    ctx.fillText('Choose 1 of 3 Boons', p.x + p.w / 2, p.y + 130);
    ctx.fillText('after each Round Harvest.', p.x + p.w / 2, p.y + 146);

    if (state.playerShield > 0) {
      roundRectPath(ctx, p.x + 14, p.y + p.h - 46, p.w - 28, 32, 8);
      ctx.fillStyle = 'rgba(82, 209, 198, 0.16)';
      ctx.fill();
      ctx.strokeStyle = PALETTE.sapCyan;
      ctx.stroke();
      ctx.fillStyle = PALETTE.sapCyan;
      ctx.font = uiFont(800, 11);
      ctx.fillText(`ACTIVE WARD: −${state.playerShield} Keeper`, p.x + p.w / 2, p.y + p.h - 30);
    }
    ctx.restore();
    return;
  }

  let y = p.y + 40;
  for (const boonId of state.boons) {
    const b = BOON_BY_ID[boonId];
    if (!b) continue;
    roundRectPath(ctx, p.x + 10, y, p.w - 20, 44, 8);
    ctx.fillStyle = 'rgba(46, 28, 61, 0.85)';
    ctx.fill();
    ctx.strokeStyle = b.accent;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = b.accent;
    ctx.font = uiFont(800, 11.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.name, p.x + 20, y + 14);

    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(600, 10);
    ctx.fillText(b.short, p.x + 20, y + 31, p.w - 38);

    y += 50;
  }

  if (state.playerShield > 0 && y < p.y + p.h - 28) {
    roundRectPath(ctx, p.x + 10, p.y + p.h - 34, p.w - 20, 24, 6);
    ctx.fillStyle = 'rgba(82, 209, 198, 0.16)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.sapCyan;
    ctx.stroke();
    ctx.fillStyle = PALETTE.sapCyan;
    ctx.font = uiFont(800, 10.5);
    ctx.textAlign = 'center';
    ctx.fillText(`WARD ACTIVE: −${state.playerShield} Keeper`, p.x + p.w / 2, p.y + p.h - 22);
  }

  ctx.restore();
}

export function drawRightSidebar(ctx, state) {
  const p = LAYOUT.comboPanel;
  const achievedIds = new Set(state.playerCombos.map((c) => c.id));
  const ctxObj = {
    row: state.playerRow,
    activeSeason: state.activeSeason,
    ownWheelHistory: state.playerWheelHistory,
  };

  ctx.save();
  drawPanelFrame(
    ctx,
    p,
    '12 ORCHARD COMBOS',
    state.playerComboBonus > 0 ? `+${state.playerComboBonus} PTS` : `${achievedIds.size}/12`,
    state.playerComboBonus > 0 ? PALETTE.upGreenBright : PALETTE.textSoft
  );

  const startY = p.y + 38;
  const itemH = 47;
  const itemGap = 3;

  for (let i = 0; i < COMBO_CATALOG.length; i++) {
    const combo = COMBO_CATALOG[i];
    const isHit = achievedIds.has(combo.id);
    const iy = startY + i * (itemH + itemGap);

    roundRectPath(ctx, p.x + 8, iy, p.w - 16, itemH, 7);
    if (isHit) {
      ctx.fillStyle = 'rgba(26, 72, 52, 0.92)';
      ctx.fill();
      ctx.strokeStyle = PALETTE.upGreenBright;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(22, 13, 30, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(77, 50, 96, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.fillStyle = isHit ? '#ffffff' : PALETTE.textSoft;
    ctx.font = uiFont(isHit ? '800' : '700', 11.5);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(isHit ? `✓ ${combo.name}` : combo.name, p.x + 16, iy + 15, p.w - 78);

    const bPillW = 36;
    roundRectPath(ctx, p.x + p.w - bPillW - 14, iy + 6, bPillW, 18, 5);
    ctx.fillStyle = isHit ? PALETTE.upGreen : 'rgba(216, 166, 75, 0.16)';
    ctx.fill();
    ctx.fillStyle = isHit ? '#0f281c' : PALETTE.borderGoldBright;
    ctx.font = uiFont(800, 10.5);
    ctx.textAlign = 'center';
    ctx.fillText(`+${combo.bonus}`, p.x + p.w - bPillW / 2 - 14, iy + 15.5);

    ctx.fillStyle = isHit ? PALETTE.upGreenBright : PALETTE.textDim;
    ctx.font = uiFont(600, 10);
    ctx.textAlign = 'left';
    ctx.fillText(combo.shortRule, p.x + 16, iy + 34, p.w - 72);

    const prog = isHit ? 'ACTIVE' : combo.progress(ctxObj);
    ctx.fillStyle = isHit ? PALETTE.appleShine : PALETTE.textDim;
    ctx.font = uiFont(700, 9.5);
    ctx.textAlign = 'right';
    ctx.fillText(prog, p.x + p.w - 15, iy + 34);
  }

  const btn = LAYOUT.btnEndTurn;
  const isPlayerTurn = state.phase === 'player_turn';
  const isKeeperTurn = state.phase === 'keeper_delay';

  const playableCount =
    state.playerRow.length >= GAME_CONSTANTS.ROW_SLOTS
      ? 0
      : state.playerHand.filter((c) => c.cost <= state.sap).length;
  const passLocked =
    isPlayerTurn && state.cardsPlayedThisTurn === 0 && playableCount > 0;

  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 11);
  if (isPlayerTurn) {
    if (passLocked) {
      ctx.fillStyle = 'rgba(73, 52, 86, 0.92)';
      ctx.fill();
      ctx.strokeStyle = PALETTE.borderPlum;
    } else {
      const g = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
      g.addColorStop(0, '#d89b3c');
      g.addColorStop(1, '#9e6718');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = PALETTE.borderGoldBright;
    }
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = passLocked ? PALETTE.textSoft : '#1b0f05';
    ctx.font = uiFont(900, 15);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      passLocked ? 'PLAY A CARD FIRST' : 'END TURN  [SPACE]',
      btn.x + btn.w / 2,
      btn.y + 24
    );

    const hintText = passLocked
      ? 'End Turn locked — play 1 card'
      : playableCount > 0
        ? `${playableCount} playable ${playableCount === 1 ? 'card' : 'cards'} remain`
        : 'No playable cards — pass allowed';

    ctx.fillStyle = passLocked ? PALETTE.textDim : '#331d07';
    ctx.font = uiFont(700, 11);
    ctx.fillText(hintText, btn.x + btn.w / 2, btn.y + 44);
  } else {
    ctx.fillStyle = 'rgba(49, 29, 62, 0.85)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.borderPlum;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(800, 14);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isKeeperTurn ? 'KEEPER PLAYING...' : 'HARVESTING...',
      btn.x + btn.w / 2,
      btn.y + btn.h / 2
    );
  }

  ctx.restore();
}
