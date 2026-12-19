// Main entry point: state, pointer/touch drag-and-drop state machine,
// HUD rendering, persistence, and 60fps animation loop for Hazel's Prism Castle.

import {
  ALL_SHAPES_ORDER,
  COLOR_ORDER,
  COLORS,
  GRID_COLS,
  GRID_ROWS,
  SANDBOX_COLS,
  SANDBOX_ROWS,
  SHAPE_ORDER,
  SHAPES,
  getTileBounds,
  getTilePolygon,
  getTileSize,
  normalizeRot,
} from './config.js';
import {
  canPlaceTile,
  evaluatePuzzle,
  findBestSnap,
  isPositionSheltered,
} from './engine.js';
import { PUZZLES } from './puzzles.js';
import {
  isMuted,
  playBell,
  playGiggle,
  playPickup,
  playRecycle,
  playRotate,
  playShutter,
  playSnap,
  playSunMix,
  playWinFanfare,
  setMuted,
  unlockAudio,
} from './audio.js';
import { EffectsSim } from './physics.js';
import {
  computeStageMetrics,
  renderFrame,
  renderSnapshotDataUrl,
  screenToWorld,
} from './renderer.js';
import {
  puzzleMiniPreview,
  renderBuildPreviewSvg,
  tileTrayIcon,
  uiIcon,
} from './icons.js';

const STORAGE_SANDBOX_KEY = 'hazel-prism-castle-sandbox-v1';
const STORAGE_STARS_KEY = 'hazel-prism-castle-stars-v1';
const STORAGE_GALLERY_KEY = 'hazel-prism-castle-gallery-v1';
const MAX_GALLERY_SLOTS = 6;

const STARTER_PALACE_TILES = [
  // Ground level (y=0)
  { shape: 'big_square', gx: 9, gy: 0, rot: 0, color: 'sapphire' },
  { shape: 'bridge_arch', gx: 13, gy: 0, rot: 0, color: 'turquoise' },
  { shape: 'doorway', gx: 17, gy: 0, rot: 0, color: 'amber' },
  { shape: 'bridge_arch', gx: 19, gy: 0, rot: 0, color: 'turquoise' },
  { shape: 'big_square', gx: 23, gy: 0, rot: 0, color: 'emerald' },
  // Second gallery level (y=2)
  { shape: 'gothic_arch', gx: 13, gy: 2, rot: 0, color: 'amethyst' },
  { shape: 'star_window', gx: 15, gy: 2, rot: 0, color: 'amber' },
  { shape: 'rose_window', gx: 17, gy: 2, rot: 0, color: 'amethyst' },
  { shape: 'star_window', gx: 19, gy: 2, rot: 0, color: 'amber' },
  { shape: 'gothic_arch', gx: 21, gy: 2, rot: 0, color: 'sapphire' },
  // Third level: twin domes, flying buttresses & tall center nave (y=4)
  { shape: 'dome', gx: 9, gy: 4, rot: 0, color: 'amethyst' },
  { shape: 'buttress', gx: 13, gy: 4, rot: 270, color: 'amber' },
  { shape: 'gothic_arch', gx: 15, gy: 4, rot: 0, color: 'turquoise' },
  { shape: 'star_window', gx: 17, gy: 4, rot: 0, color: 'ruby' },
  { shape: 'gothic_arch', gx: 19, gy: 4, rot: 0, color: 'turquoise' },
  { shape: 'buttress', gx: 21, gy: 4, rot: 0, color: 'amber' },
  { shape: 'dome', gx: 23, gy: 4, rot: 0, color: 'ruby' },
  // Crown spires & waving royal flag (y=6)
  { shape: 'spire', gx: 15, gy: 6, rot: 0, color: 'emerald' },
  { shape: 'flag_spire', gx: 17, gy: 6, rot: 0, color: 'ruby' },
  { shape: 'spire', gx: 19, gy: 6, rot: 0, color: 'amber' },
];

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const tileTrayEl = document.getElementById('tile-tray');
const trayShapesEl = document.getElementById('tray-shapes');
const trayColorsEl = document.getElementById('tray-colors');
const btnRotateTray = document.getElementById('btn-rotate-tray');
const btnPuzzleMap = document.getElementById('btn-puzzle-map');
const btnFreeBuild = document.getElementById('btn-free-build');
const puzzleProgressEl = document.getElementById('puzzle-progress');
const sandboxToolsEl = document.getElementById('sandbox-tools');
const btnZoom = document.getElementById('btn-zoom');
const btnGallery = document.getElementById('btn-gallery');
const btnSnapshot = document.getElementById('btn-snapshot');
const btnNight = document.getElementById('btn-night');
const btnTestMenu = document.getElementById('btn-test-menu');
const testPopover = document.getElementById('test-popover');
const btnTestMarble = document.getElementById('btn-test-marble');
const btnTestRain = document.getElementById('btn-test-rain');
const btnTestWind = document.getElementById('btn-test-wind');
const btnUndo = document.getElementById('btn-undo');
const btnClear = document.getElementById('btn-clear');
const btnMute = document.getElementById('btn-mute');
const sunbeamBadgeEl = document.getElementById('sunbeam-badge');
const puzzleOverlay = document.getElementById('puzzle-overlay');
const puzzleGridEl = document.getElementById('puzzle-grid');
const btnCloseMap = document.getElementById('btn-close-map');
const totalStarsEl = document.getElementById('total-stars');
const modalBadgeIconEl = document.getElementById('modal-badge-icon');
const winBannerEl = document.getElementById('win-banner');
const winStarsEl = document.getElementById('win-stars');
const btnWinMap = document.getElementById('btn-win-map');
const btnWinNext = document.getElementById('btn-win-next');
const welcomeOverlay = document.getElementById('welcome-overlay');
const welcomeIconEl = document.getElementById('welcome-icon');
const welcomePuzzleIconEl = document.getElementById('welcome-puzzle-icon');
const welcomeFreeIconEl = document.getElementById('welcome-free-icon');
const btnWelcomePuzzles = document.getElementById('btn-welcome-puzzles');
const btnWelcomeFree = document.getElementById('btn-welcome-free');
const galleryOverlay = document.getElementById('gallery-overlay');
const galleryBadgeIconEl = document.getElementById('gallery-badge-icon');
const galleryGridEl = document.getElementById('gallery-grid');
const btnGalleryNew = document.getElementById('btn-gallery-new');
const btnGallerySave = document.getElementById('btn-gallery-save');
const btnCloseGallery = document.getElementById('btn-close-gallery');
const snapshotOverlay = document.getElementById('snapshot-overlay');
const snapshotImgEl = document.getElementById('snapshot-img');
const btnSnapshotDownload = document.getElementById('btn-snapshot-download');
const btnCloseSnapshot = document.getElementById('btn-close-snapshot');
const cameraFlashEl = document.getElementById('camera-flash');

