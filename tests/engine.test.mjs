import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALL_SHAPES_ORDER,
  SANDBOX_COLS,
  SANDBOX_EXTRA_SHAPES,
  SANDBOX_ROWS,
  SHAPE_ORDER,
  getTilePolygon,
  getTileSize,
  mixOpticalColors,
} from '../src/config.js';
import {
  canPlaceTile,
  evaluatePuzzle,
  findBestSnap,
  getGroundedIds,
  isPositionSheltered,
  tilesOverlap,
} from '../src/engine.js';
import { PUZZLES } from '../src/puzzles.js';

function makeTiles(specs) {
  return specs.map((s, idx) => ({
    id: idx + 1,
    shape: s.shape,
    color: s.color || s.tint || 'sapphire',
    gx: s.gx,
    gy: s.gy,
    rot: s.rot || 0,
  }));
}

test('all 8 architectural shapes return valid sizes and polygons', () => {
  assert.equal(SHAPE_ORDER.length, 8);
  for (const shape of SHAPE_ORDER) {
    const sz = getTileSize(shape, 0);
    assert.ok(sz.w > 0 && sz.h > 0, `${shape} size must be positive`);
    const poly = getTilePolygon({ shape, gx: 4, gy: 2, rot: 0 });
    assert.ok(poly.length >= 3, `${shape} polygon must have >= 3 vertices`);
  }
  assert.deepEqual(getTileSize('pillar', 0), { w: 1, h: 4 });
  assert.deepEqual(getTileSize('pillar', 90), { w: 4, h: 1 });
  assert.deepEqual(getTileSize('spire', 0), { w: 2, h: 3 });
  assert.deepEqual(getTileSize('spire', 90), { w: 3, h: 2 });
});

test('buttress rotations match left/right leaning geometry', () => {
  // rot=0: ◣ flat base + left vertical wall
  assert.deepEqual(getTilePolygon({ shape: 'buttress', gx: 0, gy: 0, rot: 0 }), [
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    { x: 0, y: 2 },
  ]);
  // rot=270: ◢ flat base + right vertical wall
  assert.deepEqual(getTilePolygon({ shape: 'buttress', gx: 0, gy: 0, rot: 270 }), [
    { x: 0, y: 0 },
    { x: 2, y: 0 },
    { x: 2, y: 2 },
  ]);
  // rot=90 and rot=180
  assert.deepEqual(getTilePolygon({ shape: 'buttress', gx: 0, gy: 0, rot: 90 }), [
    { x: 0, y: 0 },
    { x: 0, y: 2 },
    { x: 2, y: 2 },
  ]);
  assert.deepEqual(getTilePolygon({ shape: 'buttress', gx: 0, gy: 0, rot: 180 }), [
    { x: 2, y: 0 },
    { x: 2, y: 2 },
    { x: 0, y: 2 },
  ]);
});

test('SAT overlap detects identical squares and allows complementary buttresses', () => {
  const sqA = { id: 1, shape: 'square', gx: 10, gy: 0, rot: 0 };
  const sqB = { id: 2, shape: 'square', gx: 10, gy: 0, rot: 0 };
  const sqAdj = { id: 3, shape: 'square', gx: 12, gy: 0, rot: 0 };
  assert.equal(tilesOverlap(sqA, sqB), true);
  assert.equal(tilesOverlap(sqA, sqAdj), false);

  // Complementary right triangles forming a 2x2 square must NOT overlap
  const triA = { id: 4, shape: 'buttress', gx: 4, gy: 0, rot: 0 };
  const triB = { id: 5, shape: 'buttress', gx: 4, gy: 0, rot: 180 };
  assert.equal(tilesOverlap(triA, triB), false);

  // Identical right triangles DO overlap
  const triC = { id: 6, shape: 'buttress', gx: 4, gy: 0, rot: 0 };
  assert.equal(tilesOverlap(triA, triC), true);
});

