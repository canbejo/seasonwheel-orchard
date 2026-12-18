// Giant Season Wheel centerpiece renderer + 1→2→3 Mid-Action Causal Annotations.

import { PALETTE, SUITS, SUIT_ORDER, oppositeSuit } from './card-catalog.js';
import { drawSuitEmblem, roundRectPath, uiFont } from './render-cards.js';

export function drawSeasonWheel(ctx, state, cx, cy, R, options = {}) {
  const activeSuit = SUITS[state.activeSeason] || SUITS.bloom;
  const oppId = oppositeSuit(state.activeSeason);
  const oppSuit = SUITS[oppId] || SUITS.rain;
  const wheelAngle = state.wheelAngle ?? activeSuit.angle;
  const flash = state.wheelSpinFlash ?? 0;
  const isHero = options.isHero ?? false;

  ctx.save();
  ctx.translate(cx, cy);

  const haloR = R * 1.32;
  const halo = ctx.createRadialGradient(0, 0, R * 0.45, 0, 0, haloR);
  halo.addColorStop(0, activeSuit.color + '44');
  halo.addColorStop(0.55, activeSuit.color + '1c');
  halo.addColorStop(1, 'rgba(22, 13, 28, 0)');
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fillStyle = halo;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, R + 8, 0, Math.PI * 2);
  ctx.fillStyle = '#120a17';
  ctx.fill();

  const rimGrad = ctx.createLinearGradient(-R, -R, R, R);
  rimGrad.addColorStop(0, PALETTE.brassLight);
  rimGrad.addColorStop(0.35, PALETTE.brassMid);
  rimGrad.addColorStop(0.7, PALETTE.brassDark);
  rimGrad.addColorStop(1, PALETTE.brassLight);
  ctx.beginPath();
  ctx.arc(0, 0, R + 4, 0, Math.PI * 2);
  ctx.fillStyle = rimGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, R - 2, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fill();

  const quadR = R - 5;
  for (const suitId of SUIT_ORDER) {
    const s = SUITS[suitId];
    const isActive = suitId === state.activeSeason;
    const isOpp = suitId === oppId;
    const startA = s.angle - Math.PI / 4;
    const endA = s.angle + Math.PI / 4;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, quadR, startA, endA);
    ctx.closePath();

    if (isActive) {
      const qg = ctx.createRadialGradient(0, 0, R * 0.15, 0, 0, quadR);
      qg.addColorStop(0, s.light);
      qg.addColorStop(0.5, s.color);
      qg.addColorStop(1, s.dark);
      ctx.fillStyle = qg;
    } else if (isOpp) {
      ctx.fillStyle = '#24142d';
    } else {
      ctx.fillStyle = '#2c1a37';
    }
    ctx.fill();

    if (!isActive) {
      ctx.save();
      ctx.globalAlpha = isOpp ? 0.16 : 0.28;
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.restore();
    }

    if (isActive) {
      ctx.save();
      ctx.strokeStyle = flash > 0.1 ? '#ffffff' : PALETTE.borderGoldBright;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    }

    const iconDist = R * 0.62;
    const ix = Math.cos(s.angle) * iconDist;
    const iy = Math.sin(s.angle) * iconDist;

    ctx.beginPath();
    ctx.arc(ix, iy, R * 0.21, 0, Math.PI * 2);
    ctx.fillStyle = isActive ? 'rgba(255, 250, 240, 0.92)' : 'rgba(22, 13, 28, 0.72)';
    ctx.fill();
    ctx.lineWidth = isActive ? 2 : 1.2;
    ctx.strokeStyle = isActive ? '#ffffff' : s.color;
    ctx.stroke();

    drawSuitEmblem(ctx, suitId, ix, iy, R * 0.145, isActive ? 'magnolia' : '');

    if (isActive || isOpp) {
      const tagDist = R * 0.87;
      const tx = Math.cos(s.angle) * tagDist;
      const ty = Math.sin(s.angle) * tagDist;
      const pw = isHero ? 38 : 34;
      const ph = isHero ? 18 : 16;
      roundRectPath(ctx, tx - pw / 2, ty - ph / 2, pw, ph, 7);
      ctx.fillStyle = isActive ? PALETTE.upGreenBg : PALETTE.downRedBg;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = isActive ? PALETTE.upGreenBright : PALETTE.downRedBright;
      ctx.stroke();

      ctx.fillStyle = isActive ? PALETTE.upGreenBright : PALETTE.downRedBright;
      ctx.font = uiFont(900, isHero ? 11 : 10);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isActive ? '+2' : '−1', tx, ty + 0.5);
    }
  }

  for (let i = 0; i < 4; i++) {
    const spokeA = Math.PI / 4 + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(spokeA) * quadR, Math.sin(spokeA) * quadR);
    ctx.strokeStyle = PALETTE.brassMid;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const rx = Math.cos(a) * (R + 0.5);
    const ry = Math.sin(a) * (R + 0.5);
    ctx.beginPath();
    ctx.arc(rx, ry, i % 3 === 0 ? 3 : 1.7, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? '#fff3c4' : PALETTE.woodDark;
    ctx.fill();
  }

  if (state.lastAction && state.lastAction.fromSeason !== state.lastAction.toSeason) {
    const fromA = SUITS[state.lastAction.fromSeason].angle;
    const toA = SUITS[state.lastAction.toSeason].angle;
    let diff = toA - fromA;
    while (diff <= -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R + 13, fromA, fromA + diff, diff < 0);
    ctx.strokeStyle = PALETTE.borderGoldBright;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    const endA = fromA + diff;
    const ax = Math.cos(endA) * (R + 13);
    const ay = Math.sin(endA) * (R + 13);
    const tangent = endA + (diff >= 0 ? Math.PI / 2 : -Math.PI / 2);
    ctx.translate(ax, ay);
    ctx.rotate(tangent);
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-5, -5);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fillStyle = PALETTE.borderGoldBright;
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.rotate(wheelAngle);

  ctx.beginPath();
  ctx.moveTo(-R * 0.28, -5);
  ctx.lineTo(-R * 0.43, 0);
  ctx.lineTo(-R * 0.28, 5);
  ctx.closePath();
  ctx.fillStyle = PALETTE.downRed;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(R * 0.28, -9);
  ctx.lineTo(R * 0.45, 0);
  ctx.lineTo(R * 0.28, 9);
  ctx.closePath();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.fill();
  ctx.strokeStyle = '#3b2006';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(R + 12, 0);
  ctx.lineTo(R + 2, -8);
  ctx.lineTo(R + 2, 8);
  ctx.closePath();
  ctx.fillStyle = PALETTE.borderGoldBright;
  ctx.fill();
  ctx.strokeStyle = '#2d1605';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  const hubR = R * 0.31;
  ctx.beginPath();
  ctx.arc(0, 0, hubR + 3, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brassMid;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, hubR, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.bgDeep;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = activeSuit.color;
  ctx.stroke();

  ctx.fillStyle = activeSuit.light;
  ctx.font = uiFont(900, isHero ? 13 : 11);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(activeSuit.name.toUpperCase(), 0, -5);

  ctx.fillStyle = PALETTE.upGreenBright;
  ctx.font = uiFont(800, isHero ? 11 : 9.5);
  ctx.fillText('+2 ACTIVE', 0, 10);

  ctx.restore();

  if (!isHero) {
    drawSeasonStatusPlaques(ctx, state, cx, cy, R, activeSuit, oppSuit);
  }
}

