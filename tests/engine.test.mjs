import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALL_SHAPES_ORDER,
  SANDBOX_CATEGORIES,
  SANDBOX_COLS,
  SANDBOX_EXTRA_SHAPES,
  SANDBOX_ROWS,
  SHAPE_ORDER,
  getTilePhysicsPrimitives,
  getTilePolygon,
  getTileSize,
  mixOpticalColors,
  normalizeRot,
} from '../src/config.js';
import {
  canPlaceTile,
  evaluatePuzzle,
  findBestSnap,
  findCharacterLanding,
  getGroundedIds,
  isCharacterSupported,
  isPositionSheltered,
  tilesOverlap,
  coversKeepOut,
} from '../src/engine.js';
import { EffectsSim } from '../src/physics.js';
import { PUZZLES } from '../src/puzzles.js';

function makeTiles(specs) {
  return specs.map((s, idx) => ({
    id: idx + 1,
    shape: s.shape,
    color: s.color || s.tint || 'sapphire',
    gx: s.gx,
    gy: s.gy,
    rot: s.rot || 0,
    flipX: Boolean(s.flipX),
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

test('all 13 puzzles fail empty and solve with valid architectures', () => {
  assert.equal(PUZZLES.length, 13);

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
  const floatingGreenSun = makeTiles([
    { shape: 'square', gx: 8, gy: 6, color: 'sapphire' },
    { shape: 'square', gx: 12, gy: 3, color: 'amber' },
  ]);
  assert.equal(evaluatePuzzle(greenSun, floatingGreenSun).solved, true, 'windows floating on the hint circles must count');
  assert.equal(evaluatePuzzle(greenSun, floatingGreenSun.slice(0, 1)).solved, false, 'one window must not be enough');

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
  const tallDeck = [
    { shape: 'pillar', gx: 8, gy: 2, rot: 90 },
    { shape: 'pillar', gx: 12, gy: 2, rot: 90 },
  ];
  const leftSteps = [
    { shape: 'buttress', gx: 5, gy: 0, rot: 270 },
    { shape: 'square', gx: 7, gy: 0 },
  ];
  const rightSteps = [
    { shape: 'square', gx: 15, gy: 0 },
    { shape: 'buttress', gx: 17, gy: 0, rot: 0 },
  ];
  const bridgeSolved = (specs) => evaluatePuzzle(bridge, makeTiles(specs)).solved;
  assert.equal(bridgeSolved([...leftSteps, ...tallDeck, ...rightSteps]), true, 'tall bridge with ramps must solve');
  assert.equal(bridgeSolved(tallDeck), false, 'floating bridge must fail');
  assert.equal(bridgeSolved([...leftSteps, ...tallDeck]), false, 'bridge that ends in a tall drop must fail');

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

test('all new Free-Build shapes have valid sizes and polygons', () => {
  assert.equal(SANDBOX_CATEGORIES.length, 3);
  assert.equal(SANDBOX_EXTRA_SHAPES.length, 14);
  assert.equal(ALL_SHAPES_ORDER.length, 22);
  for (const shape of ALL_SHAPES_ORDER) {
    const sz = getTileSize(shape, 0);
    assert.ok(sz.w > 0 && sz.h > 0, `${shape} size must be positive`);
    const poly = getTilePolygon({ shape, gx: 4, gy: 2, rot: 0 });
    assert.ok(poly.length >= 3, `${shape} polygon must have >= 3 vertices`);
  }
  assert.deepEqual(getTileSize('big_square', 0), { w: 4, h: 4 });
  assert.deepEqual(getTileSize('half_rect', 0), { w: 2, h: 1 });
  assert.deepEqual(getTileSize('half_rect', 90), { w: 1, h: 2 });
  assert.deepEqual(getTileSize('bridge_arch', 0), { w: 4, h: 2 });
  assert.deepEqual(getTileSize('dome', 0), { w: 4, h: 2 });
  assert.deepEqual(getTileSize('flag_spire', 0), { w: 2, h: 3 });
  assert.deepEqual(getTileSize('long_ramp', 0), { w: 4, h: 2 });
  assert.deepEqual(getTileSize('long_ramp', 90), { w: 2, h: 4 });
  assert.deepEqual(getTileSize('trapezoid', 0), { w: 4, h: 2 });
  assert.deepEqual(getTileSize('star_window', 0), { w: 2, h: 2 });
});

test('45-degree rotations and horizontal flip mirror geometry', () => {
  assert.equal(normalizeRot(45), 45);
  assert.equal(normalizeRot(135), 135);
  assert.equal(normalizeRot(360), 0);

  const rampL = getTilePolygon({ shape: 'long_ramp', gx: 0, gy: 0, rot: 0, flipX: false });
  const rampR = getTilePolygon({ shape: 'long_ramp', gx: 0, gy: 0, rot: 0, flipX: true });
  // Base long_ramp has tall edge at x=0; flipped has tall edge at x=4!
  assert.ok(rampL.some((p) => p.x === 0 && p.y === 2));
  assert.ok(rampR.some((p) => p.x === 4 && p.y === 2));

  const tri0 = getTilePolygon({ shape: 'equi_tri', gx: 0, gy: 0, rot: 0 });
  const tri45 = getTilePolygon({ shape: 'equi_tri', gx: 0, gy: 0, rot: 45 });
  assert.notDeepEqual(tri0, tri45, '45-degree rotation must move triangle vertices');
});

test('getTilePhysicsPrimitives exposes hollow arches, curves, bumpers, spinners, and chimes', () => {
  const door = getTilePhysicsPrimitives({ id: 1, shape: 'doorway', gx: 10, gy: 0, color: 'amber' });
  assert.equal(door.segments.length, 8);
  const arch = getTilePhysicsPrimitives({ id: 2, shape: 'bridge_arch', gx: 10, gy: 0, color: 'turquoise' });
  assert.equal(arch.segments.length, 8);
  const pipe = getTilePhysicsPrimitives({ id: 3, shape: 'quarter_pipe', gx: 10, gy: 0, color: 'turquoise' });
  assert.ok(pipe.segments.length >= 8, 'quarter_pipe must expose curved arc + backing segments');
  const bumper = getTilePhysicsPrimitives({ id: 4, shape: 'bumper', gx: 10, gy: 0, color: 'ruby' });
  assert.equal(bumper.bumpers.length, 1);
  assert.equal(bumper.segments.length, 0);
  const spinner = getTilePhysicsPrimitives({ id: 5, shape: 'spinner', gx: 10, gy: 0, color: 'amber' });
  assert.equal(spinner.spinners.length, 1);
  const chime = getTilePhysicsPrimitives({ id: 6, shape: 'chime_bell', gx: 10, gy: 0, color: 'amethyst' });
  assert.equal(chime.chimes.length, 1);
  assert.equal(chime.segments.length, 1);
});

test('top-third tall bounds, stacking, and Free-Build layering prevent disappearing blocks', () => {
  const tallBounds = { cols: 36, rows: 32 };
  const existing = makeTiles([{ shape: 'big_square', gx: 10, gy: 0 }]);

  // Can place all the way into the top third (gy = 26 on rows = 32)
  const highSnap = findBestSnap({
    wx: 12,
    wy: 27,
    shape: 'square',
    tiles: existing,
    bounds: tallBounds,
    allowLayering: true,
  });
  assert.ok(highSnap);
  assert.equal(highSnap.gy, 26);

  // Dropped directly centered over big_square in Free-Build -> layers cleanly!
  const layerSnap = findBestSnap({
    wx: 12,
    wy: 2,
    shape: 'rose_window',
    tiles: existing,
    bounds: tallBounds,
    allowLayering: true,
  });
  assert.ok(layerSnap, 'centered overlay must return a layered snap instead of vanishing');
  assert.equal(layerSnap.layered, true);
  assert.equal(layerSnap.gx, 11);
  assert.equal(layerSnap.gy, 1);

  // Dropped near top edge -> stacks cleanly above instead of layering!
  const stackSnap = findBestSnap({
    wx: 12,
    wy: 4.9,
    shape: 'square',
    tiles: existing,
    bounds: tallBounds,
    allowLayering: true,
  });
  assert.ok(stackSnap);
  assert.equal(stackSnap.layered, false);
  assert.equal(stackSnap.gy, 4);
});

test('findCharacterLanding and isCharacterSupported place Pip & Rosie in doorways and on towers', () => {
  const world = makeTiles([
    { shape: 'doorway', gx: 8, gy: 0 },
    { shape: 'square', gx: 12, gy: 0 },
    { shape: 'square', gx: 12, gy: 2 },
    { shape: 'battlement', gx: 12, gy: 4 },
  ]);

  // Inside doorway
  const inDoor = findCharacterLanding(9, 1.0, world, { cols: 36, rows: 22 });
  assert.equal(inDoor.insidePortal, true);
  assert.equal(inDoor.y, 0);
  assert.equal(isCharacterSupported(inDoor.x, inDoor.y, world), true);

  // Perched on tower top (battlement top at y = 6)
  const onRoof = findCharacterLanding(13, 6.2, world, { cols: 36, rows: 22 });
  assert.equal(onRoof.insidePortal, false);
  assert.equal(onRoof.y, 6);
  assert.equal(isCharacterSupported(onRoof.x, onRoof.y, world), true);

  // Removing tower leaves character unsupported
  assert.equal(isCharacterSupported(13, 6, world.slice(0, 1)), false);
});

test('EffectsSim keeps marbles persistent, collides them, launches off bumpers, spins spinners, and rings chimes', () => {
  const sim = new EffectsSim();
  const bounds = { cols: 36, rows: 22 };
  sim.activateDropper(18, 12, bounds);
  sim.dropFromDropper(bounds, 4);
  assert.equal(sim.marbles.length, 4);

  // Simulate 16 seconds -> marbles MUST persist (no 10.5s expiration)!
  for (let i = 0; i < 400; i += 1) {
    sim.update(0.04, [], bounds);
  }
  assert.equal(sim.marbles.length, 4, 'marbles must stay persistent beyond 15 seconds');

  // Pairwise elastic collision separates overlapping marbles and transfers momentum
  const colSim = new EffectsSim();
  colSim.marbles = [
    { x: 10, y: 5, vx: 6, vy: 0, r: 0.42, spin: 0, color: '#FF5C8A', trail: [], age: 0, lastSoundAt: 0 },
    { x: 10.5, y: 5, vx: -6, vy: 0, r: 0.42, spin: 0, color: '#4CE0F0', trail: [], age: 0, lastSoundAt: 0 },
  ];
  colSim.update(0.02, [], bounds);
  assert.ok(colSim.marbles[0].vx < 0, 'left marble should bounce left');
  assert.ok(colSim.marbles[1].vx > 0, 'right marble should bounce right');

  // Bumper launch, spinner rotation, and chime bell ring!
  const rgSim = new EffectsSim();
  const rgTiles = makeTiles([
    { shape: 'bumper', gx: 10, gy: 4, color: 'ruby' },
    { shape: 'spinner', gx: 16, gy: 4, color: 'amber' },
    { shape: 'chime_bell', gx: 22, gy: 4, color: 'amethyst' },
  ]);
  rgSim.marbles = [
    { x: 11, y: 6.2, vx: 0, vy: -8, r: 0.42, spin: 0, color: '#FF5C8A', trail: [], age: 0, lastSoundAt: 0 },
    { x: 17.6, y: 5.5, vx: 0, vy: -7, r: 0.42, spin: 0, color: '#4CE0F0', trail: [], age: 0, lastSoundAt: 0 },
    { x: 23, y: 5.0, vx: 3, vy: 0, r: 0.42, spin: 0, color: '#FFD34A', trail: [], age: 0, lastSoundAt: 0 },
  ];
  for (let i = 0; i < 15; i += 1) {
    rgSim.update(0.02, rgTiles, bounds);
  }
  assert.ok(rgSim.bumperPops.size > 0 || rgSim.marbles[0].vy > 0, 'bumper should bounce marble upward');
  assert.ok(Math.abs(rgSim.spinnerStates.get(2).omega) > 0.5, 'spinner should gain angular velocity');
  assert.ok(rgSim.bellStates.get(3).ring > 0, 'chime bell should ring when marble passes through');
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

test('rain shelter needs a real roof, not a tile standing on Pip and Rosie', () => {
  const rain = PUZZLES.find((p) => p.id === 'rainy-shelter');
  const covered = makeTiles([
    { shape: 'square', gx: 8, gy: 0 },
    { shape: 'square', gx: 14, gy: 0 },
  ]);
  assert.equal(evaluatePuzzle(rain, covered).solved, false);

  // Dropping a tile right on Pip slides it off his body
  const snap = findBestSnap({ wx: rain.pipX, wy: 1, shape: 'square', tiles: [], puzzle: rain });
  assert.ok(snap);
  assert.equal(coversKeepOut({ shape: 'square', ...snap }, rain), false);

  // Standing inside doorways is still a fair way to stay dry
  const doorways = makeTiles([
    { shape: 'doorway', gx: 8, gy: 0 },
    { shape: 'doorway', gx: 14, gy: 0 },
  ]);
  assert.equal(evaluatePuzzle(rain, doorways).solved, true);
});

// Runs a marble puzzle for `seconds`, tapping the dropper `taps` times, and returns the goals hit
function playMarbles(puzzle, placed, taps, seconds = 8) {
  const bounds = { cols: 24, rows: 14 };
  const sim = new EffectsSim();
  const hits = new Set();
  sim.onGoal = (g) => hits.add(g);
  sim.startMarblePuzzle(puzzle, bounds);
  const tiles = makeTiles([...(puzzle.fixed || []), ...placed]);
  const pals = [{ x: puzzle.pipX, y: 0 }, { x: puzzle.rosieX, y: 0 }];
  for (let f = 0; f < 60 * seconds + taps * 18; f += 1) {
    if (f % 18 === 0 && f / 18 < taps) sim.dropFromDropper(bounds, 3);
    sim.update(1 / 60, tiles, bounds, pals);
  }
  return hits;
}

test('marble puzzles need building: mashing the button on an empty board never wins', () => {
  for (const p of PUZZLES.filter((q) => q.type === 'marble')) {
    for (let i = 0; i < 5; i += 1) {
      const hits = playMarbles(p, [], 20);
      assert.equal(evaluatePuzzle(p, [], hits).solved, false, p.id);
    }
  }
});

test('marble puzzles are won by their intended builds', () => {
  const extra = { 'marble-zigzag': [{ shape: 'long_ramp', gx: 4, gy: 0, rot: 0 }] };
  for (const p of PUZZLES.filter((q) => q.type === 'marble')) {
    const build = [...p.slots, ...(extra[p.id] || [])];
    const all = [...(p.fixed || []), ...build];
    for (const t of build) {
      assert.equal(coversKeepOut(t, p), false);
      assert.equal(all.some((o) => o !== t && tilesOverlap(o, t)), false, `${p.id} overlap`);
    }
    for (let i = 0; i < 5; i += 1) {
      const hits = playMarbles(p, build, 3);
      assert.equal(evaluatePuzzle(p, [], hits).solved, true, p.id);
    }
  }
});

test('blueprint hints that care about direction snap a ramp the right way round', () => {
  const p = PUZZLES.find((q) => q.id === 'marble-bell');
  const snap = findBestSnap({ wx: 15, wy: 3, shape: 'long_ramp', flipX: false, tiles: makeTiles(p.fixed), puzzle: p });
  assert.equal(snap.snappedToBlueprint, true);
  assert.equal(snap.flipX, true);
});
