/**
 * HUD Panels, Combo Ledger, Keeper Intent Projection, Sap/End Turn Controls,
 * and Screen Overlays (Title, Harvest, Boon Draft, Win, Loss, Help).
 */

import {
  BOON_BY_ID,
  OPPOSITE_SUIT,
  PALETTE,
  SUIT_META,
} from './card-catalog.js';
import {
  MAX_ROUNDS,
  ROW_SLOTS,
  TARGET_APPLES,
  canEndTurn,
  computeSideHarvestBreakdown,
  getMatchTotalScore,
  getPlayableHandIndices,
} from './state.js';
import { getPeekPreviewCards } from './ai.js';
import {
  drawAppleIcon,
  drawSapDrop,
  drawSuitGlyph,
  roundRectPath,
} from './render-icons.js';
import { renderKeeperIntentCard } from './render-cards.js';
import { renderSeasonWheel } from './render-wheel.js';

function drawPanel(ctx, x, y, w, h, border = PALETTE.borderPlum, bg = 'rgba(34, 21, 45, 0.92)') {
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = border;
  ctx.stroke();
}

export function renderTopBar(ctx, state, ui, registerHitbox) {
  drawPanel(ctx, 14, 8, 1252, 46, PALETTE.borderPlum, 'rgba(26, 16, 35, 0.95)');

  // Brand + Round + Seed
  drawSuitGlyph(ctx, state.activeSeason, 34, 31, 11);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEASONWHEEL ORCHARD', 52, 24);

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText(`ROUND ${state.round} / ${MAX_ROUNDS}  ·  TURN ${state.turnNumber}  ·  SEED #${state.seed}`, 52, 41);

  // Golden Apples Scoreboard
  const appleBoxX = 296;
  roundRectPath(ctx, appleBoxX, 13, 212, 36, 8);
  ctx.fillStyle = '#241630';
  ctx.fill();
  ctx.strokeStyle = '#5f4375';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.fillText('YOU', appleBoxX + 10, 24);
  for (let i = 0; i < TARGET_APPLES; i++) {
    drawAppleIcon(ctx, appleBoxX + 46 + i * 18, 24, 7.5, i < state.player.apples);
  }

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.fillText('KEEPER', appleBoxX + 106, 38);
  for (let i = 0; i < TARGET_APPLES; i++) {
    drawAppleIcon(ctx, appleBoxX + 158 + i * 18, 38, 7.5, i < state.keeper.apples);
  }

  // 1 -> 2 -> 3 Causal Mechanic Strip
  const steps = [
    { num: 1, label: 'PLAY SUIT' },
    { num: 2, label: 'WHEEL TURNS' },
    { num: 3, label: 'REPRICE ALL' },
  ];
  const stripX = 520;
  for (let i = 0; i < steps.length; i++) {
    const sx = stripX + i * 162;
    const active = state.lastCausalStep >= steps[i].num && state.causalTimer > 0;
    const focused = state.lastCausalStep === steps[i].num && state.causalTimer > 0;
    roundRectPath(ctx, sx, 14, 146, 34, 8);
    ctx.fillStyle = focused
      ? '#1d5437'
      : active
        ? '#2d2542'
        : '#22152d';
    ctx.fill();
    ctx.lineWidth = focused ? 1.8 : 1.2;
    ctx.strokeStyle = focused ? PALETTE.greenBright : active ? PALETTE.gold : '#533966';
    ctx.stroke();

    // Number badge
    ctx.fillStyle = focused ? PALETTE.greenBright : PALETTE.gold;
    ctx.beginPath();
    ctx.arc(sx + 16, 31, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#180f20';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(steps[i].num), sx + 16, 31.5);

    ctx.fillStyle = focused ? '#ffffff' : PALETTE.cream;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(steps[i].label, sx + 30, 31.5);

    if (i < 2) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('→', sx + 154, 31);
    }
  }

  // Right Utility Buttons: Guide, Mute, Restart
  const buttons = [
    { id: 'btn_help', label: '? GUIDE', x: 1018, w: 76, active: ui.showHelp },
    { id: 'btn_mute', label: ui.muted ? 'M: OFF' : 'M: SFX', x: 1100, w: 76, active: !ui.muted },
    { id: 'btn_restart', label: 'R: NEW', x: 1182, w: 74, active: false },
  ];
  for (const btn of buttons) {
    roundRectPath(ctx, btn.x, 14, btn.w, 34, 8);
    ctx.fillStyle = btn.active ? '#3b284c' : '#251731';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = btn.active ? PALETTE.gold : PALETTE.borderPlum;
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btn.label, btn.x + btn.w / 2, 31.5);

    registerHitbox({
      id: btn.id,
      type: btn.id,
      x: btn.x,
      y: 14,
      w: btn.w,
      h: 34,
    });
  }
}

