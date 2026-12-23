// Pure headless geometry, magnetic snapping, grounding, and puzzle evaluation engine.
// Zero DOM dependencies so it runs directly under Node tests and in the browser.

import {
  GRID_COLS,
  GRID_ROWS,
  getTileBounds,
  getTileEdges,
  getTilePolygon,
  getTileSize,
  mixOpticalColors,
  normalizeRot,
  rotationsEquivalent,
} from './config.js';

const EPS = 1e-6;

function projectPolygon(poly, nx, ny) {
  let min = Infinity;
  let max = -Infinity;
  for (const p of poly) {
    const d = p.x * nx + p.y * ny;
    if (d < min) min = d;
    if (d > max) max = d;
  }
  return { min, max };
}

function polygonsIntersectStrict(polyA, polyB) {
  const polys = [polyA, polyB];
  for (const poly of polys) {
    for (let i = 0; i < poly.length; i += 1) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const ex = b.x - a.x;
      const ey = b.y - a.y;
      const len = Math.hypot(ex, ey);
      if (len < EPS) continue;
      const nx = -ey / len;
      const ny = ex / len;
      const pA = projectPolygon(polyA, nx, ny);
      const pB = projectPolygon(polyB, nx, ny);
      if (pA.max <= pB.min + EPS || pB.max <= pA.min + EPS) {
        return false;
      }
    }
  }
  return true;
}

const DEFAULT_BOUNDS = { cols: GRID_COLS, rows: GRID_ROWS };

export function isInsideBounds(tile, bounds = DEFAULT_BOUNDS) {
  const { w, h } = getTileSize(tile.shape, tile.rot || 0);
  const cols = bounds?.cols ?? GRID_COLS;
  const rows = bounds?.rows ?? GRID_ROWS;
  return (
    tile.gx >= 0 &&
    tile.gy >= 0 &&
    tile.gx + w <= cols &&
    tile.gy + h <= rows
  );
}

export function tilesOverlap(a, b) {
  const ba = getTileBounds(a);
  const bb = getTileBounds(b);
  if (
    ba.x2 <= bb.x1 + EPS ||
    bb.x2 <= ba.x1 + EPS ||
    ba.y2 <= bb.y1 + EPS ||
    bb.y2 <= ba.y1 + EPS
  ) {
    return false;
  }
  return polygonsIntersectStrict(getTilePolygon(a), getTilePolygon(b));
}

export function getSharedEdgeSegment(edgeA, edgeB) {
  const ax = edgeA.x2 - edgeA.x1;
  const ay = edgeA.y2 - edgeA.y1;
  const bx = edgeB.x2 - edgeB.x1;
  const by = edgeB.y2 - edgeB.y1;
  const lenA = Math.hypot(ax, ay);
  const lenB = Math.hypot(bx, by);
  if (lenA < EPS || lenB < EPS) return null;

  const ux = ax / lenA;
  const uy = ay / lenA;
  const crossDir = Math.abs(ux * (by / lenB) - uy * (bx / lenB));
  if (crossDir > 1e-4) return null;

  // Perpendicular distance from b1 to line A
  const dx = edgeB.x1 - edgeA.x1;
  const dy = edgeB.y1 - edgeA.y1;
  const perp = Math.abs(dx * uy - dy * ux);
  if (perp > 1e-4) return null;

  const tA1 = 0;
  const tA2 = lenA;
  const tB1 = (edgeB.x1 - edgeA.x1) * ux + (edgeB.y1 - edgeA.y1) * uy;
  const tB2 = (edgeB.x2 - edgeA.x1) * ux + (edgeB.y2 - edgeA.y1) * uy;

  const minB = Math.min(tB1, tB2);
  const maxB = Math.max(tB1, tB2);
  const start = Math.max(tA1, minB);
  const end = Math.min(tA2, maxB);
  const overlapLen = end - start;
  if (overlapLen < 0.01) return null;

  return {
    x1: edgeA.x1 + ux * start,
    y1: edgeA.y1 + uy * start,
    x2: edgeA.x1 + ux * end,
    y2: edgeA.y1 + uy * end,
    len: overlapLen,
  };
}

