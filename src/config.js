// Core geometry, shapes, jewel color palette, and optical mixing rules.
// World coordinates are integer Half-Units (HU): 2 HU = 1 tile unit.
// gy = 0 is the meadow ground line, increasing UPWARD.

export const GRID_COLS = 24;
export const GRID_ROWS = 14;
export const SANDBOX_COLS = 36;
export const SANDBOX_ROWS = 22;

export const COLOR_ORDER = [
  'ruby',
  'sapphire',
  'emerald',
  'amber',
  'amethyst',
  'turquoise',
];

export const PRIMARY_COLORS = ['ruby', 'amber', 'sapphire'];

export const COLORS = {
  ruby: {
    key: 'ruby',
    label: 'Ruby',
    fill: 'rgba(232, 59, 82, 0.72)',
    fillSolid: '#E83B52',
    light: '#FF98A8',
    deep: '#A51E34',
    rim: '#FFD2D9',
    glow: 'rgba(255, 86, 110, 0.75)',
    caustic: 'rgba(238, 72, 95, 0.34)',
    noteFreq: 523.25, // C5
    pigment: { r: 1, y: 0, b: 0 },
  },
  sapphire: {
    key: 'sapphire',
    label: 'Sapphire',
    fill: 'rgba(43, 132, 240, 0.72)',
    fillSolid: '#2B84F0',
    light: '#9CD0FF',
    deep: '#1950A4',
    rim: '#D3EBFF',
    glow: 'rgba(72, 160, 255, 0.78)',
    caustic: 'rgba(54, 146, 245, 0.34)',
    noteFreq: 587.33, // D5
    pigment: { r: 0, y: 0, b: 1 },
  },
  emerald: {
    key: 'emerald',
    label: 'Emerald',
    fill: 'rgba(40, 184, 107, 0.72)',
    fillSolid: '#28B86B',
    light: '#96F0BC',
    deep: '#137A43',
    rim: '#CEFBE0',
    glow: 'rgba(66, 218, 138, 0.75)',
    caustic: 'rgba(48, 198, 118, 0.34)',
    noteFreq: 659.25, // E5
    pigment: { r: 0, y: 1, b: 1 },
  },
  amber: {
    key: 'amber',
    label: 'Amber',
    fill: 'rgba(245, 183, 39, 0.76)',
    fillSolid: '#F5B727',
    light: '#FFE79A',
    deep: '#B87809',
    rim: '#FFF5CA',
    glow: 'rgba(255, 206, 74, 0.80)',
    caustic: 'rgba(245, 190, 48, 0.36)',
    noteFreq: 783.99, // G5
    pigment: { r: 0, y: 1, b: 0 },
  },
  amethyst: {
    key: 'amethyst',
    label: 'Amethyst',
    fill: 'rgba(155, 86, 232, 0.72)',
    fillSolid: '#9B56E8',
    light: '#D7B4FF',
    deep: '#612BA4',
    rim: '#EFE0FF',
    glow: 'rgba(182, 118, 255, 0.78)',
    caustic: 'rgba(164, 98, 238, 0.34)',
    noteFreq: 880.0, // A5
    pigment: { r: 1, y: 0, b: 1 },
  },
  turquoise: {
    key: 'turquoise',
    label: 'Turquoise',
    fill: 'rgba(30, 200, 200, 0.72)',
    fillSolid: '#1EC8C8',
    light: '#9BF4F4',
    deep: '#0E7E84',
    rim: '#D2FCFC',
    glow: 'rgba(64, 232, 232, 0.76)',
    caustic: 'rgba(38, 210, 210, 0.34)',
    noteFreq: 1046.5, // C6
    pigment: { r: 0, y: 0.6, b: 1 },
  },
};

