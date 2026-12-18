/**
 * Shared Canvas 2D geometry helpers and 36 unique procedural card & boon icons.
 */

import { PALETTE, SUIT_META } from './card-catalog.js';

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

export function drawSuitGlyph(ctx, suit, cx, cy, r, colorOverride = null) {
  const meta = SUIT_META[suit];
  const color = colorOverride || meta.accent;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, r * 0.16);

  if (suit === 'Bloom') {
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.52, r * 0.28, r * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.cream;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (suit === 'Sun') {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58);
      ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  } else if (suit === 'Rain') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.92);
    ctx.bezierCurveTo(r * 0.65, -r * 0.1, r * 0.68, r * 0.45, 0, r * 0.88);
    ctx.bezierCurveTo(-r * 0.68, r * 0.45, -r * 0.65, -r * 0.1, 0, -r * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, r * 0.18, r * 0.1, r * 0.24, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Frost snowflake crystal
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r * 0.9);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.24, -r * 0.76);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.24, -r * 0.76);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawAppleIcon(ctx, cx, cy, r, filled = true) {
  ctx.save();
  ctx.translate(cx, cy);
  if (filled) {
    const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
    grad.addColorStop(0, '#ffe896');
    grad.addColorStop(0.55, '#f0b63a');
    grad.addColorStop(1, '#b67414');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = 'rgba(246, 239, 226, 0.12)';
  }
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.52);
  ctx.bezierCurveTo(r * 0.72, -r * 0.85, r * 1.0, -r * 0.05, r * 0.45, r * 0.72);
  ctx.bezierCurveTo(r * 0.2, r * 0.95, 0, r * 0.78, 0, r * 0.72);
  ctx.bezierCurveTo(0, r * 0.78, -r * 0.2, r * 0.95, -r * 0.45, r * 0.72);
  ctx.bezierCurveTo(-r * 1.0, -r * 0.05, -r * 0.72, -r * 0.85, 0, -r * 0.52);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = filled ? '#fff2be' : 'rgba(246, 239, 226, 0.28)';
  ctx.stroke();

  // Stem & leaf
  ctx.strokeStyle = filled ? '#6f4219' : 'rgba(246,239,226,0.28)';
  ctx.lineWidth = Math.max(1.5, r * 0.15);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.48);
  ctx.quadraticCurveTo(r * 0.08, -r * 0.85, r * 0.25, -r * 0.95);
  ctx.stroke();

  if (filled) {
    ctx.fillStyle = '#52e394';
    ctx.beginPath();
    ctx.ellipse(r * 0.26, -r * 0.72, r * 0.24, r * 0.12, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSapDrop(ctx, cx, cy, r, filled = true, warnRed = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.75, -r * 0.1, r * 0.75, r * 0.6, 0, r * 0.92);
  ctx.bezierCurveTo(-r * 0.75, r * 0.6, -r * 0.75, -r * 0.1, 0, -r);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = warnRed ? PALETTE.red : PALETTE.sap;
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, r * 0.22, r * 0.11, r * 0.24, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(65, 199, 184, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(65, 199, 184, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw one of 36 distinct procedural botanical/weather card icons.
 */
export function drawCardIcon(ctx, iconId, suit, cx, cy, r) {
  const meta = SUIT_META[suit];
  const primary = meta.accent;
  const dark = meta.deep;
  const light = meta.bright;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft emblem disc behind icon
  ctx.fillStyle = meta.tint;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = primary;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  switch (iconId) {
    // ================= 9 BLOOM ICONS =================
    case 'cherry_bud': {
      ctx.strokeStyle = '#5c3b2c';
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, r * 0.55);
      ctx.quadraticCurveTo(0, r * 0.1, r * 0.35, -r * 0.45);
      ctx.stroke();
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.1, r * 0.24, r * 0.38, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.ellipse(r * 0.22, -r * 0.25, r * 0.18, r * 0.28, 0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'clover_trio': {
      ctx.strokeStyle = '#2e7d52';
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.65);
      ctx.lineTo(0, -r * 0.05);
      ctx.stroke();
      const offsets = [
        [0, -r * 0.34],
        [-r * 0.32, 0.06 * r],
        [r * 0.32, 0.06 * r],
      ];
      for (const [ox, oy] of offsets) {
        ctx.fillStyle = ox === 0 ? primary : light;
        ctx.beginPath();
        ctx.arc(ox, oy, r * 0.27, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'thorn_rose': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52);
        ctx.lineTo(Math.cos(a + 0.18) * r * 0.82, Math.sin(a + 0.18) * r * 0.82);
        ctx.lineTo(Math.cos(a - 0.18) * r * 0.58, Math.sin(a - 0.18) * r * 0.58);
        ctx.fill();
      }
      drawSuitGlyph(ctx, 'Bloom', 0, 0, r * 0.38, primary);
      break;
    }
    case 'nectar_cup': {
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, -r * 0.25);
      ctx.quadraticCurveTo(-r * 0.42, r * 0.55, 0, r * 0.55);
      ctx.quadraticCurveTo(r * 0.42, r * 0.55, r * 0.48, -r * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.25, r * 0.48, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#41c7b8';
      ctx.beginPath();
      ctx.arc(0, -r * 0.56, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'plum_branch': {
      ctx.strokeStyle = '#5c3b2c';
      ctx.lineWidth = r * 0.11;
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, r * 0.35);
      ctx.lineTo(r * 0.62, -r * 0.35);
      ctx.stroke();
      drawSuitGlyph(ctx, 'Bloom', -r * 0.22, -r * 0.05, r * 0.28, light);
      drawSuitGlyph(ctx, 'Bloom', r * 0.28, -r * 0.3, r * 0.24, primary);
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(r * 0.12, r * 0.26, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'pollen_swirl': {
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      for (let t = 0; t < 24; t++) {
        const a = t * 0.38;
        const rad = t * (r * 0.028);
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        ctx.fillStyle = i % 2 === 0 ? PALETTE.gold : light;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'flower_wreath': {
      ctx.strokeStyle = '#3c7a52';
      ctx.lineWidth = r * 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.fillStyle = i % 2 === 0 ? primary : light;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, r * 0.17, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'canopy_arch': {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, r * 0.15, r * 0.62, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.05, r * 0.34, 0, Math.PI * 2);
      ctx.arc(r * 0.25, -r * 0.05, r * 0.34, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.26, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5c3b2c';
      ctx.lineWidth = r * 0.14;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.1);
      ctx.lineTo(0, r * 0.68);
      ctx.stroke();
      break;
    }
    case 'royal_bloom': {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.moveTo(-r * 0.56, r * 0.35);
      ctx.lineTo(-r * 0.62, -r * 0.3);
      ctx.lineTo(-r * 0.22, 0);
      ctx.lineTo(0, -r * 0.56);
      ctx.lineTo(r * 0.22, 0);
      ctx.lineTo(r * 0.62, -r * 0.3);
      ctx.lineTo(r * 0.56, r * 0.35);
      ctx.closePath();
      ctx.fill();
      drawSuitGlyph(ctx, 'Bloom', 0, r * 0.16, r * 0.24, primary);
      break;
    }

    // ================= 9 SUN ICONS =================
    case 'sun_sprout': {
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(0, r * 0.35, r * 0.42, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#3b8c54';
      ctx.lineWidth = r * 0.11;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.35);
      ctx.lineTo(0, -r * 0.4);
      ctx.stroke();
      ctx.fillStyle = '#52e394';
      ctx.beginPath();
      ctx.ellipse(-r * 0.24, -r * 0.25, r * 0.24, r * 0.12, -0.5, 0, Math.PI * 2);
      ctx.ellipse(r * 0.24, -r * 0.32, r * 0.24, r * 0.12, 0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'golden_fig': {
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.bezierCurveTo(r * 0.32, -r * 0.2, r * 0.65, r * 0.1, r * 0.45, r * 0.52);
      ctx.bezierCurveTo(r * 0.22, r * 0.72, -r * 0.22, r * 0.72, -r * 0.45, r * 0.52);
      ctx.bezierCurveTo(-r * 0.65, r * 0.1, -r * 0.32, -r * 0.2, 0, -r * 0.62);
      ctx.fill();
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, r * 0.24, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sun_trellis': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.11;
      for (let x = -0.35; x <= 0.36; x += 0.35) {
        ctx.beginPath();
        ctx.moveTo(r * x, -r * 0.55);
        ctx.lineTo(r * x, r * 0.55);
        ctx.stroke();
      }
      for (let y = -0.35; y <= 0.36; y += 0.35) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, r * y);
        ctx.lineTo(r * 0.55, r * y);
        ctx.stroke();
      }
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'resin_drop': {
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.68);
      ctx.bezierCurveTo(r * 0.52, -r * 0.05, r * 0.55, r * 0.45, 0, r * 0.68);
      ctx.bezierCurveTo(-r * 0.55, r * 0.45, -r * 0.52, -r * 0.05, 0, -r * 0.68);
      ctx.fill();
      ctx.fillStyle = '#fff5cf';
      ctx.beginPath();
      ctx.arc(-r * 0.14, r * 0.12, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sundial': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.18, r * 0.62, r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.18);
      ctx.lineTo(0, -r * 0.58);
      ctx.lineTo(r * 0.38, r * 0.12);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'sun_prism': {
      ctx.fillStyle = light;
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(r * 0.58, r * 0.45);
      ctx.lineTo(-r * 0.58, r * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = PALETTE.red;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.1);
      ctx.lineTo(r * 0.72, r * 0.15);
      ctx.stroke();
      break;
    }
    case 'apricot_pair': {
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(-r * 0.24, r * 0.1, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(r * 0.26, r * 0.16, r * 0.31, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3c8c54';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.42, r * 0.26, r * 0.12, -0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'radiant_shield': {
      ctx.fillStyle = primary;
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(r * 0.52, -r * 0.38);
      ctx.lineTo(r * 0.42, r * 0.22);
      ctx.lineTo(0, r * 0.64);
      ctx.lineTo(-r * 0.42, r * 0.22);
      ctx.lineTo(-r * 0.52, -r * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSuitGlyph(ctx, 'Sun', 0, -r * 0.02, r * 0.26, '#fff8dc');
      break;
    }
    case 'solar_crown': {
      drawSuitGlyph(ctx, 'Sun', 0, 0, r * 0.62, primary);
      ctx.strokeStyle = '#fff5cf';
      ctx.lineWidth = r * 0.09;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    // ================= 9 RAIN ICONS =================
    case 'dew_fern': {
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, r * 0.58);
      ctx.quadraticCurveTo(-r * 0.25, -r * 0.45, r * 0.35, -r * 0.38);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? primary : light;
        ctx.beginPath();
        ctx.ellipse(-r * 0.2 + i * r * 0.14, r * 0.25 - i * r * 0.18, r * 0.2, r * 0.08, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'brook_ripple': {
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.11;
      for (const y of [-0.32, 0, 0.32]) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.58, r * y);
        ctx.quadraticCurveTo(-r * 0.2, r * (y - 0.18), 0, r * y);
        ctx.quadraticCurveTo(r * 0.2, r * (y + 0.18), r * 0.58, r * y);
        ctx.stroke();
      }
      break;
    }
    case 'willow_bough': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.11;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.42);
      ctx.quadraticCurveTo(0, -r * 0.65, r * 0.55, -r * 0.35);
      ctx.stroke();
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.09;
      for (const x of [-0.38, -0.12, 0.14, 0.4]) {
        ctx.beginPath();
        ctx.moveTo(r * x, -r * 0.45);
        ctx.lineTo(r * (x - 0.05), r * 0.52);
        ctx.stroke();
      }
      break;
    }
    case 'rain_vessel': {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-r * 0.38, -r * 0.22);
      ctx.lineTo(r * 0.38, -r * 0.22);
      ctx.lineTo(r * 0.28, r * 0.56);
      ctx.lineTo(-r * 0.28, r * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = light;
      ctx.fillRect(-r * 0.42, -r * 0.34, r * 0.84, r * 0.14);
      drawSuitGlyph(ctx, 'Rain', 0, r * 0.16, r * 0.22, '#e2ffff');
      break;
    }
    case 'mist_lantern': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.1;
      ctx.strokeRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.72);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, -r * 0.32);
      ctx.lineTo(0, -r * 0.62);
      ctx.lineTo(r * 0.4, -r * 0.32);
      ctx.closePath();
      ctx.fillStyle = primary;
      ctx.fill();
      break;
    }
    case 'storm_cloud': {
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.08, r * 0.28, 0, Math.PI * 2);
      ctx.arc(r * 0.22, -r * 0.05, r * 0.25, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.24, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = light;
      ctx.lineWidth = r * 0.1;
      for (const x of [-0.28, 0, 0.28]) {
        ctx.beginPath();
        ctx.moveTo(r * x, r * 0.22);
        ctx.lineTo(r * (x - 0.1), r * 0.56);
        ctx.stroke();
      }
      break;
    }
    case 'rain_plum': {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(-r * 0.12, r * 0.02, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(-r * 0.2, -r * 0.08, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sluice_gate': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.13;
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, -r * 0.52);
      ctx.lineTo(-r * 0.48, r * 0.56);
      ctx.moveTo(r * 0.48, -r * 0.52);
      ctx.lineTo(r * 0.48, r * 0.56);
      ctx.moveTo(-r * 0.56, -r * 0.22);
      ctx.lineTo(r * 0.56, -r * 0.22);
      ctx.stroke();
      ctx.fillStyle = light;
      ctx.fillRect(-r * 0.34, -r * 0.1, r * 0.68, r * 0.62);
      break;
    }
    case 'water_wheel': {
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
        ctx.stroke();
      }
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // ================= 9 FROST ICONS =================
    case 'snowdrop': {
      ctx.strokeStyle = '#387066';
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.18, r * 0.6);
      ctx.quadraticCurveTo(-r * 0.22, -r * 0.52, r * 0.2, -r * 0.35);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = primary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.35);
      ctx.lineTo(r * 0.48, r * 0.18);
      ctx.lineTo(-r * 0.04, r * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'frost_lichen': {
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7;
        const dist = i === 0 ? 0 : r * 0.36;
        ctx.fillStyle = i % 2 === 0 ? light : primary;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'ice_bark': {
      ctx.fillStyle = dark;
      ctx.fillRect(-r * 0.35, -r * 0.56, r * 0.7, r * 1.12);
      ctx.strokeStyle = light;
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -r * 0.42);
      ctx.lineTo(r * 0.18, -r * 0.05);
      ctx.lineTo(-r * 0.16, r * 0.42);
      ctx.stroke();
      break;
    }
    case 'icicle_drip': {
      ctx.fillStyle = light;
      for (const [x, h] of [[-0.36, 0.75], [0, 0.98], [0.36, 0.65]]) {
        ctx.beginPath();
        ctx.moveTo(r * (x - 0.16), -r * 0.48);
        ctx.lineTo(r * (x + 0.16), -r * 0.48);
        ctx.lineTo(r * x, -r * 0.48 + r * h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(0, r * 0.64, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'frost_lens': {
      ctx.fillStyle = 'rgba(150, 208, 255, 0.42)';
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.66);
      ctx.lineTo(r * 0.52, 0);
      ctx.lineTo(0, r * 0.66);
      ctx.lineTo(-r * 0.52, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-r * 0.12, -r * 0.14, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wind_chime': {
      ctx.strokeStyle = dark;
      ctx.lineWidth = r * 0.11;
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, -r * 0.45);
      ctx.lineTo(r * 0.48, -r * 0.45);
      ctx.stroke();
      for (const [x, len] of [[-0.28, 0.72], [0, 0.94], [0.28, 0.62]]) {
        ctx.fillStyle = x === 0 ? light : primary;
        ctx.fillRect(r * (x - 0.08), -r * 0.42, r * 0.16, r * len);
      }
      break;
    }
    case 'frosted_apple': {
      drawAppleIcon(ctx, 0, r * 0.08, r * 0.52, true);
      ctx.strokeStyle = '#e8f7ff';
      ctx.lineWidth = r * 0.09;
      ctx.beginPath();
      ctx.arc(r * 0.18, -r * 0.05, r * 0.16, 0, Math.PI);
      ctx.stroke();
      break;
    }
    case 'rime_gate': {
      ctx.strokeStyle = primary;
      ctx.lineWidth = r * 0.15;
      ctx.beginPath();
      ctx.arc(0, r * 0.05, r * 0.46, Math.PI, 0);
      ctx.lineTo(r * 0.46, r * 0.56);
      ctx.moveTo(-r * 0.46, r * 0.05);
      ctx.lineTo(-r * 0.46, r * 0.56);
      ctx.stroke();
      drawSuitGlyph(ctx, 'Frost', 0, r * 0.2, r * 0.24, light);
      break;
    }
    case 'crystal_spire': {
      ctx.fillStyle = primary;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = r * 0.08;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.72);
      ctx.lineTo(r * 0.34, r * 0.1);
      ctx.lineTo(r * 0.2, r * 0.62);
      ctx.lineTo(-r * 0.2, r * 0.62);
      ctx.lineTo(-r * 0.34, r * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    default: {
      drawSuitGlyph(ctx, suit, 0, 0, r * 0.6, primary);
      break;
    }
  }

  ctx.restore();
}
