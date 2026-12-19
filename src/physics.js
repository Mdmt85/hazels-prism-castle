// Physics simulations: rainbow marble drops, rain & splash ripples,
// gentle breeze ribbons, floating sparkles, and celebration confetti.

import { COLORS, GRID_COLS, GRID_ROWS, getTileEdges, getTilePolygon } from './config.js';
import { playChime, playRainPlip } from './audio.js';

function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq < 1e-8) return { x: ax, y: ay };
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  return { x: ax + abx * t, y: ay + aby * t };
}

function rayDownTopY(x, poly) {
  let maxY = null;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const dx = b.x - a.x;
    if (Math.abs(dx) < 1e-6) continue;
    const minX = Math.min(a.x, b.x);
    const maxX = Math.max(a.x, b.x);
    if (x < minX || x > maxX) continue;
    const t = (x - a.x) / dx;
    const y = a.y + t * (b.y - a.y);
    if (maxY === null || y > maxY) maxY = y;
  }
  return maxY;
}

export class EffectsSim {
  constructor() {
    this.marbles = [];
    this.particles = [];
    this.raindrops = [];
    this.splashes = [];
    this.windRibbons = [];
    this.confetti = [];
    this.windTimer = 0;
    this.rainActive = false;
  }

  spawnSnapBurst(wx, wy, colorKey, count = 14) {
    const base = COLORS[colorKey]?.light || '#FFE79A';
    const rich = COLORS[colorKey]?.fillSolid || '#F5B727';
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 1.6 + Math.random() * 3.4;
      this.particles.push({
        x: wx,
        y: wy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + 0.8,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 0.14 + Math.random() * 0.16,
        color: i % 2 === 0 ? base : rich,
        star: i % 3 === 0,
      });
    }
  }

  spawnConfetti(cx = 12, cy = 8, count = 48) {
    const palette = ['#FF6B8A', '#4FA4FF', '#44D688', '#FFD44D', '#B77BFF', '#46E2E2', '#FFF4C2'];
    for (let i = 0; i < count; i += 1) {
      const ang = Math.PI * 0.15 + Math.random() * Math.PI * 0.7;
      const spd = 4.5 + Math.random() * 6.5;
      this.confetti.push({
        x: cx + (Math.random() - 0.5) * 6,
        y: cy + (Math.random() - 0.5) * 2,
        vx: Math.cos(ang) * spd * (Math.random() < 0.5 ? 1 : -1) * 0.7,
        vy: Math.sin(ang) * spd,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        size: 0.18 + Math.random() * 0.16,
        color: palette[i % palette.length],
        life: 2.2 + Math.random() * 1.4,
        maxLife: 3.6,
      });
    }
  }

  spawnMarbles(tiles, bounds = { cols: GRID_COLS, rows: GRID_ROWS }) {
    const cols = bounds?.cols ?? GRID_COLS;
    const rows = bounds?.rows ?? GRID_ROWS;
    const huePalette = ['#FF5C8A', '#FFD34A', '#4CE0F0', '#9E6CFF', '#4CE088'];
    let spawnY = Math.min(rows - 0.5, 10.5);
    let spawnXs = [cols / 2 - 2, cols / 2, cols / 2 + 2];
    if (tiles.length > 0) {
      let minX = cols;
      let maxX = 0;
      let maxY = 0;
      for (const t of tiles) {
        const poly = getTilePolygon(t);
        for (const p of poly) {
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y > maxY) maxY = p.y;
        }
      }
      spawnY = Math.min(rows - 0.4, Math.max(7.5, maxY + 2.2));
      const mid = (minX + maxX) / 2;
      const span = Math.max(2.0, Math.min(8.0, (maxX - minX) * 0.55));
      spawnXs = [mid - span * 0.48, mid - 0.15, mid + span * 0.48];
    }

    for (let i = 0; i < 3; i += 1) {
      this.marbles.push({
        x: Math.max(1.5, Math.min(cols - 1.5, spawnXs[i] + (Math.random() - 0.5) * 0.4)),
        y: spawnY + i * 0.45,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -0.2,
        r: 0.42,
        color: huePalette[(this.marbles.length + i) % huePalette.length],
        trail: [],
        age: 0,
        lastSoundAt: 0,
      });
    }
    if (this.marbles.length > 9) {
      this.marbles.splice(0, this.marbles.length - 9);
    }
  }

  triggerWind() {
    this.windTimer = 3.2;
    for (let i = 0; i < 7; i += 1) {
      this.windRibbons.push({
        x: -2 - i * 2.8,
        y: 1.6 + Math.random() * 8.6,
        speed: 9 + Math.random() * 4,
        amp: 0.35 + Math.random() * 0.45,
        freq: 0.9 + Math.random() * 0.6,
        len: 2.8 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  setRain(active) {
    this.rainActive = Boolean(active);
    if (!this.rainActive) {
      this.raindrops = [];
    }
  }

  getWindStrength() {
    if (this.windTimer <= 0) return 0;
    return Math.min(1, this.windTimer / 1.0);
  }

  update(dt, tiles, bounds = { cols: GRID_COLS, rows: GRID_ROWS }) {
    const safeDt = Math.min(dt, 0.05);
    const cols = bounds?.cols ?? GRID_COLS;
    const rows = bounds?.rows ?? GRID_ROWS;

    // 1. Update marbles against tile edges + ground
    const edges = [];
    for (const t of tiles) {
      const eList = getTileEdges(t);
      for (const e of eList) {
        edges.push({ ...e, color: t.color });
      }
    }

    const nowMs = typeof performance !== 'undefined' ? performance.now() : 0;
    for (let i = this.marbles.length - 1; i >= 0; i -= 1) {
      const m = this.marbles[i];
      m.age += safeDt;
      m.vy -= 14.5 * safeDt; // gravity in HU/s^2
      m.vx *= 0.996;

      // Sub-step twice for crisp triangle/slope bounces
      const sub = 2;
      const sdt = safeDt / sub;
      for (let s = 0; s < sub; s += 1) {
        m.x += m.vx * sdt;
        m.y += m.vy * sdt;

        for (const edge of edges) {
          const cp = closestPointOnSegment(m.x, m.y, edge.x1, edge.y1, edge.x2, edge.y2);
          const dx = m.x - cp.x;
          const dy = m.y - cp.y;
          const dist = Math.hypot(dx, dy);
          if (dist < m.r && dist > 1e-5) {
            const nx = dx / dist;
            const ny = dy / dist;
            m.x = cp.x + nx * m.r;
            m.y = cp.y + ny * m.r;

            const vn = m.vx * nx + m.vy * ny;
            if (vn < 0) {
              const impact = -vn;
              const restitution = impact > 2.2 ? 0.56 : 0.25;
              m.vx -= (1 + restitution) * vn * nx;
              m.vy -= (1 + restitution) * vn * ny;
              // Slight sideways nudge on flat tops so marbles playfully keep rolling
              if (Math.abs(nx) < 0.08 && Math.abs(m.vx) < 0.8) {
                m.vx += (Math.random() < 0.5 ? -1 : 1) * 1.1;
              }
              if (impact > 1.8 && nowMs - m.lastSoundAt > 95) {
                m.lastSoundAt = nowMs;
                playChime(edge.color);
                this.spawnSnapBurst(cp.x, cp.y, edge.color, 6);
              }
            }
          }
        }

        // Ground bounce
        if (m.y < m.r) {
          m.y = m.r;
          if (m.vy < -1.8) {
            m.vy = -m.vy * 0.45;
            if (nowMs - m.lastSoundAt > 120) {
              m.lastSoundAt = nowMs;
              playChime('amber');
            }
          } else {
            m.vy = 0;
            m.vx *= 0.96;
          }
        }

        // Soft walls
        if (m.x < m.r) {
          m.x = m.r;
          m.vx = Math.abs(m.vx) * 0.6;
        }
        if (m.x > cols - m.r) {
          m.x = cols - m.r;
          m.vx = -Math.abs(m.vx) * 0.6;
        }
      }

      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 10) m.trail.shift();

      if (m.age > 10.5) {
        this.marbles.splice(i, 1);
      }
    }

    // 2. Update rain & splashes
    if (this.rainActive) {
      const targetCount = cols > 24 ? 64 : 46;
      while (this.raindrops.length < targetCount) {
        this.raindrops.push({
          x: Math.random() * cols,
          y: rows + Math.random() * 5,
          vy: -13 - Math.random() * 4,
          vx: -1.1,
          len: 0.55 + Math.random() * 0.35,
        });
      }
    }
    const polys = tiles.map((t) => ({ poly: getTilePolygon(t), color: t.color }));
    for (let i = this.raindrops.length - 1; i >= 0; i -= 1) {
      const d = this.raindrops[i];
      d.x += d.vx * safeDt;
      d.y += d.vy * safeDt;

      let hitY = 0;
      let hitTile = false;
      for (const p of polys) {
        const y = rayDownTopY(d.x, p.poly);
        if (y !== null && y > hitY) {
          hitY = y;
          hitTile = true;
        }
      }
      if (d.y <= hitY) {
        this.splashes.push({
          x: d.x,
          y: hitY,
          r: 0.08,
          life: 0.25,
          maxLife: 0.25,
          color: hitTile ? '#E8F7FF' : 'rgba(180, 224, 255, 0.75)',
        });
        if (Math.random() < 0.14) {
          playRainPlip(hitTile);
        }
        if (this.rainActive) {
          d.x = Math.random() * (GRID_COLS + 2);
          d.y = GRID_ROWS + 0.5 + Math.random() * 3;
        } else {
          this.raindrops.splice(i, 1);
        }
      }
    }

    for (let i = this.splashes.length - 1; i >= 0; i -= 1) {
      const s = this.splashes[i];
      s.life -= safeDt;
      s.r += 1.6 * safeDt;
      if (s.life <= 0) this.splashes.splice(i, 1);
    }

    // 3. Wind ribbons
    if (this.windTimer > 0) {
      this.windTimer = Math.max(0, this.windTimer - safeDt);
    }
    for (let i = this.windRibbons.length - 1; i >= 0; i -= 1) {
      const w = this.windRibbons[i];
      w.x += w.speed * safeDt;
      w.phase += safeDt * 6;
      if (w.x - w.len > GRID_COLS + 4) {
        this.windRibbons.splice(i, 1);
      }
    }

    // 4. Particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vy -= 5.2 * safeDt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // 5. Confetti
    for (let i = this.confetti.length - 1; i >= 0; i -= 1) {
      const c = this.confetti[i];
      c.life -= safeDt;
      c.x += c.vx * safeDt + Math.sin(c.rot * 2) * 0.6 * safeDt;
      c.y += c.vy * safeDt;
      c.vy -= 6.8 * safeDt;
      c.rot += c.vrot * safeDt;
      if (c.y < 0) {
        c.y = 0;
        c.vy = Math.abs(c.vy) * 0.25;
        c.vx *= 0.8;
      }
      if (c.life <= 0) this.confetti.splice(i, 1);
    }
  }
}