export function getMagnetLinks(candidate, tiles, ignoreId = null) {
  const cEdges = getTileEdges(candidate);
  const links = [];

  // Ground magnetic line
  for (const ce of cEdges) {
    if (Math.abs(ce.y1) < EPS && Math.abs(ce.y2) < EPS) {
      const len = Math.abs(ce.x2 - ce.x1);
      if (len >= 0.5 - EPS) {
        links.push({
          x1: ce.x1,
          y1: 0,
          x2: ce.x2,
          y2: 0,
          len,
          ground: true,
        });
      }
    }
  }

  for (const other of tiles) {
    if (ignoreId !== null && other.id === ignoreId) continue;
    const oEdges = getTileEdges(other);
    for (const ce of cEdges) {
      for (const oe of oEdges) {
        const seg = getSharedEdgeSegment(ce, oe);
        if (seg && seg.len >= 0.49) {
          links.push({ ...seg, ground: false, otherId: other.id });
        }
      }
    }
  }

  return links;
}

// Puzzle areas no tile may cover: Pip & Rosie's bodies in the rain, and Rosie's marble basket.
export function getKeepOutPolys(puzzle) {
  const box = (x1, y1, x2, y2) => [
    { x: x1, y: y1 },
    { x: x2, y: y1 },
    { x: x2, y: y2 },
    { x: x1, y: y2 },
  ];
  if (puzzle?.type === 'rain') {
    return [puzzle.pipX, puzzle.rosieX].map((x) => box(x - 0.5, 0.1, x + 0.5, 1.6));
  }
  if (puzzle?.type === 'marble' && puzzle.basket) {
    const { x, w, h } = puzzle.basket;
    return [box(x - w / 2, 0, x + w / 2, h)];
  }
  return [];
}

export function coversKeepOut(tile, puzzle) {
  // Doorways and bridge arches are hollow, so a character can stand inside one
  if (puzzle?.type === 'rain' && (tile.shape === 'doorway' || tile.shape === 'bridge_arch')) return false;
  const poly = getTilePolygon(tile);
  return getKeepOutPolys(puzzle).some((area) => polygonsIntersectStrict(poly, area));
}

export function canPlaceTile(candidate, tiles, ignoreId = null, bounds = DEFAULT_BOUNDS, puzzle = null) {
  if (!isInsideBounds(candidate, bounds)) return false;
  if (puzzle && coversKeepOut(candidate, puzzle)) return false;
  for (const other of tiles) {
    if (ignoreId !== null && other.id === ignoreId) continue;
    if (tilesOverlap(candidate, other)) return false;
  }
  return true;
}

export function findBlueprintMatch(slot, tiles, ignoreId = null) {
  return tiles.find(
    (t) =>
      (ignoreId === null || t.id !== ignoreId) &&
      t.shape === slot.shape &&
      t.gx === slot.gx &&
      t.gy === slot.gy &&
      (slot.flipX === undefined || Boolean(t.flipX) === slot.flipX) &&
      (slot.rot === undefined || rotationsEquivalent(slot.shape, t.rot, slot.rot))
  );
}