export const BEAM_COLORS = {
  sun: {
    key: 'sun',
    stroke: '#FFF4BE',
    glow: 'rgba(255, 232, 128, 0.7)',
    fillSolid: '#FFE680',
  },
  ruby: {
    key: 'ruby',
    stroke: '#FF6A7E',
    glow: 'rgba(232, 59, 82, 0.75)',
    fillSolid: '#E83B52',
  },
  amber: {
    key: 'amber',
    stroke: '#FFD95A',
    glow: 'rgba(245, 183, 39, 0.78)',
    fillSolid: '#F5B727',
  },
  sapphire: {
    key: 'sapphire',
    stroke: '#6FB4FF',
    glow: 'rgba(43, 132, 240, 0.75)',
    fillSolid: '#2B84F0',
  },
  emerald: {
    key: 'emerald',
    stroke: '#58E496',
    glow: 'rgba(40, 184, 107, 0.80)',
    fillSolid: '#28B86B',
  },
  amethyst: {
    key: 'amethyst',
    stroke: '#C48CFF',
    glow: 'rgba(155, 86, 232, 0.80)',
    fillSolid: '#9B56E8',
  },
  orange: {
    key: 'orange',
    stroke: '#FFA04D',
    glow: 'rgba(245, 123, 39, 0.78)',
    fillSolid: '#F57B27',
  },
  turquoise: {
    key: 'turquoise',
    stroke: '#58ECEC',
    glow: 'rgba(30, 200, 200, 0.78)',
    fillSolid: '#1EC8C8',
  },
  muddy: {
    key: 'muddy',
    stroke: '#B59B82',
    glow: 'rgba(140, 111, 86, 0.6)',
    fillSolid: '#8C6F56',
  },
};

export const SHAPE_ORDER = [
  'square',
  'pillar',
  'spire',
  'buttress',
  'gothic_arch',
  'rose_window',
  'battlement',
  'doorway',
];

export const SANDBOX_EXTRA_SHAPES = [
  'big_square',
  'bridge_arch',
  'dome',
  'flag_spire',
  'star_window',
];

export const ALL_SHAPES_ORDER = [...SHAPE_ORDER, ...SANDBOX_EXTRA_SHAPES];

export const SHAPES = {
  square: {
    key: 'square',
    label: 'Square',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'ruby',
  },
  pillar: {
    key: 'pillar',
    label: 'Pillar',
    rotatable: true,
    symmetry: 180,
    solid: true,
    defaultColor: 'sapphire',
  },
  spire: {
    key: 'spire',
    label: 'Spire',
    rotatable: true,
    symmetry: 360,
    solid: true,
    defaultColor: 'ruby',
  },
  buttress: {
    key: 'buttress',
    label: 'Buttress',
    rotatable: true,
    symmetry: 360,
    solid: true,
    defaultColor: 'amber',
  },
  gothic_arch: {
    key: 'gothic_arch',
    label: 'Gothic Arch',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'sapphire',
  },
  rose_window: {
    key: 'rose_window',
    label: 'Rose Window',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'amethyst',
  },
  battlement: {
    key: 'battlement',
    label: 'Battlement',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'amethyst',
  },
  doorway: {
    key: 'doorway',
    label: 'Doorway',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'amber',
  },
  big_square: {
    key: 'big_square',
    label: 'Big Wall',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'sapphire',
  },
  bridge_arch: {
    key: 'bridge_arch',
    label: 'Bridge Arch',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'turquoise',
  },
  dome: {
    key: 'dome',
    label: 'Dome',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'amethyst',
  },
  flag_spire: {
    key: 'flag_spire',
    label: 'Flag Spire',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'ruby',
  },
  star_window: {
    key: 'star_window',
    label: 'Star Window',
    rotatable: false,
    symmetry: 360,
    solid: true,
    defaultColor: 'amber',
  },
};

export function normalizeRot(rot = 0) {
  return ((Math.round(rot / 90) * 90) % 360 + 360) % 360;
}

export function rotationsEquivalent(shape, rotA = 0, rotB = 0) {
  const def = SHAPES[shape];
  if (!def || !def.rotatable) return true;
  const a = normalizeRot(rotA);
  const b = normalizeRot(rotB);
  if (def.symmetry === 180) {
    return a % 180 === b % 180;
  }
  return a === b;
}

export function getTileSize(shape, rot = 0) {
  const r = normalizeRot(rot);
  switch (shape) {
    case 'pillar':
      return r === 90 || r === 270 ? { w: 4, h: 1 } : { w: 1, h: 4 };
    case 'spire':
      return r === 90 || r === 270 ? { w: 3, h: 2 } : { w: 2, h: 3 };
    case 'big_square':
      return { w: 4, h: 4 };
    case 'bridge_arch':
    case 'dome':
      return { w: 4, h: 2 };
    case 'flag_spire':
      return { w: 2, h: 3 };
    default:
      return { w: 2, h: 2 };
  }
}

