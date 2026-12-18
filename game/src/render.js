// Master Canvas 2D Scene Renderer for SEASONWHEEL ORCHARD (1280x800).

import {
  PALETTE,
  SUITS,
  SUIT_ORDER,
  COMBO_CATALOG,
  BOON_BY_ID,
  GAME_CONSTANTS,
  CARD_CATALOG,
  BOON_CATALOG,
  ORCHARD_ROUNDS,
} from './card-catalog.js';
import { hash2D } from './rng.js';
import { canPlayHandCard } from './state.js';
import {
  roundRectPath,
  drawOrchardCard,
  drawEmptySlot,
  drawSuitEmblem,
  drawGoldenApple,
  uiFont,
} from './render-cards.js';
import { drawSeasonWheel } from './render-wheel.js';
import {
  CANVAS_W,
  CANVAS_H,
  LAYOUT,
  getRowSlotRect,
  getHandCardRects,
  getBoonChoiceRects,
  drawTopBar,
  drawLeftSidebar,
  drawRightSidebar,
} from './hud.js';

export function renderGame(ctx, state) {
  ctx.save();
  drawOrchardDuskBackdrop(ctx, state);

  if (state.phase === 'start') {
    drawStartScreen(ctx, state);
  } else if (state.phase === 'end') {
    drawEndScreen(ctx, state);
  } else {
    drawPlayBoard(ctx, state);
    if (state.phase === 'harvest') {
      drawHarvestOverlay(ctx, state);
    } else if (state.phase === 'boon_draft') {
      drawBoonDraftOverlay(ctx, state);
    }
  }

  if (state.showHelpOverlay && state.phase !== 'start' && state.phase !== 'end') {
    drawHelpOverlay(ctx);
  }

  ctx.restore();
}