export function findBestSnap({
  wx,
  wy,
  shape,
  rot = 0,
  flipX = false,
  tiles = [],
  puzzle = null,
  ignoreId = null,
  bounds = DEFAULT_BOUNDS,
  allowLayering = false,
}) {
  const normRot = normalizeRot(rot);
  const normFlip = Boolean(flipX);
  const { w, h } = getTileSize(shape, normRot);
  // Desired bottom-left from center (wx, wy)
  const rawGx = wx - w / 2;
  const rawGy = wy - h / 2;
  const cols = bounds?.cols ?? GRID_COLS;
  const rows = bounds?.rows ?? GRID_ROWS;

  // 1. Auto-snap strongly to unfilled matching blueprint slot within 1.85 HU
  if (puzzle && Array.isArray(puzzle.slots)) {
    let bestSlot = null;
    let bestSlotDist = 1.85;
    for (const slot of puzzle.slots) {
      if (slot.shape !== shape) continue;
      if (findBlueprintMatch(slot, tiles, ignoreId)) continue;
      const slotRot = slot.rot !== undefined ? normalizeRot(slot.rot) : normRot;
      const sb = getTileBounds({ shape: slot.shape, gx: slot.gx, gy: slot.gy, rot: slotRot });
      const dist = Math.hypot(wx - sb.cx, wy - sb.cy);
      if (dist <= bestSlotDist) {
        const candidate = { shape, gx: slot.gx, gy: slot.gy, rot: slotRot, flipX: slot.flipX ?? normFlip };
        if (canPlaceTile(candidate, tiles, ignoreId, bounds, puzzle)) {
          bestSlot = candidate;
          bestSlotDist = dist;
        }
      }
    }
    if (bestSlot) {
      return {
        ...bestSlot,
        snappedToBlueprint: true,
        layered: false,
        magnetLinks: getMagnetLinks(bestSlot, tiles, ignoreId),
      };
    }
  }

  // 2. General magnetic grid search (wider [-4..4] favoring upward stacking)
  const baseGx = Math.round(rawGx);
  const baseGy = Math.round(rawGy);
  let best = null;
  let bestScore = Infinity;
  let bestDist = Infinity;

  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      const gx = baseGx + dx;
      const gy = baseGy + dy;
      const candidate = { shape, gx, gy, rot: normRot, flipX: normFlip };
      if (!canPlaceTile(candidate, tiles, ignoreId, bounds, puzzle)) continue;

      const dist = Math.hypot(gx - rawGx, gy - rawGy);
      if (dist > 4.2) continue;

      const links = getMagnetLinks(candidate, tiles, ignoreId);
      const touchesGround = gy === 0 && links.some((l) => l.ground);
      const edgeBonus = Math.min(links.length, 2) * 0.42 + (touchesGround ? 0.35 : 0);
      const upBonus = dy >= 0 ? 0.14 : 0;
      const score = dist - edgeBonus - upBonus;

      if (score < bestScore) {
        bestScore = score;
        bestDist = dist;
        best = {
          gx,
          gy,
          rot: normRot,
          flipX: normFlip,
          snappedToBlueprint: false,
          layered: false,
          magnetLinks: links,
        };
      }
    }
  }

  // 3. Free-Build stained-glass layering + zero-disappear fallback
  if (allowLayering) {
    const clampedGx = Math.max(0, Math.min(Math.max(0, cols - w), baseGx));
    const clampedGy = Math.max(0, Math.min(Math.max(0, rows - h), baseGy));
    const direct = { shape, gx: clampedGx, gy: clampedGy, rot: normRot, flipX: normFlip };
    if (isInsideBounds(direct, bounds)) {
      const overlapsExisting = tiles.some(
        (other) => (ignoreId === null || other.id !== ignoreId) && tilesOverlap(direct, other)
      );
      const directDist = Math.hypot(clampedGx - rawGx, clampedGy - rawGy);
      if (overlapsExisting && ((directDist <= 0.55 && (!best || bestDist > 0.95)) || !best)) {
        return {
          gx: clampedGx,
          gy: clampedGy,
          rot: normRot,
          flipX: normFlip,
          snappedToBlueprint: false,
          layered: true,
          magnetLinks: getMagnetLinks(direct, tiles, ignoreId),
        };
      }
      if (!overlapsExisting && !best) {
        return {
          gx: clampedGx,
          gy: clampedGy,
          rot: normRot,
          flipX: normFlip,
          snappedToBlueprint: false,
          layered: false,
          magnetLinks: getMagnetLinks(direct, tiles, ignoreId),
        };
      }
    }
  }

  return best;
}

const STANDABLE_SKIP = new Set(['bumper', 'spinner', 'chime_bell', 'spire', 'flag_spire']);

export function findCharacterLanding(wx, wy, tiles = [], bounds = DEFAULT_BOUNDS) {
  const cols = bounds?.cols ?? GRID_COLS;
  const x = Math.max(1.2, Math.min(cols - 1.2, wx));

  // 1. Check if dropped inside or near a hollow doorway / bridge_arch portal
  for (let i = tiles.length - 1; i >= 0; i -= 1) {
    const t = tiles[i];
    if (t.shape !== 'doorway' && t.shape !== 'bridge_arch') continue;
    const b = getTileBounds(t);
    const padX = t.shape === 'doorway' ? 0.35 : 0.45;
    if (x >= b.x1 + padX && x <= b.x2 - padX && wy >= b.y1 - 0.3 && wy <= b.y2 + 0.15) {
      const clampedX = Math.max(b.x1 + 0.55, Math.min(b.x2 - 0.55, x));
      return { x: clampedX, y: b.y1, insidePortal: true };
    }
  }

  // 2. Otherwise perch on the highest standable solid surface beneath wy + 0.7
  let bestY = 0;
  for (const t of tiles) {
    if (STANDABLE_SKIP.has(t.shape)) continue;
    const b = getTileBounds(t);
    if (x < b.x1 - 0.05 || x > b.x2 + 0.05) continue;
    const topY = rayDownHitY(x, getTilePolygon(t));
    if (topY === null) continue;
    if (topY <= wy + 0.7 && topY > bestY) {
      bestY = topY;
    }
  }

  return { x, y: bestY, insidePortal: false };
}