export function getLocalPolygon(shape, rot = 0) {
  const r = normalizeRot(rot);
  switch (shape) {
    case 'pillar':
      if (r === 90 || r === 270) {
        return [
          { x: 0, y: 0 },
          { x: 4, y: 0 },
          { x: 4, y: 1 },
          { x: 0, y: 1 },
        ];
      }
      return [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 1, y: 4 },
        { x: 0, y: 4 },
      ];
    case 'spire':
      if (r === 90) {
        return [
          { x: 0, y: 0 },
          { x: 3, y: 1 },
          { x: 0, y: 2 },
        ];
      }
      if (r === 180) {
        return [
          { x: 0, y: 3 },
          { x: 2, y: 3 },
          { x: 1, y: 0 },
        ];
      }
      if (r === 270) {
        return [
          { x: 3, y: 0 },
          { x: 3, y: 2 },
          { x: 0, y: 1 },
        ];
      }
      return [
        { x: 0, y: 0 },
        { x: 2, y: 0 },
        { x: 1, y: 3 },
      ];
    case 'buttress':
      if (r === 90) {
        return [
          { x: 0, y: 0 },
          { x: 0, y: 2 },
          { x: 2, y: 2 },
        ];
      }
      if (r === 180) {
        return [
          { x: 2, y: 0 },
          { x: 2, y: 2 },
          { x: 0, y: 2 },
        ];
      }
      if (r === 270) {
        return [
          { x: 0, y: 0 },
          { x: 2, y: 0 },
          { x: 2, y: 2 },
        ];
      }
      // rot = 0: flat base + left vertical wall (◣)
      return [
        { x: 0, y: 0 },
        { x: 2, y: 0 },
        { x: 0, y: 2 },
      ];
    case 'big_square':
      return [
        { x: 0, y: 0 },
        { x: 4, y: 0 },
        { x: 4, y: 4 },
        { x: 0, y: 4 },
      ];
    case 'bridge_arch':
      return [
        { x: 0, y: 0 },
        { x: 4, y: 0 },
        { x: 4, y: 2 },
        { x: 0, y: 2 },
      ];
    case 'dome':
      return [
        { x: 0, y: 0 },
        { x: 4, y: 0 },
        { x: 3.6, y: 1.25 },
        { x: 2, y: 2 },
        { x: 0.4, y: 1.25 },
      ];
    case 'flag_spire':
      return [
        { x: 0, y: 0 },
        { x: 2, y: 0 },
        { x: 1, y: 3 },
      ];
    default:
      return [
        { x: 0, y: 0 },
        { x: 2, y: 0 },
        { x: 2, y: 2 },
        { x: 0, y: 2 },
      ];
  }
}

export function getTilePolygon(tile) {
  const local = getLocalPolygon(tile.shape, tile.rot || 0);
  return local.map((p) => ({
    x: tile.gx + p.x,
    y: tile.gy + p.y,
  }));
}

export function getTileEdges(tile) {
  const poly = getTilePolygon(tile);
  const edges = [];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    edges.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
  }
  return edges;
}

export function getTileBounds(tile) {
  const { w, h } = getTileSize(tile.shape, tile.rot || 0);
  return {
    x1: tile.gx,
    y1: tile.gy,
    x2: tile.gx + w,
    y2: tile.gy + h,
    w,
    h,
    cx: tile.gx + w / 2,
    cy: tile.gy + h / 2,
  };
}

export function mixOpticalColors(colorList) {
  if (!colorList || colorList.length === 0) return 'sun';
  let hasR = false;
  let hasY = false;
  let hasB = false;
  for (const key of colorList) {
    const c = COLORS[key];
    if (!c) continue;
    if (c.pigment.r >= 0.5) hasR = true;
    if (c.pigment.y >= 0.5) hasY = true;
    if (c.pigment.b >= 0.5) hasB = true;
  }
  if (!hasR && !hasY && !hasB) return 'sun';
  if (hasR && hasY && hasB) return 'muddy';
  if (hasB && hasY) return 'emerald';
  if (hasR && hasB) return 'amethyst';
  if (hasR && hasY) return 'orange';
  if (hasR) return 'ruby';
  if (hasY) return 'amber';
  if (hasB) return 'sapphire';
  return 'sun';
}
