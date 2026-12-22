// Crisp inline SVG icons for the zero-reading cream-wood iPad HUD & tile tray.

import { COLORS, getTilePolygon, getTileSize } from './config.js';

export function uiIcon(name) {
  switch (name) {
    case 'puzzle':
      return `<svg viewBox="0 0 64 56" width="38" height="34" aria-hidden="true">
        <defs>
          <linearGradient id="cz" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#87C7FF"/>
            <stop offset="50%" stop-color="#C89BFF"/>
            <stop offset="100%" stop-color="#FF9EB6"/>
          </linearGradient>
        </defs>
        <path d="M12 49V26h6v-6h6v6h4V18h8v8h4v-6h6v6h6v23H38V37a6 6 0 0 0-12 0v12H12z" fill="url(#cz)" stroke="#6B523E" stroke-width="3" stroke-linejoin="round"/>
        <path d="M32 6l2 4 4.5.7-3.2 3.1.8 4.4-4.1-2.1-4.1 2.1.8-4.4-3.2-3.1 4.5-.7z" fill="#FFD147" stroke="#A16A0A" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M16 11l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#FFD147" stroke="#A16A0A" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M48 11l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#FFD147" stroke="#A16A0A" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>`;
    case 'rainbow':
      return `<svg viewBox="0 0 64 48" width="38" height="30" aria-hidden="true">
        <path d="M8 40a24 24 0 0 1 48 0" fill="none" stroke="#EE5267" stroke-width="7" stroke-linecap="round"/>
        <path d="M14.5 40a17.5 17.5 0 0 1 35 0" fill="none" stroke="#F8C136" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M21 40a11 11 0 0 1 22 0" fill="none" stroke="#39C578" stroke-width="6" stroke-linecap="round"/>
        <path d="M27.5 40a4.5 4.5 0 0 1 9 0" fill="none" stroke="#3C90F6" stroke-width="5.5" stroke-linecap="round"/>
      </svg>`;
    case 'lantern':
      return `<svg viewBox="0 0 64 56" width="38" height="34" aria-hidden="true">
        <circle cx="23" cy="29" r="14" fill="#FFE88A" opacity="0.55"/>
        <path d="M16 14h14l3 7H13l3-7z" fill="#E6A126" stroke="#7A5016" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="14" y="21" width="18" height="20" rx="5" fill="#FFDC66" stroke="#7A5016" stroke-width="2.5"/>
        <path d="M23 10v4M17 41h12" stroke="#7A5016" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M23 25l1.5 3.5L28 30l-3.5 1.5L23 35l-1.5-3.5L18 30l3.5-1.5z" fill="#FFF7D6"/>
        <path d="M46 15a13 13 0 1 0 10 21 10.5 10.5 0 1 1-10-21z" fill="#4B8AF0" stroke="#284A85" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>`;
    case 'test':
      return `<svg viewBox="0 0 64 56" width="38" height="34" aria-hidden="true">
        <defs>
          <radialGradient id="mb" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="35%" stop-color="#FF78A4"/>
            <stop offset="68%" stop-color="#FFD44D"/>
            <stop offset="100%" stop-color="#4B9BF5"/>
          </radialGradient>
        </defs>
        <path d="M17 34h26a10 10 0 0 0 1-19.9A13 13 0 0 0 19.6 11 9.5 9.5 0 0 0 17 34z" fill="#C4E9FF" stroke="#4D789C" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="24" cy="23" r="1.8" fill="#3A5B78"/>
        <circle cx="34" cy="23" r="1.8" fill="#3A5B78"/>
        <path d="M26 27q3 2.8 6 0" fill="none" stroke="#3A5B78" stroke-width="2" stroke-linecap="round"/>
        <circle cx="44" cy="39" r="11" fill="url(#mb)" stroke="#4C4F6E" stroke-width="2.4"/>
        <circle cx="40.5" cy="35" r="2.8" fill="#FFFFFF" opacity="0.85"/>
      </svg>`;
    case 'rain':
      return `<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">
        <path d="M12 26h24a7 7 0 0 0 0-14 10 10 0 0 0-19-2A7 7 0 0 0 12 26z" fill="#BCE4FF" stroke="#436E96" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M16 32l-2 7M24 34l-2 8M32 32l-2 7" stroke="#2D8CF0" stroke-width="3.2" stroke-linecap="round"/>
      </svg>`;
    case 'marbleDrop':
      // Flat colors on purpose: a gradient shared with the hidden weather menu would not paint
      return `<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
        <circle cx="15" cy="16" r="9" fill="#FF5C8A" stroke="#A51E44" stroke-width="2.4"/>
        <circle cx="33" cy="16" r="9" fill="#FFD34A" stroke="#A66E08" stroke-width="2.4"/>
        <circle cx="24" cy="31" r="10" fill="#9E6CFF" stroke="#532590" stroke-width="2.4"/>
        <circle cx="12" cy="13" r="2.6" fill="#FFFFFF"/>
        <circle cx="30" cy="13" r="2.6" fill="#FFFFFF"/>
        <circle cx="20.5" cy="27.5" r="3" fill="#FFFFFF"/>
      </svg>`;
    case 'marble':
      return `<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">
        <defs>
          <radialGradient id="mb2" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="32%" stop-color="#FF6D9E"/>
            <stop offset="65%" stop-color="#60E09A"/>
            <stop offset="100%" stop-color="#3E82F0"/>
          </radialGradient>
        </defs>
        <circle cx="24" cy="24" r="15" fill="url(#mb2)" stroke="#424D6A" stroke-width="2.6"/>
        <path d="M14 28c6-10 16-4 20-12" fill="none" stroke="#FFF4B5" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
        <circle cx="19" cy="18" r="3.4" fill="#FFFFFF" opacity="0.9"/>
      </svg>`;
    case 'wind':
      return `<svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true">
        <path d="M7 18h24a5 5 0 1 0-5-5" fill="none" stroke="#41A8B8" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M5 26h32a5 5 0 1 1-5 5" fill="none" stroke="#62C7D6" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M11 34h14a4 4 0 1 1-4 4" fill="none" stroke="#8AD9E3" stroke-width="3.4" stroke-linecap="round"/>
      </svg>`;
    case 'undo':
      return `<svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
        <path d="M18 14l-9 9 9 9v-6h11a8 8 0 0 1 0 16h-4" fill="none" stroke="#8C6238" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M18 14l-9 9 9 9v-6h11a8 8 0 0 1 0 16h-4" fill="none" stroke="#D9A86C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    case 'clear':
      return `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
        <path d="M14 16h20l-2 22a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4L14 16z" fill="#FFB3BE" stroke="#9B4555" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M10 16h28M19 16v-4h10v4" fill="none" stroke="#9B4555" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M20 22v12M28 22v12" stroke="#9B4555" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`;
    case 'soundOn':
      return `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
        <path d="M10 19h8l10-9v28l-10-9h-8z" fill="#F2BE5C" stroke="#7A5226" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M33 17a9 9 0 0 1 0 14M38 12a15 15 0 0 1 0 24" fill="none" stroke="#7A5226" stroke-width="2.8" stroke-linecap="round"/>
      </svg>`;
    case 'soundOff':
      return `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
        <path d="M10 19h8l10-9v28l-10-9h-8z" fill="#C7B6A3" stroke="#75614F" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M33 19l10 10M43 19L33 29" stroke="#C84657" stroke-width="3.6" stroke-linecap="round"/>
      </svg>`;
    case 'rotate':
      return `<svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
        <path d="M36 20A13 13 0 1 0 36 30" fill="none" stroke="#7A5226" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M37 11l1 10-10-2" fill="none" stroke="#7A5226" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    case 'next':
      return `<svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <path d="M10 24h26M26 13l11 11-11 11" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    case 'star':
      return `<svg viewBox="0 0 40 40" width="22" height="22" aria-hidden="true">
        <path d="M20 3l5.1 10.6 11.7 1.6-8.5 8.1 2.1 11.6L20 29.3 9.6 34.9l2.1-11.6-8.5-8.1 11.7-1.6z" fill="#FFD347" stroke="#A66D08" stroke-width="2.2" stroke-linejoin="round"/>
      </svg>`;
    case 'close':
      return `<svg viewBox="0 0 40 40" width="22" height="22" aria-hidden="true">
        <path d="M11 11l18 18M29 11L11 29" stroke="#7A5226" stroke-width="4.5" stroke-linecap="round"/>
      </svg>`;
    case 'zoomOut':
      return `<svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
        <circle cx="21" cy="21" r="12" fill="#E8F6FF" stroke="#6D4C2D" stroke-width="3.4"/>
        <path d="M15 21h12M30 30l9 9" stroke="#6D4C2D" stroke-width="4.2" stroke-linecap="round"/>
      </svg>`;
    case 'zoomIn':
      return `<svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
        <circle cx="21" cy="21" r="12" fill="#FFF3C2" stroke="#6D4C2D" stroke-width="3.4"/>
        <path d="M15 21h12M21 15v12M30 30l9 9" stroke="#6D4C2D" stroke-width="4.2" stroke-linecap="round"/>
      </svg>`;
    case 'gallery':
      return `<svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
        <rect x="6" y="10" width="36" height="28" rx="6" fill="#FFE6B5" stroke="#6D4C2D" stroke-width="3.2"/>
        <path d="M11 33l8-10 7 8 5-6 6 8z" fill="#63B882" stroke="#3B6E4C" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="32" cy="18" r="3.8" fill="#FFD347" stroke="#A66E08" stroke-width="1.6"/>
      </svg>`;
    case 'camera':
      return `<svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true">
        <path d="M16 12l3-4h10l3 4h6a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5z" fill="#B5DDFB" stroke="#466886" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="24" cy="26" r="8.5" fill="#FFFFFF" stroke="#466886" stroke-width="3"/>
        <circle cx="24" cy="26" r="4.5" fill="#469AF2"/>
        <circle cx="37" cy="19" r="2" fill="#FFD347"/>
      </svg>`;
    case 'saveSlot':
      return `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
        <path d="M24 9v22M14 21l10 10 10-10" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M10 38h28" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
      </svg>`;
    case 'newCanvas':
      return `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
        <path d="M24 10v28M10 24h28" fill="none" stroke="#6D4C2D" stroke-width="5" stroke-linecap="round"/>
      </svg>`;
    case 'download':
      return `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
        <path d="M24 8v21M14 21l10 10 10-10M10 38h28" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    case 'flip':
      return `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
        <path d="M24 8v32" stroke="#7A5226" stroke-width="2.6" stroke-dasharray="4 4" stroke-linecap="round"/>
        <path d="M8 24l11-9v18z" fill="#5BA4F8" stroke="#2D5A92" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M40 24L29 15v18z" fill="#F5B727" stroke="#9E680A" stroke-width="2.2" stroke-linejoin="round"/>
      </svg>`;
    case 'catCastle':
      return `<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">
        <path d="M8 40V18h6v-5h6v5h8v-5h6v5h6v22H29V30a5 5 0 0 0-10 0v10z" fill="#A985FF" stroke="#4F328A" stroke-width="2.6" stroke-linejoin="round"/>
      </svg>`;
    case 'catTriangles':
      return `<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">
        <polygon points="24,8 42,38 6,38" fill="#F8C136" stroke="#8C5D0A" stroke-width="2.8" stroke-linejoin="round"/>
        <polygon points="24,18 33,34 15,34" fill="#FFF0A8" opacity="0.7"/>
      </svg>`;
    case 'catRube':
      return `<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">
        <path d="M7 14Q12 32 34 34" fill="none" stroke="#26C2C2" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="15" cy="14" r="6" fill="#FF6B8A" stroke="#78283B" stroke-width="2"/>
        <circle cx="36" cy="34" r="6.5" fill="#FFD347" stroke="#8F5F0A" stroke-width="2"/>
      </svg>`;
    case 'sweepMarbles':
      return `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
        <circle cx="18" cy="24" r="9" fill="#FF6B8A" stroke="#7A2A3B" stroke-width="2.2"/>
        <circle cx="31" cy="27" r="7" fill="#4FA4FF" stroke="#234B80" stroke-width="2.2"/>
        <path d="M12 12l24 24M36 12L12 36" stroke="#C84657" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
    default:
      return '';
  }
}

