// Procedural Canvas 2D renderer for Orchard Cards, Suit Icons, and Repricing Badges.

import { PALETTE, SUITS, EFFECTS } from './card-catalog.js';

export const uiFont = (weight, size, serif = false) =>
  `${weight} ${size}px ${serif ? 'Georgia, serif' : 'system-ui, -apple-system, sans-serif'}`;

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawSuitEmblem(ctx, suitId, cx, cy, r, variant = '') {
  const suit = SUITS[suitId] || SUITS.bloom;
  ctx.save();
  ctx.translate(cx, cy);

  if (suitId === 'bloom') {
    const petals = variant === 'magnolia' ? 6 : variant === 'sprout' ? 3 : 5;
    for (let i = 0; i < petals; i++) {
      const a = (i * Math.PI * 2) / petals - Math.PI / 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.48, r * 0.32, r * 0.46, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? suit.color : '#f57da6';
      ctx.fill();
      ctx.lineWidth = Math.max(1, r * 0.06);
      ctx.strokeStyle = suit.dark;
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.appleGold;
    ctx.fill();
    ctx.strokeStyle = suit.dark;
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.stroke();

    if (variant === 'briar' || variant === 'coronet' || variant === 'scion') {
      ctx.fillStyle = '#3b9b6a';
      ctx.beginPath();
      ctx.ellipse(-r * 0.62, r * 0.56, r * 0.28, r * 0.14, -0.5, 0, Math.PI * 2);
      ctx.ellipse(r * 0.62, r * 0.56, r * 0.28, r * 0.14, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (suitId === 'sun') {
    const rays = variant === 'pippin' || variant === 'sundial' ? 12 : 8;
    ctx.strokeStyle = suit.dark;
    ctx.fillStyle = suit.color;
    for (let i = 0; i < rays; i++) {
      const a = (i * Math.PI * 2) / rays;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-r * 0.13, -r * 0.56);
      ctx.lineTo(0, -r * 0.96);
      ctx.lineTo(r * 0.13, -r * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.08, 0, 0, r * 0.56);
    g.addColorStop(0, '#fff3c4');
    g.addColorStop(0.55, suit.color);
    g.addColorStop(1, suit.dark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.strokeStyle = suit.dark;
    ctx.stroke();

    if (variant === 'pear' || variant === 'peach' || variant === 'fig' || variant === 'apricot') {
      ctx.beginPath();
      ctx.arc(0, r * 0.06, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = '#fff3c4';
      ctx.globalAlpha = 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if (suitId === 'rain') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.bezierCurveTo(r * 0.68, -r * 0.15, r * 0.72, r * 0.75, 0, r * 0.85);
    ctx.bezierCurveTo(-r * 0.72, r * 0.75, -r * 0.68, -r * 0.15, 0, -r * 0.9);
    ctx.closePath();
    const g = ctx.createLinearGradient(-r * 0.4, -r * 0.6, r * 0.5, r * 0.8);
    g.addColorStop(0, suit.light);
    g.addColorStop(0.45, suit.color);
    g.addColorStop(1, suit.dark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.strokeStyle = suit.dark;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-r * 0.2, r * 0.15, r * 0.11, r * 0.28, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fill();

    if (variant === 'puddle' || variant === 'cistern' || variant === 'elder' || variant === 'weir') {
      ctx.beginPath();
      ctx.ellipse(0, r * 0.84, r * 0.65, r * 0.16, 0, 0, Math.PI * 2);
      ctx.strokeStyle = suit.color;
      ctx.lineWidth = Math.max(1, r * 0.06);
      ctx.stroke();
    }
  } else if (suitId === 'frost') {
    ctx.strokeStyle = suit.dark;
    ctx.lineWidth = Math.max(1.5, r * 0.11);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r * 0.86);
      ctx.moveTo(0, -r * 0.45);
      ctx.lineTo(-r * 0.24, -r * 0.66);
      ctx.moveTo(0, -r * 0.45);
      ctx.lineTo(r * 0.24, -r * 0.66);
      ctx.stroke();

      ctx.strokeStyle = suit.light;
      ctx.lineWidth = Math.max(1, r * 0.06);
      ctx.stroke();
      ctx.strokeStyle = suit.dark;
      ctx.lineWidth = Math.max(1.5, r * 0.11);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = suit.color;
    ctx.fill();
    ctx.strokeStyle = suit.dark;
    ctx.lineWidth = Math.max(1, r * 0.06);
    ctx.stroke();

    if (variant === 'holly') {
      ctx.fillStyle = '#e0425d';
      ctx.beginPath();
      ctx.arc(-r * 0.12, r * 0.08, r * 0.13, 0, Math.PI * 2);
      ctx.arc(r * 0.12, r * 0.08, r * 0.13, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.1, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawGoldenApple(ctx, cx, cy, r, earned = true) {
  ctx.save();
  ctx.translate(cx, cy);

  if (earned) {
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 190, 65, 0.22)';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.moveTo(0, -r * 0.55);
  ctx.bezierCurveTo(r * 0.72, -r * 0.85, r * 1.05, r * 0.15, r * 0.48, r * 0.78);
  ctx.bezierCurveTo(r * 0.18, r * 0.98, 0, r * 0.8, 0, r * 0.74);
  ctx.bezierCurveTo(0, r * 0.8, -r * 0.18, r * 0.98, -r * 0.48, r * 0.78);
  ctx.bezierCurveTo(-r * 1.05, r * 0.15, -r * 0.72, -r * 0.85, 0, -r * 0.55);
  ctx.closePath();

  if (earned) {
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.2, r * 0.1, 0, 0, r);
    g.addColorStop(0, PALETTE.appleShine);
    g.addColorStop(0.5, PALETTE.appleGold);
    g.addColorStop(1, '#b57416');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#734409';
    ctx.lineWidth = Math.max(1.2, r * 0.11);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.12, r * 0.14, r * 0.28, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255, 240, 220, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(216, 166, 75, 0.42)';
    ctx.lineWidth = Math.max(1.2, r * 0.1);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(0, -r * 0.52);
  ctx.quadraticCurveTo(r * 0.08, -r * 0.92, r * 0.2, -r * 0.98);
  ctx.strokeStyle = earned ? '#5c3818' : 'rgba(216,166,75,0.45)';
  ctx.lineWidth = Math.max(1.2, r * 0.12);
  ctx.stroke();

  if (earned) {
    ctx.beginPath();
    ctx.ellipse(r * 0.36, -r * 0.76, r * 0.28, r * 0.13, -0.45, 0, Math.PI * 2);
    ctx.fillStyle = '#47b875';
    ctx.fill();
  }

  ctx.restore();
}

export function drawOrchardCard(ctx, card, rect, opts = {}) {
  const {
    compact = false,
    playable = true,
    hovered = false,
    selected = false,
    hotkey = null,
    highlightTag = null,
    dimmed = false,
    owner = 'player',
  } = opts;

  const { x, y, w, h } = rect;
  const suit = SUITS[card.suit] || SUITS.bloom;
  const delta = card.seasonDelta || 0;
  const baseShown = card.effectiveBase ?? card.baseValue;
  const currVal = card.currentValue ?? card.baseValue;
  const repriced = currVal !== baseShown || delta !== 0;

  ctx.save();

  const liftY = hovered ? -10 : 0;
  ctx.translate(x, y + liftY);

  ctx.save();
  roundRectPath(ctx, 2, hovered ? 12 : 5, w, h, 11);
  ctx.fillStyle = hovered ? 'rgba(6, 2, 12, 0.56)' : 'rgba(6, 2, 12, 0.42)';
  ctx.fill();
  ctx.restore();

  if (hovered || highlightTag || (card.repricePulse && card.repricePulse > 0.05)) {
    ctx.save();
    roundRectPath(ctx, -3, -3, w + 6, h + 6, 13);
    if (highlightTag === '1') {
      ctx.strokeStyle = PALETTE.borderGoldBright;
      ctx.lineWidth = 3.5;
    } else if (delta > 0) {
      ctx.strokeStyle = PALETTE.upGreenBright;
      ctx.lineWidth = hovered ? 3 : 2.5;
    } else if (delta < 0) {
      ctx.strokeStyle = PALETTE.downRedBright;
      ctx.lineWidth = hovered ? 3 : 2.5;
    } else {
      ctx.strokeStyle = PALETTE.borderGoldBright;
      ctx.lineWidth = 2.5;
    }
    ctx.stroke();
    ctx.restore();
  }

  roundRectPath(ctx, 0, 0, w, h, 10);
  const bodyGrad = ctx.createLinearGradient(0, 0, 0, h);
  bodyGrad.addColorStop(0, PALETTE.creamPaper);
  bodyGrad.addColorStop(1, PALETTE.creamCardShade);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.lineWidth = delta !== 0 ? 2.4 : 1.8;
  ctx.strokeStyle =
    delta > 0
      ? PALETTE.upGreen
      : delta < 0
      ? PALETTE.downRed
      : playable
      ? suit.color
      : '#85758e';
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, 1, 1, w - 2, h - 2, 9);
  ctx.clip();

  const headerH = compact ? 24 : 28;
  const hdrGrad = ctx.createLinearGradient(0, 0, w, 0);
  hdrGrad.addColorStop(0, suit.dark);
  hdrGrad.addColorStop(0.55, suit.color);
  hdrGrad.addColorStop(1, suit.dark);
  ctx.fillStyle = hdrGrad;
  ctx.fillRect(0, 0, w, headerH);

  ctx.fillStyle = 'rgba(42, 23, 52, 0.06)';
  ctx.fillRect(0, h - (compact ? 26 : 36), w, compact ? 26 : 36);
  ctx.restore();

  const sapR = compact ? 10 : 12;
  const sapX = sapR + 5;
  const sapY = headerH / 2 + 1;
  ctx.beginPath();
  ctx.arc(sapX, sapY, sapR, 0, Math.PI * 2);
  ctx.fillStyle = dimmed ? '#7a162a' : playable || owner === 'keeper' ? '#1c2b3a' : '#4a2330';
  ctx.fill();
  ctx.lineWidth = dimmed ? 2 : 1.6;
  ctx.strokeStyle = dimmed
    ? PALETTE.downRedBright
    : card.cost === 0
    ? PALETTE.upGreenBright
    : PALETTE.sapCyan;
  ctx.stroke();

  ctx.fillStyle = dimmed ? '#ffd6de' : card.cost === 0 ? PALETTE.upGreenBright : '#ffffff';
  ctx.font = uiFont(800, compact ? 11 : 13);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), sapX, sapY + 0.5);

  ctx.fillStyle = '#ffffff';
  ctx.font = uiFont(800, compact ? 10 : 11);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(suit.name.toUpperCase(), sapX + sapR + 6, headerH / 2 + 1);

  if (delta !== 0) {
    const pillW = compact ? 36 : 42;
    const pillH = compact ? 18 : 20;
    const pillX = w - pillW - 4;
    const pillY = (headerH - pillH) / 2;
    roundRectPath(ctx, pillX, pillY, pillW, pillH, 6);
    ctx.fillStyle = delta > 0 ? PALETTE.upGreenBg : PALETTE.downRedBg;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = delta > 0 ? PALETTE.upGreenBright : PALETTE.downRedBright;
    ctx.stroke();

    ctx.fillStyle = delta > 0 ? PALETTE.upGreenBright : PALETTE.downRedBright;
    ctx.font = uiFont(800, compact ? 10 : 11);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const signStr = delta > 0 ? `+${delta}▲` : `${delta}▼`;
    ctx.fillText(signStr, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
  }

  const artY = compact ? headerH + 29 : headerH + 41;
  const artR = compact ? 19 : 25;

  ctx.beginPath();
  ctx.arc(w / 2, artY, artR + 3, 0, Math.PI * 2);
  ctx.fillStyle = suit.tint;
  ctx.fill();
  ctx.strokeStyle = 'rgba(42, 27, 46, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();

  drawSuitEmblem(ctx, card.suit, w / 2, artY, artR, card.art);

  const nameY = compact ? headerH + 59 : headerH + 79;
  ctx.fillStyle = PALETTE.inkDark;
  ctx.font = uiFont(700, compact ? 10.5 : 12);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, w / 2, nameY, w - 10);

  const eff = EFFECTS[card.effect];
  if (dimmed && !compact) {
    const pillY = headerH + 97;
    const pillW = Math.min(w - 14, 86);
    const pillH = 18;
    roundRectPath(ctx, (w - pillW) / 2, pillY - pillH / 2, pillW, pillH, 8);
    ctx.fillStyle = PALETTE.downRedBg;
    ctx.fill();
    ctx.strokeStyle = PALETTE.downRed;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = '#ffd6de';
    ctx.font = uiFont(800, 9.5);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`NEED ${card.cost} SAP`, w / 2, pillY + 0.5);
  } else if (eff && eff.id !== 'none' && !compact) {
    const effY = headerH + 97;
    const effW = Math.min(w - 16, 76);
    const effH = 17;
    roundRectPath(ctx, (w - effW) / 2, effY - effH / 2, effW, effH, 8);
    ctx.fillStyle = 'rgba(42, 23, 52, 0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(42, 23, 52, 0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#3b2447';
    ctx.font = uiFont(700, 10);
    ctx.fillText(eff.label, w / 2, effY + 0.5);
  } else if (eff && eff.id !== 'none' && compact) {
    ctx.fillStyle = '#5c416b';
    ctx.font = uiFont(700, 8.5);
    ctx.textAlign = 'left';
    ctx.fillText(eff.short, 7, h - 13);
  }

  const valBoxY = h - (compact ? 25 : 33);
  const valCenterY = valBoxY + (compact ? 11 : 15);

  if (repriced) {
    const oldX = compact ? w * 0.44 : w * 0.34;
    const newX = compact ? w * 0.76 : w * 0.68;

    ctx.fillStyle = '#5a4666';
    ctx.font = uiFont(800, compact ? 12.5 : 14);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const oldText = String(baseShown);
    ctx.fillText(oldText, oldX, valCenterY);

    ctx.strokeStyle = delta > 0 ? '#5a4666' : PALETTE.downRed;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(oldX - 7, valCenterY + 5);
    ctx.lineTo(oldX + 7, valCenterY - 5);
    ctx.stroke();

    ctx.fillStyle = delta > 0 ? PALETTE.upGreen : PALETTE.downRed;
    ctx.font = uiFont(700, compact ? 10 : 12);
    ctx.fillText('→', (oldX + newX) / 2, valCenterY);

    const pillR = compact ? 11 : 13;
    ctx.beginPath();
    ctx.arc(newX, valCenterY, pillR, 0, Math.PI * 2);
    ctx.fillStyle = delta > 0 ? PALETTE.upGreen : PALETTE.downRed;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = uiFont(900, compact ? 13 : 15);
    ctx.fillText(String(currVal), newX, valCenterY + 0.5);
  } else {
    const valX = compact ? w - 18 : w / 2;
    const pillR = compact ? 11 : 13;
    ctx.beginPath();
    ctx.arc(valX, valCenterY, pillR, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.inkDark;
    ctx.fill();
    ctx.strokeStyle = suit.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.creamPaper;
    ctx.font = uiFont(800, compact ? 13 : 14);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(currVal), valX, valCenterY + 0.5);
  }

  if (hotkey !== null && !compact) {
    const hkW = 20;
    const hkH = 18;
    roundRectPath(ctx, 6, h - hkH - 6, hkW, hkH, 5);
    ctx.fillStyle = dimmed ? PALETTE.downRedBg : PALETTE.bgPlum;
    ctx.fill();
    ctx.strokeStyle = dimmed ? PALETTE.downRed : PALETTE.borderGold;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = dimmed ? '#ffd6de' : PALETTE.textLight;
    ctx.font = uiFont(700, 10);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(hotkey), 6 + hkW / 2, h - hkH / 2 - 5.5);
  }

  ctx.restore();
}

export function drawEmptySlot(ctx, rect, slotNumber, isPlayer = true) {
  const { x, y, w, h } = rect;
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fillStyle = isPlayer ? 'rgba(49, 29, 62, 0.45)' : 'rgba(35, 20, 44, 0.42)';
  ctx.fill();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = isPlayer ? 'rgba(216, 166, 75, 0.36)' : 'rgba(180, 150, 200, 0.25)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(216, 166, 75, 0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 18);
  ctx.lineTo(x + w - 14, y + h - 18);
  ctx.moveTo(x + w - 14, y + 18);
  ctx.lineTo(x + 14, y + h - 18);
  ctx.stroke();

  ctx.fillStyle = 'rgba(203, 188, 214, 0.36)';
  ctx.font = uiFont(700, 11);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SLOT ${slotNumber}`, x + w / 2, y + h / 2);
  ctx.restore();
}