export function renderComboLedger(ctx, state, playerBreakdown, registerHitbox) {
  const x = 14;
  const y = 60;
  const w = 256;
  const h = 492;
  drawPanel(ctx, x, y, w, h, PALETTE.borderPlum);

  // Header
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('12 COMBO LEDGER', x + 12, y + 19);

  roundRectPath(ctx, x + w - 76, y + 9, 64, 20, 10);
  ctx.fillStyle = playerBreakdown.comboPoints > 0 ? '#145330' : '#22152d';
  ctx.fill();
  ctx.strokeStyle = playerBreakdown.comboPoints > 0 ? PALETTE.greenBright : '#583f6c';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = playerBreakdown.comboPoints > 0 ? PALETTE.greenBright : PALETTE.mutedLight;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`+${playerBreakdown.comboPoints} PTS`, x + w - 44, y + 19.5);

  const combos = playerBreakdown.combos;
  const rowStartY = y + 36;
  const rowH = 37;

  for (let i = 0; i < combos.length; i++) {
    const c = combos[i];
    const ry = rowStartY + i * rowH;
    const achieved = c.status === 'achieved';
    const impossible = c.status === 'impossible';

    roundRectPath(ctx, x + 8, ry, w - 16, rowH - 4, 6);
    ctx.fillStyle = achieved
      ? 'rgba(24, 92, 54, 0.72)'
      : impossible
        ? 'rgba(32, 18, 36, 0.55)'
        : 'rgba(48, 31, 63, 0.78)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = achieved
      ? PALETTE.greenBright
      : impossible
        ? 'rgba(130, 82, 108, 0.35)'
        : 'rgba(140, 108, 165, 0.4)';
    ctx.stroke();

    // Combo Name (with honest strikethrough if impossible)
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = achieved
      ? '#ffffff'
      : impossible
        ? '#8c7288'
        : PALETTE.cream;
    ctx.fillText(c.name, x + 14, ry + 11.5, 146);

    if (impossible) {
      const nameW = Math.min(144, ctx.measureText(c.name).width);
      ctx.strokeStyle = '#9a586b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 14, ry + 11.5);
      ctx.lineTo(x + 14 + nameW, ry + 11.5);
      ctx.stroke();
    }

    // Short rule subtitle
    ctx.fillStyle = achieved ? '#b6f4cf' : impossible ? '#6f586d' : PALETTE.mutedLight;
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(`${c.shortRule} (+${c.points})`, x + 14, ry + 24.5, 146);

    // Honest status badge
    const badgeW = 68;
    const badgeX = x + w - badgeW - 14;
    roundRectPath(ctx, badgeX, ry + 7, badgeW, 19, 9);
    ctx.fillStyle = achieved
      ? '#1d8c4f'
      : impossible
        ? '#451c29'
        : '#372348';
    ctx.fill();
    ctx.strokeStyle = achieved
      ? PALETTE.greenBright
      : impossible
        ? '#9d4356'
        : '#73538c';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = achieved
      ? '#ffffff'
      : impossible
        ? '#f28b9a'
        : PALETTE.gold;
    ctx.font = 'bold 9.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const statusText = achieved
      ? `✓ +${c.points}`
      : impossible
        ? `✗ ${c.progressText}`
        : c.progressText;
    ctx.fillText(statusText, badgeX + badgeW / 2, ry + 17);

    registerHitbox({
      id: `combo_${c.id}`,
      type: 'combo_tooltip',
      combo: c,
      x: x + 8,
      y: ry,
      w: w - 16,
      h: rowH - 4,
    });
  }
}