// Load generated storybook meadow backgrounds
const assets = {
  day: new Image(),
  night: new Image(),
};
assets.day.src = 'assets/bg-day.jpg';
assets.night.src = 'assets/bg-night.jpg';

const sim = new EffectsSim();

// Game state
let viewW = window.innerWidth;
let viewH = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);
let mode = 'puzzle'; // 'puzzle' | 'sandbox'
let currentPuzzleIndex = 0;
let tiles = [];
let sandboxTiles = [];
let gallery = [];
let stars = {};
let undoStack = [];
let nextId = 1;
let selectedShape = 'square';
let selectedColor = 'ruby';
let trayRot = 0;
let nightTarget = 0;
let nightMix = 0;
let sandboxZoomedOut = false;
let viewColsCur = GRID_COLS;
let viewRowsCur = GRID_ROWS;
let centerGxCur = GRID_COLS / 2;
let drag = null;
let evalResult = { solved: false };
let puzzleSolvedFlag = false;
let clearArmed = false;
let clearArmTimer = null;
let armedDeleteSlotId = null;
let deleteArmTimer = null;
let lastMixedColor = 'sun';
let timeSec = 0;
let lastFrameMs = performance.now();
const tileBounces = new Map();

// Character visual state
const pipState = { x: 6.5, y: 0, anim: 'idle', facing: 1, reactTimer: 0 };
const rosieState = { x: 17.5, y: 0, anim: 'idle', facing: -1, reactTimer: 0 };
let lastMetrics = computeStageMetrics(viewW, viewH);

function activeBounds() {
  return mode === 'sandbox'
    ? { cols: SANDBOX_COLS, rows: SANDBOX_ROWS }
    : { cols: GRID_COLS, rows: GRID_ROWS };
}

function loadPersistence() {
  try {
    const rawStars = localStorage.getItem(STORAGE_STARS_KEY);
    if (rawStars) stars = JSON.parse(rawStars) || {};
  } catch {
    stars = {};
  }
  try {
    const rawSandbox = localStorage.getItem(STORAGE_SANDBOX_KEY);
    if (rawSandbox) {
      const parsed = JSON.parse(rawSandbox);
      if (Array.isArray(parsed)) {
        sandboxTiles = parsed;
        for (const t of sandboxTiles) {
          if (typeof t.id === 'number' && t.id >= nextId) nextId = t.id + 1;
        }
      }
    }
  } catch {
    sandboxTiles = [];
  }
  try {
    const rawGallery = localStorage.getItem(STORAGE_GALLERY_KEY);
    if (rawGallery) {
      const parsed = JSON.parse(rawGallery);
      if (Array.isArray(parsed) && parsed.length > 0) {
        gallery = parsed;
      }
    }
  } catch {
    gallery = [];
  }
  if (gallery.length === 0) {
    gallery = [
      {
        id: 'starter-palace',
        createdAt: Date.now(),
        tiles: STARTER_PALACE_TILES.map((t) => ({ ...t })),
      },
    ];
    saveGallery();
  }
}

function saveSandbox() {
  if (mode !== 'sandbox') return;
  sandboxTiles = cloneTiles(tiles);
  try {
    localStorage.setItem(STORAGE_SANDBOX_KEY, JSON.stringify(sandboxTiles));
  } catch {
    // Ignore storage quota errors
  }
}

function saveGallery() {
  try {
    localStorage.setItem(STORAGE_GALLERY_KEY, JSON.stringify(gallery));
  } catch {
    // Ignore storage quota errors
  }
}

function saveStars() {
  try {
    localStorage.setItem(STORAGE_STARS_KEY, JSON.stringify(stars));
  } catch {
    // Ignore storage quota errors
  }
}

function currentPuzzle() {
  return mode === 'puzzle' ? PUZZLES[currentPuzzleIndex] : null;
}

function cloneTiles(list) {
  return list.map((t) => ({ ...t }));
}

function pushUndo() {
  undoStack.push(cloneTiles(tiles));
  if (undoStack.length > 50) undoStack.shift();
  updateUndoBtn();
}

function updateUndoBtn() {
  btnUndo.disabled = undoStack.length === 0;
}

function syncHudIcons() {
  btnPuzzleMap.innerHTML = uiIcon('puzzle');
  btnFreeBuild.innerHTML = uiIcon('rainbow');
  btnZoom.innerHTML = sandboxZoomedOut ? uiIcon('zoomIn') : uiIcon('zoomOut');
  btnZoom.classList.toggle('active-zoom', sandboxZoomedOut);
  btnGallery.innerHTML = uiIcon('gallery');
  btnSnapshot.innerHTML = uiIcon('camera');
  btnNight.innerHTML = uiIcon('lantern');
  btnTestMenu.innerHTML = uiIcon('test');
  btnTestMarble.innerHTML = uiIcon('marble');
  btnTestRain.innerHTML = uiIcon('rain');
  btnTestWind.innerHTML = uiIcon('wind');
  btnUndo.innerHTML = uiIcon('undo');
  btnClear.innerHTML = uiIcon('clear');
  btnMute.innerHTML = isMuted() ? uiIcon('soundOff') : uiIcon('soundOn');
  btnRotateTray.innerHTML = uiIcon('rotate');
  btnCloseMap.innerHTML = uiIcon('close');
  btnWinMap.innerHTML = uiIcon('puzzle');
  btnWinNext.innerHTML = uiIcon('next');
  modalBadgeIconEl.innerHTML = uiIcon('puzzle');
  winStarsEl.innerHTML = `${uiIcon('star')}${uiIcon('star')}${uiIcon('star')}`;
  welcomeIconEl.innerHTML = '<img src="assets/app-icon.jpg" alt="Hazel Castle" />';
  welcomePuzzleIconEl.innerHTML = uiIcon('puzzle');
  welcomeFreeIconEl.innerHTML = uiIcon('rainbow');
  galleryBadgeIconEl.innerHTML = uiIcon('gallery');
  btnGalleryNew.innerHTML = `${uiIcon('newCanvas')}<span>New</span>`;
  btnGallerySave.innerHTML = `${uiIcon('saveSlot')}<span>Save</span>`;
  btnCloseGallery.innerHTML = uiIcon('close');
  btnSnapshotDownload.innerHTML = `${uiIcon('download')}<span>Save Photo</span>`;
  btnCloseSnapshot.innerHTML = uiIcon('close');
}