function drawOrchardDuskBackdrop(ctx, state) {
  const activeSuit = SUITS[state.activeSeason] || SUITS.bloom;
  const t = state.simTime || 0;

  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  bg.addColorStop(0, '#180d20');
  bg.addColorStop(0.42, '#24142e');
  bg.addColorStop(0.78, '#2d1836');
  bg.addColorStop(1, '#1a0e22');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const glow = ctx.createRadialGradient(640, 324, 40, 640, 324, 520);
  glow.addColorStop(0, activeSuit.color + '24');
  glow.addColorStop(0.5, activeSuit.color + '0c');
  glow.addColorStop(1, 'rgba(24, 13, 32, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.save();
  ctx.fillStyle = 'rgba(15, 7, 22, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, CANVAS_H);
  ctx.lineTo(0, 560);
  ctx.quadraticCurveTo(280, 495, 580, 548);
  ctx.quadraticCurveTo(920, 600, 1280, 510);
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(216, 166, 75, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 220; x <= 1060; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x + 120, 590);
    ctx.moveTo(x + 120, 60);
    ctx.lineTo(x, 590);
    ctx.stroke();
  }

  for (let i = 0; i < 24; i++) {
    const rx = hash2D(i, 11);
    const ry = hash2D(i, 29);
    const speed = 8 + hash2D(i, 47) * 14;
    const px = ((rx * CANVAS_W + t * speed * 0.65) % (CANVAS_W + 40)) - 20;
    const py = ((ry * CANVAS_H + t * speed * 0.35 + Math.sin(t + i) * 14) % (CANVAS_H + 40)) - 20;
    const rad = 1.6 + hash2D(i, 61) * 2.2;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? activeSuit.light : PALETTE.borderGoldBright;
    ctx.globalAlpha = 0.14 + 0.1 * Math.sin(t * 1.4 + i * 1.7);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlayBoard(ctx, state) {
  drawTopBar(ctx, state);
  drawLeftSidebar(ctx, state);
  drawRightSidebar(ctx, state);

  ctx.save();
  roundRectPath(ctx, 256, 66, 768, 520, 14);
  ctx.fillStyle = 'rgba(20, 11, 28, 0.44)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(216, 166, 75, 0.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  drawRowSidePlaque(ctx, 264, 88, 128, 90, 'THE KEEPER', `${state.keeperRow.length}/4 SLOTS`, state.playerShield > 0 ? `WARD −${state.playerShield}` : 'RIVAL ROW', false);
  drawScoreSeal(
    ctx,
    888,
    88,
    126,
    90,
    'KEEPER',
    state.keeperScore,
    state.keeperComboBonus > 0 ? `Cards ${state.keeperCardSum} + Cmb ${state.keeperComboBonus}` : `Row Harvest`,
    state.keeperScore > state.playerScore,
    false
  );

  for (let i = 0; i < GAME_CONSTANTS.ROW_SLOTS; i++) {
    const rect = getRowSlotRect(false, i);
    const card = state.keeperRow[i];
    if (card) {
      drawOrchardCard(ctx, card, rect, {
        compact: true,
        playable: true,
        owner: 'keeper',
      });
    } else {
      drawEmptySlot(ctx, rect, i + 1, false);
    }
  }

  drawSeasonWheel(
    ctx,
    state,
    LAYOUT.wheelCenter.x,
    LAYOUT.wheelCenter.y,
    LAYOUT.wheelCenter.r,
    { isHero: false }
  );

  drawRowSidePlaque(
    ctx,
    264,
    470,
    128,
    90,
    'YOUR ORCHARD',
    `${state.playerRow.length}/4 SLOTS`,
    state.playerComboBonus > 0 ? `COMBOS +${state.playerComboBonus}` : 'BUILD COMBOS',
    true
  );
  drawScoreSeal(
    ctx,
    888,
    470,
    126,
    90,
    'YOUR SCORE',
    state.playerScore,
    `Cards ${state.playerCardSum} + Bonus ${state.playerComboBonus + state.playerBoonBonus}`,
    state.playerScore >= state.keeperScore,
    true
  );

  for (let i = 0; i < GAME_CONSTANTS.ROW_SLOTS; i++) {
    const rect = getRowSlotRect(true, i);
    const card = state.playerRow[i];
    if (card) {
      const isJustPlayed =
        state.showCausalCallouts &&
        state.lastAction &&
        state.lastAction.actor === 'player' &&
        state.lastAction.slotIndex === i;
      drawOrchardCard(ctx, card, rect, {
        compact: true,
        playable: true,
        highlightTag: isJustPlayed ? '1' : null,
        owner: 'player',
      });
    } else {
      drawEmptySlot(ctx, rect, i + 1, true);
    }
  }

  const handRects = getHandCardRects(state.playerHand.length);
  for (let i = 0; i < state.playerHand.length; i++) {
    const card = state.playerHand[i];
    const rect = handRects[i];
    const playable = canPlayHandCard(state, i);
    const hovered = state.hoveredHandIndex === i;
    drawOrchardCard(ctx, card, rect, {
      compact: false,
      playable,
      hovered,
      dimmed: state.phase === 'player_turn' && !playable,
      hotkey: i + 1,
      owner: 'player',
    });
  }

  ctx.save();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = uiFont(600, 11);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tip =
    state.bannerTimer > 0 && state.bannerText
      ? state.bannerText
      : 'Click a card or press [1–6] to Play  ·  [SPACE] End Turn  ·  [M] Mute  ·  [R] Restart';
  ctx.fillStyle = state.bannerTimer > 0 ? PALETTE.borderGoldBright : PALETTE.textDim;
  ctx.fillText(tip, 640, 787, 740);
  ctx.restore();
}

function drawRowSidePlaque(ctx, x, y, w, h, title, mid, sub, isPlayer) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fillStyle = isPlayer ? 'rgba(38, 23, 52, 0.88)' : 'rgba(30, 17, 40, 0.85)';
  ctx.fill();
  ctx.strokeStyle = isPlayer ? 'rgba(216, 166, 75, 0.55)' : 'rgba(145, 126, 161, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = isPlayer ? PALETTE.borderGoldBright : PALETTE.textSoft;
  ctx.font = uiFont(800, 11);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + w / 2, y + 21);

  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(800, 14);
  ctx.fillText(mid, x + w / 2, y + 46);

  ctx.fillStyle = isPlayer ? PALETTE.upGreenBright : PALETTE.sapCyan;
  ctx.font = uiFont(700, 10.5);
  ctx.fillText(sub, x + w / 2, y + 70);
  ctx.restore();
}