export function renderRightCommandPanel(ctx, state, playerBreakdown, keeperBreakdown, registerHitbox) {
  const x = 1002;
  const w = 264;

  // 1. KEEPER INTENT + PROJECTED SCORE (POST-WARD)
  drawPanel(ctx, x, 60, w, 240, PALETTE.borderPlum);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KEEPER VISIBLE INTENT', x + 12, 78);

  const intent = state.keeper.intent;
  if (intent && intent.card) {
    renderKeeperIntentCard(ctx, intent.card, x + 10, 91, w - 20, 58);

    // Suit shift row
    const shiftMeta = SUIT_META[intent.suitShift];
    const oppSuit = OPPOSITE_SUIT[intent.suitShift];
    roundRectPath(ctx, x + 10, 155, w - 20, 24, 6);
    ctx.fillStyle = '#23152e';
    ctx.fill();
    ctx.strokeStyle = shiftMeta.accent;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = shiftMeta.bright;
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      intent.willShiftSeason
        ? `SHIFT → ${intent.suitShift.toUpperCase()} (+2▲ / ${oppSuit} −1▼)`
        : `HOLDS ${intent.suitShift.toUpperCase()} (+2▲ / ${oppSuit} −1▼)`,
      x + 17,
      167.5,
      w - 34
    );

    // Projected Post-Ward Harvest Score Breakdown
    roundRectPath(ctx, x + 10, 184, w - 20, 54, 7);
    ctx.fillStyle = '#1b1123';
    ctx.fill();
    ctx.strokeStyle = '#5c4170';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = '10.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Projected Raw (Cards+Combo): ${intent.projectedRawScore}`, x + 18, 198);

    ctx.fillStyle = intent.playerWardDeducted > 0 ? PALETTE.greenBright : PALETTE.mutedLight;
    ctx.fillText(
      `Your Ward Deduction: −${intent.playerWardDeducted}`,
      x + 18,
      213
    );

    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('Projected Harvest:', x + 18, 229);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(intent.projectedScore), x + w - 18, 228);

    // Peek +2 Box
    const peekCards = getPeekPreviewCards(state);
    roundRectPath(ctx, x + 10, 243, w - 20, 49, 6);
    ctx.fillStyle = 'rgba(44, 28, 58, 0.72)';
    ctx.fill();
    ctx.strokeStyle = peekCards.length > 0 ? PALETTE.sap : '#4a345c';
    ctx.stroke();

    ctx.fillStyle = peekCards.length > 0 ? PALETTE.sap : PALETTE.mutedLight;
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`PEEK +2 INTEL (${peekCards.length}/2)`, x + 17, 255);

    if (peekCards.length > 0) {
      for (let i = 0; i < peekCards.length; i++) {
        const pc = peekCards[i];
        ctx.fillStyle = PALETTE.cream;
        ctx.font = '10px system-ui, sans-serif';
        ctx.fillText(
          `${i + 1}. ${pc.name} (${pc.suit}, Base ${pc.base})`,
          x + 17,
          270 + i * 13,
          w - 34
        );
      }
    } else {
      ctx.fillStyle = '#8b779b';
      ctx.font = '10px system-ui, sans-serif';
      ctx.fillText('Play Peek +2 to inspect 2 upcoming cards.', x + 17, 274, w - 34);
    }
  } else {
    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Keeper row full (4/4)', x + w / 2, 160);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`Current Total: ${keeperBreakdown.total}`, x + w / 2, 184);
  }

  // 2. SAP & END TURN PANEL
  drawPanel(ctx, x, 308, w, 134, PALETTE.borderGold);
  ctx.fillStyle = PALETTE.sap;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SAP RESERVES: ${state.player.sap} / ${state.player.maxSap}`, x + 12, 326);

  const orbSlots = Math.max(4, state.player.sap);
  for (let i = 0; i < orbSlots; i++) {
    drawSapDrop(ctx, x + 22 + i * 24, 350, 8.5, i < state.player.sap, false);
  }

  const gate = canEndTurn(state);
  const playableIndices = getPlayableHandIndices(state);
  const btnX = x + 12;
  const btnY = 372;
  const btnW = w - 24;
  const btnH = 58;

  roundRectPath(ctx, btnX, btnY, btnW, btnH, 9);
  if (!gate.allowed) {
    ctx.fillStyle = '#471e2f';
    ctx.strokeStyle = '#c45066';
  } else if (gate.isForcedPass) {
    ctx.fillStyle = '#683017';
    ctx.strokeStyle = '#f0944d';
  } else {
    ctx.fillStyle = '#19683f';
    ctx.strokeStyle = PALETTE.greenBright;
  }
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  const btnTitle = !gate.allowed
    ? 'PLAY A CARD FIRST'
    : gate.isForcedPass
      ? 'FORCED PASS (0 PLAYABLE)'
      : state.player.row.length >= ROW_SLOTS
        ? 'KEEPER TURN [SPACE]'
        : 'END TURN [SPACE]';
  ctx.fillText(btnTitle, btnX + btnW / 2, btnY + 21);

  ctx.font = '10.5px system-ui, sans-serif';
  ctx.fillStyle = !gate.allowed ? '#ffbcc6' : '#d2f7e1';
  const btnSub = !gate.allowed
    ? `${gate.playableCount} playable card${gate.playableCount === 1 ? '' : 's'} in hand`
    : gate.isForcedPass
      ? 'No affordable cards — records forced pass'
      : intent?.card
        ? `Keeper plays ${intent.card.name} (${playableIndices.length} playable left)`
        : 'Proceed to Harvest';
  ctx.fillText(btnSub, btnX + btnW / 2, btnY + 41, btnW - 14);

  if (state.phase === 'PLAY') {
    registerHitbox({
      id: 'btn_end_turn',
      type: 'end_turn',
      x: btnX,
      y: btnY,
      w: btnW,
      h: btnH,
    });
  }

  // 3. ACTIVE BOONS & ORCHARD LOG
  drawPanel(ctx, x, 450, w, 102, PALETTE.borderPlum);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`BOONS (${state.player.boons.length})`, x + 12, 466);

  if (state.player.boons.length === 0) {
    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText('Draft 1 of 3 Boons after each Round.', x + 12, 484);
  } else {
    for (let i = 0; i < state.player.boons.length; i++) {
      const b = BOON_BY_ID[state.player.boons[i]];
      if (!b) continue;
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = x + 10 + col * 124;
      const by = 476 + row * 22;
      roundRectPath(ctx, bx, by, 118, 19, 5);
      ctx.fillStyle = '#251731';
      ctx.fill();
      ctx.strokeStyle = b.accent;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(b.name, bx + 6, by + 10, 106);

      registerHitbox({
        id: `boon_tip_${b.id}`,
        type: 'boon_tooltip',
        boon: b,
        x: bx,
        y: by,
        w: 118,
        h: 19,
      });
    }
  }

  // Latest log line at bottom of right panel
  const latestLog = state.log[0] || '';
  ctx.fillStyle = '#a896b7';
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(latestLog, x + 12, 539, w - 24);
}

export function renderArenaSideCallouts(ctx, state, playerBreakdown, keeperBreakdown) {
  // Keeper row header
  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`THE KEEPER'S ORCHARD (${state.keeper.row.length}/${ROW_SLOTS})`, 288, 69);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(
    `WARD: ${state.keeper.ward}   |   CARDS ${keeperBreakdown.cardSum} + COMBO ${keeperBreakdown.comboPoints} − YOUR WARD ${keeperBreakdown.wardBlocked} = ${keeperBreakdown.total}`,
    986,
    69
  );

  // Player row header
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`YOUR ORCHARD (${state.player.row.length}/${ROW_SLOTS})`, 288, 449);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(
    `WARD: ${state.player.ward}   |   SHIFTS: ${state.player.seasonShifts}   |   CARDS ${playerBreakdown.cardSum} + COMBO ${playerBreakdown.comboPoints}${playerBreakdown.boonPoints ? ` + BOON ${playerBreakdown.boonPoints}` : ''} − WARD ${playerBreakdown.wardBlocked} = ${playerBreakdown.total}`,
    986,
    449
  );

  // Left of Wheel: 1 -> 2 -> 3 Causal Callout Box
  drawPanel(ctx, 286, 206, 224, 210, PALETTE.borderPlum, 'rgba(30, 19, 40, 0.88)');
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEASONWHEEL MECHANIC', 300, 226);

  const causalRows = [
    { n: '1', title: 'PLAY A SUIT', desc: 'Place card (1-6) in row, pay Sap' },
    { n: '2', title: 'WHEEL TURNS', desc: 'Wheel rotates to played card suit' },
    { n: '3', title: 'REPRICE ALL', desc: 'Hand & both rows update at once' },
  ];
  for (let i = 0; i < causalRows.length; i++) {
    const cr = causalRows[i];
    const cy = 250 + i * 38;
    const isLit = state.lastCausalStep === i + 1 && state.causalTimer > 0;

    ctx.fillStyle = isLit ? PALETTE.greenBright : PALETTE.gold;
    ctx.beginPath();
    ctx.arc(310, cy + 7, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#180f20';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cr.n, 310, cy + 7.5);

    ctx.textAlign = 'left';
    ctx.fillStyle = isLit ? '#ffffff' : PALETTE.cream;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(cr.title, 327, cy + 1);
    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(cr.desc, 327, cy + 16);
  }

  // Active Reprice Rule summary at bottom of box
  const activeMeta = SUIT_META[state.activeSeason];
  const oppSuit = OPPOSITE_SUIT[state.activeSeason];
  const oppMeta = SUIT_META[oppSuit];
  roundRectPath(ctx, 296, 368, 204, 38, 6);
  ctx.fillStyle = '#1a1022';
  ctx.fill();
  ctx.fillStyle = activeMeta.bright;
  ctx.font = 'bold 10.5px system-ui, sans-serif';
  ctx.fillText(`ACTIVE ${state.activeSeason.toUpperCase()}: +2 ▲ (or +3)`, 304, 381);
  ctx.fillStyle = oppMeta.bright;
  ctx.fillText(`OPPOSITE ${oppSuit.toUpperCase()}: −1 ▼`, 304, 396);

  // Right of Wheel: Live Harvest Score Duel Card
  drawPanel(ctx, 766, 206, 222, 210, PALETTE.borderPlum, 'rgba(30, 19, 40, 0.88)');
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVE HARVEST TALLY', 780, 226);

  // Player Box
  roundRectPath(ctx, 778, 242, 198, 64, 8);
  ctx.fillStyle = '#182b24';
  ctx.fill();
  ctx.strokeStyle = PALETTE.green;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.greenBright;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('YOUR HARVEST SCORE', 788, 257);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(String(playerBreakdown.total), 965, 278);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b9e8cd';
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillText(
    `Cards ${playerBreakdown.cardSum} · Combo +${playerBreakdown.comboPoints} · Ward −${playerBreakdown.wardBlocked}`,
    788,
    294
  );

  // Keeper Box
  roundRectPath(ctx, 778, 316, 198, 64, 8);
  ctx.fillStyle = '#2d1828';
  ctx.fill();
  ctx.strokeStyle = PALETTE.red;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.redBright;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('KEEPER SCORE (AFTER YOUR WARD)', 788, 331);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(String(keeperBreakdown.total), 965, 352);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5c4cb';
  ctx.font = '10px system-ui, sans-serif';
  ctx.fillText(
    `Cards ${keeperBreakdown.cardSum} · Combo +${keeperBreakdown.comboPoints} · Ward −${keeperBreakdown.wardBlocked}`,
    788,
    368
  );

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('4 slots each -> Harvest -> Golden Apple', 877, 398);

  ctx.restore();
}