function drawSeasonStatusPlaques(ctx, state, cx, cy, R, activeSuit, oppSuit) {
  const showCausal = state.showCausalCallouts || state.causalHighlightTimer > 0;

  if (showCausal && state.lastAction) {
    drawCausalStepAnnotations(ctx, state, cx, cy, R, activeSuit, oppSuit);
    return;
  }

  const leftX = 264;
  const rightX = 776;
  const plaqueW = 236;
  const plaqueH = 68;
  const plaqueY = cy - plaqueH / 2;

  ctx.save();
  roundRectPath(ctx, leftX, plaqueY, plaqueW, plaqueH, 10);
  ctx.fillStyle = 'rgba(26, 46, 39, 0.85)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.upGreen;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  drawSuitEmblem(ctx, activeSuit.id, leftX + 26, plaqueY + plaqueH / 2, 16);

  ctx.fillStyle = PALETTE.upGreenBright;
  ctx.font = uiFont(800, 10.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('ACTIVE SEASON', leftX + 50, plaqueY + 21);

  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(800, 15);
  const bonusAmt = state.boons.includes('deep_roots') ? '+3' : '+2';
  ctx.fillText(`${activeSuit.name} Cards ${bonusAmt}`, leftX + 50, plaqueY + 44);
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, rightX, plaqueY, plaqueW, plaqueH, 10);
  ctx.fillStyle = 'rgba(60, 22, 34, 0.85)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.downRed;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  drawSuitEmblem(ctx, oppSuit.id, rightX + 26, plaqueY + plaqueH / 2, 16);

  ctx.fillStyle = PALETTE.downRedBright;
  ctx.font = uiFont(800, 10.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('OPPOSITE SEASON', rightX + 50, plaqueY + 21);

  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(800, 15);
  const penText = state.boons.includes('mulch_cloak') ? 'Cloaked (0)' : '−1 Value';
  ctx.fillText(`${oppSuit.name}: ${penText}`, rightX + 50, plaqueY + 44);
  ctx.restore();
}

function drawCausalStepAnnotations(ctx, state, cx, cy, R, activeSuit, oppSuit) {
  const act = state.lastAction;
  const card = act.card;
  const fromName = SUITS[act.fromSeason]?.name ?? '';
  const toName = activeSuit.name;
  const bonusAmt = state.boons.includes('deep_roots') ? '+3' : '+2';

  const drawCallout = (num, title, subtitle, x, y, w, h, accent, bg) => {
    ctx.save();
    roundRectPath(ctx, x + 2, y + 4, w, h, 10);
    ctx.fillStyle = 'rgba(10, 4, 16, 0.55)';
    ctx.fill();

    roundRectPath(ctx, x, y, w, h, 10);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = accent;
    ctx.stroke();

    const br = 13;
    const bx = x + 19;
    const by = y + h / 2;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = '#180d1f';
    ctx.font = uiFont(900, 14);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), bx, by + 0.5);

    ctx.fillStyle = accent;
    ctx.font = uiFont(900, 11.5);
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 39, y + 19);

    ctx.fillStyle = PALETTE.textLight;
    ctx.font = uiFont(700, 12);
    ctx.fillText(subtitle, x + 39, y + 38, w - 46);
    ctx.restore();
  };

  const drawCurvedArrow = (x1, y1, cx1, cy1, x2, y2, color) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx1, cy1, x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const angle = Math.atan2(y2 - cy1, x2 - cx1);
    ctx.translate(x2, y2);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(3, 0);
    ctx.lineTo(-8, -5.5);
    ctx.lineTo(-8, 5.5);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  };

  const s1x = 264;
  const s1y = cy + 28;
  const sW = 240;
  const sH = 54;
  drawCallout(
    1,
    'PLAY A SUIT',
    `${card.name} (${toName})`,
    s1x,
    s1y,
    sW,
    sH,
    PALETTE.borderGoldBright,
    'rgba(43, 25, 56, 0.94)'
  );

  const s2x = 264;
  const s2y = cy - 78;
  drawCallout(
    2,
    'WHEEL TURNS',
    fromName !== toName ? `${fromName} → ${toName} Active` : `${toName} Season Locked`,
    s2x,
    s2y,
    sW,
    sH,
    activeSuit.color,
    'rgba(36, 20, 48, 0.94)'
  );

  const s3x = 772;
  const s3y = cy - 64;
  const s3W = 244;
  const s3H = 128;
  ctx.save();
  roundRectPath(ctx, s3x + 2, s3y + 4, s3W, s3H, 10);
  ctx.fillStyle = 'rgba(10, 4, 16, 0.55)';
  ctx.fill();

  roundRectPath(ctx, s3x, s3y, s3W, s3H, 10);
  ctx.fillStyle = 'rgba(26, 17, 36, 0.95)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.upGreenBright;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(s3x + 19, s3y + 24, 13, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.upGreenBright;
  ctx.fill();
  ctx.fillStyle = '#14261f';
  ctx.font = uiFont(900, 14);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('3', s3x + 19, s3y + 24.5);

  ctx.fillStyle = PALETTE.upGreenBright;
  ctx.font = uiFont(900, 12);
  ctx.textAlign = 'left';
  ctx.fillText('EVERY CARD REPRICES', s3x + 39, s3y + 24);

  roundRectPath(ctx, s3x + 12, s3y + 46, s3W - 24, 32, 7);
  ctx.fillStyle = PALETTE.upGreenBg;
  ctx.fill();
  ctx.strokeStyle = PALETTE.upGreen;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  drawSuitEmblem(ctx, activeSuit.id, s3x + 28, s3y + 62, 10);
  ctx.fillStyle = PALETTE.upGreenBright;
  ctx.font = uiFont(800, 12.5);
  ctx.textAlign = 'left';
  ctx.fillText(`${toName}: ${bonusAmt} ▲`, s3x + 44, s3y + 62);
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(700, 11);
  ctx.textAlign = 'right';
  ctx.fillText(`${act.boostedCount} cards`, s3x + s3W - 20, s3y + 62);

  roundRectPath(ctx, s3x + 12, s3y + 84, s3W - 24, 32, 7);
  ctx.fillStyle = PALETTE.downRedBg;
  ctx.fill();
  ctx.strokeStyle = PALETTE.downRed;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  drawSuitEmblem(ctx, oppSuit.id, s3x + 28, s3y + 100, 10);
  ctx.fillStyle = PALETTE.downRedBright;
  ctx.font = uiFont(800, 12.5);
  ctx.textAlign = 'left';
  ctx.fillText(`${oppSuit.name}: −1 ▼`, s3x + 44, s3y + 100);
  ctx.fillStyle = PALETTE.textSoft;
  ctx.font = uiFont(700, 11);
  ctx.textAlign = 'right';
  ctx.fillText(`${act.cutCount} cards`, s3x + s3W - 20, s3y + 100);
  ctx.restore();

  drawCurvedArrow(
    s1x + sW * 0.5,
    s1y - 2,
    s1x + sW * 0.42,
    cy,
    s2x + sW * 0.5,
    s2y + sH + 4,
    PALETTE.borderGoldBright
  );

  drawCurvedArrow(
    s2x + sW + 2,
    s2y + sH / 2,
    cx - R - 18,
    s2y + sH / 2 - 4,
    cx - R - 8,
    cy - 28,
    activeSuit.color
  );

  drawCurvedArrow(
    cx + R + 10,
    cy,
    cx + R + 24,
    cy - 4,
    s3x - 4,
    cy,
    PALETTE.upGreenBright
  );

  if (act.actor === 'player' && typeof act.slotIndex === 'number') {
    const slotX = 403 + act.slotIndex * (108 + 14) + 54;
    drawCurvedArrow(
      slotX,
      449,
      545,
      443,
      s1x + sW + 3,
      s1y + sH - 12,
      PALETTE.borderGoldBright
    );
  }
}
