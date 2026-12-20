// Web Audio synthesizer for crisp magnetic clicks, pentatonic chimes,
// rain plips, cathedral bell, and joyful puzzle fanfare. Zero audio files needed.

import { COLORS } from './config.js';

let ctx = null;
let muted = false;

function getCtx() {
  if (muted) return null;
  if (!ctx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      ctx = new AudioCtx();
    }
  }
  return ctx;
}

export function unlockAudio() {
  const c = getCtx();
  if (c && c.state === 'suspended') {
    c.resume().catch(() => {});
  }
}

export function setMuted(val) {
  muted = Boolean(val);
}

export function isMuted() {
  return muted;
}

function playTone({
  freq = 523,
  endFreq = null,
  duration = 0.25,
  type = 'sine',
  gain = 0.16,
  delay = 0,
}) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const vol = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  vol.gain.setValueAtTime(0.0001, now);
  vol.gain.linearRampToValueAtTime(gain, now + 0.012);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(vol);
  vol.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playClickNoise(gain = 0.14, delay = 0, cutoff = 2800) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * 0.032);
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(cutoff, now);
  filter.Q.setValueAtTime(2.6, now);
  const vol = c.createGain();
  vol.gain.setValueAtTime(gain, now);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
  src.connect(filter);
  filter.connect(vol);
  vol.connect(c.destination);
  src.start(now);
}

export function playSnap(colorKey = 'sapphire', isBlueprint = false) {
  // Tactile plastic-magnet double click + soft glass chime
  playClickNoise(0.18, 0, 3200);
  playTone({ freq: 240, endFreq: 140, duration: 0.055, type: 'triangle', gain: 0.18 });
  const base = COLORS[colorKey]?.noteFreq || 587.33;
  playTone({ freq: base, duration: 0.24, type: 'sine', gain: 0.09, delay: 0.015 });
  if (isBlueprint) {
    playTone({ freq: base * 1.5, duration: 0.28, type: 'sine', gain: 0.08, delay: 0.065 });
  }
}

export function playPickup() {
  playTone({ freq: 340, endFreq: 490, duration: 0.09, type: 'sine', gain: 0.08 });
}

export function playRotate() {
  playClickNoise(0.08, 0, 1900);
  playTone({ freq: 440, endFreq: 600, duration: 0.09, type: 'triangle', gain: 0.09 });
}

export function playRecycle() {
  playTone({ freq: 420, endFreq: 180, duration: 0.16, type: 'sine', gain: 0.09 });
}

export function playChime(colorKey = 'amber') {
  const base = COLORS[colorKey]?.noteFreq || 783.99;
  playTone({ freq: base, duration: 0.36, type: 'sine', gain: 0.11 });
  playTone({ freq: base * 2, duration: 0.22, type: 'sine', gain: 0.035 });
}

let lastPlipTime = 0;
export function playRainPlip(hitTile = true) {
  const now = performance.now();
  if (now - lastPlipTime < 140) return;
  lastPlipTime = now;
  const jitter = 0.85 + Math.random() * 0.35;
  if (hitTile) {
    playTone({
      freq: 920 * jitter,
      endFreq: 1280 * jitter,
      duration: 0.06,
      type: 'sine',
      gain: 0.035,
    });
  } else {
    playTone({
      freq: 460 * jitter,
      endFreq: 260 * jitter,
      duration: 0.05,
      type: 'sine',
      gain: 0.02,
    });
  }
}

export function playBell(colorKey = null) {
  // Warm golden cathedral bell partials (tuned to tile color when provided)
  const root = (colorKey && COLORS[colorKey]?.noteFreq) || 523.25;
  const partials = [
    { f: root, g: 0.14, d: 1.35 },
    { f: root * 2, g: 0.08, d: 0.95 },
    { f: root * 3, g: 0.045, d: 0.65 },
  ];
  for (const p of partials) {
    playTone({ freq: p.f, duration: p.d, type: 'sine', gain: p.g });
  }
}

let lastClackAt = 0;
export function playMarbleClack(strength = 0.5) {
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (now - lastClackAt < 55) return;
  lastClackAt = now;
  const g = Math.max(0.02, Math.min(0.11, 0.04 + strength * 0.06));
  const f = 1480 + Math.random() * 420;
  playClickNoise(g, 0, f);
  playTone({ freq: f * 1.15, endFreq: f * 0.85, duration: 0.04, type: 'sine', gain: g * 0.55 });
}

export function playBumperBoing() {
  playTone({ freq: 280, endFreq: 640, duration: 0.1, type: 'triangle', gain: 0.14, delay: 0 });
  playTone({ freq: 640, endFreq: 480, duration: 0.16, type: 'sine', gain: 0.1, delay: 0.08 });
}

let lastSpinTick = 0;
export function playSpinnerTick() {
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  if (now - lastSpinTick < 75) return;
  lastSpinTick = now;
  playClickNoise(0.06, 0, 1400);
}

export function playSunMix() {
  playTone({ freq: 523.25, duration: 0.32, type: 'sine', gain: 0.08, delay: 0 });
  playTone({ freq: 659.25, duration: 0.35, type: 'sine', gain: 0.08, delay: 0.06 });
  playTone({ freq: 783.99, duration: 0.42, type: 'sine', gain: 0.08, delay: 0.12 });
}

export function playWinFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((f, idx) => {
    playTone({
      freq: f,
      duration: idx === notes.length - 1 ? 0.85 : 0.34,
      type: idx === notes.length - 1 ? 'triangle' : 'sine',
      gain: 0.12,
      delay: idx * 0.09,
    });
  });
}

export function playGiggle() {
  // Playful rising chirp-giggle when Hazel taps Pip or Rosie
  playTone({ freq: 587.33, endFreq: 783.99, duration: 0.09, type: 'sine', gain: 0.1, delay: 0 });
  playTone({ freq: 783.99, endFreq: 1046.5, duration: 0.11, type: 'sine', gain: 0.11, delay: 0.08 });
  playTone({ freq: 987.77, endFreq: 1318.5, duration: 0.16, type: 'triangle', gain: 0.08, delay: 0.16 });
}

export function playShutter() {
  // Crisp camera shutter click + warm sparkle chime
  playClickNoise(0.16, 0, 3800);
  playClickNoise(0.12, 0.045, 2400);
  playTone({ freq: 1046.5, duration: 0.25, type: 'sine', gain: 0.06, delay: 0.06 });
  playTone({ freq: 1318.5, duration: 0.3, type: 'sine', gain: 0.05, delay: 0.12 });
}