function renderTray() {
  const puzzle = currentPuzzle();
  const shapeList = mode === 'sandbox' ? ALL_SHAPES_ORDER : SHAPE_ORDER;
  tileTrayEl.classList.toggle('sandbox-tray', mode === 'sandbox');
  if (!shapeList.includes(selectedShape)) {
    selectedShape = 'square';
  }
  const allowedColors = puzzle?.allowedColors || COLOR_ORDER;
  if (!allowedColors.includes(selectedColor)) {
    selectedColor = allowedColors[0];
  }

  trayShapesEl.innerHTML = '';
  for (const key of shapeList) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shape-btn' + (selectedShape === key ? ' selected' : '');
    btn.dataset.shape = key;
    btn.setAttribute('aria-label', SHAPES[key].label);
    const rotForIcon = SHAPES[key].rotatable ? trayRot : 0;
    btn.innerHTML = tileTrayIcon(key, selectedColor, rotForIcon);
    btn.addEventListener('pointerdown', (e) => onTrayShapePointerDown(e, key));
    trayShapesEl.appendChild(btn);
  }

  btnRotateTray.disabled = !SHAPES[selectedShape]?.rotatable;

  trayColorsEl.innerHTML = '';
  for (const cKey of COLOR_ORDER) {
    const c = COLORS[cKey];
    const sw = document.createElement('button');
    sw.type = 'button';
    const isAllowed = allowedColors.includes(cKey);
    sw.className =
      'swatch-btn' +
      (selectedColor === cKey ? ' selected' : '') +
      (isAllowed ? '' : ' dimmed');
    sw.style.background = `radial-gradient(circle at 35% 30%, ${c.light}, ${c.fillSolid} 55%, ${c.deep})`;
    sw.setAttribute('aria-label', c.label);
    sw.addEventListener('click', () => {
      unlockAudio();
      if (!isAllowed) return;
      selectedColor = cKey;
      playRotate();
      renderTray();
    });
    trayColorsEl.appendChild(sw);
  }
}

function renderPuzzleProgress() {
  const puzzle = currentPuzzle();
  sandboxToolsEl.classList.toggle('hidden', mode !== 'sandbox');
  if (!puzzle) {
    puzzleProgressEl.classList.add('hidden');
    sunbeamBadgeEl.classList.add('hidden');
    return;
  }

  puzzleProgressEl.classList.remove('hidden');
  if (puzzle.type === 'blueprint' && puzzle.slots) {
    const total = evalResult.totalCount ?? puzzle.slots.length;
    const filled = evalResult.filledCount ?? 0;
    if (total <= 8) {
      let dots = '';
      for (let i = 0; i < total; i += 1) {
        dots += `<span class="progress-dot${i < filled ? ' filled' : ''}"></span>`;
      }
      puzzleProgressEl.innerHTML = `<span class="progress-dots">${dots}</span>`;
    } else {
      puzzleProgressEl.innerHTML = `${uiIcon('star')}<span>${filled}/${total}</span>`;
    }
  } else {
    puzzleProgressEl.innerHTML = `${uiIcon('star')}<span>${currentPuzzleIndex + 1}/${PUZZLES.length}</span>`;
  }

  if (puzzle.type === 'sunbeam') {
    const h1 = COLORS[puzzle.hintColors[0]]?.fillSolid || '#2B84F0';
    const h2 = COLORS[puzzle.hintColors[1]]?.fillSolid || '#F5B727';
    const tgt = COLORS[puzzle.targetColor]?.fillSolid || '#28B86B';
    sunbeamBadgeEl.innerHTML = `
      <span class="recipe-dot" style="background:${h1}"></span>
      <span>+</span>
      <span class="recipe-dot" style="background:${h2}"></span>
      <span>=</span>
      <span class="recipe-dot" style="background:${tgt}"></span>
    `;
    sunbeamBadgeEl.classList.remove('hidden');
  } else {
    sunbeamBadgeEl.classList.add('hidden');
  }
}

function renderPuzzleMap() {
  const earned = Object.values(stars).filter(Boolean).length;
  totalStarsEl.innerHTML = `${uiIcon('star')}<span>${earned}/${PUZZLES.length}</span>`;
  puzzleGridEl.innerHTML = '';

  PUZZLES.forEach((p, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    const isCurr = mode === 'puzzle' && currentPuzzleIndex === idx;
    card.className = 'puzzle-card' + (isCurr ? ' current' : '');
    card.setAttribute('aria-label', p.title);
    const done = Boolean(stars[p.id]);
    const starHtml = done ? `${uiIcon('star')}${uiIcon('star')}${uiIcon('star')}` : '';
    card.innerHTML = `
      <span class="puzzle-num">${idx + 1}</span>
      ${puzzleMiniPreview(p)}
      <span class="puzzle-stars">${starHtml}</span>
    `;
    card.addEventListener('click', () => {
      unlockAudio();
      loadPuzzle(idx);
      puzzleOverlay.classList.add('hidden');
    });
    puzzleGridEl.appendChild(card);
  });
}

function positionCharactersForMode() {
  const p = currentPuzzle();
  if (p) {
    pipState.x = p.pipX ?? 6.2;
    rosieState.x = p.rosieX ?? 17.8;
  } else {
    pipState.x = 11.4;
    rosieState.x = 24.6;
  }
  pipState.y = 0;
  rosieState.y = 0;
  pipState.facing = 1;
  rosieState.facing = -1;
}

