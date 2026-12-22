// Retina HTML5 2D Canvas renderer for Hazel's Prism Castle.
// Renders storybook day/night backgrounds, caustic prism grass reflections,
// glowing lantern halos, authentic translucent Magna-Tiles with X-ribs and silver magnets,
// puzzle props, golden magnetic snap arcs, Pip & Rosie, and physics effects.

import {
  BEAM_COLORS,
  COLORS,
  GRID_COLS,
  GRID_ROWS,
  getTileBounds,
  getTilePolygon,
  getTileSize,
  normalizeRot,
} from './config.js';
import { findBlueprintMatch, getGroundedIds } from './engine.js';
import { drawPip, drawRosie } from './characters.js';

export function computeStageMetrics(viewW, viewH, opts = {}) {
  const {
    viewCols = GRID_COLS,
    viewRows = GRID_ROWS,
    centerGx = viewCols / 2,
    tallTray = false,
    bottomInset = null,
  } = opts;
  const portrait = viewH > viewW;
  const topSafe = viewW <= 680 ? 106 : Math.max(72, Math.min(96, viewH * 0.105));
  // The live game passes the measured tray height; photos use the estimate below
  const bottomSafe = bottomInset !== null
    ? bottomInset
    : tallTray
    ? portrait
      ? Math.max(182, Math.min(220, viewH * 0.21))
      : viewW < 1024
      ? Math.max(156, Math.min(194, viewH * 0.22))
      : Math.max(166, Math.min(190, viewH * 0.21))
    : portrait
    ? Math.max(150, Math.min(188, viewH * 0.175))
    : Math.max(114, Math.min(138, viewH * 0.165));
  const sideSafe = portrait ? 12 : 28;

  const availW = Math.max(240, viewW - sideSafe * 2);
  const availH = Math.max(150, viewH - topSafe - bottomSafe);

  const unit = Math.min(availW / viewCols, availH / viewRows);
  const boardW = unit * viewCols;
  const boardH = unit * viewRows;
  const originX = viewW / 2 - centerGx * unit;
  const groundY = viewH - bottomSafe - 14;
  const visibleRows = Math.max(viewRows, Math.floor((groundY - topSafe) / unit));

  return {
    viewW,
    viewH,
    unit,
    boardW,
    boardH,
    originX,
    groundY,
    topSafe,
    bottomSafe,
    portrait,
    viewCols,
    viewRows,
    visibleRows,
    centerGx,
  };
}

export function worldToScreen(wx, wy, m) {
  return {
    x: m.originX + wx * m.unit,
    y: m.groundY - wy * m.unit,
  };
}

export function screenToWorld(sx, sy, m) {
  return {
    x: (sx - m.originX) / m.unit,
    y: (m.groundY - sy) / m.unit,
  };
}

function drawCoverImage(ctx, img, viewW, viewH, anchorY = 0.72) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return false;
  const scale = Math.max(viewW / iw, viewH / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (viewW - dw) / 2;
  const dy = (viewH - dh) * anchorY;
  ctx.drawImage(img, dx, dy, dw, dh);
  return true;
}

function drawFallbackBackdrop(ctx, viewW, viewH, nightMix) {
  const sky = ctx.createLinearGradient(0, 0, 0, viewH);
  if (nightMix < 0.5) {
    sky.addColorStop(0, '#D7E8F0');
    sky.addColorStop(0.55, '#FAF0CE');
    sky.addColorStop(1, '#A5C26E');
  } else {
    sky.addColorStop(0, '#1D3354');
    sky.addColorStop(0.58, '#2D586F');
    sky.addColorStop(1, '#31543E');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, viewH);
}