export function renderHandMarginStats(ctx, state, ui) {
  const playable = getPlayableHandIndices(state).length;
  // Left Dock Info
  drawPanel(ctx, 14, 574, 96, 204, PALETTE.borderPlum, 'rgba(26, 16, 35, 0.85)');
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 10.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ORCHARD', 62, 596);
  ctx.fillText('DECK', 62, 610);

  const leftStats = [
    ['DRAW', String(state.player.deck.length), PALETTE.cream],
    ['DISCARD', String(state.player.discard.length), PALETTE.mutedLight],
    ['PASSES', String(state.forcedPasses), state.forcedPasses > 0 ? PALETTE.redBright : PALETTE.mutedLight],
  ];
  for (let i = 0; i < leftStats.length; i++) {
    const sy = 644 + i * 44;
    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = 'bold 9.5px system-ui, sans-serif';
    ctx.fillText(leftStats[i][0], 62, sy);
    ctx.fillStyle = leftStats[i][2];
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(leftStats[i][1], 62, sy + 17);
  }

  // Right Dock Info
  drawPanel(ctx, 1170, 574, 96, 204, PALETTE.borderPlum, 'rgba(26, 16, 35, 0.85)');
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 10.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HAND', 1218, 596);
  ctx.fillText('STATUS', 1218, 610);

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = 'bold 9.5px system-ui, sans-serif';
  ctx.fillText('PLAYABLE', 1218, 644);
  ctx.fillStyle = playable > 0 ? PALETTE.greenBright : PALETTE.redBright;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`${playable}/${state.player.hand.length}`, 1218, 661);

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = 'bold 9.5px system-ui, sans-serif';
  ctx.fillText('BEST SCORE', 1218, 694);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(String(ui.bestScore || 0), 1218, 711);

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = '9.5px system-ui, sans-serif';
  ctx.fillText('Keys 1-6 Play', 1218, 744);
  ctx.fillText('Space End', 1218, 759);
}