function checkAutoZoomForTiles() {
  if (mode !== 'sandbox' || sandboxZoomedOut) return;
  for (const t of tiles) {
    const b = getTileBounds(t);
    if (b.x1 < 7 || b.x2 > 29 || b.y2 > 12) {
      sandboxZoomedOut = true;
      btnZoom.innerHTML = uiIcon('zoomIn');
      btnZoom.classList.add('active-zoom');
      break;
    }
  }
}

function renderGallery() {
  galleryGridEl.innerHTML = '';
  for (let i = 0; i < MAX_GALLERY_SLOTS; i += 1) {
    const slot = gallery[i];
    if (!slot) {
      const empty = document.createElement('div');
      empty.className = 'gallery-slot empty';
      empty.setAttribute('aria-label', 'Empty slot');
      empty.innerHTML = uiIcon('newCanvas');
      galleryGridEl.appendChild(empty);
      continue;
    }
    const card = document.createElement('div');
    card.className = 'gallery-slot';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `Load castle ${i + 1}`);
    card.innerHTML = renderBuildPreviewSvg(slot.tiles);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'gallery-del' + (armedDeleteSlotId === slot.id ? ' confirm-clear' : '');
    delBtn.setAttribute('aria-label', 'Delete saved castle');
    delBtn.innerHTML = uiIcon('clear');
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      unlockAudio();
      if (armedDeleteSlotId !== slot.id) {
        armedDeleteSlotId = slot.id;
        clearTimeout(deleteArmTimer);
        deleteArmTimer = setTimeout(() => {
          armedDeleteSlotId = null;
          renderGallery();
        }, 2200);
        renderGallery();
        return;
      }
      armedDeleteSlotId = null;
      clearTimeout(deleteArmTimer);
      gallery = gallery.filter((g) => g.id !== slot.id);
      saveGallery();
      playRecycle();
      renderGallery();
    });
    card.appendChild(delBtn);

    card.addEventListener('click', () => {
      unlockAudio();
      loadGallerySlot(slot.id);
      galleryOverlay.classList.add('hidden');
    });
    galleryGridEl.appendChild(card);
  }
}

function saveCurrentToGallery() {
  if (tiles.length === 0) return;
  const entry = {
    id: `castle-${Date.now()}`,
    createdAt: Date.now(),
    tiles: tiles.map((t) => ({
      shape: t.shape,
      color: t.color,
      gx: t.gx,
      gy: t.gy,
      rot: t.rot || 0,
    })),
  };
  gallery.unshift(entry);
  if (gallery.length > MAX_GALLERY_SLOTS) {
    gallery = gallery.slice(0, MAX_GALLERY_SLOTS);
  }
  saveGallery();
  playSnap('emerald', true);
  renderGallery();
}

function loadGallerySlot(slotId) {
  const slot = gallery.find((g) => g.id === slotId);
  if (!slot) return;
  if (mode !== 'sandbox') enterSandbox();
  pushUndo();
  tiles = slot.tiles.map((t) => ({
    id: nextId++,
    shape: t.shape,
    color: t.color || 'sapphire',
    gx: t.gx,
    gy: t.gy,
    rot: t.rot || 0,
  }));
  sandboxZoomedOut = false;
  btnZoom.innerHTML = uiIcon('zoomOut');
  btnZoom.classList.remove('active-zoom');
  checkAutoZoomForTiles();
  saveSandbox();
  refreshEvaluation(false);
  playSnap('sapphire', false);
}

function takeSnapshot() {
  unlockAudio();
  playShutter();
  cameraFlashEl.classList.remove('hidden');
  // Restart flash animation cleanly
  void cameraFlashEl.offsetWidth;
  setTimeout(() => cameraFlashEl.classList.add('hidden'), 380);

  const snapState = {
    viewW,
    viewH,
    tiles,
    puzzle: currentPuzzle(),
    evalResult,
    drag: null,
    nightMix,
    selectedShape,
    tileBounces,
    pipState,
    rosieState,
    viewCols: viewColsCur,
    viewRows: viewRowsCur,
    centerGx: centerGxCur,
    gridCols: activeBounds().cols,
    tallTray: false,
  };
  const dataUrl = renderSnapshotDataUrl(snapState, assets, sim, timeSec);
  snapshotImgEl.src = dataUrl;
  btnSnapshotDownload.href = dataUrl;
  snapshotOverlay.classList.remove('hidden');
}

function refreshEvaluation(triggerSideEffects = false) {
  const p = currentPuzzle();
  evalResult = evaluatePuzzle(p, tiles);

  if (p && p.type === 'sunbeam') {
    if (triggerSideEffects && evalResult.mixedColor !== lastMixedColor && evalResult.mixedColor !== 'sun') {
      playSunMix();
    }
    lastMixedColor = evalResult.mixedColor;
  }

  if (p && evalResult.solved && !puzzleSolvedFlag) {
    puzzleSolvedFlag = true;
    stars[p.id] = 3;
    saveStars();
    if (triggerSideEffects) {
      if (p.type === 'bell') playBell();
      playWinFanfare();
      sim.spawnConfetti(12, 8.5, 56);
    }
    winBannerEl.classList.remove('hidden');
  } else if (!evalResult.solved) {
    puzzleSolvedFlag = false;
    winBannerEl.classList.add('hidden');
  }

  renderPuzzleProgress();
}

function loadPuzzle(idx) {
  mode = 'puzzle';
  currentPuzzleIndex = Math.max(0, Math.min(PUZZLES.length - 1, idx));
  tiles = [];
  undoStack = [];
  puzzleSolvedFlag = false;
  lastMixedColor = 'sun';
  sandboxZoomedOut = false;
  btnZoom.innerHTML = uiIcon('zoomOut');
  btnZoom.classList.remove('active-zoom');
  winBannerEl.classList.add('hidden');
  sim.marbles = [];
  sim.confetti = [];
  sim.setRain(PUZZLES[currentPuzzleIndex].type === 'rain');
  btnTestRain.classList.toggle('active', sim.rainActive);
  btnPuzzleMap.classList.add('active');
  btnFreeBuild.classList.remove('active');
  positionCharactersForMode();
  renderTray();
  refreshEvaluation(false);
  updateUndoBtn();
}

