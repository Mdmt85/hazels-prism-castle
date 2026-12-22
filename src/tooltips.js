// Name bubbles for the picture-only buttons.
// Mouse: rest on a button. Touch: press and hold. Keyboard: tab to it.
// Text comes from data-tip, or aria-label when there is no friendlier name.

const TARGETS =
  'button[data-tip], button[aria-label], a[aria-label], .gallery-slot[role="button"]';
const HOVER_DELAY = 300;
const HOLD_DELAY = 450;
const HOLD_SLOP = 10;
const EDGE = 8;
const GAP = 10;

export function initTooltips(root) {
  const bubble = document.createElement('div');
  bubble.className = 'tooltip';
  // Buttons already announce their aria-label, so do not read the name twice
  bubble.setAttribute('aria-hidden', 'true');
  root.appendChild(bubble);

  let hovered = null;
  let timer = 0;
  let hold = null;
  // Name just clicked: stays quiet until the mouse leaves. Compared by text
  // because the tray rebuilds its buttons on every click.
  let quietText = null;

  const textOf = (el) => el.dataset.tip || el.getAttribute('aria-label') || '';
  const targetOf = (node) => (node instanceof Element ? node.closest(TARGETS) : null);

  function hide() {
    clearTimeout(timer);
    bubble.classList.remove('show');
  }

  function show(el) {
    if (!el.isConnected) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    bubble.textContent = textOf(el);
    const w = bubble.offsetWidth;
    const h = bubble.offsetHeight;
    const mid = r.left + r.width / 2;
    // Vertical menus: sit beside the item so the next one stays visible
    const beside = Boolean(el.closest('.popover'));
    bubble.classList.toggle('beside', beside);
    if (beside) {
      bubble.style.left = `${Math.max(EDGE, r.left - w - GAP - 8)}px`;
      bubble.style.top = `${r.top + (r.height - h) / 2}px`;
      bubble.classList.add('show');
      return;
    }
    const left = Math.max(EDGE, Math.min(window.innerWidth - w - EDGE, mid - w / 2));
    const below = Boolean(el.closest('.hud-bar')) || r.top - h - GAP < EDGE;
    bubble.classList.toggle('below', below);
    bubble.style.left = `${left}px`;
    bubble.style.top = `${below ? r.bottom + GAP : r.top - h - GAP}px`;
    bubble.style.setProperty('--arrow-x', `${mid - left}px`);
    bubble.classList.add('show');
  }

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') {
        const moved = hold?.id === e.pointerId
          && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > HOLD_SLOP;
        if (moved) {
          hold = null;
          hide();
        }
        return;
      }
      if (e.buttons) {
        hovered = null;
        hide();
        return;
      }
      const el = targetOf(e.target);
      if (el === hovered) return;
      const wasShowing = bubble.classList.contains('show');
      hovered = el;
      hide();
      if (!el) {
        quietText = null;
        return;
      }
      if (textOf(el) === quietText) return;
      quietText = null;
      // Sliding along a row: swap names right away
      timer = setTimeout(() => show(el), wasShowing ? 0 : HOVER_DELAY);
    },
    true,
  );

  document.addEventListener(
    'pointerdown',
    (e) => {
      hide();
      const el = targetOf(e.target);
      if (e.pointerType !== 'touch') {
        quietText = el ? textOf(el) : null;
        return;
      }
      hold = el ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
      if (el) timer = setTimeout(() => show(el), HOLD_DELAY);
    },
    true,
  );

  const endHold = (e) => {
    if (hold?.id !== e.pointerId) return;
    hold = null;
    hide();
  };
  document.addEventListener('pointerup', endHold, true);
  document.addEventListener('pointercancel', endHold, true);

  document.documentElement.addEventListener('pointerleave', () => {
    hovered = null;
    quietText = null;
    hide();
  });
  document.addEventListener('focusin', (e) => {
    const el = targetOf(e.target);
    if (el?.matches(':focus-visible')) show(el);
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('scroll', hide, true);
  window.addEventListener('resize', hide);
  window.addEventListener('blur', hide);
}