export function renderStartOverlay(ctx, state, ui, timeSec, registerHitbox) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 10, 24, 0.88)';
  ctx.fillRect(0, 0, 1280, 800);

  // Decorative giant Season Wheel in center backdrop
  ctx.save();
  ctx.globalAlpha = 0.25;
  const previewState = { ...state, wheelAngle: timeSec * 0.18 };
  renderSeasonWheel(ctx, previewState, null, timeSec);
  ctx.restore();

  // Main Card Frame
  drawPanel(ctx, 130, 62, 1020, 676, PALETTE.borderGold, 'rgba(30, 19, 40, 0.96)');

  // Header Badge
  roundRectPath(ctx, 450, 86, 380, 28, 14);
  ctx.fillStyle = '#38224a';
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ORCHARD DUSK TACTICAL DECKBUILDER  ·  SEED #' + state.seed, 640, 100.5);

  // Title
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('SEASONWHEEL ORCHARD', 640, 152);

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Play a Suit, Turn the Season, Reprice Every Card', 640, 190);

  // Hero Season Wheel Mini Showcase + 3 Steps
  const stepY = 236;
  const stepBoxes = [
    {
      num: '1',
      title: 'PLAY A SUIT',
      body: 'Play cards from your hand (1-6) into your 4-slot orchard row, spending Sap.',
      accent: SUIT_META.Bloom.accent,
    },
    {
      num: '2',
      title: 'SEASON WHEEL TURNS',
      body: 'The center Season Wheel rotates immediately to match the suit you just played.',
      accent: SUIT_META.Sun.accent,
    },
    {
      num: '3',
      title: 'EVERY CARD REPRICES',
      body: 'Active suit gains +2 ▲, opposite suit drops −1 ▼ in hand & both rows!',
      accent: SUIT_META.Rain.accent,
    },
  ];
  for (let i = 0; i < 3; i++) {
    const bx = 172 + i * 320;
    const sb = stepBoxes[i];
    drawPanel(ctx, bx, stepY, 296, 154, sb.accent, '#241630');
    ctx.fillStyle = sb.accent;
    ctx.beginPath();
    ctx.arc(bx + 36, stepY + 34, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#140c18';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sb.num, bx + 36, stepY + 35);

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(sb.title, bx + 62, stepY + 35);

    // Wrap text cleanly
    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = '13px system-ui, sans-serif';
    const words = sb.body.split(' ');
    let line = '';
    let ly = stepY + 76;
    for (const w of words) {
      if (ctx.measureText(line + w).width > 256) {
        ctx.fillText(line.trim(), bx + 20, ly);
        line = w + ' ';
        ly += 20;
      } else {
        line += w + ' ';
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), bx + 20, ly);
  }

  // Counted Content Strip
  roundRectPath(ctx, 172, 414, 936, 56, 10);
  ctx.fillStyle = '#1b1123';
  ctx.fill();
  ctx.strokeStyle = '#583f6c';
  ctx.stroke();

  const stats = [
    ['36 CARDS', '4 Suits × 9 Unique'],
    ['5 ROUNDS', 'First to 3 Golden Apples'],
    ['12 COMBOS', 'Live Honest Tracker'],
    ['9 BOONS', 'Draft 1 of 3 Each Round'],
  ];
  for (let i = 0; i < stats.length; i++) {
    const sx = 289 + i * 234;
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(stats[i][0], sx, 433);
    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(stats[i][1], sx, 452);
  }

  // Suits legend
  const suits = ['Bloom', 'Sun', 'Rain', 'Frost'];
  for (let i = 0; i < suits.length; i++) {
    const sx = 320 + i * 210;
    const s = suits[i];
    drawSuitGlyph(ctx, s, sx - 42, 508, 12);
    ctx.textAlign = 'left';
    ctx.fillStyle = SUIT_META[s].bright;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`${s} ↔ ${OPPOSITE_SUIT[s]}`, sx - 22, 509);
  }

  // Start Button
  const ctaX = 460;
  const ctaY = 556;
  const ctaW = 360;
  const ctaH = 68;
  roundRectPath(ctx, ctaX, ctaY, ctaW, ctaH, 14);
  const grad = ctx.createLinearGradient(ctaX, ctaY, ctaX, ctaY + ctaH);
  grad.addColorStop(0, '#299b5c');
  grad.addColorStop(1, '#18633a');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.greenBright;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ENTER THE ORCHARD', 640, 584);
  ctx.fillStyle = '#c8f7dc';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('Click or Press SPACE / ENTER', 640, 608);

  registerHitbox({
    id: 'btn_start',
    type: 'start_game',
    x: ctaX,
    y: ctaY,
    w: ctaW,
    h: ctaH,
  });

  // Footer info
  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(
    `Best Match Score: ${ui.bestScore || 0}   |   Controls: 1-6 Play Card · Space End Turn · M Mute · ? Guide · R Restart`,
    640,
    668
  );
  ctx.fillStyle = '#8b779b';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(
    'Anti-Pass Rule: You must play at least 1 affordable card per turn unless none are playable.',
    640,
    694
  );
  ctx.restore();
}