export function isCharacterSupported(x, y, tiles = []) {
  if (y <= 0.08) return true;
  for (const t of tiles) {
    if (t.shape === 'doorway' || t.shape === 'bridge_arch') {
      const b = getTileBounds(t);
      if (x >= b.x1 + 0.25 && x <= b.x2 - 0.25 && Math.abs(b.y1 - y) <= 0.18) {
        return true;
      }
    }
    if (STANDABLE_SKIP.has(t.shape)) continue;
    const b = getTileBounds(t);
    if (x < b.x1 - 0.08 || x > b.x2 + 0.08) continue;
    const topY = rayDownHitY(x, getTilePolygon(t));
    if (topY !== null && Math.abs(topY - y) <= 0.18) {
      return true;
    }
  }
  return false;
}

export function getGroundedIds(tiles) {
  const grounded = new Set();
  const queue = [];

  for (const tile of tiles) {
    const edges = getTileEdges(tile);
    const onGround = edges.some(
      (e) =>
        Math.abs(e.y1) < EPS &&
        Math.abs(e.y2) < EPS &&
        Math.abs(e.x2 - e.x1) >= 0.49
    );
    if (onGround) {
      grounded.add(tile.id);
      queue.push(tile);
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift();
    const currEdges = getTileEdges(curr);
    for (const next of tiles) {
      if (grounded.has(next.id)) continue;
      const nextEdges = getTileEdges(next);
      let connected = false;
      for (const ce of currEdges) {
        for (const ne of nextEdges) {
          const seg = getSharedEdgeSegment(ce, ne);
          if (seg && seg.len >= 0.49) {
            connected = true;
            break;
          }
        }
        if (connected) break;
      }
      if (connected) {
        grounded.add(next.id);
        queue.push(next);
      }
    }
  }

  return grounded;
}

// Segment vs segment intersection parameter t along segment A (0..1)
function segmentIntersectionT(p1, p2, q1, q2) {
  const rx = p2.x - p1.x;
  const ry = p2.y - p1.y;
  const sx = q2.x - q1.x;
  const sy = q2.y - q1.y;
  const denom = rx * sy - ry * sx;
  if (Math.abs(denom) < 1e-8) return null;
  const qpx = q1.x - p1.x;
  const qpy = q1.y - p1.y;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * ry - qpy * rx) / denom;
  if (t >= -EPS && t <= 1 + EPS && u >= -EPS && u <= 1 + EPS) {
    return Math.max(0, Math.min(1, t));
  }
  return null;
}

// Vertical ray downward at x from top of grid: returns highest intersection y with polygon, or null
function rayDownHitY(x, poly) {
  let maxY = null;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const dx = b.x - a.x;
    if (Math.abs(dx) < EPS) continue;
    const minX = Math.min(a.x, b.x);
    const maxX = Math.max(a.x, b.x);
    if (x < minX - EPS || x > maxX + EPS) continue;
    const t = (x - a.x) / dx;
    if (t < -EPS || t > 1 + EPS) continue;
    const y = a.y + t * (b.y - a.y);
    if (maxY === null || y > maxY) maxY = y;
  }
  return maxY;
}

