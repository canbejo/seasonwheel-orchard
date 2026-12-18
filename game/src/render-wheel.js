/**
 * Procedural Canvas 2D Giant Season Wheel (hero centerpiece of the board).
 */

import { OPPOSITE_SUIT, PALETTE, SUITS, SUIT_INDEX, SUIT_META } from './card-catalog.js';
import { drawSuitGlyph, roundRectPath } from './render-icons.js';

export const WHEEL_CENTER = { x: 640, y: 310, radius: 88 };

export function renderSeasonWheel(ctx, state, hoverCard, timeSec) {
  const { x: cx, y: cy, radius: r } = WHEEL_CENTER;
  const activeSuit = state.activeSeason;
  const oppositeSuit = OPPOSITE_SUIT[activeSuit];

  ctx.save();

  // Ambient aura matching active season
  const activeMeta = SUIT_META[activeSuit];
  const aura = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r + 48);
  aura.addColorStop(0, activeMeta.tint);
  aura.addColorStop(0.65, 'rgba(35, 22, 44, 0.25)');
  aura.addColorStop(1, 'rgba(22, 14, 28, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 48, 0, Math.PI * 2);
  ctx.fill();

  // Outer brass & plum bezel
  ctx.beginPath();
  ctx.arc(cx, cy, r + 11, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1123';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.borderGold;
  ctx.stroke();

  // Rotating Wheel Sectors
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.wheelAngle);

  for (let i = 0; i < SUITS.length; i++) {
    const suit = SUITS[i];
    const meta = SUIT_META[suit];
    // Sector i centered at -PI/2 + i*PI/2 so wheelAngle=0 puts Bloom at top (-PI/2)
    const midAngle = -Math.PI / 2 + i * (Math.PI / 2);
    const startAngle = midAngle - Math.PI / 4;
    const endAngle = midAngle + Math.PI / 4;
    const isActive = suit === activeSuit;
    const isOpposite = suit === oppositeSuit;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, startAngle, endAngle);
    ctx.closePath();

    const wedgeGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, r);
    if (isActive) {
      wedgeGrad.addColorStop(0, meta.deep);
      wedgeGrad.addColorStop(0.55, meta.accent);
      wedgeGrad.addColorStop(1, meta.bright);
    } else if (isOpposite) {
      wedgeGrad.addColorStop(0, '#1e1326');
      wedgeGrad.addColorStop(1, '#3b1e34');
    } else {
      wedgeGrad.addColorStop(0, '#22152b');
      wedgeGrad.addColorStop(1, meta.deep);
    }
    ctx.fillStyle = wedgeGrad;
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = PALETTE.bgDeep;
    ctx.stroke();

    // Inner arc accent
    ctx.beginPath();
    ctx.arc(0, 0, r - 8, startAngle + 0.08, endAngle - 0.08);
    ctx.lineWidth = isActive ? 4 : 2;
    ctx.strokeStyle = isActive ? '#ffffff' : meta.accent;
    ctx.stroke();

    // Suit Glyph & Label inside quadrant
    const iconDist = r * 0.62;
    const ix = Math.cos(midAngle) * iconDist;
    const iy = Math.sin(midAngle) * iconDist;
    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(midAngle + Math.PI / 2);
    drawSuitGlyph(ctx, suit, 0, -5, 16, isActive ? '#ffffff' : meta.bright);
    ctx.fillStyle = isActive ? '#ffffff' : PALETTE.cream;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(suit.toUpperCase(), 0, 19);
    ctx.restore();
  }

  // Rim tick studs
  for (let t = 0; t < 16; t++) {
    const a = (t * Math.PI * 2) / 16;
    ctx.fillStyle = t % 4 === 0 ? PALETTE.gold : '#6b4d82';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (r + 5.5), Math.sin(a) * (r + 5.5), t % 4 === 0 ? 3 : 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end wheel rotation

  // Ghost hover preview arc when hovering a hand card that turns the wheel
  if (hoverCard && hoverCard.suit !== activeSuit) {
    const targetIdx = SUIT_INDEX[hoverCard.suit];
    const currentIdx = SUIT_INDEX[activeSuit];
    const relOffset = (targetIdx - currentIdx) * (Math.PI / 2);
    const previewAngle = -Math.PI / 2 + relOffset;
    const previewMeta = SUIT_META[hoverCard.suit];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = previewMeta.bright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r + 17, -Math.PI / 2, previewAngle, relOffset < 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = previewMeta.bright;
    ctx.beginPath();
    ctx.arc(Math.cos(previewAngle) * (r + 17), Math.sin(previewAngle) * (r + 17), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Center Hub Medallion
  ctx.beginPath();
  ctx.arc(cx, cy, 31, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1123';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.borderGold;
  ctx.stroke();

  drawSuitGlyph(ctx, activeSuit, cx, cy - 8, 11, activeMeta.bright);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(activeSuit.toUpperCase(), cx, cy + 12);

  // TOP (12 o'clock) Active Pointer + Green "+2 ▲" Banner
  const pulse = state.repriceFlashTimer > 0 ? 1 + Math.sin(timeSec * 14) * 0.05 : 1;
  ctx.save();
  ctx.translate(cx, cy - r - 12);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = PALETTE.green;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(-12, -4);
  ctx.lineTo(12, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  roundRectPath(ctx, -64, -29, 128, 24, 12);
  ctx.fillStyle = '#113c24';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = PALETTE.greenBright;
  ctx.stroke();
  ctx.fillStyle = PALETTE.greenBright;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${activeSuit.toUpperCase()}  +2 ▲`, 0, -17);
  ctx.restore();

  // BOTTOM (6 o'clock) Opposite Pointer + Red "-1 ▼" Banner
  ctx.save();
  ctx.translate(cx, cy + r + 12);
  ctx.fillStyle = PALETTE.red;
  ctx.strokeStyle = '#ffd0d5';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(-10, 4);
  ctx.lineTo(10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  roundRectPath(ctx, -64, 5, 128, 23, 11);
  ctx.fillStyle = '#4a1520';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = PALETTE.redBright;
  ctx.stroke();
  ctx.fillStyle = PALETTE.redBright;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${oppositeSuit.toUpperCase()}  −1 ▼`, 0, 17);
  ctx.restore();

  ctx.restore();
}
