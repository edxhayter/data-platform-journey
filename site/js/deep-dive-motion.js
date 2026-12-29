// Deep-dive motion: the panel grows out of the capability the reader clicked and
// shrinks back into it on close. Only a stand-in surface (the "ghost") moves; the
// real panel and the graph take their final places at once, so nothing reflows
// while the motion runs. With reduced motion asked for, the panel fades instead.

const REDUCED_QUERY = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : null;
export const reducedMotion = () => Boolean(REDUCED_QUERY?.matches);

// Quick and calm: a long deceleration, no overshoot. Closing is a little faster.
export const OPEN_MS = 340;
const CLOSE_MS = 260;
export const FADE_MS = 160;
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.4, 0, 0.2, 1)';
// In flight the surface carries a soft shadow, so it keeps an edge over the white
// canvas; it has none on the tile and the panel's own shadow at the panel.
const FLIGHT_SHADOW = '0 8px 28px rgba(38, 43, 58, 0.16)';
const PANEL_SHADOW = '0 1px 2px rgba(38, 43, 58, 0.05), 0 6px 24px rgba(38, 43, 58, 0.06)';

let ghost = null;
let running = [];

function stopAll() {
  running.forEach((a) => a.cancel());
  running = [];
}

// The ghost sits just under the panel, so the panel's content fades in over it.
function ghostEl(panel) {
  if (!ghost) {
    ghost = document.createElement('div');
    ghost.className = 'dd-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    document.body.append(ghost);
  }
  const z = Number.parseInt(getComputedStyle(panel).zIndex, 10);
  ghost.style.zIndex = String((Number.isFinite(z) ? z : 3) - 1);
  return ghost;
}

// The ghost is placed at its end rect and transformed back to its start rect, so
// only transform (and a little opacity) animate.
function transformFrom(from, to) {
  const sx = Math.max(from.width, 1) / Math.max(to.width, 1);
  const sy = Math.max(from.height, 1) / Math.max(to.height, 1);
  return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy})`;
}

function place(el, r) {
  Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
}

// The ghost's rect as it is drawn now, so an interrupted motion picks up from there.
function currentGhostRect() {
  return ghost && ghost.isConnected && ghost.style.display !== 'none' ? ghost.getBoundingClientRect() : null;
}

function hideGhost() {
  if (ghost) ghost.style.display = 'none';
}

/** Grow the panel out of `origin` (a rect on screen, or null). Resolves when it has landed. */
export function animateOpen(panel, origin) {
  const from = currentGhostRect() ?? origin;
  stopAll();
  if (reducedMotion() || !from) {
    hideGhost();
    const fade = panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'linear' });
    running.push(fade);
    return fade.finished.then(() => {}, () => {});
  }
  const to = panel.getBoundingClientRect();
  const g = ghostEl(panel);
  place(g, to);
  g.style.display = 'block';
  // The surface lifts off the tile (a 34 ms fade in, so the tile is never blanked)
  // and grows into the panel.
  const grow = g.animate(
    [
      { transform: transformFrom(from, to), opacity: 0, boxShadow: 'none' },
      { opacity: 1, offset: 0.1 },
      { boxShadow: FLIGHT_SHADOW, offset: 0.5 },
      { transform: 'none', opacity: 1, boxShadow: PANEL_SHADOW },
    ],
    { duration: OPEN_MS, easing: EASE },
  );
  // The panel's own content arrives as the surface settles, with no empty card between.
  const reveal = panel.animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.85 }, { opacity: 1 }],
    { duration: OPEN_MS, easing: 'linear' },
  );
  running.push(grow, reveal);
  return grow.finished.then(hideGhost, () => {});
}

/**
 * Shrink from the panel's last rect into `target` (the tile's rect, or the graph's
 * when the tile is gone). The panel itself is already hidden. Resolves when the
 * surface has gone.
 */
export function animateClose(panel, panelRect, target, fallback) {
  const from = currentGhostRect() ?? panelRect;
  stopAll();
  if (!from) return Promise.resolve();
  const g = ghostEl(panel);
  if (reducedMotion()) {
    place(g, from);
    g.style.display = 'block';
    const fade = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: 'linear' });
    running.push(fade);
    return fade.finished.then(hideGhost, () => {});
  }
  const into = target ?? fallback;
  if (!into) { hideGhost(); return Promise.resolve(); }
  // Towards the graph: end as a smaller rect at its middle, fading out.
  const end = target ? into : {
    left: into.left + into.width * 0.35, top: into.top + into.height * 0.35, width: into.width * 0.3, height: into.height * 0.3,
  };
  place(g, end);
  g.style.display = 'block';
  // Into a tile, the surface fades over the last stretch so the tile shows through;
  // towards the graph, it fades all the way.
  const shrink = g.animate(
    [
      // It starts as the panel did, shadow included: on a large screen the graph grows
      // back under it at once, and a flat white surface would vanish into the canvas.
      { transform: transformFrom(from, end), opacity: 1, boxShadow: PANEL_SHADOW },
      { boxShadow: FLIGHT_SHADOW, offset: 0.4 },
      { opacity: target ? 1 : 0.6, offset: 0.7 },
      { transform: 'none', opacity: 0, boxShadow: 'none' },
    ],
    { duration: CLOSE_MS, easing: EASE_IN_OUT },
  );
  running.push(shrink);
  return shrink.finished.then(hideGhost, () => {});
}