function enterSandbox() {
  if (mode === 'sandbox') return;
  mode = 'sandbox';
  tiles = cloneTiles(sandboxTiles);
  undoStack = [];
  puzzleSolvedFlag = false;
  winBannerEl.classList.add('hidden');
  sim.marbles = [];
  sim.confetti = [];
  sim.setRain(false);
  btnTestRain.classList.remove('active');
  btnFreeBuild.classList.add('active');
  btnPuzzleMap.classList.remove('active');
  positionCharactersForMode();
  checkAutoZoomForTiles();
  renderTray();
  refreshEvaluation(false);
  updateUndoBtn();
}

function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const hit = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

function hitTestTile(wx, wy) {
  for (let i = tiles.length - 1; i >= 0; i -= 1) {
    const tile = tiles[i];
    if (pointInPoly(wx, wy, getTilePolygon(tile))) {
      return tile;
    }
  }
  return null;
}

function isOverTray(clientX, clientY) {
  const rect = tileTrayEl.getBoundingClientRect();
  return (
    clientX >= rect.left - 18 &&
    clientX <= rect.right + 18 &&
    clientY >= rect.top - 10 &&
    clientY <= rect.bottom + 24
  );
}

function pointerLiftPx(e) {
  return e.pointerType === 'touch' ? 48 : 0;
}

function updateDragSnap(clientX, clientY, pointerType) {
  if (!drag) return;
  const lift = pointerType === 'touch' ? 48 : 0;
  const w = screenToWorld(clientX, clientY - lift, lastMetrics);
  drag.wx = w.x;
  drag.wy = w.y;
  drag.overTray = drag.existingId !== null && isOverTray(clientX, clientY);
  tileTrayEl.classList.toggle('recycle-hot', drag.overTray);

  if (drag.overTray) {
    drag.snap = null;
  } else {
    drag.snap = findBestSnap({
      wx: w.x,
      wy: w.y,
      shape: drag.shape,
      rot: drag.rot,
      tiles,
      puzzle: currentPuzzle(),
      ignoreId: drag.existingId,
      bounds: activeBounds(),
    });
  }
}

function onTrayShapePointerDown(e, shapeKey) {
  unlockAudio();
  e.preventDefault();
  testPopover.classList.add('hidden');
  selectedShape = shapeKey;
  playPickup();
  renderTray();

  const rot = SHAPES[shapeKey].rotatable ? trayRot : 0;
  const w = screenToWorld(e.clientX, e.clientY - pointerLiftPx(e), lastMetrics);
  drag = {
    pointerId: e.pointerId,
    pointerType: e.pointerType,
    fromTray: true,
    existingId: null,
    shape: shapeKey,
    color: selectedColor,
    rot,
    wx: w.x,
    wy: w.y,
    startX: e.clientX,
    startY: e.clientY,
    moved: true,
    overTray: false,
    snap: null,
    origTile: null,
  };
  updateDragSnap(e.clientX, e.clientY, e.pointerType);
}

function onCanvasPointerDown(e) {
  unlockAudio();
  e.preventDefault();
  testPopover.classList.add('hidden');

  const w = screenToWorld(e.clientX, e.clientY, lastMetrics);
  const hit = hitTestTile(w.x, w.y);
  if (!hit) {
    // Interactive tap on Pip or Rosie!
    if (Math.hypot(w.x - pipState.x, w.y - (pipState.y + 1.0)) <= 1.45) {
      pipState.reactTimer = 1.6;
      playGiggle();
      sim.spawnSnapBurst(pipState.x, pipState.y + 1.8, 'sapphire', 8);
    } else if (Math.hypot(w.x - rosieState.x, w.y - (rosieState.y + 1.0)) <= 1.45) {
      rosieState.reactTimer = 1.6;
      playGiggle();
      sim.spawnSnapBurst(rosieState.x, rosieState.y + 1.8, 'ruby', 8);
    }
    return;
  }

  playPickup();
  drag = {
    pointerId: e.pointerId,
    pointerType: e.pointerType,
    fromTray: false,
    existingId: hit.id,
    shape: hit.shape,
    color: hit.color,
    rot: hit.rot || 0,
    wx: w.x,
    wy: w.y,
    startX: e.clientX,
    startY: e.clientY,
    moved: false,
    overTray: false,
    snap: null,
    origTile: { ...hit },
  };
  canvas.setPointerCapture?.(e.pointerId);
}

function onGlobalPointerMove(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  e.preventDefault();
  const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
  if (!drag.moved && dist >= 10) {
    drag.moved = true;
  }
  if (drag.moved) {
    updateDragSnap(e.clientX, e.clientY, drag.pointerType);
  }
}