test('magnetic snap pulls to blueprint slot and auto-aligns rotation', () => {
  const buttressPuzzle = PUZZLES.find((p) => p.id === 'buttress-cathedral');
  const existing = makeTiles([{ shape: 'square', gx: 7, gy: 0, rot: 0 }]);
  // Dragging buttress near left slot (gx=7, gy=2, rot=270) with wrong initial rot=0
  const snap = findBestSnap({
    wx: 8.1,
    wy: 3.1,
    shape: 'buttress',
    rot: 0,
    tiles: existing,
    puzzle: buttressPuzzle,
  });
  assert.ok(snap, 'expected snap result');
  assert.equal(snap.gx, 7);
  assert.equal(snap.gy, 2);
  assert.equal(snap.rot, 270);
  assert.equal(snap.snappedToBlueprint, true);
  assert.ok(snap.magnetLinks.length >= 1, 'should report magnetic edge link to square below');
});

test('optical color mixing matches primary pigment rules', () => {
  assert.equal(mixOpticalColors([]), 'sun');
  assert.equal(mixOpticalColors(['sapphire']), 'sapphire');
  assert.equal(mixOpticalColors(['sapphire', 'amber']), 'emerald');
  assert.equal(mixOpticalColors(['amber', 'sapphire']), 'emerald');
  assert.equal(mixOpticalColors(['ruby', 'sapphire']), 'amethyst');
  assert.equal(mixOpticalColors(['ruby', 'amber']), 'orange');
  assert.equal(mixOpticalColors(['ruby', 'amber', 'sapphire']), 'muddy');
});

test('grounding BFS ignores floating tiles', () => {
  const tiles = makeTiles([
    { shape: 'square', gx: 4, gy: 0 },
    { shape: 'square', gx: 4, gy: 2 },
    { shape: 'square', gx: 12, gy: 4 }, // floating!
  ]);
  const grounded = getGroundedIds(tiles);
  assert.equal(grounded.has(1), true);
  assert.equal(grounded.has(2), true);
  assert.equal(grounded.has(3), false);
});