export function traceSunbeam(puzzle, tiles) {
  const origin = puzzle.sunOrigin;
  const target = { x: puzzle.flowerPos.x, y: puzzle.flowerPos.y + 1.05 };

  // The hint circles hang in midair, so a floating window colors the light too
  const hits = [];
  for (const tile of tiles) {
    const poly = getTilePolygon(tile);
    const ts = [];
    for (let i = 0; i < poly.length; i += 1) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const t = segmentIntersectionT(origin, target, a, b);
      if (t !== null) ts.push(t);
    }
    if (ts.length === 0) continue;
    ts.sort((a, b) => a - b);
    const tEntry = ts[0];
    const tExit = ts[ts.length - 1];
    if (tExit - tEntry < 0.01) continue;
    hits.push({ tile, tEntry, tExit });
  }

  // Sort by entry along the ray
  hits.sort((a, b) => a.tEntry - b.tEntry);

  const segments = [];
  const activeColors = [];
  const hitTileIds = [];
  let cursorT = 0;

  for (const hit of hits) {
    if (hit.tEntry > cursorT + 0.005) {
      segments.push({
        x1: origin.x + (target.x - origin.x) * cursorT,
        y1: origin.y + (target.y - origin.y) * cursorT,
        x2: origin.x + (target.x - origin.x) * hit.tEntry,
        y2: origin.y + (target.y - origin.y) * hit.tEntry,
        color: mixOpticalColors(activeColors),
      });
    }
    activeColors.push(hit.tile.color);
    hitTileIds.push(hit.tile.id);
    const mixedNow = mixOpticalColors(activeColors);
    segments.push({
      x1: origin.x + (target.x - origin.x) * hit.tEntry,
      y1: origin.y + (target.y - origin.y) * hit.tEntry,
      x2: origin.x + (target.x - origin.x) * hit.tExit,
      y2: origin.y + (target.y - origin.y) * hit.tExit,
      color: mixedNow,
    });
    cursorT = Math.max(cursorT, hit.tExit);
  }

  if (cursorT < 1 - 0.005) {
    segments.push({
      x1: origin.x + (target.x - origin.x) * cursorT,
      y1: origin.y + (target.y - origin.y) * cursorT,
      x2: target.x,
      y2: target.y,
      color: mixOpticalColors(activeColors),
    });
  }

  const mixedColor = mixOpticalColors(activeColors);
  return {
    segments,
    mixedColor,
    hitTileIds,
    solved: mixedColor === puzzle.targetColor,
  };
}

export function checkSpanShelter(cx, groundedTiles) {
  const samples = [cx - 0.75, cx - 0.35, cx, cx + 0.35, cx + 0.75];
  const wetXs = [];
  for (const x of samples) {
    let blocked = false;
    for (const tile of groundedTiles) {
      const hitY = rayDownHitY(x, getTilePolygon(tile));
      if (hitY !== null && hitY > 2.0 - EPS) {
        blocked = true;
        break;
      }
    }
    if (!blocked) wetXs.push(x);
  }
  return { sheltered: wetXs.length === 0, wetXs };
}

export function isPositionSheltered(x, tiles = []) {
  const grounded = getGroundedIds(tiles);
  const groundedTiles = tiles.filter((t) => grounded.has(t.id));
  return checkSpanShelter(x, groundedTiles).sheltered;
}

function evaluateRainShelter(puzzle, tiles) {
  const grounded = getGroundedIds(tiles);
  // A tile standing on top of a character is not a roof, so it cannot shelter anyone
  const groundedTiles = tiles.filter((t) => grounded.has(t.id) && !coversKeepOut(t, puzzle));

  const pip = checkSpanShelter(puzzle.pipX, groundedTiles);
  const rosie = checkSpanShelter(puzzle.rosieX, groundedTiles);
  return {
    solved: pip.sheltered && rosie.sheltered,
    shelteredPip: pip.sheltered,
    shelteredRosie: rosie.sheltered,
    wetDropsX: [...pip.wetXs, ...rosie.wetXs],
  };
}

const MAX_STEP = 2.05;

// Highest grounded surface at x, or null where there is nothing to walk on
function deckHeightAt(x, groundedTiles) {
  let deckY = null;
  for (const tile of groundedTiles) {
    const y = rayDownHitY(x, getTilePolygon(tile));
    if (y !== null && y >= 0.5 - EPS && (deckY === null || y > deckY)) deckY = y;
  }
  return deckY;
}

// Height of Pip's feet at x while crossing: the bridge or bank tiles, else the
// ground. Over a small gap above the water it is null, so Pip can stride across.
export function getBridgeWalkHeight(puzzle, x, tiles) {
  const grounded = getGroundedIds(tiles);
  const deckY = deckHeightAt(x, tiles.filter((t) => grounded.has(t.id)));
  if (deckY !== null) return deckY;
  return x > puzzle.brookX1 && x < puzzle.brookX2 ? null : 0;
}