function onGlobalPointerUp(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const active = drag;
  drag = null;
  tileTrayEl.classList.remove('recycle-hot');

  // Short tap on an existing tile: rotate if rotatable, else repaint to active jewel color!
  if (!active.fromTray && !active.moved && active.origTile) {
    const idx = tiles.findIndex((t) => t.id === active.existingId);
    if (idx !== -1) {
      const target = tiles[idx];
      if (SHAPES[target.shape].rotatable) {
        const nextRot = normalizeRot((target.rot || 0) + 90);
        const sz = getTileSize(target.shape, nextRot);
        const oldSz = getTileSize(target.shape, target.rot || 0);
        const cand = {
          ...target,
          rot: nextRot,
          gx: Math.round(target.gx + (oldSz.w - sz.w) / 2),
          gy: Math.max(0, target.gy),
        };
        const snap = canPlaceTile(cand, tiles, target.id, activeBounds())
          ? cand
          : findBestSnap({
              wx: target.gx + oldSz.w / 2,
              wy: target.gy + oldSz.h / 2,
              shape: target.shape,
              rot: nextRot,
              tiles,
              puzzle: currentPuzzle(),
              ignoreId: target.id,
              bounds: activeBounds(),
            });
        if (snap) {
          pushUndo();
          tiles[idx] = { ...target, gx: snap.gx, gy: snap.gy, rot: snap.rot };
          tileBounces.set(target.id, timeSec);
          playRotate();
          saveSandbox();
          refreshEvaluation(true);
        }
      } else {
        pushUndo();
        tiles[idx] = { ...target, color: selectedColor };
        tileBounces.set(target.id, timeSec);
        playSnap(selectedColor, false);
        const b = getTileBounds(tiles[idx]);
        sim.spawnSnapBurst(b.cx, b.cy, selectedColor, 8);
        saveSandbox();
        refreshEvaluation(true);
      }
    }
    return;
  }

  // Drag-drop recycling existing tile onto bottom tray
  if (active.existingId !== null && active.overTray) {
    pushUndo();
    tiles = tiles.filter((t) => t.id !== active.existingId);
    playRecycle();
    saveSandbox();
    refreshEvaluation(true);
    return;
  }

  // Placing / moving to valid snap
  if (active.snap) {
    pushUndo();
    if (active.existingId !== null) {
      const idx = tiles.findIndex((t) => t.id === active.existingId);
      if (idx !== -1) {
        tiles[idx] = {
          ...tiles[idx],
          gx: active.snap.gx,
          gy: active.snap.gy,
          rot: active.snap.rot,
        };
        tileBounces.set(tiles[idx].id, timeSec);
        const b = getTileBounds(tiles[idx]);
        sim.spawnSnapBurst(b.cx, b.cy, tiles[idx].color, 12);
        playSnap(tiles[idx].color, active.snap.snappedToBlueprint);
      }
    } else {
      const newTile = {
        id: nextId++,
        shape: active.shape,
        color: active.color,
        gx: active.snap.gx,
        gy: active.snap.gy,
        rot: active.snap.rot,
      };
      tiles.push(newTile);
      tileBounces.set(newTile.id, timeSec);
      const b = getTileBounds(newTile);
      sim.spawnSnapBurst(b.cx, b.cy, newTile.color, active.snap.snappedToBlueprint ? 18 : 12);
      playSnap(newTile.color, active.snap.snappedToBlueprint);
      checkAutoZoomForTiles();
    }
    saveSandbox();
    refreshEvaluation(true);
  } else if (active.fromTray) {
    playRecycle();
  }
}