test('all 10 puzzles fail empty and solve with valid architectures', () => {
  assert.equal(PUZZLES.length, 10);

  for (const puzzle of PUZZLES) {
    assert.equal(evaluatePuzzle(puzzle, []).solved, false, `${puzzle.id} must not start solved`);
  }

  // Blueprint puzzles: place all slots (with arbitrary colors) & verify incomplete fails
  for (const puzzle of PUZZLES.filter((p) => p.type === 'blueprint')) {
    const full = makeTiles(puzzle.slots.map((s) => ({ ...s, color: 'ruby' })));
    assert.equal(evaluatePuzzle(puzzle, full.slice(0, -1)).solved, false, `${puzzle.id} partial must fail`);
    const res = evaluatePuzzle(puzzle, full);
    assert.equal(res.solved, true, `${puzzle.id} full blueprint must solve`);
    // Also ensure zero overlaps inside every blueprint definition!
    for (let i = 0; i < full.length; i += 1) {
      for (let j = i + 1; j < full.length; j += 1) {
        assert.equal(
          tilesOverlap(full[i], full[j]),
          false,
          `${puzzle.id} slots ${i} and ${j} overlap`
        );
      }
    }
  }

  // Puzzle 3: Rainy Day Shelter (Pip at x=9, Rosie at x=15)
  const rainPuzzle = PUZZLES.find((p) => p.id === 'rainy-shelter');
  const floatingRoof = makeTiles([
    { shape: 'pillar', gx: 8, gy: 4, rot: 90 },
    { shape: 'pillar', gx: 12, gy: 4, rot: 90 },
  ]);
  assert.equal(evaluatePuzzle(rainPuzzle, floatingRoof).solved, false, 'floating roof must fail');
  const groundedShelter = makeTiles([
    { shape: 'pillar', gx: 7, gy: 0, rot: 0 },
    { shape: 'pillar', gx: 16, gy: 0, rot: 0 },
    { shape: 'pillar', gx: 8, gy: 3, rot: 90 },
    { shape: 'pillar', gx: 12, gy: 3, rot: 90 },
  ]);
  assert.equal(evaluatePuzzle(rainPuzzle, groundedShelter).solved, true, 'grounded shelter must solve');

  // Puzzle 5: Green Sunbeam Flower (sapphire + amber along ray from (3,12) -> (16,0))
  const greenSun = PUZZLES.find((p) => p.id === 'green-sunbeam');
  const wrongColorSun = makeTiles([
    { shape: 'square', gx: 8, gy: 0, color: 'ruby' },
    { shape: 'square', gx: 8, gy: 2, color: 'ruby' },
    { shape: 'square', gx: 8, gy: 4, color: 'ruby' },
    { shape: 'square', gx: 8, gy: 6, color: 'ruby' },
  ]);
  assert.equal(evaluatePuzzle(greenSun, wrongColorSun).solved, false, 'ruby wall must fail green sunbeam');
  const solvedGreenSun = makeTiles([
    // Left sapphire tower intercepting ray around x=9, y=6.46
    { shape: 'square', gx: 8, gy: 0, color: 'sapphire' },
    { shape: 'square', gx: 8, gy: 2, color: 'sapphire' },
    { shape: 'square', gx: 8, gy: 4, color: 'sapphire' },
    { shape: 'square', gx: 8, gy: 6, color: 'sapphire' },
    // Lower amber tower intercepting ray around x=13, y=2.77
    { shape: 'square', gx: 12, gy: 0, color: 'amber' },
    { shape: 'square', gx: 12, gy: 2, color: 'amber' },
  ]);
  assert.equal(evaluatePuzzle(greenSun, solvedGreenSun).solved, true, 'sapphire + amber must bloom emerald flower');

  // Puzzle 7: Brook Bridge (x=9 to x=15)
  const bridge = PUZZLES.find((p) => p.id === 'brook-bridge');
  const gapBridge = makeTiles([
    { shape: 'square', gx: 9, gy: 0 },
    { shape: 'square', gx: 13, gy: 0 },
  ]);
  assert.equal(evaluatePuzzle(bridge, gapBridge).solved, false, 'bridge with wide gap must fail');
  const fullBridge = makeTiles([
    { shape: 'square', gx: 9, gy: 0 },
    { shape: 'square', gx: 11, gy: 0 },
    { shape: 'square', gx: 13, gy: 0 },
  ]);
  assert.equal(evaluatePuzzle(bridge, fullBridge).solved, true, 'continuous grounded deck must solve bridge');
  const beamBridge = makeTiles([
    { shape: 'pillar', gx: 8, gy: 0, rot: 90 },
    { shape: 'pillar', gx: 12, gy: 0, rot: 90 },
  ]);
  assert.equal(evaluatePuzzle(bridge, beamBridge).solved, true, 'two horizontal pillar beams must solve bridge');

  // Puzzle 8: Purple Crystal Beam (ruby + sapphire from (21,12) -> (8,0))
  const purpleSun = PUZZLES.find((p) => p.id === 'purple-crystal');
  const solvedPurpleSun = makeTiles([
    { shape: 'square', gx: 14, gy: 0, color: 'ruby' },
    { shape: 'square', gx: 14, gy: 2, color: 'ruby' },
    { shape: 'square', gx: 14, gy: 4, color: 'ruby' },
    { shape: 'square', gx: 14, gy: 6, color: 'ruby' },
    { shape: 'square', gx: 10, gy: 0, color: 'sapphire' },
    { shape: 'square', gx: 10, gy: 2, color: 'sapphire' },
  ]);
  assert.equal(evaluatePuzzle(purpleSun, solvedPurpleSun).solved, true, 'ruby + sapphire must solve purple beam');

  // Puzzle 9: Ring the Sky Bell (bellBox at x=11, y=10, w=2, h=2)
  const bell = PUZZLES.find((p) => p.id === 'sky-bell');
  const floatingBellTile = makeTiles([{ shape: 'square', gx: 11, gy: 10 }]);
  assert.equal(evaluatePuzzle(bell, floatingBellTile).solved, false, 'floating tile must not ring bell');
  const towerBell = makeTiles([
    { shape: 'square', gx: 11, gy: 0 },
    { shape: 'square', gx: 11, gy: 2 },
    { shape: 'square', gx: 11, gy: 4 },
    { shape: 'square', gx: 11, gy: 6 },
    { shape: 'square', gx: 11, gy: 8 },
  ]);
  assert.equal(evaluatePuzzle(bell, towerBell).solved, true, '5-unit grounded tower touching bottom of bell must solve');
});

