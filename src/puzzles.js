// 13 progressive Castle & Cathedral Magna-Tile puzzles (zero reading required).
// All coordinates are in Half-Units (HU): GRID_COLS = 24, GRID_ROWS = 14, gy = 0 is ground.

import { PRIMARY_COLORS } from './config.js';

export const PUZZLES = [
  {
    id: 'cozy-doorway',
    title: "Pip's Cozy Doorway",
    type: 'blueprint',
    icon: 'doorway',
    accent: 'ruby',
    pipX: 7.5,
    rosieX: 16.5,
    slots: [
      { shape: 'doorway', gx: 11, gy: 0, rot: 0, tint: 'amber' },
      { shape: 'square', gx: 11, gy: 2, rot: 0, tint: 'sapphire' },
      { shape: 'spire', gx: 11, gy: 4, rot: 0, tint: 'ruby' },
    ],
  },
  {
    id: 'twin-turrets',
    title: "Rosie's Twin Turrets",
    type: 'blueprint',
    icon: 'battlement',
    accent: 'amethyst',
    pipX: 6.5,
    rosieX: 17.5,
    slots: [
      { shape: 'square', gx: 9, gy: 0, rot: 0, tint: 'sapphire' },
      { shape: 'doorway', gx: 11, gy: 0, rot: 0, tint: 'amber' },
      { shape: 'square', gx: 13, gy: 0, rot: 0, tint: 'emerald' },
      { shape: 'battlement', gx: 9, gy: 2, rot: 0, tint: 'amethyst' },
      { shape: 'battlement', gx: 13, gy: 2, rot: 0, tint: 'ruby' },
    ],
  },
  {
    id: 'rainy-shelter',
    title: 'Rainy Day Shelter',
    type: 'rain',
    icon: 'rain',
    accent: 'turquoise',
    pipX: 9,
    rosieX: 15,
    suggestedShapes: ['pillar', 'square', 'doorway', 'spire'],
  },
  {
    // One ramp under the dropper rolls the marble into Rosie's basket
    id: 'marble-basket',
    title: "Rosie's Marble Basket",
    type: 'marble',
    accent: 'turquoise',
    goals: ['basket'],
    dropper: { x: 8, y: 10 },
    basket: { x: 14, w: 2.4, h: 1.4 },
    shapes: ['long_ramp', 'buttress', 'square', 'half_rect'],
    slots: [{ shape: 'long_ramp', gx: 6, gy: 0, rot: 0, flipX: false, tint: 'emerald' }],
    pipX: 3.5,
    rosieX: 16.8,
  },
  {
    id: 'rose-chapel',
    title: 'Stained-Glass Rose Chapel',
    type: 'blueprint',
    icon: 'rose_window',
    accent: 'amethyst',
    pipX: 6.0,
    rosieX: 18.0,
    slots: [
      { shape: 'gothic_arch', gx: 9, gy: 0, rot: 0, tint: 'sapphire' },
      { shape: 'doorway', gx: 11, gy: 0, rot: 0, tint: 'amber' },
      { shape: 'gothic_arch', gx: 13, gy: 0, rot: 0, tint: 'amethyst' },
      { shape: 'square', gx: 9, gy: 2, rot: 0, tint: 'emerald' },
      { shape: 'rose_window', gx: 11, gy: 2, rot: 0, tint: 'amethyst' },
      { shape: 'square', gx: 13, gy: 2, rot: 0, tint: 'turquoise' },
      { shape: 'spire', gx: 11, gy: 4, rot: 0, tint: 'ruby' },
    ],
  },
  {
    id: 'green-sunbeam',
    title: 'Green Sunbeam Flower',
    type: 'sunbeam',
    icon: 'sunbeam',
    accent: 'emerald',
    allowedColors: PRIMARY_COLORS,
    targetColor: 'emerald',
    hintColors: ['sapphire', 'amber'],
    sunOrigin: { x: 3, y: 12 },
    flowerPos: { x: 16, y: 0 },
    hintSpots: [
      { x: 9, y: 6.95 },
      { x: 13, y: 3.58 },
    ],
    pipX: 5.5,
    rosieX: 19.0,
  },
  {
    id: 'buttress-cathedral',
    title: 'Flying Buttress Cathedral',
    type: 'blueprint',
    icon: 'buttress',
    accent: 'amber',
    pipX: 5.2,
    rosieX: 18.8,
    slots: [
      // Outer flying buttress wings
      { shape: 'square', gx: 7, gy: 0, rot: 0, tint: 'emerald' },
      { shape: 'buttress', gx: 7, gy: 2, rot: 270, tint: 'amber' }, // ◢ leans into left wall
      { shape: 'square', gx: 15, gy: 0, rot: 0, tint: 'emerald' },
      { shape: 'buttress', gx: 15, gy: 2, rot: 0, tint: 'amber' }, // ◣ leans into right wall
      // Slender gothic nave piers
      { shape: 'pillar', gx: 9, gy: 0, rot: 0, tint: 'sapphire' },
      { shape: 'pillar', gx: 14, gy: 0, rot: 0, tint: 'sapphire' },
      // Central cathedral core
      { shape: 'doorway', gx: 11, gy: 0, rot: 0, tint: 'amber' },
      { shape: 'gothic_arch', gx: 10, gy: 2, rot: 0, tint: 'turquoise' },
      { shape: 'rose_window', gx: 11, gy: 4, rot: 0, tint: 'amethyst' },
      { shape: 'gothic_arch', gx: 12, gy: 2, rot: 0, tint: 'turquoise' },
      { shape: 'spire', gx: 11, gy: 6, rot: 0, tint: 'ruby' },
    ],
  },
  {
    // The marble flies right off the first ramp: turn it back to ring the bell
    id: 'marble-bell',
    title: 'Marble Bell',
    type: 'marble',
    accent: 'amethyst',
    goals: ['bell'],
    dropper: { x: 9, y: 12 },
    shapes: ['long_ramp', 'buttress', 'quarter_pipe', 'square', 'half_rect', 'bumper'],
    fixed: [
      { shape: 'long_ramp', gx: 8, gy: 6, rot: 0, color: 'sapphire' },
      { shape: 'chime_bell', gx: 5, gy: 0, rot: 0, color: 'amber' },
    ],
    slots: [{ shape: 'long_ramp', gx: 13, gy: 2, rot: 0, flipX: true, tint: 'ruby' }],
    pipX: 2,
    rosieX: 20,
  },
  {
    id: 'brook-bridge',
    title: 'Brook Bridge',
    type: 'bridge',
    icon: 'bridge',
    accent: 'sapphire',
    brookX1: 9,
    brookX2: 15,
    pipX: 6.5,
    rosieX: 17.5,
    suggestedShapes: ['pillar', 'square', 'buttress'],
  },
  {
    id: 'purple-crystal',
    title: 'Purple Crystal Beam',
    type: 'sunbeam',
    icon: 'sunbeam',
    accent: 'amethyst',
    allowedColors: PRIMARY_COLORS,
    targetColor: 'amethyst',
    hintColors: ['ruby', 'sapphire'],
    sunOrigin: { x: 21, y: 12 },
    flowerPos: { x: 8, y: 0 },
    hintSpots: [
      { x: 15, y: 6.95 },
      { x: 11, y: 3.58 },
    ],
    pipX: 4.5,
    rosieX: 18.5,
  },
  {
    id: 'sky-bell',
    title: 'Ring the Sky Bell',
    type: 'bell',
    icon: 'bell',
    accent: 'amber',
    bellBox: { x: 11, y: 10, w: 2, h: 2 },
    pipX: 6.5,
    rosieX: 17.5,
    suggestedShapes: ['square', 'pillar', 'gothic_arch', 'spire'],
  },
  {
    // Zig, zag, ding, plop! Only the first ramp is hinted
    id: 'marble-zigzag',
    title: 'Zig-Zag Marble Run',
    type: 'marble',
    accent: 'ruby',
    goals: ['bell', 'basket'],
    dropper: { x: 6, y: 12 },
    basket: { x: 16, w: 2.4, h: 1.4 },
    shapes: ['long_ramp', 'buttress', 'quarter_pipe', 'square', 'half_rect', 'bumper'],
    fixed: [
      { shape: 'long_ramp', gx: 5, gy: 7, rot: 0, color: 'sapphire' },
      { shape: 'chime_bell', gx: 11, gy: 0, rot: 0, color: 'amethyst' },
    ],
    slots: [{ shape: 'long_ramp', gx: 10, gy: 4, rot: 0, flipX: true, tint: 'amber' }],
    pipX: 1.5,
    rosieX: 18.8,
  },
  {
    id: 'grand-cathedral',
    title: "Hazel's Grand Cathedral",
    type: 'blueprint',
    icon: 'cathedral',
    accent: 'ruby',
    pipX: 5.0,
    rosieX: 19.0,
    // 15-piece stained-glass castle-cathedral flush-connected like our mockup!
    slots: [
      // Outer castle battlement wings
      { shape: 'square', gx: 7, gy: 0, rot: 0, tint: 'amber' },
      { shape: 'battlement', gx: 7, gy: 2, rot: 0, tint: 'ruby' },
      { shape: 'square', gx: 15, gy: 0, rot: 0, tint: 'emerald' },
      { shape: 'battlement', gx: 15, gy: 2, rot: 0, tint: 'amethyst' },
      // Left tower
      { shape: 'square', gx: 9, gy: 0, rot: 0, tint: 'amethyst' },
      { shape: 'gothic_arch', gx: 9, gy: 2, rot: 0, tint: 'sapphire' },
      { shape: 'square', gx: 9, gy: 4, rot: 0, tint: 'amber' },
      { shape: 'spire', gx: 9, gy: 6, rot: 0, tint: 'emerald' },
      // Central cathedral nave
      { shape: 'doorway', gx: 11, gy: 0, rot: 0, tint: 'amber' },
      { shape: 'rose_window', gx: 11, gy: 2, rot: 0, tint: 'amethyst' },
      { shape: 'spire', gx: 11, gy: 4, rot: 0, tint: 'ruby' },
      // Right tower
      { shape: 'square', gx: 13, gy: 0, rot: 0, tint: 'turquoise' },
      { shape: 'gothic_arch', gx: 13, gy: 2, rot: 0, tint: 'amethyst' },
      { shape: 'square', gx: 13, gy: 4, rot: 0, tint: 'turquoise' },
      { shape: 'spire', gx: 13, gy: 6, rot: 0, tint: 'amber' },
    ],
  },
];

export function getPuzzleById(id) {
  return PUZZLES.find((p) => p.id === id) || null;
}