function resizeCanvas() {
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  canvas.style.width = `${viewW}px`;
  canvas.style.height = `${viewH}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  lastMetrics = computeStageMetrics(viewW, viewH, {
    viewCols: viewColsCur,
    viewRows: viewRowsCur,
    centerGx: centerGxCur,
    tallTray: mode === 'sandbox',
  });
}

function updateCharacterAnims(dt) {
  pipState.reactTimer = Math.max(0, (pipState.reactTimer || 0) - dt);
  rosieState.reactTimer = Math.max(0, (rosieState.reactTimer || 0) - dt);

  const p = currentPuzzle();
  const isCheering =
    puzzleSolvedFlag ||
    (sim.windTimer > 0.2 && tiles.length > 0 && evalResult.solved);

  // Free-Build: Pip & Rosie stroll playfully toward ground doorways / bridge arches!
  if (mode === 'sandbox' && !drag) {
    const portals = tiles
      .filter((t) => (t.shape === 'doorway' || t.shape === 'bridge_arch') && t.gy === 0)
      .map((t) => getTileBounds(t).cx)
      .sort((a, b) => a - b);

    let pipGoal = 11.4;
    let rosieGoal = 24.6;
    if (tiles.length > 0) {
      let minX = SANDBOX_COLS;
      let maxX = 0;
      for (const t of tiles) {
        const b = getTileBounds(t);
        minX = Math.min(minX, b.x1);
        maxX = Math.max(maxX, b.x2);
      }
      pipGoal = portals.length > 0 ? Math.max(2, portals[0] - 0.1) : Math.max(2, minX - 2.2);
      rosieGoal =
        portals.length > 1
          ? Math.min(SANDBOX_COLS - 2, portals[portals.length - 1] + 0.1)
          : Math.min(SANDBOX_COLS - 2, maxX + 2.2);
    }

    const walkStep = 3.2 * dt;
    const pipDx = pipGoal - pipState.x;
    const rosieDx = rosieGoal - rosieState.x;
    const pipWalking = Math.abs(pipDx) > 0.18;
    const rosieWalking = Math.abs(rosieDx) > 0.18;

    if (pipWalking) {
      pipState.x += Math.sign(pipDx) * Math.min(Math.abs(pipDx), walkStep);
      pipState.facing = pipDx >= 0 ? 1 : -1;
    } else {
      pipState.facing = 1;
    }
    if (rosieWalking) {
      rosieState.x += Math.sign(rosieDx) * Math.min(Math.abs(rosieDx), walkStep);
      rosieState.facing = rosieDx >= 0 ? 1 : -1;
    } else {
      rosieState.facing = -1;
    }

    if (pipState.reactTimer > 0) {
      pipState.anim = 'cheer';
    } else if (sim.rainActive) {
      pipState.anim = isPositionSheltered(pipState.x, tiles) ? 'excited' : 'umbrella';
    } else if (pipWalking) {
      pipState.anim = 'walk';
    } else {
      pipState.anim = 'idle';
    }

    if (rosieState.reactTimer > 0) {
      rosieState.anim = 'cheer';
    } else if (sim.rainActive) {
      rosieState.anim = isPositionSheltered(rosieState.x, tiles) ? 'excited' : 'umbrella';
    } else if (rosieWalking) {
      rosieState.anim = 'walk';
    } else {
      rosieState.anim = 'idle';
    }
    return;
  }

  if (isCheering) {
    pipState.anim = 'cheer';
    rosieState.anim = 'cheer';
    if (p && p.type === 'bridge' && evalResult.walkPath?.length > 1) {
      const wave = (Math.sin(timeSec * 0.9) + 1) * 0.5;
      const targetX = p.pipX + wave * (p.rosieX - p.pipX - 2.2);
      pipState.facing = Math.cos(timeSec * 0.9) >= 0 ? 1 : -1;
      pipState.x = targetX;
      pipState.anim = 'walk';
    }
    return;
  }

  if (pipState.reactTimer > 0) {
    pipState.anim = 'cheer';
    if (rosieState.reactTimer > 0) rosieState.anim = 'cheer';
    else rosieState.anim = 'idle';
    return;
  }
  if (rosieState.reactTimer > 0) {
    rosieState.anim = 'cheer';
    pipState.anim = 'idle';
    return;
  }

  if (sim.rainActive) {
    const pipDry = p?.type === 'rain' ? evalResult.shelteredPip : isPositionSheltered(pipState.x, tiles);
    const rosieDry = p?.type === 'rain' ? evalResult.shelteredRosie : isPositionSheltered(rosieState.x, tiles);
    pipState.anim = pipDry ? 'excited' : 'umbrella';
    rosieState.anim = rosieDry ? 'excited' : 'umbrella';
    return;
  }

  if (drag) {
    pipState.anim = 'excited';
    rosieState.anim = 'excited';
    return;
  }

  pipState.anim = 'idle';
  rosieState.anim = 'idle';
}

function loop(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;
  timeSec += dt;

  // Smooth Day / Night cross-fade & Free-Build camera zoom lerp
  nightMix += (nightTarget - nightMix) * Math.min(1, dt * 4.2);
  const tgtCols = mode === 'sandbox' && sandboxZoomedOut ? SANDBOX_COLS : GRID_COLS;
  const tgtRows = mode === 'sandbox' && sandboxZoomedOut ? SANDBOX_ROWS : GRID_ROWS;
  const tgtCenter = mode === 'sandbox' ? SANDBOX_COLS / 2 : GRID_COLS / 2;
  const zLerp = Math.min(1, dt * 6.5);
  viewColsCur += (tgtCols - viewColsCur) * zLerp;
  viewRowsCur += (tgtRows - viewRowsCur) * zLerp;
  centerGxCur += (tgtCenter - centerGxCur) * zLerp;

  sim.update(dt, tiles, activeBounds());
  updateCharacterAnims(dt);

  lastMetrics = renderFrame(
    ctx,
    {
      viewW,
      viewH,
      tiles,
      puzzle: currentPuzzle(),
      evalResult,
      drag,
      nightMix,
      selectedShape,
      tileBounces,
      pipState,
      rosieState,
      viewCols: viewColsCur,
      viewRows: viewRowsCur,
      centerGx: centerGxCur,
      gridCols: activeBounds().cols,
      tallTray: mode === 'sandbox',
    },
    assets,
    sim,
    timeSec
  );

  requestAnimationFrame(loop);
}

// Wire UI buttons
btnPuzzleMap.addEventListener('click', () => {
  unlockAudio();
  if (mode !== 'puzzle') {
    loadPuzzle(currentPuzzleIndex);
  }
  renderPuzzleMap();
  puzzleOverlay.classList.remove('hidden');
});

btnCloseMap.addEventListener('click', () => {
  puzzleOverlay.classList.add('hidden');
});

puzzleOverlay.addEventListener('click', (e) => {
  if (e.target === puzzleOverlay) puzzleOverlay.classList.add('hidden');
});

btnFreeBuild.addEventListener('click', () => {
  unlockAudio();
  enterSandbox();
});

btnZoom.addEventListener('click', () => {
  unlockAudio();
  if (mode !== 'sandbox') return;
  sandboxZoomedOut = !sandboxZoomedOut;
  btnZoom.innerHTML = sandboxZoomedOut ? uiIcon('zoomIn') : uiIcon('zoomOut');
  btnZoom.classList.toggle('active-zoom', sandboxZoomedOut);
  playRotate();
});

btnGallery.addEventListener('click', () => {
  unlockAudio();
  armedDeleteSlotId = null;
  renderGallery();
  galleryOverlay.classList.remove('hidden');
});

btnCloseGallery.addEventListener('click', () => {
  galleryOverlay.classList.add('hidden');
});

galleryOverlay.addEventListener('click', (e) => {
  if (e.target === galleryOverlay) galleryOverlay.classList.add('hidden');
});

btnGallerySave.addEventListener('click', () => {
  unlockAudio();
  saveCurrentToGallery();
});

btnGalleryNew.addEventListener('click', () => {
  unlockAudio();
  if (mode !== 'sandbox') enterSandbox();
  pushUndo();
  tiles = [];
  saveSandbox();
  refreshEvaluation(false);
  playRecycle();
  galleryOverlay.classList.add('hidden');
});

btnSnapshot.addEventListener('click', () => {
  takeSnapshot();
});

btnCloseSnapshot.addEventListener('click', () => {
  snapshotOverlay.classList.add('hidden');
});

snapshotOverlay.addEventListener('click', (e) => {
  if (e.target === snapshotOverlay) snapshotOverlay.classList.add('hidden');
});

btnWelcomePuzzles.addEventListener('click', () => {
  unlockAudio();
  loadPuzzle(0);
  welcomeOverlay.classList.add('hidden');
  playSnap('sapphire', false);
});

btnWelcomeFree.addEventListener('click', () => {
  unlockAudio();
  enterSandbox();
  welcomeOverlay.classList.add('hidden');
  playSnap('emerald', false);
});

btnNight.addEventListener('click', () => {
  unlockAudio();
  nightTarget = nightTarget > 0.5 ? 0 : 1;
  btnNight.classList.toggle('active-glow', nightTarget > 0.5);
  playChimeQuiet();
});

function playChimeQuiet() {
  playRotate();
}

btnTestMenu.addEventListener('click', (e) => {
  e.stopPropagation();
  unlockAudio();
  testPopover.classList.toggle('hidden');
});

btnTestMarble.addEventListener('click', () => {
  unlockAudio();
  sim.spawnMarbles(tiles, activeBounds());
  testPopover.classList.add('hidden');
});

btnTestRain.addEventListener('click', () => {
  unlockAudio();
  sim.setRain(!sim.rainActive);
  btnTestRain.classList.toggle('active', sim.rainActive);
  testPopover.classList.add('hidden');
});

btnTestWind.addEventListener('click', () => {
  unlockAudio();
  sim.triggerWind();
  testPopover.classList.add('hidden');
});

btnUndo.addEventListener('click', () => {
  unlockAudio();
  if (undoStack.length === 0) return;
  tiles = undoStack.pop();
  playRecycle();
  saveSandbox();
  refreshEvaluation(false);
  updateUndoBtn();
});

btnClear.addEventListener('click', () => {
  unlockAudio();
  if (tiles.length === 0) return;
  if (!clearArmed) {
    clearArmed = true;
    btnClear.classList.add('confirm-clear');
    clearTimeout(clearArmTimer);
    clearArmTimer = setTimeout(() => {
      clearArmed = false;
      btnClear.classList.remove('confirm-clear');
    }, 2400);
    return;
  }
  clearArmed = false;
  clearTimeout(clearArmTimer);
  btnClear.classList.remove('confirm-clear');
  pushUndo();
  tiles = [];
  playRecycle();
  saveSandbox();
  refreshEvaluation(false);
});

btnMute.addEventListener('click', () => {
  setMuted(!isMuted());
  btnMute.innerHTML = isMuted() ? uiIcon('soundOff') : uiIcon('soundOn');
  if (!isMuted()) unlockAudio();
});

btnRotateTray.addEventListener('click', () => {
  unlockAudio();
  if (!SHAPES[selectedShape]?.rotatable) return;
  trayRot = normalizeRot(trayRot + 90);
  playRotate();
  renderTray();
});

btnWinMap.addEventListener('click', () => {
  winBannerEl.classList.add('hidden');
  renderPuzzleMap();
  puzzleOverlay.classList.remove('hidden');
});

btnWinNext.addEventListener('click', () => {
  unlockAudio();
  const next = (currentPuzzleIndex + 1) % PUZZLES.length;
  loadPuzzle(next);
});

// Canvas & global pointer listeners (prevent iPad scroll/zoom/callout)
canvas.addEventListener('pointerdown', onCanvasPointerDown);
window.addEventListener('pointermove', onGlobalPointerMove, { passive: false });
window.addEventListener('pointerup', onGlobalPointerUp);
window.addEventListener('pointercancel', onGlobalPointerUp);
window.addEventListener('resize', resizeCanvas);
document.addEventListener('click', (e) => {
  if (!testPopover.contains(e.target) && !btnTestMenu.contains(e.target)) {
    testPopover.classList.add('hidden');
  }
});

// Prevent touch scrolling / elastic bounce on iPad Safari
canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
tileTrayEl.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

// Clean debug/inspection hook for automated verification (does not affect normal gameplay)
window.__HAZEL_GAME__ = {
  getState: () => ({
    mode,
    puzzleIndex: currentPuzzleIndex,
    puzzleId: currentPuzzle()?.id || null,
    tileCount: tiles.length,
    tiles: cloneTiles(tiles),
    evalResult,
    nightMix,
    rainActive: sim.rainActive,
    marbleCount: sim.marbles.length,
    selectedShape,
    selectedColor,
    trayRot,
    sandboxZoomedOut,
    galleryCount: gallery.length,
    pipReact: pipState.reactTimer,
    rosieReact: rosieState.reactTimer,
    welcomeVisible: !welcomeOverlay.classList.contains('hidden'),
  }),
  getMetrics: () => lastMetrics,
  loadPuzzleById: (id) => {
    const idx = PUZZLES.findIndex((p) => p.id === id);
    if (idx !== -1) loadPuzzle(idx);
  },
  enterSandbox,
  dismissWelcome: () => welcomeOverlay.classList.add('hidden'),
  toggleZoom: () => {
    sandboxZoomedOut = !sandboxZoomedOut;
    btnZoom.innerHTML = sandboxZoomedOut ? uiIcon('zoomIn') : uiIcon('zoomOut');
    btnZoom.classList.toggle('active-zoom', sandboxZoomedOut);
  },
  setZoomOut: (enabled) => {
    sandboxZoomedOut = Boolean(enabled);
    viewColsCur = sandboxZoomedOut ? SANDBOX_COLS : GRID_COLS;
    viewRowsCur = sandboxZoomedOut ? SANDBOX_ROWS : GRID_ROWS;
    centerGxCur = mode === 'sandbox' ? SANDBOX_COLS / 2 : GRID_COLS / 2;
    btnZoom.innerHTML = sandboxZoomedOut ? uiIcon('zoomIn') : uiIcon('zoomOut');
    btnZoom.classList.toggle('active-zoom', sandboxZoomedOut);
  },
  openGallery: () => {
    renderGallery();
    galleryOverlay.classList.remove('hidden');
  },
  closeGallery: () => galleryOverlay.classList.add('hidden'),
  saveToGallery: saveCurrentToGallery,
  loadGallerySlot,
  takeSnapshot,
  tapCharacter: (who = 'pip') => {
    if (who === 'rosie') {
      rosieState.reactTimer = 1.6;
      sim.spawnSnapBurst(rosieState.x, rosieState.y + 1.8, 'ruby', 8);
    } else {
      pipState.reactTimer = 1.6;
      sim.spawnSnapBurst(pipState.x, pipState.y + 1.8, 'sapphire', 8);
    }
  },
  setTiles: (list, { triggerEffects = false } = {}) => {
    tiles = list.map((t) => ({
      id: nextId++,
      shape: t.shape,
      color: t.color || t.tint || 'sapphire',
      gx: t.gx,
      gy: t.gy,
      rot: t.rot || 0,
    }));
    saveSandbox();
    refreshEvaluation(triggerEffects);
  },
  setNight: (enabled) => {
    nightTarget = enabled ? 1 : 0;
    nightMix = enabled ? 1 : 0;
    btnNight.classList.toggle('active-glow', enabled);
  },
  spawnMarbles: () => sim.spawnMarbles(tiles, activeBounds()),
  setRain: (enabled) => {
    sim.setRain(enabled);
    btnTestRain.classList.toggle('active', enabled);
  },
  openPuzzleMap: () => {
    renderPuzzleMap();
    puzzleOverlay.classList.remove('hidden');
  },
  closePuzzleMap: () => {
    puzzleOverlay.classList.add('hidden');
  },
  hideWinBanner: () => {
    winBannerEl.classList.add('hidden');
  },
  getPuzzles: () => PUZZLES,
};

// Boot
loadPersistence();
syncHudIcons();
resizeCanvas();
loadPuzzle(0);
requestAnimationFrame(loop);