function buildShapePath(ctx, tile, m, offsetPx = 0) {
  const { shape, gx, gy, rot = 0 } = tile;
  const r = normalizeRot(rot);
  const sz = getTileSize(shape, r);
  const x = m.originX + gx * m.unit + offsetPx;
  const y = m.groundY - (gy + sz.h) * m.unit + offsetPx;
  const w = sz.w * m.unit;
  const h = sz.h * m.unit;

  ctx.beginPath();

  if (shape === 'battlement') {
    const merlonH = h * 0.28;
    const cw = w / 5;
    ctx.moveTo(x, y);
    ctx.lineTo(x + cw, y);
    ctx.lineTo(x + cw, y + merlonH);
    ctx.lineTo(x + cw * 2, y + merlonH);
    ctx.lineTo(x + cw * 2, y);
    ctx.lineTo(x + cw * 3, y);
    ctx.lineTo(x + cw * 3, y + merlonH);
    ctx.lineTo(x + cw * 4, y + merlonH);
    ctx.lineTo(x + cw * 4, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    return { x, y, w, h, closedOuter: true };
  }

  if (shape === 'doorway') {
    const archW = w * 0.56;
    const archLeft = x + (w - archW) / 2;
    const archRight = archLeft + archW;
    const archRadius = archW / 2;
    const springY = y + h - h * 0.38;
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(archRight, y + h);
    ctx.lineTo(archRight, springY);
    ctx.arc(x + w / 2, springY, archRadius, 0, Math.PI, true);
    ctx.lineTo(archLeft, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    return { x, y, w, h, archLeft, archRight, archRadius, springY };
  }

  if (shape === 'bridge_arch') {
    const archW = w * 0.68;
    const archLeft = x + (w - archW) / 2;
    const archRight = archLeft + archW;
    const archTop = y + h * 0.32;
    const springY = y + h * 0.82;
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(archRight, y + h);
    ctx.lineTo(archRight, springY);
    ctx.ellipse(x + w / 2, springY, archW / 2, springY - archTop, 0, 0, Math.PI, true);
    ctx.lineTo(archLeft, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    return { x, y, w, h, archLeft, archRight, archTop, springY };
  }

  if (shape === 'dome') {
    ctx.moveTo(x, y + h);
    ctx.bezierCurveTo(x, y + h * 0.16, x + w * 0.25, y, x + w * 0.5, y);
    ctx.bezierCurveTo(x + w * 0.75, y, x + w, y + h * 0.16, x + w, y + h);
    ctx.closePath();
    return { x, y, w, h, isDome: true };
  }

  if (shape === 'quarter_pipe') {
    // Build smooth concave quarter-circle chute honoring flipX and rot!
    const { gx, gy, flipX = false } = tile;
    const steps = 10;
    const localPts = [{ x: 0, y: 0 }, { x: 0, y: 2 }];
    for (let i = 0; i <= steps; i += 1) {
      const a = Math.PI + (Math.PI / 2) * (i / steps);
      localPts.push({ x: 2 + Math.cos(a) * 2, y: 2 + Math.sin(a) * 2 });
    }
    const rad = (-r * Math.PI) / 180;
    const cosR = Math.cos(rad);
    const sinR = Math.sin(rad);
    const transformed = localPts.map((pt) => {
      const fx = flipX ? 2 - pt.x : pt.x;
      const dx = fx - 1;
      const dy = pt.y - 1;
      return {
        x: gx + 1 + dx * cosR - dy * sinR,
        y: gy + 1 + dx * sinR + dy * cosR,
      };
    });
    transformed.forEach((pt, idx) => {
      const sx = m.originX + pt.x * m.unit + offsetPx;
      const sy = m.groundY - pt.y * m.unit + offsetPx;
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    return { x, y, w, h, isQuarterPipe: true, curvePts: transformed.slice(2) };
  }

  if (shape === 'gothic_arch') {
    // Outer square
    ctx.rect(x, y, w, h);
    // Counter-clockwise pointed lancet cutout for evenodd fill
    const wx = x + w * 0.24;
    const wr = x + w * 0.76;
    const wb = y + h * 0.84;
    const ws = y + h * 0.44;
    const peakY = y + h * 0.14;
    const cx = x + w * 0.5;
    ctx.moveTo(cx, peakY);
    ctx.quadraticCurveTo(wx, ws * 0.92 + peakY * 0.08, wx, ws);
    ctx.lineTo(wx, wb);
    ctx.lineTo(wr, wb);
    ctx.lineTo(wr, ws);
    ctx.quadraticCurveTo(wr, ws * 0.92 + peakY * 0.08, cx, peakY);
    ctx.closePath();
    return { x, y, w, h, cutout: { wx, wr, wb, ws, peakY, cx } };
  }

  const poly = getTilePolygon(tile);
  poly.forEach((pt, idx) => {
    const sx = m.originX + pt.x * m.unit + offsetPx;
    const sy = m.groundY - pt.y * m.unit + offsetPx;
    if (idx === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.closePath();
  return { x, y, w, h, poly };
}

function drawMagnetDots(ctx, tile, m, nightMix) {
  const poly = getTilePolygon(tile);
  const dotR = Math.max(1.8, m.unit * 0.068);

  ctx.save();
  for (let i = 0; i < poly.length; i += 1) {
    const a = worldToScreen(poly[i].x, poly[i].y, m);
    const b = worldToScreen(poly[(i + 1) % poly.length].x, poly[(i + 1) % poly.length].y, m);
    const lenWorld = Math.hypot(poly[(i + 1) % poly.length].x - poly[i].x, poly[(i + 1) % poly.length].y - poly[i].y);
    const nx = -(b.y - a.y) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
    const ny = (b.x - a.x) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
    // Push dot slightly inward (centroid check)
    const cx = poly.reduce((s, p) => s + p.x, 0) / poly.length;
    const cy = poly.reduce((s, p) => s + p.y, 0) / poly.length;
    const sc = worldToScreen(cx, cy, m);
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    const sign = (sc.x - midX) * nx + (sc.y - midY) * ny >= 0 ? 1 : -1;
    const inset = dotR * 1.9;

    const fracs = lenWorld >= 3.2 ? [0.16, 0.38, 0.62, 0.84] : [0.25, 0.75];
    for (const f of fracs) {
      const px = a.x + (b.x - a.x) * f + nx * sign * inset;
      const py = a.y + (b.y - a.y) * f + ny * sign * inset;
      ctx.fillStyle = nightMix > 0.4 ? 'rgba(220, 235, 255, 0.85)' : 'rgba(235, 240, 248, 0.9)';
      ctx.strokeStyle = 'rgba(70, 82, 98, 0.55)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(px, py, dotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRoseMedallion(ctx, cx, cy, r, nightMix, t) {
  ctx.save();
  ctx.translate(cx, cy);

  // Backlit glow
  if (nightMix > 0.08) {
    const rad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.85);
    rad.addColorStop(0, `rgba(255, 230, 150, ${0.72 * nightMix})`);
    rad.addColorStop(0.5, `rgba(186, 128, 255, ${0.35 * nightMix})`);
    rad.addColorStop(1, 'rgba(186, 128, 255, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft outer rim
  ctx.fillStyle = '#FFF4D8';
  ctx.strokeStyle = '#4B2878';
  ctx.lineWidth = Math.max(1.8, r * 0.09);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 12 stained-glass petals (fuller jewel wedges filling the rose window)
  const petals = 12;
  const petalPalette = [
    '#FF5C82',
    '#FFB838',
    '#4CD688',
    '#3BA2F6',
    '#A464F2',
    '#2FD6D6',
  ];
  const shimmer = Math.sin(t * 2.1) * 0.06 + 0.94;
  for (let i = 0; i < petals; i += 1) {
    const a = (Math.PI * 2 * i) / petals - Math.PI / 2;
    const da = (Math.PI * 2) / petals;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - da * 0.46) * r * 0.62, Math.sin(a - da * 0.46) * r * 0.62);
    ctx.quadraticCurveTo(
      Math.cos(a) * r * 1.02,
      Math.sin(a) * r * 1.02,
      Math.cos(a + da * 0.46) * r * 0.62,
      Math.sin(a + da * 0.46) * r * 0.62
    );
    ctx.closePath();
    ctx.fillStyle = petalPalette[i % petalPalette.length];
    ctx.globalAlpha = nightMix > 0.3 ? 0.98 : 0.92 * shimmer;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#4B2878';
    ctx.lineWidth = Math.max(1.1, r * 0.048);
    ctx.stroke();
  }

  // Radiant center gem
  const cGrad = ctx.createRadialGradient(-r * 0.08, -r * 0.08, 0, 0, 0, r * 0.3);
  cGrad.addColorStop(0, '#FFFFFF');
  cGrad.addColorStop(0.55, '#FFE86E');
  cGrad.addColorStop(1, '#F5A520');
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6A450A';
  ctx.lineWidth = Math.max(1.2, r * 0.05);
  ctx.stroke();

  ctx.restore();
}

export function drawTile(ctx, tile, m, opts = {}) {
  const {
    nightMix = 0,
    alpha = 1,
    lifted = false,
    wobble = 0,
    bounce = 1,
    t = 0,
    highlight = false,
    layerPreview = false,
    sim = null,
  } = opts;

  const col = COLORS[tile.color] || COLORS.sapphire;
  const b = getTileBounds(tile);
  const center = worldToScreen(b.cx, b.cy, m);

  // Special interactive Rube Goldberg pieces!
  if (tile.shape === 'bumper' || tile.shape === 'spinner' || tile.shape === 'chime_bell') {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (wobble !== 0 || bounce !== 1) {
      ctx.translate(center.x, center.y);
      if (wobble !== 0) ctx.rotate(wobble);
      if (bounce !== 1) ctx.scale(bounce, bounce);
      ctx.translate(-center.x, -center.y);
    }

    if (tile.shape === 'bumper') {
      const pop = sim?.bumperPops?.get(tile.id) || 0;
      const rad = m.unit * (0.68 + pop * 0.16);
      if (nightMix > 0.08 || pop > 0.05) {
        const gg = ctx.createRadialGradient(center.x, center.y, rad * 0.2, center.x, center.y, rad * 1.9);
        gg.addColorStop(0, col.glow);
        gg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(center.x, center.y, rad * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = col.fillSolid;
      ctx.strokeStyle = highlight ? '#FFF399' : col.deep;
      ctx.lineWidth = Math.max(2.6, m.unit * 0.11);
      ctx.beginPath();
      ctx.arc(center.x, center.y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Springy golden cushion center
      ctx.fillStyle = pop > 0.1 ? '#FFF4A8' : '#FFE05A';
      ctx.strokeStyle = '#9E680A';
      ctx.lineWidth = Math.max(1.8, m.unit * 0.07);
      ctx.beginPath();
      ctx.arc(center.x, center.y, rad * 0.64, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 4-point sparkle star
      ctx.fillStyle = '#FFFFFF';
      const sr = rad * 0.42;
      ctx.beginPath();
      ctx.moveTo(center.x, center.y - sr);
      ctx.lineTo(center.x + sr * 0.32, center.y - sr * 0.32);
      ctx.lineTo(center.x + sr, center.y);
      ctx.lineTo(center.x + sr * 0.32, center.y + sr * 0.32);
      ctx.lineTo(center.x, center.y + sr);
      ctx.lineTo(center.x - sr * 0.32, center.y + sr * 0.32);
      ctx.lineTo(center.x - sr, center.y);
      ctx.lineTo(center.x - sr * 0.32, center.y - sr * 0.32);
      ctx.closePath();
      ctx.fill();
    } else if (tile.shape === 'spinner') {
      const sp = sim?.spinnerStates?.get(tile.id);
      const ang = sp ? sp.angle : t * 0.6;
      const arm = m.unit * 0.94;
      const thick = Math.max(7, m.unit * 0.32);
      ctx.save();
      ctx.translate(center.x, center.y);
      ctx.rotate(-ang); // world Y-up CCW -> screen CW flip
      for (const offset of [0, Math.PI / 2]) {
        ctx.save();
        ctx.rotate(offset);
        const pg = ctx.createLinearGradient(-arm, -thick / 2, arm, thick / 2);
        pg.addColorStop(0, col.light);
        pg.addColorStop(0.5, col.fillSolid);
        pg.addColorStop(1, col.deep);
        ctx.fillStyle = pg;
        ctx.strokeStyle = highlight ? '#FFF399' : col.deep;
        ctx.lineWidth = Math.max(2, m.unit * 0.07);
        ctx.beginPath();
        ctx.roundRect(-arm, -thick / 2, arm * 2, thick, thick / 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#FFE05A';
      ctx.strokeStyle = '#9E680A';
      ctx.lineWidth = Math.max(2, m.unit * 0.07);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(6, m.unit * 0.25), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (tile.shape === 'chime_bell') {
      const bs = sim?.bellStates?.get(tile.id);
      const swing = bs ? bs.angle : Math.sin(t * 2 + tile.gx) * 0.03;
      const ring = bs ? bs.ring : 0;
      const x1 = m.originX + tile.gx * m.unit;
      const x2 = x1 + b.w * m.unit;
      const yTop = m.groundY - (tile.gy + 2) * m.unit;

      // Top jewel support beam
      ctx.fillStyle = col.fillSolid;
      ctx.strokeStyle = highlight ? '#FFF399' : col.deep;
      ctx.lineWidth = Math.max(2, m.unit * 0.07);
      ctx.beginPath();
      ctx.roundRect(x1, yTop - m.unit * 0.14, x2 - x1, m.unit * 0.28, m.unit * 0.12);
      ctx.fill();
      ctx.stroke();

      // Swinging tuned bell!
      ctx.save();
      ctx.translate(center.x, yTop + m.unit * 0.1);
      ctx.rotate(-swing);
      if (ring > 0.04) {
        ctx.strokeStyle = col.light;
        ctx.globalAlpha = alpha * ring * 0.85;
        ctx.lineWidth = 3;
        const rr = m.unit * (0.7 + (1 - ring) * 1.15);
        ctx.beginPath();
        ctx.arc(0, m.unit * 0.8, rr, -0.5, 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, m.unit * 0.8, rr, Math.PI - 0.5, Math.PI + 0.5);
        ctx.stroke();
        ctx.globalAlpha = alpha;
      }
      ctx.strokeStyle = '#9E680A';
      ctx.lineWidth = Math.max(2, m.unit * 0.06);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, m.unit * 0.35);
      ctx.stroke();
      const bg = ctx.createLinearGradient(-m.unit * 0.5, 0, m.unit * 0.5, m.unit);
      bg.addColorStop(0, col.light);
      bg.addColorStop(0.55, col.fillSolid);
      bg.addColorStop(1, col.deep);
      ctx.fillStyle = bg;
      ctx.strokeStyle = col.deep;
      ctx.beginPath();
      ctx.moveTo(-m.unit * 0.32, m.unit * 0.38);
      ctx.quadraticCurveTo(0, m.unit * 0.08, m.unit * 0.32, m.unit * 0.38);
      ctx.lineTo(m.unit * 0.56, m.unit * 1.16);
      ctx.lineTo(-m.unit * 0.56, m.unit * 1.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE05A';
      ctx.strokeStyle = '#9E680A';
      ctx.beginPath();
      ctx.arc(0, m.unit * 1.24, Math.max(3, m.unit * 0.14), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (layerPreview) {
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#E0B5FF';
      ctx.lineWidth = 3;
      ctx.strokeRect(m.originX + tile.gx * m.unit, m.groundY - (tile.gy + b.h) * m.unit, b.w * m.unit, b.h * m.unit);
      ctx.setLineDash([]);
    }
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.globalAlpha = alpha;

  if (wobble !== 0 || bounce !== 1) {
    ctx.translate(center.x, center.y);
    if (wobble !== 0) ctx.rotate(wobble);
    if (bounce !== 1) ctx.scale(bounce, bounce);
    ctx.translate(-center.x, -center.y);
  }

  // Nighttime lantern glow halo behind tile!
  if (nightMix > 0.06 && !lifted) {
    const glowR = Math.max(b.w, b.h) * m.unit * 1.4;
    const g = ctx.createRadialGradient(center.x, center.y, m.unit * 0.18, center.x, center.y, glowR);
    g.addColorStop(0, col.glow.replace(/0\.\d+\)$/, `${(0.72 * nightMix).toFixed(3)})`));
    g.addColorStop(0.5, col.glow.replace(/0\.\d+\)$/, `${(0.24 * nightMix).toFixed(3)})`));
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(center.x, center.y, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drop shadow when lifted (dragging) or subtle bevel shadow
  if (lifted) {
    ctx.shadowColor = 'rgba(32, 24, 18, 0.32)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 12;
  } else {
    ctx.shadowColor = nightMix > 0.35 ? 'rgba(10, 14, 30, 0.38)' : 'rgba(54, 48, 36, 0.16)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
  }

  const shapeInfo = buildShapePath(ctx, tile, m);

  // Jewel translucent plastic gradient
  const grad = ctx.createLinearGradient(
    shapeInfo.x,
    shapeInfo.y,
    shapeInfo.x + shapeInfo.w,
    shapeInfo.y + shapeInfo.h
  );
  if (nightMix > 0.3) {
    grad.addColorStop(0, col.light);
    grad.addColorStop(0.5, col.fillSolid);
    grad.addColorStop(1, col.deep);
  } else {
    grad.addColorStop(0, col.light + 'D8');
    grad.addColorStop(0.32, col.fill);
    grad.addColorStop(1, col.deep + 'CC');
  }

  ctx.fillStyle = grad;
  if (tile.shape === 'gothic_arch') {
    ctx.fill('evenodd');
  } else {
    ctx.fill();
  }

  // Remove shadow before inner details
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Clip inside tile shape for authentic translucent sheen & internal X-rib plastic lines
  ctx.save();
  if (tile.shape === 'gothic_arch') {
    ctx.clip('evenodd');
  } else {
    ctx.clip();
  }

  // Diagonal sunlight gloss sheen
  const sheen = ctx.createLinearGradient(
    shapeInfo.x,
    shapeInfo.y,
    shapeInfo.x + shapeInfo.w * 0.85,
    shapeInfo.y + shapeInfo.h * 0.85
  );
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
  sheen.addColorStop(0.28, 'rgba(255, 255, 255, 0.14)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(shapeInfo.x, shapeInfo.y, shapeInfo.w, shapeInfo.h);

  // Authentic Magna-Tile inner plastic frame & X-ribs
  ctx.strokeStyle = col.rim;
  ctx.globalAlpha = alpha * (nightMix > 0.35 ? 0.52 : 0.42);
  ctx.lineWidth = Math.max(1.2, m.unit * 0.055);
  const { x, y, w, h } = shapeInfo;

  if (tile.shape === 'square') {
    ctx.strokeRect(x + w * 0.14, y + h * 0.14, w * 0.72, h * 0.72);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.14, y + h * 0.14);
    ctx.lineTo(x + w * 0.86, y + h * 0.86);
    ctx.moveTo(x + w * 0.86, y + h * 0.14);
    ctx.lineTo(x + w * 0.14, y + h * 0.86);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, Math.max(2, m.unit * 0.11), 0, Math.PI * 2);
    ctx.fillStyle = col.rim;
    ctx.fill();
  } else if (tile.shape === 'big_square') {
    // 4-quadrant Magna-Tile cathedral wall panel with inner X-ribs
    ctx.strokeRect(x + w * 0.08, y + h * 0.08, w * 0.84, h * 0.84);
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h / 2);
    ctx.lineTo(x + w, y + h / 2);
    ctx.moveTo(x + w * 0.08, y + h * 0.08);
    ctx.lineTo(x + w * 0.92, y + h * 0.92);
    ctx.moveTo(x + w * 0.92, y + h * 0.08);
    ctx.lineTo(x + w * 0.08, y + h * 0.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, Math.max(3, m.unit * 0.18), 0, Math.PI * 2);
    ctx.fillStyle = col.rim;
    ctx.fill();
  } else if (tile.shape === 'bridge_arch') {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h * 0.18);
    ctx.lineTo(x + w * 0.92, y + h * 0.18);
    ctx.stroke();
  } else if (tile.shape === 'dome') {
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x + w * 0.24, y + h);
    ctx.quadraticCurveTo(x + w * 0.28, y + h * 0.22, x + w / 2, y);
    ctx.moveTo(x + w * 0.76, y + h);
    ctx.quadraticCurveTo(x + w * 0.72, y + h * 0.22, x + w / 2, y);
    ctx.stroke();
  } else if (tile.shape === 'pillar') {
    ctx.strokeRect(x + Math.min(w, h) * 0.2, y + Math.min(w, h) * 0.2, w - Math.min(w, h) * 0.4, h - Math.min(w, h) * 0.4);
    ctx.beginPath();
    if (w > h) {
      ctx.moveTo(x + w * 0.25, y);
      ctx.lineTo(x + w * 0.25, y + h);
      ctx.moveTo(x + w * 0.5, y);
      ctx.lineTo(x + w * 0.5, y + h);
      ctx.moveTo(x + w * 0.75, y);
      ctx.lineTo(x + w * 0.75, y + h);
    } else {
      ctx.moveTo(x, y + h * 0.25);
      ctx.lineTo(x + w, y + h * 0.25);
      ctx.moveTo(x, y + h * 0.5);
      ctx.lineTo(x + w, y + h * 0.5);
      ctx.moveTo(x, y + h * 0.75);
      ctx.lineTo(x + w, y + h * 0.75);
    }
    ctx.stroke();
  } else if (
    tile.shape === 'spire' ||
    tile.shape === 'buttress' ||
    tile.shape === 'flag_spire' ||
    tile.shape === 'equi_tri' ||
    tile.shape === 'long_ramp'
  ) {
    const poly = getTilePolygon(tile).map((p) => worldToScreen(p.x, p.y, m));
    const cx = (poly[0].x + poly[1].x + poly[2].x) / 3;
    const cy = (poly[0].y + poly[1].y + poly[2].y) / 3;
    ctx.beginPath();
    for (let i = 0; i < 3; i += 1) {
      ctx.moveTo(poly[i].x, poly[i].y);
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(poly[0].x * 0.76 + cx * 0.24, poly[0].y * 0.76 + cy * 0.24);
    ctx.lineTo(poly[1].x * 0.76 + cx * 0.24, poly[1].y * 0.76 + cy * 0.24);
    ctx.lineTo(poly[2].x * 0.76 + cx * 0.24, poly[2].y * 0.76 + cy * 0.24);
    ctx.closePath();
    ctx.stroke();
  } else if (tile.shape === 'half_rect') {
    const poly = getTilePolygon(tile).map((p) => worldToScreen(p.x, p.y, m));
    ctx.beginPath();
    ctx.moveTo((poly[0].x + poly[3].x) / 2, (poly[0].y + poly[3].y) / 2);
    ctx.lineTo((poly[1].x + poly[2].x) / 2, (poly[1].y + poly[2].y) / 2);
    ctx.moveTo((poly[0].x + poly[1].x) / 2, (poly[0].y + poly[1].y) / 2);
    ctx.lineTo((poly[2].x + poly[3].x) / 2, (poly[2].y + poly[3].y) / 2);
    ctx.stroke();
  } else if (tile.shape === 'trapezoid' || tile.shape === 'diamond') {
    const poly = getTilePolygon(tile).map((p) => worldToScreen(p.x, p.y, m));
    const cx = poly.reduce((s, p) => s + p.x, 0) / poly.length;
    const cy = poly.reduce((s, p) => s + p.y, 0) / poly.length;
    ctx.beginPath();
    for (const p of poly) {
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  } else if (tile.shape === 'quarter_pipe' && shapeInfo.curvePts) {
    ctx.beginPath();
    shapeInfo.curvePts.forEach((pt, idx) => {
      const sp = worldToScreen(pt.x, pt.y, m);
      if (idx === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    });
    ctx.lineWidth = Math.max(3, m.unit * 0.14);
    ctx.strokeStyle = col.rim;
    ctx.stroke();
  } else if (tile.shape === 'battlement') {
    ctx.strokeRect(x + w * 0.14, y + h * 0.42, w * 0.72, h * 0.44);
  } else if (tile.shape === 'doorway') {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, y + h * 0.14);
    ctx.lineTo(x + w * 0.88, y + h * 0.14);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp jewel outer rim border
  buildShapePath(ctx, tile, m);
  if (layerPreview) {
    ctx.setLineDash([Math.max(5, m.unit * 0.2), Math.max(4, m.unit * 0.14)]);
    ctx.strokeStyle = '#E8BEFF';
    ctx.lineWidth = Math.max(3, m.unit * 0.12);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = highlight ? '#FFF399' : col.deep;
    ctx.lineWidth = highlight ? Math.max(3, m.unit * 0.12) : Math.max(2, m.unit * 0.085);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  // Secondary bright inner bevel rim for glass edge realism
  ctx.strokeStyle = col.rim;
  ctx.globalAlpha = alpha * 0.65;
  ctx.lineWidth = Math.max(1, m.unit * 0.032);
  ctx.stroke();
  ctx.globalAlpha = alpha;

  // Gothic arch inner glowing sky window glass + mullion tracery
  if (tile.shape === 'gothic_arch' && shapeInfo.cutout) {
    const { wx, wr, wb, ws, peakY, cx } = shapeInfo.cutout;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, peakY);
    ctx.quadraticCurveTo(wx, ws * 0.92 + peakY * 0.08, wx, ws);
    ctx.lineTo(wx, wb);
    ctx.lineTo(wr, wb);
    ctx.lineTo(wr, ws);
    ctx.quadraticCurveTo(wr, ws * 0.92 + peakY * 0.08, cx, peakY);
    ctx.closePath();
    ctx.fillStyle =
      nightMix > 0.35
        ? `rgba(255, 224, 128, ${0.52 + 0.3 * nightMix})`
        : 'rgba(235, 248, 255, 0.22)';
    ctx.fill();
    ctx.strokeStyle = col.rim;
    ctx.lineWidth = Math.max(1.4, m.unit * 0.055);
    ctx.stroke();
    // Slender vertical mullion
    ctx.beginPath();
    ctx.moveTo(cx, peakY + (wb - peakY) * 0.14);
    ctx.lineTo(cx, wb);
    ctx.strokeStyle = col.deep;
    ctx.lineWidth = Math.max(1.1, m.unit * 0.04);
    ctx.globalAlpha = alpha * 0.55;
    ctx.stroke();
    ctx.restore();
  }

  // Stained-glass Rose Window medallion
  if (tile.shape === 'rose_window') {
    const r = Math.min(shapeInfo.w, shapeInfo.h) * 0.4;
    drawRoseMedallion(ctx, center.x, center.y, r, nightMix, t);
  }

  // Radiant 8-point Stained-Glass Star Window
  if (tile.shape === 'star_window') {
    const rOuter = Math.min(shapeInfo.w, shapeInfo.h) * 0.39;
    const rInner = rOuter * 0.42;
    ctx.save();
    ctx.translate(center.x, center.y);
    if (nightMix > 0.08) {
      const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, rOuter * 1.9);
      sg.addColorStop(0, `rgba(255, 240, 145, ${0.8 * nightMix})`);
      sg.addColorStop(1, 'rgba(255, 220, 80, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, rOuter * 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    const pulse = 1 + Math.sin(t * 2.8 + tile.gx) * 0.05;
    ctx.scale(pulse, pulse);
    ctx.beginPath();
    for (let i = 0; i < 16; i += 1) {
      const a = (Math.PI * i) / 8 - Math.PI / 2;
      const rr = i % 2 === 0 ? rOuter : rInner;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    const starGrad = ctx.createRadialGradient(0, 0, rInner * 0.1, 0, 0, rOuter);
    starGrad.addColorStop(0, '#FFFFFF');
    starGrad.addColorStop(0.42, '#FFE870');
    starGrad.addColorStop(1, '#F5A520');
    ctx.fillStyle = starGrad;
    ctx.fill();
    ctx.strokeStyle = '#7A4C06';
    ctx.lineWidth = Math.max(1.5, m.unit * 0.06);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // Golden finial orb on top of cathedral Dome
  if (tile.shape === 'dome') {
    const finR = Math.max(3.5, m.unit * 0.19);
    const fx = shapeInfo.x + shapeInfo.w / 2;
    const fy = shapeInfo.y - finR * 0.65;
    ctx.save();
    ctx.fillStyle = '#FFD347';
    ctx.strokeStyle = '#9E680A';
    ctx.lineWidth = Math.max(1.4, m.unit * 0.05);
    ctx.beginPath();
    ctx.arc(fx, fy, finR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Animated royal waving pennant flag on top of Flag Spire
  if (tile.shape === 'flag_spire') {
    const ax = shapeInfo.x + shapeInfo.w / 2;
    const ay = shapeInfo.y;
    const poleH = Math.max(14, m.unit * 0.95);
    const wave = Math.sin(t * 5.2 + tile.gx) * Math.max(2, m.unit * 0.14);
    ctx.save();
    ctx.strokeStyle = '#7A5226';
    ctx.lineWidth = Math.max(2, m.unit * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay + 1);
    ctx.lineTo(ax, ay - poleH);
    ctx.stroke();
    const fw = Math.max(16, m.unit * 1.15);
    const fh = Math.max(9, m.unit * 0.56);
    ctx.fillStyle = '#FFD347';
    ctx.strokeStyle = '#9E680A';
    ctx.lineWidth = Math.max(1.4, m.unit * 0.05);
    ctx.beginPath();
    ctx.moveTo(ax, ay - poleH);
    ctx.quadraticCurveTo(ax + fw * 0.5, ay - poleH + wave, ax + fw, ay - poleH + fh * 0.45 + wave * 0.6);
    ctx.quadraticCurveTo(ax + fw * 0.45, ay - poleH + fh - wave * 0.5, ax, ay - poleH + fh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Silver magnet dots embedded along edges
  if (tile.shape !== 'battlement' && tile.shape !== 'dome' && tile.shape !== 'quarter_pipe') {
    drawMagnetDots(ctx, tile, m, nightMix);
  }

  ctx.restore();
}

function drawGroundCaustics(ctx, tiles, m, nightMix) {
  if (tiles.length === 0) return;
  ctx.save();
  for (const tile of tiles) {
    const col = COLORS[tile.color] || COLORS.sapphire;
    const b = getTileBounds(tile);
    const castShift = nightMix > 0.45 ? 0 : b.cy * 0.32 + 0.6;
    const sx = m.originX + (b.cx + castShift) * m.unit;
    const sy = m.groundY + Math.max(8, m.unit * 0.32);
    const rx = Math.max(m.unit * 0.9, b.w * m.unit * 0.66);
    const ry = Math.max(6, m.unit * 0.28 + b.cy * m.unit * 0.03);

    const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, rx);
    if (nightMix > 0.4) {
      g.addColorStop(0, col.glow.replace(/0\.\d+\)$/, `${(0.32 * nightMix).toFixed(3)})`));
      g.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      g.addColorStop(0, col.caustic);
      g.addColorStop(1, 'rgba(255,255,255,0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, -0.05, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBlueprintSlots(ctx, puzzle, tiles, m, t, selectedShape) {
  if (!puzzle || !puzzle.slots) return;
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.8);

  for (const slot of puzzle.slots) {
    if (findBlueprintMatch(slot, tiles)) continue;
    const isMatchSel = selectedShape === slot.shape;
    const col = COLORS[slot.tint || 'amber'] || COLORS.amber;

    ctx.save();
    buildShapePath(ctx, { shape: slot.shape, gx: slot.gx, gy: slot.gy, rot: slot.rot || 0, flipX: Boolean(slot.flipX) }, m);
    ctx.fillStyle = isMatchSel
      ? `rgba(255, 244, 168, ${0.22 + pulse * 0.16})`
      : 'rgba(255, 250, 232, 0.22)';
    if (slot.shape === 'gothic_arch') {
      ctx.fill('evenodd');
    } else {
      ctx.fill();
    }
    ctx.setLineDash([Math.max(5, m.unit * 0.22), Math.max(4, m.unit * 0.16)]);
    ctx.lineDashOffset = -t * 14;
    // Darker line underneath keeps pale outlines visible against the sky
    ctx.strokeStyle = 'rgba(96, 66, 32, 0.55)';
    ctx.lineWidth = Math.max(4.5, m.unit * 0.16);
    ctx.stroke();
    ctx.strokeStyle = isMatchSel ? '#FFD84D' : col.light;
    ctx.lineWidth = isMatchSel ? Math.max(2.6, m.unit * 0.11) : Math.max(2, m.unit * 0.08);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small rose dot hint inside rose window blueprint
    if (slot.shape === 'rose_window') {
      const b = getTileBounds({ shape: slot.shape, gx: slot.gx, gy: slot.gy, rot: 0 });
      const c = worldToScreen(b.cx, b.cy, m);
      ctx.beginPath();
      ctx.arc(c.x, c.y, m.unit * 0.58, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 232, 168, 0.72)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawMarbleGoals(ctx, puzzle, evalResult, m, t) {
  const hits = evalResult?.hits || [];
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.6);
  const halo = (cx, cy, r) => {
    ctx.fillStyle = `rgba(255, 228, 110, ${0.24 + pulse * 0.2})`;
    ctx.strokeStyle = `rgba(255, 200, 40, ${0.55 + pulse * 0.4})`;
    ctx.lineWidth = Math.max(3, m.unit * 0.09);
    ctx.beginPath();
    ctx.arc(cx, cy, r * (1 + pulse * 0.06), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  ctx.save();
  const bell = (puzzle.fixed || []).find((f) => f.shape === 'chime_bell');
  if (bell && !hits.includes('bell')) {
    const c = worldToScreen(bell.gx + 1, bell.gy + 1, m);
    halo(c.x, c.y, m.unit * 1.45);
  }
  if (puzzle.basket) {
    const { x, w, h } = puzzle.basket;
    const caught = hits.includes('basket');
    const top = worldToScreen(x, h, m);
    const base = worldToScreen(x, 0, m);
    if (!caught) halo(top.x, (top.y + base.y) / 2, m.unit * 1.65);
    const hw = (w / 2) * m.unit;
    // Handle
    ctx.strokeStyle = '#A86E2C';
    ctx.lineWidth = Math.max(4, m.unit * 0.15);
    ctx.beginPath();
    ctx.ellipse(top.x, top.y, hw * 0.78, m.unit * 0.95, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    if (caught) {
      ['#FF5C8A', '#FFD34A', '#4CE0F0'].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(top.x + (i - 1) * m.unit * 0.62, top.y - m.unit * 0.08, m.unit * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
    // Woven body
    ctx.fillStyle = '#E3AC63';
    ctx.strokeStyle = '#8A5A22';
    ctx.lineWidth = Math.max(2.4, m.unit * 0.07);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(top.x - hw, top.y);
    ctx.lineTo(top.x + hw, top.y);
    ctx.lineTo(top.x + hw * 0.76, base.y);
    ctx.lineTo(top.x - hw * 0.76, base.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(138, 90, 34, 0.45)';
    for (const f of [0.35, 0.68]) {
      const y = top.y + (base.y - top.y) * f;
      const half = hw * (1 - 0.24 * f) * 0.94;
      ctx.beginPath();
      ctx.moveTo(top.x - half, y);
      ctx.lineTo(top.x + half, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPuzzleProps(ctx, puzzle, evalResult, m, t) {
  if (!puzzle) return;
  if (puzzle.type === 'marble') {
    drawMarbleGoals(ctx, puzzle, evalResult, m, t);
    return;
  }

  // Brook for Bridge puzzle
  if (puzzle.type === 'bridge') {
    const p1 = worldToScreen(puzzle.brookX1, 0, m);
    const p2 = worldToScreen(puzzle.brookX2, 0, m);
    const bw = p2.x - p1.x;
    const bh = Math.max(24, m.unit * 0.95);
    ctx.save();
    const wg = ctx.createLinearGradient(0, p1.y, 0, p1.y + bh);
    wg.addColorStop(0, '#5AC4FF');
    wg.addColorStop(0.55, '#2A8BF2');
    wg.addColorStop(1, '#1A5EB8');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.roundRect(p1.x, p1.y - 2, bw, bh, [8, 8, 22, 22]);
    ctx.fill();
    ctx.strokeStyle = '#E6F7FF';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i += 1) {
      const ry = p1.y + bh * (0.25 + i * 0.18);
      const rx = p1.x + ((t * 28 + i * 48) % Math.max(20, bw - 30)) + 10;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 12, ry - 4, rx + 24, ry);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Stepping bank stones
    ctx.fillStyle = '#B8A99A';
    ctx.strokeStyle = '#6D5E4F';
    ctx.lineWidth = 2;
    for (const bx of [p1.x - 10, p2.x + 10]) {
      ctx.beginPath();
      ctx.ellipse(bx, p1.y + 4, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Sunbeam optical puzzle
  if (puzzle.type === 'sunbeam') {
    const sunS = worldToScreen(puzzle.sunOrigin.x, puzzle.sunOrigin.y, m);
    const flwS = worldToScreen(puzzle.flowerPos.x, puzzle.flowerPos.y, m);
    const targetCol = BEAM_COLORS[puzzle.targetColor] || BEAM_COLORS.emerald;

    // Beam segments
    if (evalResult && evalResult.segments) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const seg of evalResult.segments) {
        const s1 = worldToScreen(seg.x1, seg.y1, m);
        const s2 = worldToScreen(seg.x2, seg.y2, m);
        const bc = BEAM_COLORS[seg.color] || BEAM_COLORS.sun;
        // Soft wide glow
        ctx.strokeStyle = bc.glow;
        ctx.lineWidth = Math.max(18, m.unit * 0.85);
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y);
        ctx.lineTo(s2.x, s2.y);
        ctx.stroke();
        // Crisp luminous core
        ctx.strokeStyle = bc.stroke;
        ctx.lineWidth = Math.max(6, m.unit * 0.28);
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y);
        ctx.lineTo(s2.x, s2.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Gentle dotted target circles along beam path
    if (puzzle.hintSpots) {
      const pulse = 0.55 + 0.35 * Math.sin(t * 3.5);
      ctx.save();
      puzzle.hintSpots.forEach((spot, idx) => {
        const hs = worldToScreen(spot.x, spot.y, m);
        const hc = COLORS[puzzle.hintColors?.[idx] || 'amber'];
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = hc.light;
        ctx.lineWidth = 3;
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.arc(hs.x, hs.y, m.unit * 0.85, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = hc.fillSolid;
        ctx.globalAlpha = 0.26;
        ctx.fill();
      });
      ctx.restore();
    }

    // Sun orb
    ctx.save();
    const sunR = m.unit * 0.92;
    const sg = ctx.createRadialGradient(sunS.x, sunS.y, sunR * 0.2, sunS.x, sunS.y, sunR * 1.9);
    sg.addColorStop(0, 'rgba(255, 240, 130, 0.95)');
    sg.addColorStop(1, 'rgba(255, 220, 80, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sunS.x, sunS.y, sunR * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE45E';
    ctx.strokeStyle = '#C98A12';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(sunS.x, sunS.y, sunR * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Target flower on ground
    const bloom = evalResult?.solved ? 1.18 + Math.sin(t * 7) * 0.08 : 0.78;
    ctx.save();
    ctx.translate(flwS.x, flwS.y);
    // Stem
    ctx.strokeStyle = '#338C4D';
    ctx.lineWidth = Math.max(4, m.unit * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-4, -m.unit * 0.55, 0, -m.unit * 1.05);
    ctx.stroke();
    // Leaves
    ctx.fillStyle = '#48BD6C';
    ctx.beginPath();
    ctx.ellipse(-m.unit * 0.34, -m.unit * 0.38, m.unit * 0.3, m.unit * 0.13, -0.45, 0, Math.PI * 2);
    ctx.ellipse(m.unit * 0.34, -m.unit * 0.45, m.unit * 0.3, m.unit * 0.13, 0.45, 0, Math.PI * 2);
    ctx.fill();
    // Petals colored with target color!
    ctx.translate(0, -m.unit * 1.15);
    ctx.scale(bloom, bloom);
    if (evalResult?.solved) {
      ctx.shadowColor = targetCol.glow;
      ctx.shadowBlur = 20;
    }
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI * 2 * i) / 6 + (evalResult?.solved ? t * 0.6 : 0);
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = targetCol.fillSolid;
      ctx.strokeStyle = '#2B4230';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -m.unit * 0.46, m.unit * 0.24, m.unit * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#FFE978';
    ctx.strokeStyle = '#8F6209';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, m.unit * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Hanging Sky Bell
  if (puzzle.type === 'bell') {
    const bx = puzzle.bellBox.x + puzzle.bellBox.w / 2;
    const by = puzzle.bellBox.y + puzzle.bellBox.h / 2;
    const bs = worldToScreen(bx, by, m);
    const swing = evalResult?.solved ? Math.sin(t * 14) * 0.22 : Math.sin(t * 2) * 0.04;
    ctx.save();
    // Ribbon up to top edge
    ctx.strokeStyle = '#B87E16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bs.x, 0);
    ctx.lineTo(bs.x, bs.y - m.unit * 0.65);
    ctx.stroke();

    ctx.translate(bs.x, bs.y - m.unit * 0.55);
    ctx.rotate(swing);
    // Sound rings when solved!
    if (evalResult?.solved) {
      ctx.strokeStyle = 'rgba(255, 224, 96, 0.72)';
      ctx.lineWidth = 3;
      const rr = ((t * 40) % 36) + m.unit * 0.85;
      ctx.beginPath();
      ctx.arc(0, m.unit * 0.55, rr, -0.5, 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, m.unit * 0.55, rr, Math.PI - 0.5, Math.PI + 0.5);
      ctx.stroke();
    }
    const bg = ctx.createLinearGradient(-m.unit * 0.7, 0, m.unit * 0.7, m.unit);
    bg.addColorStop(0, '#FFF1A0');
    bg.addColorStop(0.55, '#F6BC2E');
    bg.addColorStop(1, '#BD7B08');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#734A05';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-m.unit * 0.5, m.unit * 0.25);
    ctx.quadraticCurveTo(0, -m.unit * 0.25, m.unit * 0.5, m.unit * 0.25);
    ctx.lineTo(m.unit * 0.85, m.unit * 1.15);
    ctx.lineTo(-m.unit * 0.85, m.unit * 1.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Clapper
    ctx.fillStyle = '#9E680A';
    ctx.beginPath();
    ctx.arc(0, m.unit * 1.24, m.unit * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft target raincloud above shelter puzzle
  if (puzzle.type === 'rain') {
    const cloudCenter = worldToScreen(12, 12.6, m);
    ctx.save();
    ctx.translate(cloudCenter.x, cloudCenter.y + Math.sin(t * 2) * 3);
    ctx.fillStyle = '#CFE8FC';
    ctx.strokeStyle = '#557E9E';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-m.unit * 3.8, -m.unit * 0.5, m.unit * 7.6, m.unit * 1.35, m.unit * 0.65);
    ctx.fill();
    ctx.stroke();
    // Cute puffy bumps
    for (const [ox, oy, rr] of [[-2.0, -0.5, 0.95], [0, -0.8, 1.2], [2.0, -0.5, 0.9]]) {
      ctx.beginPath();
      ctx.arc(ox * m.unit, oy * m.unit, rr * m.unit, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawMagnetLinks(ctx, links, m, t) {
  if (!links || links.length === 0) return;
  ctx.save();
  for (const link of links) {
    const a = worldToScreen(link.x1, link.y1, m);
    const b = worldToScreen(link.x2, link.y2, m);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;

    // Warm golden magnetic glow line
    ctx.strokeStyle = '#FFE770';
    ctx.lineWidth = Math.max(4, m.unit * 0.16);
    ctx.lineCap = 'round';
    ctx.shadowColor = '#FFB81C';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    // Little sparkle stars on the seam
    ctx.shadowBlur = 0;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const pulse = 1 + Math.sin(t * 14) * 0.25;
    for (const off of [-0.28, 0.28]) {
      const px = mx + dx * off + nx * (Math.sin(t * 10 + off * 9) * 3);
      const py = my + dy * off + ny * (Math.sin(t * 10 + off * 9) * 3);
      ctx.fillStyle = '#FFF9C9';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.5, m.unit * 0.08 * pulse), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawEffects(ctx, sim, m) {
  // Wind ribbons
  if (sim.windRibbons.length > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (const w of sim.windRibbons) {
      ctx.beginPath();
      for (let i = 0; i <= 14; i += 1) {
        const frac = i / 14;
        const wx = w.x - frac * w.len;
        const wy = w.y + Math.sin(frac * Math.PI * 2 * w.freq + w.phase) * w.amp;
        const p = worldToScreen(wx, wy, m);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rain streaks
  if (sim.raindrops.length > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 198, 255, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const d of sim.raindrops) {
      const a = worldToScreen(d.x, d.y, m);
      const b = worldToScreen(d.x + d.vx * 0.05, d.y - d.len, m);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rain splashes
  for (const s of sim.splashes) {
    const p = worldToScreen(s.x, s.y, m);
    ctx.save();
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, s.r * m.unit, s.r * m.unit * 0.35, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Glowing rainbow marbles
  for (const mb of sim.marbles) {
    // Trail
    if (mb.trail.length > 1) {
      ctx.save();
      for (let i = 0; i < mb.trail.length - 1; i += 1) {
        const tp = worldToScreen(mb.trail[i].x, mb.trail[i].y, m);
        ctx.globalAlpha = (i / mb.trail.length) * 0.38;
        ctx.fillStyle = mb.color;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, mb.r * m.unit * (i / mb.trail.length) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    const p = worldToScreen(mb.x, mb.y, m);
    const r = Math.max(9, mb.r * m.unit);
    ctx.save();
    ctx.shadowColor = mb.color;
    ctx.shadowBlur = 12;
    const g = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.35, mb.color);
    g.addColorStop(1, '#2D3A6A');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    // Spinning glass swirl stripe so marble rolling reads visibly!
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(mb.spin || 0);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(1.8, r * 0.2);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.56, -0.5, 1.35);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Sparkle particles
  for (const pt of sim.particles) {
    const p = worldToScreen(pt.x, pt.y, m);
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    const sz = Math.max(3, pt.size * m.unit * alpha);
    if (pt.star) {
      ctx.translate(p.x, p.y);
      ctx.beginPath();
      ctx.moveTo(0, -sz * 1.6);
      ctx.lineTo(sz * 0.45, -sz * 0.45);
      ctx.lineTo(sz * 1.6, 0);
      ctx.lineTo(sz * 0.45, sz * 0.45);
      ctx.lineTo(0, sz * 1.6);
      ctx.lineTo(-sz * 0.45, sz * 0.45);
      ctx.lineTo(-sz * 1.6, 0);
      ctx.lineTo(-sz * 0.45, -sz * 0.45);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Celebration confetti
  for (const c of sim.confetti) {
    const p = worldToScreen(c.x, c.y, m);
    const sz = Math.max(5, c.size * m.unit);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, c.life / 0.8));
    ctx.translate(p.x, p.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-sz, -sz * 0.45, sz * 2, sz * 0.9);
    ctx.restore();
  }
}

function drawReactionBurst(ctx, pos, charScale, timer, t) {
  if (!timer || timer <= 0) return;
  const p = Math.min(1, timer / 1.6);
  const rise = (1 - p) * charScale * 1.15;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, p * 1.6));
  const offsets = [
    { ox: -0.55, oy: -2.25, kind: 'heart', col: '#FF6B93' },
    { ox: 0.6, oy: -2.45, kind: 'star', col: '#FFD347' },
    { ox: 0.05, oy: -2.8, kind: 'heart', col: '#FF98B4' },
  ];
  for (const o of offsets) {
    const hx = pos.x + o.ox * charScale + Math.sin(t * 7 + o.ox * 5) * 4;
    const hy = pos.y + o.oy * charScale - rise;
    const sz = Math.max(6, charScale * 0.24);
    ctx.fillStyle = o.col;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (o.kind === 'heart') {
      ctx.moveTo(hx, hy + sz * 0.45);
      ctx.bezierCurveTo(hx - sz * 1.1, hy - sz * 0.1, hx - sz * 0.9, hy - sz * 1.0, hx, hy - sz * 0.35);
      ctx.bezierCurveTo(hx + sz * 0.9, hy - sz * 1.0, hx + sz * 1.1, hy - sz * 0.1, hx, hy + sz * 0.45);
    } else {
      ctx.arc(hx, hy, sz * 0.45, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawMarbleDropper(ctx, dropper, m, t) {
  if (!dropper || !dropper.active) return;
  const p = worldToScreen(dropper.x, dropper.y, m);
  const s = Math.max(18, Math.min(34, m.unit * 0.92));
  const bob = Math.sin(t * 3.4) * 3;
  ctx.save();
  ctx.translate(p.x, p.y + bob);

  // Subtle bouncing down-arrow underneath
  const arrowY = s * 1.15 + Math.abs(Math.sin(t * 4.5)) * 5;
  ctx.strokeStyle = 'rgba(255, 240, 140, 0.9)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.25, arrowY - 5);
  ctx.lineTo(0, arrowY + 2);
  ctx.lineTo(s * 0.25, arrowY - 5);
  ctx.stroke();

  // Soft funnel cloud body
  const fg = ctx.createLinearGradient(0, -s * 0.9, 0, s * 0.9);
  fg.addColorStop(0, '#FFFDF5');
  fg.addColorStop(1, '#CFEAFF');
  ctx.fillStyle = fg;
  ctx.strokeStyle = '#4B789E';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-s * 1.15, -s * 0.45);
  ctx.quadraticCurveTo(0, -s * 1.15, s * 1.15, -s * 0.45);
  ctx.lineTo(s * 0.42, s * 0.72);
  ctx.lineTo(-s * 0.42, s * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3 tiny glowing marbles peeking out of the funnel top
  const cols = ['#FF5C8A', '#FFD34A', '#4CE0F0'];
  [-0.5, 0, 0.5].forEach((ox, idx) => {
    ctx.fillStyle = cols[idx];
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ox * s, -s * 0.52 - (idx === 1 ? s * 0.14 : 0), s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

export function renderFrame(ctx, state, assets, sim, t) {
  const {
    viewW,
    viewH,
    tiles,
    puzzle,
    evalResult,
    drag,
    nightMix,
    selectedShape,
    selectedTileId = null,
    tileBounces,
    pipState,
    rosieState,
    charDrag = null,
    viewCols = GRID_COLS,
    viewRows = GRID_ROWS,
    centerGx = viewCols / 2,
    gridCols = GRID_COLS,
    tallTray = false,
    bottomInset = null,
  } = state;
  const m = computeStageMetrics(viewW, viewH, { viewCols, viewRows, centerGx, tallTray, bottomInset });

  ctx.clearRect(0, 0, viewW, viewH);

  // 1. Background cross-fade (day -> night)
  const dayLoaded = assets.day && assets.day.complete && assets.day.naturalWidth > 0;
  const nightLoaded = assets.night && assets.night.complete && assets.night.naturalWidth > 0;
  if (dayLoaded) {
    drawCoverImage(ctx, assets.day, viewW, viewH, 0.72);
  } else {
    drawFallbackBackdrop(ctx, viewW, viewH, nightMix);
  }
  if (nightMix > 0.01 && nightLoaded) {
    ctx.save();
    ctx.globalAlpha = nightMix;
    drawCoverImage(ctx, assets.night, viewW, viewH, 0.72);
    ctx.restore();
  }

  // Subtle ambient night fireflies floating over the meadow
  if (nightMix > 0.15) {
    ctx.save();
    const fireflyCount = gridCols > 24 ? 18 : 12;
    for (let i = 0; i < fireflyCount; i += 1) {
      const fx = ((i * 2.13 + Math.sin(t * 0.7 + i) * 0.9) % gridCols);
      const fy = 0.6 + ((i * 1.37) % 6.2) + Math.sin(t * 1.2 + i * 2) * 0.35;
      const fp = worldToScreen(fx, fy, m);
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1 + i * 1.7));
      ctx.globalAlpha = pulse * nightMix * 0.85;
      ctx.fillStyle = '#FFE888';
      ctx.shadowColor = '#FFD44D';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, Math.max(2, m.unit * 0.065), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Subtle warm building-mat ground dots
  ctx.save();
  const groundFade = nightMix > 0.4 ? 'rgba(255, 240, 190, 0.24)' : 'rgba(255, 250, 224, 0.56)';
  ctx.fillStyle = groundFade;
  for (let gx = 0; gx <= gridCols; gx += 2) {
    const gp = worldToScreen(gx, 0, m);
    ctx.beginPath();
    ctx.arc(gp.x, gp.y + 1, Math.max(1.8, m.unit * 0.058), 0, Math.PI * 2);
    ctx.fill();
  }
  // Soft sunlit horizontal ground guide rule
  ctx.strokeStyle = nightMix > 0.4 ? 'rgba(255, 238, 178, 0.14)' : 'rgba(255, 252, 235, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(m.originX, m.groundY + 1);
  ctx.lineTo(m.originX + gridCols * m.unit, m.groundY + 1);
  ctx.stroke();
  ctx.restore();

  // 3. Projected rainbow prism caustics (Day) / stained-glass halos (Night)
  drawGroundCaustics(ctx, tiles, m, nightMix);

  // 4. Blueprint target outlines
  drawBlueprintSlots(ctx, puzzle, tiles, m, t, selectedShape);

  // 5. Puzzle props (brook, sunbeam, flower, bell, cloud)
  if (puzzle && puzzle.type !== 'sunbeam') {
    drawPuzzleProps(ctx, puzzle, evalResult, m, t);
  }

  // 6. Placed Magna-Tiles
  const windStr = sim.getWindStrength();
  const grounded = windStr > 0 ? getGroundedIds(tiles) : null;
  for (const tile of tiles) {
    if (drag && drag.existingId === tile.id) continue;
    const isUnstable = windStr > 0 && grounded && !grounded.has(tile.id);
    const wobble = isUnstable ? Math.sin(t * 22 + tile.gx) * 0.055 * windStr : 0;
    const bounceAge = tileBounces.get(tile.id);
    let bounceScale = 1;
    if (bounceAge !== undefined) {
      const elapsed = t - bounceAge;
      if (elapsed >= 0 && elapsed < 0.28) {
        bounceScale = 1 + Math.sin((elapsed / 0.28) * Math.PI) * 0.095;
      }
    }
    drawTile(ctx, tile, m, {
      nightMix,
      wobble,
      bounce: bounceScale,
      t,
      highlight: selectedTileId === tile.id,
      sim,
    });
  }

  // Sunbeam overlays cleanly over tiles so optical color mixing glows right through the glass!
  if (puzzle && puzzle.type === 'sunbeam') {
    drawPuzzleProps(ctx, puzzle, evalResult, m, t);
  }

  // 7. Pip & Rosie standing on the sunlit meadow foreground
  const charScale = Math.max(18, Math.min(48, m.unit * 1.15));
  const pipPos = worldToScreen(pipState.x, pipState.y, m);
  const rosiePos = worldToScreen(rosieState.x, rosieState.y, m);
  drawPip(ctx, {
    x: pipPos.x,
    y: pipPos.y + 4,
    scale: charScale,
    t,
    state: pipState.anim,
    facing: pipState.facing,
    nightGlow: nightMix,
  });
  drawRosie(ctx, {
    x: rosiePos.x,
    y: rosiePos.y + 4,
    scale: charScale,
    t,
    state: rosieState.anim,
    facing: rosieState.facing,
    nightGlow: nightMix,
  });
  drawReactionBurst(ctx, pipPos, charScale, pipState.reactTimer || 0, t);
  drawReactionBurst(ctx, rosiePos, charScale, rosieState.reactTimer || 0, t);

  // 8. Active magnetic snap preview + golden sparkle arcs + lifted tile
  if (drag) {
    if (drag.snap && !drag.overTray) {
      const ghost = {
        shape: drag.shape,
        gx: drag.snap.gx,
        gy: drag.snap.gy,
        rot: drag.snap.rot,
        flipX: drag.snap.flipX,
        color: drag.color,
      };
      drawTile(ctx, ghost, m, {
        nightMix,
        alpha: drag.snap.layered ? 0.56 : 0.42,
        t,
        highlight: !drag.snap.layered,
        layerPreview: Boolean(drag.snap.layered),
        sim,
      });
      drawMagnetLinks(ctx, drag.snap.magnetLinks, m, t);
    }

    // Floating dragged tile centered at drag world point
    const sz = getTileSize(drag.shape, drag.rot);
    const floating = {
      shape: drag.shape,
      gx: drag.wx - sz.w / 2,
      gy: drag.wy - sz.h / 2,
      rot: drag.rot,
      flipX: drag.flipX,
      color: drag.color,
    };
    drawTile(ctx, floating, m, {
      nightMix,
      alpha: drag.overTray ? 0.55 : 0.94,
      lifted: true,
      bounce: drag.overTray ? 0.78 : 1.06,
      t,
      sim,
    });
  }

  // Character landing ring preview while carrying Pip or Rosie
  if (charDrag && charDrag.landing) {
    const lp = worldToScreen(charDrag.landing.x, charDrag.landing.y, m);
    ctx.save();
    ctx.strokeStyle = charDrag.landing.insidePortal ? '#FFE870' : '#7AE8B4';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(lp.x, lp.y + 3, Math.max(18, m.unit * 0.72), Math.max(6, m.unit * 0.22), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Physics effects + draggable sky Marble Dropper!
  drawEffects(ctx, sim, m);
  drawMarbleDropper(ctx, sim.dropper, m, t);

  return m;
}

export function renderSnapshotDataUrl(state, assets, sim, t) {
  const off = document.createElement('canvas');
  off.width = 1200;
  off.height = 900;
  const offCtx = off.getContext('2d');
  renderFrame(
    offCtx,
    {
      ...state,
      viewW: 1200,
      viewH: 900,
      drag: null,
      tallTray: false,
      bottomInset: null,
    },
    assets,
    sim,
    t
  );
  return off.toDataURL('image/png');
}