function drawScoreSeal(ctx, x, y, w, h, label, score, breakdown, leading, isPlayer) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fillStyle = leading
    ? isPlayer
      ? 'rgba(22, 62, 46, 0.92)'
      : 'rgba(72, 22, 36, 0.9)'
    : 'rgba(30, 18, 40, 0.88)';
  ctx.fill();
  ctx.strokeStyle = leading
    ? isPlayer
      ? PALETTE.upGreenBright
      : PALETTE.downRedBright
    : PALETTE.borderPlum;
  ctx.lineWidth = leading ? 2 : 1.4;
  ctx.stroke();

  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(800, 10.5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 18);

  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(900, 32);
  ctx.fillText(String(score), x + w / 2, y + 48);

  ctx.fillStyle = leading ? (isPlayer ? PALETTE.upGreenBright : PALETTE.downRedBright) : PALETTE.textDim;
  ctx.font = uiFont(700, 9.5);
  ctx.fillText(breakdown, x + w / 2, y + 76, w - 10);
  ctx.restore();
}

function drawStartScreen(ctx, state) {
  ctx.save();

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A TACTICAL BOTANICAL CARD DUEL', 640, 38);

  ctx.fillStyle = PALETTE.creamPaper;
  ctx.font = uiFont(900, 50, true);
  ctx.fillText('SEASONWHEEL ORCHARD', 640, 82);

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 16);
  ctx.fillText(
    '1. PLAY A SUIT   →   2. TURN THE SEASON WHEEL   →   3. REPRICE EVERY CARD',
    640,
    122
  );

  const wheelY = 304;
  const wheelR = 132;
  drawSeasonWheel(ctx, state, 640, wheelY, wheelR, { isHero: true });

  const lx = 58;
  const ly = 180;
  const lw = 382;
  const lh = 266;
  roundRectPath(ctx, lx, ly, lw, lh, 14);
  ctx.fillStyle = 'rgba(28, 16, 38, 0.9)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderGold;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'left';
  ctx.fillText('ORDER OF PLAY = DECISION', lx + 20, ly + 28);

  const pillars = [
    { n: '1', t: 'Play a Suit', d: 'Spend 0–3 Sap to add a card to your 4-slot orchard row.', c: PALETTE.borderGoldBright },
    { n: '2', t: 'Season Wheel Turns', d: 'The giant dial snaps to your card’s suit immediately.', c: SUITS.bloom.color },
    { n: '3', t: 'Every Card Reprices', d: 'Active suit +2 ▲, opposite suit −1 ▼ across both rows!', c: PALETTE.upGreenBright },
  ];
  let py = ly + 66;
  for (const pl of pillars) {
    ctx.beginPath();
    ctx.arc(lx + 34, py + 12, 14, 0, Math.PI * 2);
    ctx.fillStyle = pl.c;
    ctx.fill();
    ctx.fillStyle = '#180d1f';
    ctx.font = uiFont(900, 14);
    ctx.textAlign = 'center';
    ctx.fillText(pl.n, lx + 34, py + 12.5);

    ctx.fillStyle = '#ffffff';
    ctx.font = uiFont(800, 14);
    ctx.textAlign = 'left';
    ctx.fillText(pl.t, lx + 58, py + 4);

    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(600, 12);
    ctx.fillText(pl.d, lx + 58, py + 23, lw - 72);
    py += 65;
  }

  const rx = 840;
  const ry = 180;
  const rw = 382;
  const rh = 266;
  roundRectPath(ctx, rx, ry, rw, rh, 14);
  ctx.fillStyle = 'rgba(28, 16, 38, 0.9)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderGold;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'left';
  ctx.fillText('INSIDE THE ORCHARD', rx + 20, ry + 28);

  const stats = [
    { val: String(CARD_CATALOG.length), lbl: 'Unique Cards (9 × 4 Suits)' },
    { val: String(ORCHARD_ROUNDS.length), lbl: 'Orchard Rounds vs The Keeper' },
    { val: String(COMBO_CATALOG.length), lbl: 'Named Combos Live-Tracked' },
    { val: String(BOON_CATALOG.length), lbl: 'Draftable Boons (1 of 3)' },
  ];
  let sy = ry + 64;
  for (const st of stats) {
    roundRectPath(ctx, rx + 20, sy - 14, 42, 28, 7);
    ctx.fillStyle = 'rgba(216, 166, 75, 0.18)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.borderGold;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.borderGoldBright;
    ctx.font = uiFont(900, 15);
    ctx.textAlign = 'center';
    ctx.fillText(st.val, rx + 41, sy + 0.5);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = uiFont(700, 13);
    ctx.textAlign = 'left';
    ctx.fillText(st.lbl, rx + 74, sy + 0.5);
    sy += 40;
  }

  const suitY = ry + 232;
  let sx = rx + 26;
  for (const sid of SUIT_ORDER) {
    const s = SUITS[sid];
    drawSuitEmblem(ctx, sid, sx + 10, suitY, 10);
    ctx.fillStyle = s.light;
    ctx.font = uiFont(800, 11);
    ctx.textAlign = 'left';
    ctx.fillText(s.name, sx + 24, suitY + 0.5);
    sx += 88;
  }

  const btn = LAYOUT.btnStartPlay;
  roundRectPath(ctx, btn.x + 2, btn.y + 5, btn.w, btn.h, 14);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.fill();

  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 14);
  const btnGrad = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
  btnGrad.addColorStop(0, '#f4c867');
  btnGrad.addColorStop(1, '#c58020');
  ctx.fillStyle = btnGrad;
  ctx.fill();
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#1b0d05';
  ctx.font = uiFont(900, 20);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BEGIN HARVEST  [ENTER]', btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);

  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(700, 11.5);
  ctx.fillText(
    `OPENING HAND (SEED #${state.seed}) — FIRST TO 3 GOLDEN APPLES WINS`,
    640,
    582
  );

  const previewHand = state.playerHand.slice(0, 5);
  const handRects = getHandCardRects(previewHand.length, 602);
  for (let i = 0; i < previewHand.length; i++) {
    drawOrchardCard(ctx, previewHand[i], handRects[i], {
      compact: false,
      playable: true,
      hotkey: i + 1,
      owner: 'player',
    });
  }

  if (state.bestRecord) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = uiFont(700, 11);
    ctx.textAlign = 'right';
    ctx.fillText(
      `BEST SCORE: ${state.bestRecord.bestScore} · WINS: ${state.bestRecord.wins}`,
      1256,
      26
    );
  }

  ctx.restore();
}