export function renderHarvestOverlay(ctx, state, registerHitbox) {
  const h = state.lastHarvest;
  if (!h) return;

  ctx.save();
  ctx.fillStyle = 'rgba(16, 9, 22, 0.84)';
  ctx.fillRect(0, 0, 1280, 800);

  drawPanel(ctx, 210, 108, 860, 584, PALETTE.borderGold, 'rgba(31, 20, 42, 0.97)');

  const activeMeta = SUIT_META[h.activeSeason];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`ROUND ${h.round} HARVEST  ·  FINAL SEASON: ${h.activeSeason.toUpperCase()}`, 640, 146);

  ctx.fillStyle = h.winner === 'player' ? PALETTE.greenBright : h.winner === 'keeper' ? PALETTE.redBright : PALETTE.gold;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(
    h.winner === 'player'
      ? 'YOU WIN THE GOLDEN APPLE!'
      : h.winner === 'keeper'
        ? 'THE KEEPER TAKES THIS APPLE'
        : 'ROUND TIED — NO APPLE AWARDED',
    640,
    188
  );

  // Side-by-side comparison cards
  const cols = [
    { title: 'YOUR ORCHARD', data: h.player, accent: PALETTE.greenBright, x: 248 },
    { title: 'THE KEEPER', data: h.keeper, accent: activeMeta.bright, x: 652 },
  ];
  for (const col of cols) {
    drawPanel(ctx, col.x, 232, 380, 316, col.accent, '#22152d');
    ctx.fillStyle = col.accent;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(col.title, col.x + 190, 260);

    const lines = [
      ['Repriced Card Values:', `${col.data.cardSum} (base ${col.data.baseSum})`],
      [`Combos Achieved (${col.data.achievedCount}):`, `+${col.data.comboPoints}`],
      ['Boon Bonuses:', `+${col.data.boonPoints}`],
      ['Opponent Ward Subtracted:', `−${col.data.wardBlocked}`],
    ];
    for (let i = 0; i < lines.length; i++) {
      const ly = 304 + i * 34;
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.mutedLight;
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(lines[i][0], col.x + 24, ly);
      ctx.textAlign = 'right';
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(lines[i][1], col.x + 356, ly);
    }

    ctx.strokeStyle = 'rgba(246, 239, 226, 0.2)';
    ctx.beginPath();
    ctx.moveTo(col.x + 24, 434);
    ctx.lineTo(col.x + 356, 434);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('FINAL HARVEST', col.x + 24, 468);
    ctx.textAlign = 'right';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.fillText(String(col.data.total), col.x + 356, 468);

    const achieved = col.data.combos.filter((c) => c.achieved).map((c) => c.name);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b9a6c7';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(
      achieved.length > 0 ? `Combos: ${achieved.join(', ')}` : 'No combos completed',
      col.x + 190,
      518,
      344
    );
  }

  // Continue Button
  const bx = 460;
  const by = 584;
  const bw = 360;
  const bh = 62;
  roundRectPath(ctx, bx, by, bw, bh, 12);
  ctx.fillStyle = '#1b6b41';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.greenBright;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CONTINUE TO BOON DRAFT', 640, 608);
  ctx.fillStyle = '#c8f7dc';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Click or Press SPACE / ENTER', 640, 629);

  registerHitbox({
    id: 'btn_harvest_next',
    type: 'harvest_continue',
    x: bx,
    y: by,
    w: bw,
    h: bh,
  });

  ctx.restore();
}