export function tileTrayIcon(shape, colorKey = 'ruby', rot = 0, flipX = false) {
  const c = COLORS[colorKey] || COLORS.ruby;
  const fill = c.fillSolid;
  const light = c.light;
  const deep = c.deep;
  const rim = c.rim;
  const tf = `transform:rotate(${rot}deg)${flipX ? ' scaleX(-1)' : ''}`;

  switch (shape) {
    case 'square':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="5" fill="${fill}" fill-opacity="0.82" stroke="${deep}" stroke-width="3"/>
        <rect x="11" y="11" width="34" height="34" rx="3" fill="${light}" fill-opacity="0.32" stroke="${rim}" stroke-width="2"/>
        <line x1="11" y1="11" x2="45" y2="45" stroke="${rim}" stroke-width="1.6" opacity="0.65"/>
        <line x1="45" y1="11" x2="11" y2="45" stroke="${rim}" stroke-width="1.6" opacity="0.65"/>
        <circle cx="28" cy="28" r="3" fill="${rim}" opacity="0.8"/>
      </svg>`;
    case 'pillar': {
      const horiz = rot % 180 === 90;
      if (horiz) {
        return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
          <rect x="4" y="19" width="48" height="18" rx="4" fill="${fill}" fill-opacity="0.85" stroke="${deep}" stroke-width="3"/>
          <rect x="8" y="23" width="40" height="10" rx="2" fill="${light}" fill-opacity="0.36" stroke="${rim}" stroke-width="1.8"/>
          <line x1="20" y1="21" x2="20" y2="35" stroke="${rim}" stroke-width="1.5" opacity="0.65"/>
          <line x1="36" y1="21" x2="36" y2="35" stroke="${rim}" stroke-width="1.5" opacity="0.65"/>
        </svg>`;
      }
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <rect x="19" y="4" width="18" height="48" rx="4" fill="${fill}" fill-opacity="0.85" stroke="${deep}" stroke-width="3"/>
        <rect x="23" y="8" width="10" height="40" rx="2" fill="${light}" fill-opacity="0.36" stroke="${rim}" stroke-width="1.8"/>
        <line x1="21" y1="20" x2="35" y2="20" stroke="${rim}" stroke-width="1.5" opacity="0.65"/>
        <line x1="21" y1="36" x2="35" y2="36" stroke="${rim}" stroke-width="1.5" opacity="0.65"/>
      </svg>`;
    }
    case 'spire':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" style="transform:rotate(${rot}deg)">
        <polygon points="28,4 49,51 7,51" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="28,12 42,46 14,46" fill="${light}" fill-opacity="0.32" stroke="${rim}" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="28" y1="12" x2="28" y2="46" stroke="${rim}" stroke-width="1.5" opacity="0.65"/>
      </svg>`;
    case 'buttress':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" style="${tf}">
        <polygon points="8,7 50,49 8,49" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="14,19 39,44 14,44" fill="${light}" fill-opacity="0.34" stroke="${rim}" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="14" y1="44" x2="27" y2="31" stroke="${rim}" stroke-width="1.4" opacity="0.6"/>
      </svg>`;
    case 'half_rect':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" style="transform:rotate(${rot}deg)">
        <rect x="6" y="17" width="44" height="22" rx="4" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3"/>
        <line x1="28" y1="19" x2="28" y2="37" stroke="${rim}" stroke-width="1.8" opacity="0.7"/>
      </svg>`;
    case 'equi_tri':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" style="transform:rotate(${rot}deg)">
        <polygon points="28,9 50,47 6,47" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="28,18 42,42 14,42" fill="${light}" fill-opacity="0.34" stroke="${rim}" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>`;
    case 'long_ramp':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" style="${tf}">
        <polygon points="5,18 51,42 5,42" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <line x1="12" y1="36" x2="36" y2="36" stroke="${rim}" stroke-width="1.6" opacity="0.7"/>
      </svg>`;
    case 'trapezoid':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" style="transform:rotate(${rot}deg)">
        <polygon points="15,15 41,15 51,43 5,43" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="19,21 37,21 43,38 13,38" fill="${light}" fill-opacity="0.3" stroke="${rim}" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>`;
    case 'diamond':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" style="transform:rotate(${rot}deg)">
        <polygon points="28,5 50,28 28,51 6,28" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <line x1="28" y1="9" x2="28" y2="47" stroke="${rim}" stroke-width="1.5" opacity="0.65"/>
        <line x1="10" y1="28" x2="46" y2="28" stroke="${rim}" stroke-width="1.5" opacity="0.65"/>
      </svg>`;
    case 'quarter_pipe':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" style="${tf}">
        <path d="M8 8v40h40Q20 46 8 8z" fill="${fill}" fill-opacity="0.86" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M12 15Q21 41 43 44" fill="none" stroke="${rim}" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`;
    case 'bumper':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <circle cx="28" cy="28" r="20" fill="${fill}" fill-opacity="0.86" stroke="${deep}" stroke-width="3"/>
        <circle cx="28" cy="28" r="13" fill="#FFE66D" stroke="#A66E08" stroke-width="2.4"/>
        <path d="M28 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#FFFFFF"/>
      </svg>`;
    case 'spinner':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <rect x="23" y="6" width="10" height="44" rx="5" fill="${fill}" stroke="${deep}" stroke-width="2.4"/>
        <rect x="6" y="23" width="44" height="10" rx="5" fill="${fill}" stroke="${deep}" stroke-width="2.4"/>
        <circle cx="28" cy="28" r="7" fill="#FFE66D" stroke="#9E680A" stroke-width="2.4"/>
      </svg>`;
    case 'chime_bell':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <line x1="8" y1="10" x2="48" y2="10" stroke="${deep}" stroke-width="5" stroke-linecap="round"/>
        <line x1="28" y1="10" x2="28" y2="18" stroke="#9E680A" stroke-width="2.6"/>
        <path d="M18 32a10 10 0 0 1 20 0l4 9H14l4-9z" fill="${fill}" stroke="${deep}" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="28" cy="43" r="3.8" fill="#FFE66D" stroke="#9E680A" stroke-width="1.8"/>
      </svg>`;
    case 'gothic_arch':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <path d="M6 6h44v44H6z M28 13C19 20 17 29 17 44h22c0-15-2-24-11-31z" fill="${fill}" fill-opacity="0.86" fill-rule="evenodd" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M28 14C20 20 18 29 18 43h20c0-14-2-23-10-29z" fill="#EBF6FF" fill-opacity="0.55" stroke="${rim}" stroke-width="2" stroke-linejoin="round"/>
        <line x1="28" y1="16" x2="28" y2="43" stroke="${deep}" stroke-width="1.8" opacity="0.6"/>
      </svg>`;
    case 'rose_window':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="5" fill="#9B56E8" fill-opacity="0.8" stroke="#532590" stroke-width="3"/>
        <circle cx="28" cy="28" r="18" fill="#FFF7DE" stroke="#532590" stroke-width="2.4"/>
        <path d="M28 10L34 28L28 46L22 28Z" fill="#FF6B8A" stroke="#532590" stroke-width="1"/>
        <path d="M10 28L28 22L46 28L28 34Z" fill="#3FA2F6" stroke="#532590" stroke-width="1"/>
        <path d="M15 15L33 23L41 41L23 33Z" fill="#3ED184" stroke="#532590" stroke-width="1"/>
        <path d="M41 15L33 33L15 41L23 23Z" fill="#F8C63A" stroke="#532590" stroke-width="1"/>
        <circle cx="28" cy="28" r="5" fill="#FFE66D" stroke="#532590" stroke-width="1.6"/>
      </svg>`;
    case 'battlement':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <path d="M6 10h10v10h7V10h10v10h7V10h10v40H6z" fill="${fill}" fill-opacity="0.86" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="12" y="25" width="32" height="19" rx="2" fill="${light}" fill-opacity="0.3" stroke="${rim}" stroke-width="1.8"/>
      </svg>`;
    case 'doorway':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <path d="M6 6h44v44H39V32a11 11 0 0 0-22 0v18H6z" fill="${fill}" fill-opacity="0.86" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M17 50V32a11 11 0 0 1 22 0v18" fill="none" stroke="${rim}" stroke-width="2.2"/>
        <circle cx="11" cy="14" r="2" fill="${rim}"/>
        <circle cx="45" cy="14" r="2" fill="${rim}"/>
      </svg>`;
    case 'big_square':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <rect x="4" y="4" width="48" height="48" rx="5" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3"/>
        <line x1="28" y1="6" x2="28" y2="50" stroke="${rim}" stroke-width="2" opacity="0.72"/>
        <line x1="6" y1="28" x2="50" y2="28" stroke="${rim}" stroke-width="2" opacity="0.72"/>
        <line x1="8" y1="8" x2="28" y2="28" stroke="${rim}" stroke-width="1.3" opacity="0.5"/>
        <line x1="28" y1="8" x2="48" y2="28" stroke="${rim}" stroke-width="1.3" opacity="0.5"/>
        <line x1="8" y1="48" x2="28" y2="28" stroke="${rim}" stroke-width="1.3" opacity="0.5"/>
        <line x1="48" y1="48" x2="28" y2="28" stroke="${rim}" stroke-width="1.3" opacity="0.5"/>
      </svg>`;
    case 'bridge_arch':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <path d="M4 15h48v28h-9V37a15 15 0 0 0-30 0v6H4z" fill="${fill}" fill-opacity="0.86" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M13 43v-6a15 15 0 0 1 30 0v6" fill="none" stroke="${rim}" stroke-width="2"/>
        <line x1="4" y1="20" x2="52" y2="20" stroke="${rim}" stroke-width="1.6" opacity="0.65"/>
      </svg>`;
    case 'dome':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <path d="M5 42Q5 16 28 16T51 42z" fill="${fill}" fill-opacity="0.85" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M28 16v26M16 42Q19 20 28 16M40 42Q37 20 28 16" fill="none" stroke="${rim}" stroke-width="1.8" opacity="0.72"/>
        <circle cx="28" cy="12" r="3.5" fill="#FFD347" stroke="#A66E08" stroke-width="1.6"/>
      </svg>`;
    case 'flag_spire':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <polygon points="24,14 44,50 6,50" fill="${fill}" fill-opacity="0.86" stroke="${deep}" stroke-width="3" stroke-linejoin="round"/>
        <line x1="24" y1="4" x2="24" y2="15" stroke="#8C6238" stroke-width="3" stroke-linecap="round"/>
        <polygon points="24,4 45,9 24,15" fill="#FFD347" stroke="#9E680A" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="24" y1="22" x2="24" y2="48" stroke="${rim}" stroke-width="1.5" opacity="0.65"/>
      </svg>`;
    case 'star_window':
      return `<svg viewBox="0 0 56 56" width="44" height="44" aria-hidden="true">
        <rect x="6" y="6" width="44" height="44" rx="5" fill="${fill}" fill-opacity="0.84" stroke="${deep}" stroke-width="3"/>
        <path d="M28 10l4.6 11.4L44 26l-11.4 4.6L28 42l-4.6-11.4L12 26l11.4-4.6z" fill="#FFE66D" stroke="#7A4C06" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="28" cy="26" r="4" fill="#FFFFFF" opacity="0.85"/>
      </svg>`;
    default:
      return '';
  }
}

export function puzzleMiniPreview(puzzle) {
  if (puzzle.type === 'blueprint' && puzzle.slots) {
    let minX = 24;
    let maxX = 0;
    let maxY = 0;
    for (const s of puzzle.slots) {
      const sz = getTileSize(s.shape, s.rot || 0);
      minX = Math.min(minX, s.gx);
      maxX = Math.max(maxX, s.gx + sz.w);
      maxY = Math.max(maxY, s.gy + sz.h);
    }
    const pad = 1.2;
    const vw = maxX - minX + pad * 2;
    const vh = maxY + pad * 2;
    const paths = puzzle.slots
      .map((s) => {
        const col = COLORS[s.tint || 'sapphire']?.fillSolid || '#5BA4F8';
        const sz = getTileSize(s.shape, s.rot || 0);
        const x = s.gx - minX + pad;
        const y = maxY + pad - (s.gy + sz.h);
        if (s.shape === 'spire') {
          return `<polygon points="${x + sz.w / 2},${y} ${x + sz.w},${y + sz.h} ${x},${y + sz.h}" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
        }
        if (s.shape === 'buttress') {
          const pts =
            s.rot === 270
              ? `${x},${y + sz.h} ${x + sz.w},${y + sz.h} ${x + sz.w},${y}`
              : `${x},${y + sz.h} ${x + sz.w},${y + sz.h} ${x},${y}`;
          return `<polygon points="${pts}" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
        }
        if (s.shape === 'battlement') {
          return `<path d="M${x},${y} h0.55 v0.55 h0.25 v-0.55 h0.4 v0.55 h0.25 v-0.55 h0.55 v${sz.h} h-${sz.w} z" fill="${col}" stroke="#4E3B2B" stroke-width="0.2"/>`;
        }
        if (s.shape === 'rose_window') {
          return `<rect x="${x}" y="${y}" width="${sz.w}" height="${sz.h}" rx="0.2" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>
                  <circle cx="${x + 1}" cy="${y + 1}" r="0.72" fill="#FFE66D" stroke="#4E3B2B" stroke-width="0.16"/>`;
        }
        if (s.shape === 'doorway') {
          return `<path d="M${x},${y} h${sz.w} v${sz.h} h-0.55 v-0.85 a0.45,0.45 0 0 0 -0.9,0 v0.85 h-0.55 z" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
        }
        return `<rect x="${x}" y="${y}" width="${sz.w}" height="${sz.h}" rx="0.16" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
      })
      .join('');
    return `<svg viewBox="0 0 ${vw} ${vh}" width="92" height="68" aria-hidden="true">${paths}</svg>`;
  }

  if (puzzle.type === 'rain') {
    return `<svg viewBox="0 0 88 64" width="88" height="64" aria-hidden="true">
      <path d="M20 26h44a9 9 0 0 0 0-18 12 12 0 0 0-24-2A9 9 0 0 0 20 26z" fill="#BCE4FF" stroke="#436E96" stroke-width="2.5"/>
      <path d="M25 32l-3 9M42 32l-3 9M58 32l-3 9" stroke="#2B84F0" stroke-width="3" stroke-linecap="round"/>
      <path d="M18 48l26-10 26 10" fill="none" stroke="#F5B727" stroke-width="5" stroke-linecap="round"/>
      <circle cx="33" cy="54" r="5" fill="#5BA4F8"/>
      <circle cx="55" cy="54" r="5" fill="#F8A8BC"/>
    </svg>`;
  }
  if (puzzle.type === 'sunbeam') {
    const tc = COLORS[puzzle.targetColor]?.fillSolid || '#28B86B';
    return `<svg viewBox="0 0 88 64" width="88" height="64" aria-hidden="true">
      <circle cx="16" cy="14" r="9" fill="#FFD94D" stroke="#B87A0B" stroke-width="2"/>
      <line x1="22" y1="20" x2="68" y2="52" stroke="${tc}" stroke-width="7" stroke-linecap="round" opacity="0.75"/>
      <circle cx="70" cy="52" r="8" fill="${tc}" stroke="#2F593A" stroke-width="2.2"/>
      <circle cx="70" cy="52" r="3" fill="#FFE88A"/>
    </svg>`;
  }
  if (puzzle.type === 'bridge') {
    return `<svg viewBox="0 0 88 64" width="88" height="64" aria-hidden="true">
      <path d="M14 54Q30 44 44 54T74 54" fill="none" stroke="#36A2F5" stroke-width="8" stroke-linecap="round"/>
      <rect x="14" y="34" width="60" height="8" rx="3" fill="#F5B727" stroke="#9E680A" stroke-width="2.2"/>
      <rect x="14" y="38" width="12" height="16" rx="2" fill="#2B84F0" stroke="#1950A4" stroke-width="2"/>
      <rect x="62" y="38" width="12" height="16" rx="2" fill="#2B84F0" stroke="#1950A4" stroke-width="2"/>
    </svg>`;
  }
  if (puzzle.type === 'marble') {
    const goal = puzzle.goals.includes('basket')
      ? '<path d="M56 42h22l-4 15H60z" fill="#E0A458" stroke="#8A5A22" stroke-width="2.2" stroke-linejoin="round"/>'
      : '<path d="M59 45a8 8 0 0 1 16 0l3 9H56l3-9z" fill="#FFD347" stroke="#9E680A" stroke-width="2.2"/><circle cx="67" cy="57" r="3" fill="#9E680A"/>';
    const bell =
      puzzle.goals.length > 1
        ? '<path d="M59 15a6 6 0 0 1 12 0l2 7H57l2-7z" fill="#FFD347" stroke="#9E680A" stroke-width="2"/><circle cx="65" cy="25" r="2.4" fill="#9E680A"/>'
        : '';
    return `<svg viewBox="0 0 88 64" width="88" height="64" aria-hidden="true">
      <path d="M12 26v30h38z" fill="#28B86B" stroke="#137A43" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="24" cy="18" r="8" fill="#FF5C8A" stroke="#A51E44" stroke-width="2"/>
      <circle cx="21" cy="15" r="2.2" fill="#FFFFFF"/>
      ${bell}${goal}
    </svg>`;
  }
  if (puzzle.type === 'bell') {
    return `<svg viewBox="0 0 88 64" width="88" height="64" aria-hidden="true">
      <path d="M44 8v5M32 28a12 12 0 0 1 24 0l4 9H28l4-9z" fill="#FFD347" stroke="#9E680A" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="44" cy="40" r="4" fill="#9E680A"/>
      <rect x="35" y="45" width="18" height="14" rx="2" fill="#9B56E8" stroke="#532590" stroke-width="2.2"/>
    </svg>`;
  }
  return uiIcon('puzzle');
}

export function renderBuildPreviewSvg(tiles = []) {
  if (!tiles || tiles.length === 0) {
    return `<svg viewBox="0 0 92 68" width="92" height="68" aria-hidden="true">
      <line x1="12" y1="54" x2="80" y2="54" stroke="#B6C98E" stroke-width="4" stroke-linecap="round"/>
    </svg>`;
  }
  let minX = 999;
  let maxX = -999;
  let maxY = 0;
  for (const s of tiles) {
    const sz = getTileSize(s.shape, s.rot || 0);
    minX = Math.min(minX, s.gx);
    maxX = Math.max(maxX, s.gx + sz.w);
    maxY = Math.max(maxY, s.gy + sz.h);
  }
  const pad = 1.4;
  const vw = Math.max(8, maxX - minX + pad * 2);
  const vh = Math.max(6, maxY + pad * 2);
  const paths = tiles
    .map((s) => {
      const col = COLORS[s.color || s.tint || 'sapphire']?.fillSolid || '#5BA4F8';
      const sz = getTileSize(s.shape, s.rot || 0);
      const x = s.gx - minX + pad;
      const y = maxY + pad - (s.gy + sz.h);
      if (s.shape === 'spire' || s.shape === 'flag_spire') {
        const flag =
          s.shape === 'flag_spire'
            ? `<line x1="${x + sz.w / 2}" y1="${y}" x2="${x + sz.w / 2}" y2="${y - 0.9}" stroke="#7A5226" stroke-width="0.22"/><polygon points="${x + sz.w / 2},${y - 0.9} ${x + sz.w / 2 + 1.1},${y - 0.55} ${x + sz.w / 2},${y - 0.2}" fill="#FFD347"/>`
            : '';
        return `${flag}<polygon points="${x + sz.w / 2},${y} ${x + sz.w},${y + sz.h} ${x},${y + sz.h}" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
      }
      if (s.shape === 'dome') {
        return `<path d="M${x},${y + sz.h} Q${x},${y} ${x + sz.w / 2},${y} T${x + sz.w},${y + sz.h} z" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
      }
      if (s.shape === 'battlement') {
        return `<path d="M${x},${y} h0.55 v0.55 h0.25 v-0.55 h0.4 v0.55 h0.25 v-0.55 h0.55 v${sz.h} h-${sz.w} z" fill="${col}" stroke="#4E3B2B" stroke-width="0.2"/>`;
      }
      if (s.shape === 'rose_window') {
        return `<rect x="${x}" y="${y}" width="${sz.w}" height="${sz.h}" rx="0.2" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>
                <circle cx="${x + 1}" cy="${y + 1}" r="0.72" fill="#FFE66D" stroke="#4E3B2B" stroke-width="0.16"/>`;
      }
      if (s.shape === 'star_window') {
        return `<rect x="${x}" y="${y}" width="${sz.w}" height="${sz.h}" rx="0.2" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>
                <polygon points="${x + 1},${y + 0.25} ${x + 1.25},${y + 0.75} ${x + 1.75},${y + 1} ${x + 1.25},${y + 1.25} ${x + 1},${y + 1.75} ${x + 0.75},${y + 1.25} ${x + 0.25},${y + 1} ${x + 0.75},${y + 0.75}" fill="#FFE66D"/>`;
      }
      if (s.shape === 'doorway') {
        return `<path d="M${x},${y} h${sz.w} v${sz.h} h-0.55 v-0.85 a0.45,0.45 0 0 0 -0.9,0 v0.85 h-0.55 z" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
      }
      if (s.shape === 'bridge_arch') {
        return `<path d="M${x},${y} h${sz.w} v${sz.h} h-0.7 v-0.5 a1.3,1.1 0 0 0 -2.6,0 v0.5 h-0.7 z" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
      }
      if (s.shape === 'bumper') {
        return `<circle cx="${x + sz.w / 2}" cy="${y + sz.h / 2}" r="0.85" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/><circle cx="${x + sz.w / 2}" cy="${y + sz.h / 2}" r="0.4" fill="#FFE66D"/>`;
      }
      if (s.shape === 'spinner') {
        return `<rect x="${x + 0.8}" y="${y + 0.15}" width="0.4" height="1.7" rx="0.2" fill="${col}" stroke="#4E3B2B" stroke-width="0.14"/><rect x="${x + 0.15}" y="${y + 0.8}" width="1.7" height="0.4" rx="0.2" fill="${col}" stroke="#4E3B2B" stroke-width="0.14"/><circle cx="${x + 1}" cy="${y + 1}" r="0.32" fill="#FFE66D"/>`;
      }
      if (s.shape === 'chime_bell') {
        return `<line x1="${x}" y1="${y}" x2="${x + 2}" y2="${y}" stroke="#4E3B2B" stroke-width="0.28"/><path d="M${x + 0.45},${y + 1.45} Q${x + 1},${y + 0.3} ${x + 1.55},${y + 1.45} z" fill="${col}" stroke="#4E3B2B" stroke-width="0.18"/>`;
      }
      if (s.shape === 'equi_tri' || s.shape === 'long_ramp' || s.shape === 'trapezoid' || s.shape === 'diamond' || s.shape === 'quarter_pipe' || s.shape === 'buttress' || (s.shape === 'spire' && (s.rot || 0) % 90 !== 0)) {
        const poly = getTilePolygon(s).map((p) => `${p.x - minX + pad},${maxY + pad - p.y}`).join(' ');
        return `<polygon points="${poly}" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
      }
      return `<rect x="${x}" y="${y}" width="${sz.w}" height="${sz.h}" rx="0.16" fill="${col}" stroke="#4E3B2B" stroke-width="0.22"/>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${vw} ${vh}" width="112" height="76" aria-hidden="true">${paths}</svg>`;
}