function drawHarvestOverlay(ctx, state) {
  const res = state.roundResults[state.roundResults.length - 1];
  if (!res) return;
  const won = res.winner === 'player';
  const finalSuit = SUITS[res.finalSeason] || SUITS.bloom;

  ctx.save();
  ctx.fillStyle = 'rgba(14, 7, 20, 0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const mw = 620;
  const mh = 510;
  const mx = (CANVAS_W - mw) / 2;
  const my = 148;

  roundRectPath(ctx, mx, my, mw, mh, 18);
  ctx.fillStyle = '#24142e';
  ctx.fill();
  ctx.strokeStyle = won ? PALETTE.appleGold : PALETTE.downRed;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(800, 12);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`ROUND ${res.round} HARVEST · ${res.name.toUpperCase()}`, 640, my + 32);

  ctx.fillStyle = won ? PALETTE.appleShine : PALETTE.downRedBright;
  ctx.font = uiFont(900, 32, true);
  ctx.fillText(won ? 'GOLDEN APPLE HARVESTED!' : 'THE KEEPER CLAIMS THE APPLE', 640, my + 72);

  drawSuitEmblem(ctx, finalSuit.id, 558, my + 114, 12);
  ctx.fillStyle = finalSuit.light;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'left';
  ctx.fillText(`Final Season: ${finalSuit.name} (+2)`, 578, my + 114);

  const drawScoreCard = (x, label, total, cardsSum, comboSum, boonSum, isWinner) => {
    roundRectPath(ctx, x, my + 144, 250, 152, 12);
    ctx.fillStyle = isWinner ? 'rgba(28, 72, 52, 0.85)' : 'rgba(42, 24, 54, 0.85)';
    ctx.fill();
    ctx.strokeStyle = isWinner ? PALETTE.upGreenBright : PALETTE.borderPlum;
    ctx.lineWidth = isWinner ? 2 : 1.4;
    ctx.stroke();

    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(800, 12);
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 125, my + 168);

    ctx.fillStyle = '#ffffff';
    ctx.font = uiFont(900, 44);
    ctx.fillText(String(total), x + 125, my + 218);

    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(700, 11.5);
    ctx.fillText(`Cards ${cardsSum}  ·  Combos +${comboSum}`, x + 125, my + 260);
    if (boonSum > 0) {
      ctx.fillStyle = PALETTE.appleGold;
      ctx.fillText(`Boons +${boonSum}`, x + 125, my + 279);
    }
  };

  drawScoreCard(
    mx + 44,
    'YOUR ORCHARD',
    res.playerScore,
    state.playerCardSum,
    state.playerComboBonus,
    state.playerBoonBonus,
    won
  );
  drawScoreCard(
    mx + mw - 294,
    'THE KEEPER',
    res.keeperScore,
    state.keeperCardSum,
    state.keeperComboBonus,
    0,
    !won
  );

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 12);
  ctx.textAlign = 'center';
  ctx.fillText('COMBOS TRIGGERED THIS ROUND', 640, my + 324);

  const comboText =
    res.combos.length > 0 ? res.combos.join('  ·  ') : 'No combos triggered this round';
  ctx.fillStyle = res.combos.length > 0 ? PALETTE.upGreenBright : PALETTE.textDim;
  ctx.font = uiFont(700, 13);
  ctx.fillText(comboText, 640, my + 348, mw - 60);

  for (let i = 0; i < GAME_CONSTANTS.APPLES_TO_WIN; i++) {
    drawGoldenApple(ctx, 520 + i * 32, my + 392, 12, i < state.playerApples);
    drawGoldenApple(ctx, 700 + i * 32, my + 392, 12, i < state.keeperApples);
  }
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(800, 12);
  ctx.fillText(`${state.playerApples}  —  ${state.keeperApples}`, 640, my + 392);

  const btn = LAYOUT.btnHarvestNext;
  const matchOver =
    state.playerApples >= GAME_CONSTANTS.APPLES_TO_WIN ||
    state.keeperApples >= GAME_CONSTANTS.APPLES_TO_WIN ||
    state.roundIndex + 1 >= GAME_CONSTANTS.MAX_ROUNDS;

  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  const g = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
  g.addColorStop(0, '#f4c867');
  g.addColorStop(1, '#c58020');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#1b0d05';
  ctx.font = uiFont(900, 16);
  ctx.fillText(
    matchOver ? 'VIEW MATCH SUMMARY  [ENTER]' : 'DRAFT ORCHARD BOON  [ENTER]',
    btn.x + btn.w / 2,
    btn.y + btn.h / 2 + 1
  );

  ctx.restore();
}