export function renderBoonDraftOverlay(ctx, state, hoverBoonIdx, registerHitbox) {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 9, 22, 0.88)';
  ctx.fillRect(0, 0, 1280, 800);

  drawPanel(ctx, 130, 118, 1020, 564, PALETTE.borderGold, 'rgba(31, 20, 42, 0.97)');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`INTERLUDE AFTER ROUND ${state.round}  ·  CHOOSE 1 OF 3`, 640, 156);

  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('DRAFT AN ORCHARD BOON', 640, 198);

  const choices = state.boonChoices;
  for (let i = 0; i < choices.length; i++) {
    const b = choices[i];
    const bx = 176 + i * 320;
    const by = 248;
    const bw = 288;
    const bh = 330;
    const hovered = hoverBoonIdx === i;

    drawPanel(
      ctx,
      bx,
      hovered ? by - 8 : by,
      bw,
      bh,
      hovered ? PALETTE.gold : b.accent,
      hovered ? '#342246' : '#241630'
    );

    // Hotkey badge [1-3]
    roundRectPath(ctx, bx + 16, (hovered ? by - 8 : by) + 16, 36, 26, 7);
    ctx.fillStyle = '#180f20';
    ctx.fill();
    ctx.strokeStyle = b.accent;
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`[${i + 1}]`, bx + 34, (hovered ? by - 8 : by) + 29.5);

    // Boon Emblem Circle
    const cy = (hovered ? by - 8 : by) + 98;
    ctx.fillStyle = 'rgba(246, 239, 226, 0.08)';
    ctx.beginPath();
    ctx.arc(bx + bw / 2, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = b.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawSuitGlyph(ctx, ['Bloom', 'Sun', 'Rain', 'Frost'][i % 4], bx + bw / 2, cy, 22, b.accent);

    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(b.name, bx + bw / 2, cy + 68);

    roundRectPath(ctx, bx + 44, cy + 90, bw - 88, 26, 13);
    ctx.fillStyle = '#1b1123';
    ctx.fill();
    ctx.strokeStyle = b.accent;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = b.accent;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(b.shortRule, bx + bw / 2, cy + 103.5);

    // Description wrap
    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = '13px system-ui, sans-serif';
    const words = b.description.split(' ');
    let line = '';
    let ly = cy + 144;
    for (const word of words) {
      if (ctx.measureText(line + word).width > bw - 40) {
        ctx.fillText(line.trim(), bx + bw / 2, ly);
        line = word + ' ';
        ly += 20;
      } else {
        line += word + ' ';
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), bx + bw / 2, ly);

    registerHitbox({
      id: `boon_choice_${i}`,
      type: 'pick_boon',
      index: i,
      x: bx,
      y: by - 10,
      w: bw,
      h: bh + 10,
    });
  }

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Click a Boon card or press keys 1, 2, or 3 to begin Round ' + (state.round + 1), 640, 628);

  ctx.restore();
}