// Walk away from the brook (dir -1 or 1) over ramps and steps on the bank
// until the ground is one step away. False if a drop on the way is too big.
function canReachGround(fromX, fromY, dir, groundedTiles) {
  let x = fromX;
  let y = fromY;
  while (y > MAX_STEP) {
    x += dir * 0.5;
    const nextY = deckHeightAt(x, groundedTiles) ?? 0;
    if (Math.abs(nextY - y) > MAX_STEP) return false;
    y = nextY;
  }
  return true;
}

function evaluateBridge(puzzle, tiles) {
  const grounded = getGroundedIds(tiles);
  const groundedTiles = tiles.filter((t) => grounded.has(t.id));
  const { brookX1, brookX2 } = puzzle;

  // Sample deck surface every 0.5 HU across the brook
  const startX = brookX1 + 0.25;
  const endX = brookX2 - 0.25;
  const step = 0.5;
  const walkPath = [];
  let gap = 0;
  let maxGap = 0;
  let prevY = null;
  let validSteps = true;

  for (let x = startX; x <= endX + EPS; x += step) {
    const deckY = deckHeightAt(x, groundedTiles);
    if (deckY === null) {
      gap += step;
      if (gap > maxGap) maxGap = gap;
    } else {
      if (prevY !== null && Math.abs(deckY - prevY) > MAX_STEP) {
        validSteps = false;
      }
      prevY = deckY;
      gap = 0;
      walkPath.push({ x, y: deckY });
    }
  }

  // Both ends must be reachable from the ground, by one step or by ramps on the bank
  if (walkPath.length > 0) {
    const first = walkPath[0];
    const last = walkPath[walkPath.length - 1];
    if (!canReachGround(first.x, first.y, -1, groundedTiles)) validSteps = false;
    if (!canReachGround(last.x, last.y, 1, groundedTiles)) validSteps = false;
  }

  const solved = maxGap <= 0.5 + EPS && walkPath.length > 0 && validSteps;
  return {
    solved,
    maxGap,
    walkPath,
  };
}

function evaluateBell(puzzle, tiles) {
  const grounded = getGroundedIds(tiles);
  const bell = puzzle.bellBox;
  const touchingIds = [];

  for (const tile of tiles) {
    if (!grounded.has(tile.id)) continue;
    const b = getTileBounds(tile);
    const touches =
      b.x2 >= bell.x - EPS &&
      b.x1 <= bell.x + bell.w + EPS &&
      b.y2 >= bell.y - EPS &&
      b.y1 <= bell.y + bell.h + EPS;
    if (touches) {
      touchingIds.push(tile.id);
    }
  }

  return {
    solved: touchingIds.length > 0,
    touchingIds,
  };
}

// marbleHits: Set of goal names ('bell', 'basket') the marbles have reached so far
export function evaluatePuzzle(puzzle, tiles = [], marbleHits = new Set()) {
  if (!puzzle) {
    return { solved: false, type: 'sandbox' };
  }

  switch (puzzle.type) {
    case 'blueprint': {
      const matchedSlots = [];
      let filledCount = 0;
      for (let i = 0; i < puzzle.slots.length; i += 1) {
        const slot = puzzle.slots[i];
        const match = findBlueprintMatch(slot, tiles);
        if (match) {
          filledCount += 1;
          matchedSlots.push(i);
        }
      }
      return {
        type: 'blueprint',
        solved: filledCount === puzzle.slots.length,
        filledCount,
        totalCount: puzzle.slots.length,
        matchedSlots,
      };
    }
    case 'rain':
      return { type: 'rain', ...evaluateRainShelter(puzzle, tiles) };
    case 'sunbeam':
      return { type: 'sunbeam', ...traceSunbeam(puzzle, tiles) };
    case 'bridge':
      return { type: 'bridge', ...evaluateBridge(puzzle, tiles) };
    case 'bell':
      return { type: 'bell', ...evaluateBell(puzzle, tiles) };
    case 'marble': {
      const filledCount = puzzle.goals.filter((g) => marbleHits.has(g)).length;
      return {
        type: 'marble',
        solved: filledCount === puzzle.goals.length,
        filledCount,
        totalCount: puzzle.goals.length,
        hits: [...marbleHits],
      };
    }
    default:
      return { solved: false, type: puzzle.type };
  }
}

export function getSuggestedHintColor(puzzle) {
  if (!puzzle || puzzle.type !== 'sunbeam') return null;
  return puzzle.targetColor;
}