function drawBoonDraftOverlay(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(14, 7, 20, 0.84)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `PREPARE FOR ROUND ${state.roundIndex + 2} OF ${GAME_CONSTANTS.MAX_ROUNDS}`,
    640,
    132
  );

  ctx.fillStyle = PALETTE.creamPaper;
  ctx.font = uiFont(900, 36, true);
  ctx.fillText('DRAFT AN ORCHARD BOON', 640, 174);

  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(700, 14);
  ctx.fillText('Choose 1 of 3 permanent blessings (Click or press [1], [2], [3])', 640, 212);

  const rects = getBoonChoiceRects();
  for (let i = 0; i < state.boonChoices.length; i++) {
    const boon = state.boonChoices[i];
    const r = rects[i];
    const hovered = state.hoveredBoonIndex === i;

    ctx.save();
    if (hovered) ctx.translate(0, -8);

    roundRectPath(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.fillStyle = hovered ? '#331d45' : '#241430';
    ctx.fill();
    ctx.strokeStyle = hovered ? PALETTE.borderGoldBright : boon.accent;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.stroke();

    roundRectPath(ctx, r.x + 14, r.y + 14, 28, 24, 6);
    ctx.fillStyle = boon.accent;
    ctx.fill();
    ctx.fillStyle = '#180d1f';
    ctx.font = uiFont(900, 13);
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), r.x + 28, r.y + 26.5);

    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + 104, 42, 0, Math.PI * 2);
    ctx.fillStyle = boon.accent + '28';
    ctx.fill();
    ctx.strokeStyle = boon.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    drawBoonEmblem(ctx, boon.icon, r.x + r.w / 2, r.y + 104, 26, boon.accent);

    ctx.fillStyle = PALETTE.creamPaper;
    ctx.font = uiFont(900, 20, true);
    ctx.textAlign = 'center';
    ctx.fillText(boon.name, r.x + r.w / 2, r.y + 174);

    roundRectPath(ctx, r.x + 22, r.y + 194, r.w - 44, 26, 8);
    ctx.fillStyle = boon.accent + '25';
    ctx.fill();
    ctx.fillStyle = boon.accent;
    ctx.font = uiFont(800, 12);
    ctx.fillText(boon.short.toUpperCase(), r.x + r.w / 2, r.y + 207.5);

    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(600, 13);
    drawWrappedText(ctx, boon.desc, r.x + r.w / 2, r.y + 246, r.w - 38, 19);

    ctx.restore();
  }

  ctx.restore();
}