export function renderEndScreenOverlay(ctx, state, ui, registerHitbox) {
  const isWin = state.phase === 'WIN';
  ctx.save();
  ctx.fillStyle = isWin ? 'rgba(14, 24, 19, 0.90)' : 'rgba(26, 11, 18, 0.91)';
  ctx.fillRect(0, 0, 1280, 800);

  const frameColor = isWin ? PALETTE.greenBright : PALETTE.redBright;
  drawPanel(ctx, 130, 64, 1020, 672, frameColor, isWin ? 'rgba(22, 34, 29, 0.97)' : 'rgba(35, 17, 27, 0.97)');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isWin ? PALETTE.greenBright : PALETTE.redBright;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(
    isWin
      ? `MATCH VICTORY  ·  SEED #${state.seed}  ·  ${state.roundHistory.length} ROUNDS PLAYED`
      : `MATCH DEFEAT  ·  SEED #${state.seed}  ·  ${state.roundHistory.length} ROUNDS PLAYED`,
    640,
    102
  );

  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(
    isWin ? 'ORCHARD CROWNED — VICTORY!' : 'THE KEEPER CLAIMS THE GROVE',
    640,
    148
  );

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(
    isWin
      ? 'Your seasonal timing out-priced the Keeper across the dusk orchard.'
      : 'The Keeper harvested three Golden Apples first. Re-seed and shift the seasons!',
    640,
    182
  );

  // Golden Apple Tally Banner
  const totalScore = getMatchTotalScore(state);
  roundRectPath(ctx, 210, 208, 860, 62, 12);
  ctx.fillStyle = '#191021';
  ctx.fill();
  ctx.strokeStyle = PALETTE.borderGold;
  ctx.stroke();

  ctx.fillStyle = PALETTE.greenBright;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`YOU: ${state.player.apples} APPLES`, 340, 239);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`TOTAL SCORE: ${totalScore}`, 640, 239);
  ctx.fillStyle = PALETTE.redBright;
  ctx.fillText(`KEEPER: ${state.keeper.apples} APPLES`, 940, 239);

  // Left: Round-by-Round Table
  drawPanel(ctx, 174, 290, 444, 312, PALETTE.borderPlum, '#1c1225');
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('ROUND-BY-ROUND HARVEST SCORES', 196, 316);

  for (let i = 0; i < state.roundHistory.length; i++) {
    const r = state.roundHistory[i];
    const ry = 352 + i * 48;
    roundRectPath(ctx, 194, ry, 404, 40, 7);
    ctx.fillStyle = r.winner === 'player' ? 'rgba(25, 96, 58, 0.45)' : 'rgba(92, 27, 45, 0.45)';
    ctx.fill();
    ctx.strokeStyle = r.winner === 'player' ? PALETTE.green : PALETTE.red;
    ctx.stroke();

    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Round ${r.round} (${r.activeSeason})`, 208, ry + 20);

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`You ${r.player.total}  vs  Keeper ${r.keeper.total}`, 412, ry + 20);

    ctx.textAlign = 'right';
    ctx.fillStyle = r.winner === 'player' ? PALETTE.greenBright : PALETTE.redBright;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(r.winner === 'player' ? 'WIN +1🍎' : r.winner === 'keeper' ? 'LOSS' : 'TIE', 584, ry + 20);
  }

  // Right: Combos Achieved + Boons + Best
  drawPanel(ctx, 642, 290, 464, 312, PALETTE.borderPlum, '#1c1225');
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`COMBOS ACHIEVED (${state.achievedCombosHistory.length})`, 664, 316);

  if (state.achievedCombosHistory.length === 0) {
    ctx.fillStyle = PALETTE.mutedLight;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('No combos completed this match.', 664, 354);
  } else {
    const shown = state.achievedCombosHistory.slice(0, 10);
    for (let i = 0; i < shown.length; i++) {
      const item = shown[i];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = 662 + col * 214;
      const cy = 342 + row * 32;
      roundRectPath(ctx, cx, cy, 204, 26, 6);
      ctx.fillStyle = '#184e31';
      ctx.fill();
      ctx.strokeStyle = PALETTE.greenBright;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText(`R${item.round}: ${item.name}`, cx + 10, cy + 13.5, 184);
    }
  }

  ctx.fillStyle = PALETTE.mutedLight;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(
    `Boons Drafted: ${state.player.boons.map((id) => BOON_BY_ID[id]?.name).filter(Boolean).join(', ') || 'None'}`,
    664,
    522,
    420
  );
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(
    `Best Score (Saved): ${Math.max(ui.bestScore || 0, totalScore)}   ·   Forced Passes: ${state.forcedPasses}`,
    664,
    560
  );

  // Action Buttons: [R] Restart Same Seed | [N] Next Seed
  const btns = [
    { id: 'btn_end_restart', type: 'restart_same', label: 'RESTART SEED #' + state.seed + ' [R]', x: 270, bg: '#302040', border: PALETTE.gold },
    { id: 'btn_end_next', type: 'next_seed', label: 'NEXT SEED #' + (state.seed + 1) + ' [N]', x: 660, bg: '#1a6b41', border: PALETTE.greenBright },
  ];
  for (const b of btns) {
    roundRectPath(ctx, b.x, 628, 350, 62, 12);
    ctx.fillStyle = b.bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = b.border;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + 175, 659);

    registerHitbox({
      id: b.id,
      type: b.type,
      x: b.x,
      y: 628,
      w: 350,
      h: 62,
    });
  }

  ctx.restore();
}

export function renderHelpOverlay(ctx, registerHitbox) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 7, 16, 0.86)';
  ctx.fillRect(0, 0, 1280, 800);

  drawPanel(ctx, 210, 96, 860, 608, PALETTE.borderGold, 'rgba(31, 20, 42, 0.98)');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('ORCHARD FIELD GUIDE', 640, 138);

  const sections = [
    ['1 -> 2 -> 3 CAUSAL LOOP', 'Play a card (1-6 or click) -> The Season Wheel rotates to that card\'s suit -> Every card in hand & both rows immediately reprices: Active Suit +2 ▲, Opposite Suit −1 ▼.'],
    ['HARVEST & WINNING', 'Both players alternate until both 4-slot orchards are full. Harvest = Repriced Cards + Combos + Boons − Opponent Ward. First to 3 Golden Apples (max 5 rounds) wins!'],
    ['KEEPER VISIBLE INTENT & WARD', 'Before you act, Keeper reveals its next planned card, suit shift, and exact post-Ward projected score. Playing Ward 2 cards lowers Keeper\'s Harvest score immediately.'],
    ['ANTI-PASS RULE', 'You must play at least 1 affordable card before End Turn unlocks. Forced Pass is only allowed and logged when 0 cards in hand are playable.'],
    ['CONTROLS', '1-6: Play Hand Card | 1-3: Pick Boon | Space / Enter: End Turn / Continue | M: Mute | ? / H: Toggle Guide | R: Restart Same Seed | N (End Screen): Next Seed'],
  ];

  let y = 186;
  ctx.textAlign = 'left';
  for (const [heading, body] of sections) {
    ctx.fillStyle = PALETTE.greenBright;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(heading, 250, y);
    y += 20;

    ctx.fillStyle = PALETTE.cream;
    ctx.font = '13px system-ui, sans-serif';
    const words = body.split(' ');
    let line = '';
    for (const w of words) {
      if (ctx.measureText(line + w).width > 780) {
        ctx.fillText(line.trim(), 250, y);
        line = w + ' ';
        y += 18;
      } else {
        line += w + ' ';
      }
    }
    if (line.trim()) {
      ctx.fillText(line.trim(), 250, y);
      y += 28;
    }
  }

  roundRectPath(ctx, 510, 624, 260, 48, 10);
  ctx.fillStyle = '#38224a';
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CLOSE GUIDE [H / ? / ESC]', 640, 648);

  registerHitbox({
    id: 'btn_close_help',
    type: 'close_help',
    x: 510,
    y: 624,
    w: 260,
    h: 48,
  });

  ctx.restore();
}