test('all 5 new Free-Build shapes have valid sizes and polygons', () => {
  assert.equal(SANDBOX_EXTRA_SHAPES.length, 5);
  assert.equal(ALL_SHAPES_ORDER.length, 13);
  for (const shape of SANDBOX_EXTRA_SHAPES) {
    const sz = getTileSize(shape, 0);
    assert.ok(sz.w > 0 && sz.h > 0, `${shape} size must be positive`);
    const poly = getTilePolygon({ shape, gx: 4, gy: 2, rot: 0 });
    assert.ok(poly.length >= 3, `${shape} polygon must have >= 3 vertices`);
  }
  assert.deepEqual(getTileSize('big_square', 0), { w: 4, h: 4 });
  assert.deepEqual(getTileSize('bridge_arch', 0), { w: 4, h: 2 });
  assert.deepEqual(getTileSize('dome', 0), { w: 4, h: 2 });
  assert.deepEqual(getTileSize('flag_spire', 0), { w: 2, h: 3 });
  assert.deepEqual(getTileSize('star_window', 0), { w: 2, h: 2 });
});

test('sandbox bounds allow 36x22 placement while default puzzle bounds reject it', () => {
  const highFarTile = { id: 1, shape: 'big_square', gx: 30, gy: 16, rot: 0 };
  const sandboxBounds = { cols: SANDBOX_COLS, rows: SANDBOX_ROWS };
  assert.equal(canPlaceTile(highFarTile, [], null), false, 'default 24x14 must reject far tile');
  assert.equal(canPlaceTile(highFarTile, [], null, sandboxBounds), true, '36x22 must allow far tile');

  const snap = findBestSnap({
    wx: 32,
    wy: 18,
    shape: 'big_square',
    rot: 0,
    tiles: [],
    bounds: sandboxBounds,
  });
  assert.ok(snap, 'expected valid sandbox snap');
  assert.equal(snap.gx, 30);
  assert.equal(snap.gy, 16);
});

test('dome stacks cleanly on big_square and bridge_arch without false overlap', () => {
  const bigSq = { id: 1, shape: 'big_square', gx: 9, gy: 0, rot: 0 };
  const domeOnTop = { id: 2, shape: 'dome', gx: 9, gy: 4, rot: 0 };
  const arch = { id: 3, shape: 'bridge_arch', gx: 13, gy: 0, rot: 0 };
  const domeOnArch = { id: 4, shape: 'dome', gx: 13, gy: 2, rot: 0 };
  assert.equal(tilesOverlap(bigSq, domeOnTop), false);
  assert.equal(tilesOverlap(arch, domeOnArch), false);
  assert.equal(tilesOverlap(bigSq, arch), false);
  const overlappingDome = { id: 5, shape: 'dome', gx: 9, gy: 3, rot: 0 };
  assert.equal(tilesOverlap(bigSq, overlappingDome), true);
});

test('isPositionSheltered works for grounded Free-Build roofs and ignores floating ones', () => {
  const floating = makeTiles([{ shape: 'bridge_arch', gx: 10, gy: 4 }]);
  assert.equal(isPositionSheltered(12, floating), false, 'floating bridge_arch must not shelter');

  const grounded = makeTiles([
    { shape: 'square', gx: 10, gy: 0 },
    { shape: 'square', gx: 12, gy: 0 },
    { shape: 'big_square', gx: 10, gy: 2 },
  ]);
  assert.equal(isPositionSheltered(12, grounded), true, 'under grounded big_square must be sheltered');
  assert.equal(isPositionSheltered(20, grounded), false, 'outside shelter must be exposed');
});
