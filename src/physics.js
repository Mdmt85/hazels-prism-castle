// Physics simulations: persistent colliding rainbow marbles with Rube Goldberg
// bumpers, rotating pinwheel spinners, tuned swinging chime bells, movable sky dropper,
// rain & splash ripples, breeze ribbons, sparkles, and celebration confetti.

import {
  COLORS,
  GRID_COLS,
  GRID_ROWS,
  getTilePhysicsPrimitives,
  getTilePolygon,
} from './config.js';
import {
  playBell,
  playBumperBoing,
  playChime,
  playMarbleClack,
  playRainPlip,
  playSpinnerTick,
} from './audio.js';

export const MAX_MARBLES = 40;
const MAX_PUZZLE_MARBLES = 9;
const PUZZLE_MARBLE_LIFE = 9; // seconds, so stray marbles never block a marble puzzle
const MARBLE_PALETTE = ['#FF5C8A', '#FFD34A', '#4CE0F0', '#9E6CFF', '#4CE088', '#FF944D'];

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
    this.dropper = { active: false, x: 18, y: 12 };
    this.marblePuzzle = null; // active marble puzzle, or null
    this.onGoal = null; // called with 'bell' or 'basket'
    this.bumperPops = new Map(); // tileId -> 0..1 pulse
    this.spinnerStates = new Map(); // tileId -> { angle, omega }
    this.bellStates = new Map(); // tileId -> { angle, omega, ring, lastHitAt }
  }

  clearTransients() {
    this.marbles = [];
    this.confetti = [];
    this.bumperPops.clear();
    this.spinnerStates.clear();
    this.bellStates.clear();
    this.dropper.active = false;
    this.marblePuzzle = null;
  }

  startMarblePuzzle(puzzle, bounds) {
    this.marblePuzzle = puzzle;
    this.activateDropper(puzzle.dropper.x, puzzle.dropper.y, bounds);
  }

  clearMarbles() {
    this.marbles = [];
  }

  activateDropper(x, y, bounds = { cols: GRID_COLS, rows: GRID_ROWS }) {
    const cols = bounds?.cols ?? GRID_COLS;
    const rows = bounds?.rows ?? GRID_ROWS;
    this.dropper.active = true;
    this.dropper.x = Math.max(2, Math.min(cols - 2, x));
    this.dropper.y = Math.max(4, Math.min(rows - 1.2, y));
  }

  moveDropper(x, y, bounds = { cols: GRID_COLS, rows: GRID_ROWS }) {
    const cols = bounds?.cols ?? GRID_COLS;
    const rows = bounds?.rows ?? GRID_ROWS;
    this.dropper.x = Math.max(1.5, Math.min(cols - 1.5, x));
    this.dropper.y = Math.max(3, Math.min(rows - 1, y));
  }

  dropFromDropper(bounds = { cols: GRID_COLS, rows: GRID_ROWS }, count = 3) {
    const cols = bounds?.cols ?? GRID_COLS;
    const rows = bounds?.rows ?? GRID_ROWS;
    // Marble puzzles drop one marble straight down, so building matters more than lucky bounces
    const steady = Boolean(this.marblePuzzle);
    const n = steady ? 1 : count;
    const jitter = steady ? 0.08 : 1;
    for (let i = 0; i < n; i += 1) {
      const spread = (i - (n - 1) / 2) * 0.65;
      this.marbles.push({
        x: Math.max(0.8, Math.min(cols - 0.8, this.dropper.x + spread + (Math.random() - 0.5) * 0.25 * jitter)),
        y: Math.max(1.2, Math.min(rows - 0.5, this.dropper.y - 0.65 + Math.abs(spread) * 0.15)),
        vx: (Math.random() - 0.5) * 2.2 * jitter + spread * 0.9,
        vy: -0.6 - Math.random() * 0.8,
        r: 0.42,
        spin: Math.random() * Math.PI * 2,
        color: MARBLE_PALETTE[(this.marbles.length + i) % MARBLE_PALETTE.length],
        trail: [],
        age: 0,
        lastSoundAt: -1000,
      });
    }
    const cap = this.marblePuzzle ? MAX_PUZZLE_MARBLES : MAX_MARBLES;
    if (this.marbles.length > cap) {
      this.marbles.splice(0, this.marbles.length - cap);
    }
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
    if (!this.dropper.active) {
      let mid = cols / 2;
      let spawnY = Math.min(rows - 1.4, 10.5);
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
        mid = (minX + maxX) / 2;
        spawnY = Math.min(rows - 1.4, Math.max(7.5, maxY + 2.6));
      }
      this.activateDropper(mid, spawnY, bounds);
    }
    this.dropFromDropper(bounds, 3);
  }

  triggerWind() {
    this.windTimer = 3.2;
    for (let i = 0; i < 7; i += 1) {
      this.windRibbons.push({
        x: -2 - i * 2.8,
        y: 1.6 + Math.random() * 10.6,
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

  update(dt, tiles, bounds = { cols: GRID_COLS, rows: GRID_ROWS }, characters = []) {
    const safeDt = Math.min(dt, 0.05);
    const cols = bounds?.cols ?? GRID_COLS;
    const rows = bounds?.rows ?? GRID_ROWS;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : 0;

    // Collect physics primitives from all tiles (hollow arches, curves, bumpers, spinners, chimes)
    const segments = [];
    const bumpers = [];
    const spinners = [];
    const chimes = [];

    for (const t of tiles) {
      const prim = getTilePhysicsPrimitives(t);
      for (const s of prim.segments) segments.push(s);
      for (const b of prim.bumpers) bumpers.push(b);
      for (const sp of prim.spinners) {
        spinners.push(sp);
        if (!this.spinnerStates.has(sp.tileId)) {
          this.spinnerStates.set(sp.tileId, { angle: 0.2, omega: 0.35 });
        }
      }
      for (const ch of prim.chimes) {
        chimes.push(ch);
        if (!this.bellStates.has(ch.tileId)) {
          this.bellStates.set(ch.tileId, { angle: 0, omega: 0, ring: 0, lastHitAt: -1000 });
        }
      }
    }

    // Decay bumper pops
    for (const [id, v] of this.bumperPops.entries()) {
      const nv = Math.max(0, v - safeDt * 4.2);
      if (nv <= 0.01) this.bumperPops.delete(id);
      else this.bumperPops.set(id, nv);
    }

    // Update swinging bells (spring pendulum)
    for (const state of this.bellStates.values()) {
      const k = -26;
      const damp = 0.94;
      state.omega += k * state.angle * safeDt;
      state.omega *= Math.pow(damp, safeDt * 60);
      state.angle += state.omega * safeDt;
      state.ring = Math.max(0, state.ring - safeDt * 1.4);
    }

    // Integrate marble & spinner physics with 4 sub-steps for crisp collisions
    const sub = 4;
    const sdt = safeDt / sub;

    for (let s = 0; s < sub; s += 1) {
      // Advance spinners
      for (const sp of spinners) {
        const st = this.spinnerStates.get(sp.tileId);
        st.angle += st.omega * sdt;
        st.omega *= 0.998;
      }

      // Advance marbles
      for (const m of this.marbles) {
        m.vy -= 15.2 * sdt;
        m.vx *= 0.9992;
        m.x += m.vx * sdt;
        m.y += m.vy * sdt;
        m.spin = (m.spin || 0) + (m.vx * sdt) / m.r;

        // 1. Segments (walls, ramps, hollow arches, concave quarter-pipes)
        for (const edge of segments) {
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
              const restitution = impact > 1.8 ? 0.62 : 0.26;
              m.vx -= (1 + restitution) * vn * nx;
              m.vy -= (1 + restitution) * vn * ny;
              // Spin from tangential slip
              const tx = -ny;
              const ty = nx;
              const vt = m.vx * tx + m.vy * ty;
              m.spin += (vt * sdt) / m.r;
              if (Math.abs(nx) < 0.08 && Math.abs(m.vx) < 0.65 && m.y > 1.2) {
                m.vx += (Math.random() < 0.5 ? -1 : 1) * 1.1;
              }
              if (impact > 2.2 && nowMs - m.lastSoundAt > 110) {
                m.lastSoundAt = nowMs;
                playChime(edge.color);
                this.spawnSnapBurst(cp.x, cp.y, edge.color, 5);
              }
            }
          }
        }

        // 2. Bouncy pinball bumpers
        for (const b of bumpers) {
          const dx = m.x - b.cx;
          const dy = m.y - b.cy;
          const dist = Math.hypot(dx, dy);
          const minDist = b.r + m.r;
          if (dist < minDist && dist > 1e-5) {
            const nx = dx / dist;
            const ny = dy / dist;
            m.x = b.cx + nx * (minDist + 0.01);
            m.y = b.cy + ny * (minDist + 0.01);
            const curSpd = Math.hypot(m.vx, m.vy);
            const launch = Math.max(curSpd * 1.22, 11.2);
            m.vx = nx * launch;
            m.vy = ny * launch + 1.4;
            this.bumperPops.set(b.tileId, 1.0);
            if (nowMs - m.lastSoundAt > 70) {
              m.lastSoundAt = nowMs;
              playBumperBoing();
              this.spawnSnapBurst(b.cx + nx * b.r, b.cy + ny * b.r, b.color, 8);
            }
          }
        }

        // 3. Rotating 4-blade pinwheel spinners
        for (const sp of spinners) {
          const st = this.spinnerStates.get(sp.tileId);
          for (const bladeOffset of [0, Math.PI / 2]) {
            const ang = st.angle + bladeOffset;
            const bx = Math.cos(ang) * sp.armLen;
            const by = Math.sin(ang) * sp.armLen;
            const cp = closestPointOnSegment(m.x, m.y, sp.cx - bx, sp.cy - by, sp.cx + bx, sp.cy + by);
            const dx = m.x - cp.x;
            const dy = m.y - cp.y;
            const dist = Math.hypot(dx, dy);
            const thick = m.r + 0.1;
            if (dist < thick && dist > 1e-5) {
              const nx = dx / dist;
              const ny = dy / dist;
              m.x = cp.x + nx * thick;
              m.y = cp.y + ny * thick;
              const rx = cp.x - sp.cx;
              const ry = cp.y - sp.cy;
              const bladeVx = -st.omega * ry;
              const bladeVy = st.omega * rx;
              const relVx = m.vx - bladeVx;
              const relVy = m.vy - bladeVy;
              const vn = relVx * nx + relVy * ny;
              if (vn < 0) {
                const j = -(1 + 0.55) * vn;
                m.vx += j * nx * 0.92;
                m.vy += j * ny * 0.92;
                // Torque on spinner
                const torque = rx * (-j * ny) - ry * (-j * nx);
                st.omega = Math.max(-12, Math.min(12, st.omega + torque * 0.42));
                if (Math.abs(vn) > 1.4 && nowMs - m.lastSoundAt > 90) {
                  m.lastSoundAt = nowMs;
                  playSpinnerTick();
                }
              }
            }
          }
        }

        // 4. Musical chime bell sensors (pass right through while ringing!)
        for (const ch of chimes) {
          const d = Math.hypot(m.x - ch.cx, m.y - ch.cy);
          if (d < ch.r + m.r) {
            const bs = this.bellStates.get(ch.tileId);
            if (nowMs - bs.lastHitAt > 240) {
              bs.lastHitAt = nowMs;
              bs.omega += (m.vx >= 0 ? 1 : -1) * Math.max(4.5, Math.min(10, Math.hypot(m.vx, m.vy)));
              bs.ring = 1.0;
              playBell(ch.color);
              if (this.marblePuzzle) this.onGoal?.('bell');
              this.spawnSnapBurst(ch.cx, ch.cy, ch.color, 7);
            }
          }
        }

        // 5. Gentle character boop!
        for (const ch of characters) {
          const cx = ch.x;
          const cy = ch.y + 0.95;
          const dx = m.x - cx;
          const dy = m.y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.85 && dist > 1e-4 && Math.hypot(m.vx, m.vy) > 1.4) {
            const nx = dx / dist;
            const ny = dy / dist;
            m.x = cx + nx * 0.86;
            m.y = cy + ny * 0.86;
            const vn = m.vx * nx + m.vy * ny;
            if (vn < 0) {
              m.vx -= 1.35 * vn * nx;
              m.vy -= 1.35 * vn * ny;
            }
            ch.onBoop?.();
          }
        }

        // 6. Ground bounce & rolling friction
        if (m.y < m.r) {
          m.y = m.r;
          if (m.vy < -1.8) {
            m.vy = -m.vy * 0.5;
            if (nowMs - m.lastSoundAt > 120) {
              m.lastSoundAt = nowMs;
              playChime('amber');
            }
          } else {
            m.vy = 0;
            m.vx *= 0.992;
          }
        }

        // 7. Side arena walls
        if (m.x < m.r) {
          m.x = m.r;
          m.vx = Math.abs(m.vx) * 0.65;
        }
        if (m.x > cols - m.r) {
          m.x = cols - m.r;
          m.vx = -Math.abs(m.vx) * 0.65;
        }
      }

      // Rosie's basket catches marbles
      const basket = this.marblePuzzle?.basket;
      if (basket) {
        this.marbles = this.marbles.filter((m) => {
          const caught = Math.abs(m.x - basket.x) < basket.w / 2 && m.y < basket.h;
          if (caught) {
            this.spawnSnapBurst(basket.x, basket.h, 'amber', 12);
            playChime('emerald');
            this.onGoal?.('basket');
          }
          return !caught;
        });
      }

      // 8. Pairwise marble-to-marble elastic collisions!
      // (off in marble puzzles, so rapid tapping cannot shove a pile of marbles to the goal)
      const n = this.marblePuzzle ? 0 : this.marbles.length;
      for (let i = 0; i < n; i += 1) {
        const a = this.marbles[i];
        for (let j = i + 1; j < n; j += 1) {
          const b = this.marbles[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;
          if (dist < minDist && dist > 1e-5) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              const e = -vn > 1.2 ? 0.72 : 0.2;
              const jImp = (-(1 + e) * vn) * 0.5;
              a.vx -= jImp * nx;
              a.vy -= jImp * ny;
              b.vx += jImp * nx;
              b.vy += jImp * ny;
              if (-vn > 1.8 && s === 0) {
                playMarbleClack(Math.min(1, -vn / 8));
              }
            }
          }
        }
      }
    }

    // Update trails & marble age (NO auto-removal! Persistent until cleared or > MAX_MARBLES)
    for (const m of this.marbles) {
      m.age += safeDt;
      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 9) m.trail.shift();
    }
    if (this.marblePuzzle) {
      this.marbles = this.marbles.filter((m) => {
        const resting = Math.hypot(m.vx, m.vy) < 0.5 && m.age > 0.5;
        m.restTime = resting ? (m.restTime || 0) + safeDt : 0;
        const done = m.age > PUZZLE_MARBLE_LIFE || m.restTime > 0.8;
        if (done) this.spawnSnapBurst(m.x, m.y, 'turquoise', 6);
        return !done;
      });
    }

    // Update rain & splashes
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
          d.x = Math.random() * (cols + 2);
          d.y = rows + 0.5 + Math.random() * 3;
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

    // Wind ribbons
    if (this.windTimer > 0) {
      this.windTimer = Math.max(0, this.windTimer - safeDt);
    }
    for (let i = this.windRibbons.length - 1; i >= 0; i -= 1) {
      const w = this.windRibbons[i];
      w.x += w.speed * safeDt;
      w.phase += safeDt * 6;
      if (w.x - w.len > cols + 4) {
        this.windRibbons.splice(i, 1);
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vy -= 5.2 * safeDt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Confetti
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