function drawBoonEmblem(ctx, icon, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (icon === 'wheel') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
      ctx.stroke();
    }
  } else if (icon === 'sap') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.bezierCurveTo(r * 0.7, 0, r * 0.65, r * 0.85, 0, r * 0.85);
    ctx.bezierCurveTo(-r * 0.65, r * 0.85, -r * 0.7, 0, 0, -r * 0.85);
    ctx.fill();
  } else if (icon === 'press' || icon === 'graft') {
    drawGoldenApple(ctx, 0, 0, r * 0.78, true);
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.quadraticCurveTo(r * 0.75, 0, 0, r * 0.85);
    ctx.quadraticCurveTo(-r * 0.75, 0, 0, -r * 0.85);
    ctx.fillStyle = color + '44';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.65);
    ctx.lineTo(0, r * 0.65);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWrappedText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, cx, currY);
      line = w;
      currY += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, cx, currY);
}

function drawEndScreen(ctx, state) {
  const won = state.playerApples >= state.keeperApples;

  ctx.save();
  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SEASONWHEEL ORCHARD  ·  MATCH COMPLETE  ·  SEED #${state.seed}`, 640, 42);

  ctx.fillStyle = won ? PALETTE.appleShine : PALETTE.downRedBright;
  ctx.font = uiFont(900, 46, true);
  ctx.fillText(won ? 'ORCHARD CROWN CLAIMED!' : 'THE KEEPER HOLDS THE GROVE', 640, 88);

  const stripX = 330;
  const stripY = 128;
  const stripW = 620;
  const stripH = 84;
  roundRectPath(ctx, stripX, stripY, stripW, stripH, 14);
  ctx.fillStyle = 'rgba(32, 19, 44, 0.92)';
  ctx.fill();
  ctx.strokeStyle = won ? PALETTE.appleGold : PALETTE.downRed;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.upGreenBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'left';
  ctx.fillText('YOU', stripX + 26, stripY + 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(900, 22);
  ctx.fillText(`${state.totalPlayerMatchScore} pts`, stripX + 26, stripY + 56);

  for (let i = 0; i < GAME_CONSTANTS.APPLES_TO_WIN; i++) {
    drawGoldenApple(ctx, stripX + 162 + i * 38, stripY + 42, 15, i < state.playerApples);
    drawGoldenApple(ctx, stripX + stripW - 238 + i * 38, stripY + 42, 15, i < state.keeperApples);
  }

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(900, 26);
  ctx.textAlign = 'center';
  ctx.fillText(`${state.playerApples} — ${state.keeperApples}`, 640, stripY + 42);

  ctx.fillStyle = PALETTE.downRedBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'right';
  ctx.fillText('KEEPER', stripX + stripW - 26, stripY + 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(900, 22);
  ctx.fillText(`${state.totalKeeperMatchScore} pts`, stripX + stripW - 26, stripY + 56);

  const lx = 70;
  const ly = 236;
  const lw = 580;
  const lh = 442;
  roundRectPath(ctx, lx, ly, lw, lh, 14);
  ctx.fillStyle = 'rgba(28, 16, 38, 0.92)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderPlum;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'left';
  ctx.fillText('ROUND-BY-ROUND HARVEST LEDGER', lx + 22, ly + 28);

  const thY = ly + 62;
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = uiFont(800, 11);
  ctx.fillText('ROUND', lx + 22, thY);
  ctx.fillText('FINAL SEASON', lx + 222, thY);
  ctx.textAlign = 'center';
  ctx.fillText('YOU', lx + 382, thY);
  ctx.fillText('KEEPER', lx + 452, thY);
  ctx.textAlign = 'right';
  ctx.fillText('APPLE', lx + lw - 22, thY);

  let ry = ly + 84;
  for (let idx = 0; idx < GAME_CONSTANTS.MAX_ROUNDS; idx++) {
    const r = state.roundResults[idx];
    const rowH = 62;
    roundRectPath(ctx, lx + 14, ry, lw - 28, rowH, 9);
    ctx.fillStyle = r
      ? r.winner === 'player'
        ? 'rgba(25, 62, 46, 0.55)'
        : 'rgba(68, 24, 38, 0.5)'
      : 'rgba(20, 12, 28, 0.45)';
    ctx.fill();
    ctx.strokeStyle = r ? 'rgba(216, 166, 75, 0.22)' : 'rgba(77, 50, 96, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (r) {
      const fSuit = SUITS[r.finalSeason] || SUITS.bloom;
      ctx.fillStyle = '#ffffff';
      ctx.font = uiFont(800, 13);
      ctx.textAlign = 'left';
      ctx.fillText(`R${r.round} · ${r.name}`, lx + 26, ry + 22);

      ctx.fillStyle = PALETTE.textSoft;
      ctx.font = uiFont(600, 10.5);
      const cStr = r.combos.length > 0 ? r.combos.join(', ') : 'No combo';
      ctx.fillText(cStr, lx + 26, ry + 43, 185);

      drawSuitEmblem(ctx, fSuit.id, lx + 236, ry + 31, 11);
      ctx.fillStyle = fSuit.light;
      ctx.font = uiFont(800, 12);
      ctx.fillText(fSuit.name, lx + 254, ry + 31);

      ctx.fillStyle = r.winner === 'player' ? PALETTE.upGreenBright : '#ffffff';
      ctx.font = uiFont(900, 18);
      ctx.textAlign = 'center';
      ctx.fillText(String(r.playerScore), lx + 382, ry + 31);

      ctx.fillStyle = r.winner === 'keeper' ? PALETTE.downRedBright : PALETTE.textSoft;
      ctx.fillText(String(r.keeperScore), lx + 452, ry + 31);

      ctx.fillStyle = r.winner === 'player' ? PALETTE.appleGold : PALETTE.downRedBright;
      ctx.font = uiFont(800, 11.5);
      ctx.textAlign = 'right';
      ctx.fillText(r.winner === 'player' ? '★ YOU' : 'KEEPER', lx + lw - 26, ry + 31);
    } else {
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = uiFont(700, 12);
      ctx.textAlign = 'left';
      ctx.fillText(`R${idx + 1} · Match decided early`, lx + 26, ry + 31);
    }
    ry += rowH + 8;
  }

  const rx = 674;
  const rY = 236;
  const rw = 536;
  const rh = 442;
  roundRectPath(ctx, rx, rY, rw, rh, 14);
  ctx.fillStyle = 'rgba(28, 16, 38, 0.92)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderPlum;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 13);
  ctx.textAlign = 'left';
  ctx.fillText(
    `ORCHARD COMBOS ACHIEVED (${state.matchCombosAchieved.length}/${COMBO_CATALOG.length})`,
    rx + 22,
    rY + 28
  );

  const hitSet = new Set(state.matchCombosAchieved);
  const colW = (rw - 56) / 2;
  for (let i = 0; i < COMBO_CATALOG.length; i++) {
    const c = COMBO_CATALOG[i];
    const hit = hitSet.has(c.id);
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = rx + 20 + col * (colW + 16);
    const cy = rY + 52 + row * 42;

    roundRectPath(ctx, cx, cy, colW, 34, 8);
    ctx.fillStyle = hit ? 'rgba(26, 72, 52, 0.85)' : 'rgba(20, 12, 28, 0.65)';
    ctx.fill();
    ctx.strokeStyle = hit ? PALETTE.upGreenBright : 'rgba(77, 50, 96, 0.45)';
    ctx.lineWidth = hit ? 1.5 : 1;
    ctx.stroke();

    ctx.fillStyle = hit ? '#ffffff' : PALETTE.textDim;
    ctx.font = uiFont(hit ? '800' : '600', 12);
    ctx.textAlign = 'left';
    ctx.fillText(hit ? `✓ ${c.name}` : c.name, cx + 10, cy + 17.5, colW - 52);

    ctx.fillStyle = hit ? PALETTE.upGreenBright : PALETTE.textDim;
    ctx.font = uiFont(800, 11);
    ctx.textAlign = 'right';
    ctx.fillText(`+${c.bonus}`, cx + colW - 10, cy + 17.5);
  }

  const boonY = rY + 322;
  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(800, 12);
  ctx.textAlign = 'left';
  ctx.fillText('BOONS DRAFTED', rx + 22, boonY);

  if (state.boons.length === 0) {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = uiFont(600, 12);
    ctx.fillText('None drafted', rx + 22, boonY + 26);
  } else {
    let bx = rx + 20;
    for (const bid of state.boons) {
      const b = BOON_BY_ID[bid];
      if (!b) continue;
      const bw = 158;
      roundRectPath(ctx, bx, boonY + 14, bw, 46, 8);
      ctx.fillStyle = 'rgba(46, 28, 61, 0.88)';
      ctx.fill();
      ctx.strokeStyle = b.accent;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = b.accent;
      ctx.font = uiFont(800, 11.5);
      ctx.fillText(b.name, bx + 10, boonY + 30);
      ctx.fillStyle = PALETTE.textSoft;
      ctx.font = uiFont(600, 10);
      ctx.fillText(b.short, bx + 10, boonY + 47, bw - 18);
      bx += bw + 10;
    }
  }

  if (state.bestRecord) {
    ctx.fillStyle = PALETTE.textSoft;
    ctx.font = uiFont(700, 11.5);
    ctx.textAlign = 'left';
    ctx.fillText(
      `SAVED BEST: ${state.bestRecord.bestScore} Match Pts  ·  ${state.bestRecord.wins} Wins  ·  Best Round ${state.bestRecord.bestRoundScore}`,
      rx + 22,
      rY + rh - 22
    );
  }

  drawEndActionButton(ctx, LAYOUT.btnPlayAgain, 'PLAY AGAIN  [ENTER]', true);
  drawEndActionButton(ctx, LAYOUT.btnNewSeed, 'NEW SEED  [N]', false);

  ctx.restore();
}

function drawEndActionButton(ctx, rect, label, primary) {
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  if (primary) {
    const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    g.addColorStop(0, '#f4c867');
    g.addColorStop(1, '#c58020');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#1b0d05';
  } else {
    ctx.fillStyle = 'rgba(46, 28, 61, 0.94)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.borderGold;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = PALETTE.creamPaper;
  }
  ctx.font = uiFont(900, 15);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

function drawHelpOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 6, 18, 0.8)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const w = 640;
  const h = 420;
  const x = (CANVAS_W - w) / 2;
  const y = (CANVAS_H - h) / 2;

  roundRectPath(ctx, x, y, w, h, 16);
  ctx.fillStyle = '#24142e';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderGoldBright;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.font = uiFont(900, 22, true);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEASONWHEEL ORCHARD — QUICK GUIDE', 640, y + 40);

  const lines = [
    '1. PLAY A SUIT: Spend Sap (3 per turn) to play a card into your 4-slot orchard row.',
    '2. WHEEL TURNS: The Giant Season Wheel rotates immediately to that card’s suit.',
    '3. EVERY CARD REPRICES: Active Suit gets +2 ▲; Opposite Suit (Bloom↔Rain, Sun↔Frost) gets −1 ▼.',
    '4. WATCH THE KEEPER: The Keeper’s next play & projected wheel shift are always visible on the left.',
    '5. HARVEST & COMBOS: When both 4-card rows fill, final repriced values + 12 Orchard Combos decide the Golden Apple.',
    '6. DRAFT BOONS: Between rounds pick 1 of 3 Boons. First to 3 Golden Apples (over 5 rounds) wins!',
    'CONTROLS: Click cards or press [1–6] · [SPACE] End Turn (locked until you play 1 card, unless nothing is playable) · [M] Mute · [R] Restart · Click anywhere to close.',
  ];

  ctx.textAlign = 'left';
  ctx.font = uiFont(600, 13.5);
  let ly = y + 92;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillStyle = i === lines.length - 1 ? PALETTE.borderGoldBright : PALETTE.textLight;
    drawWrappedText(ctx, lines[i], x + 36, ly, w - 72, 19);
    ly += 44;
  }

  ctx.restore();
}
