// "How to use this guide": a short tour in a dialog, and the "About and sources" dialog.
// The tour opens on the first visit, and from "How to use" in the footer. Each step
// loops a few frames captured from the site (scripts in the browser checks make them).

import { closeIcon } from './icons.js';

const SEEN_KEY = 'dataPlatformJourney.tourSeen';
const FRAME_MS = 1400;

const STEPS = [
  {
    title: 'Answer a question',
    caption: 'Choose your answers and press Next. The diagram adds the capabilities they need.',
    frames: ['answer-1', 'answer-2', 'answer-3'],
  },
  {
    title: 'Compare the platforms',
    caption: 'Click a capability to see how Snowflake and Databricks each provide it.',
    frames: ['compare-1', 'compare-2'],
  },
  {
    title: 'Change an answer or zoom out',
    caption: 'Click a question to change your answer. Zoom to fit shows every stage at once.',
    frames: ['explore-1', 'explore-2', 'explore-3', 'explore-4'],
  },
];

const frameSrc = (name) => `assets/tour/${name}.webp`;

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') node.className = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children) if (c != null) node.append(c);
  return node;
}

// Some browsers block storage in a third-party iframe: then the tour shows once per load.
const storage = {
  seen() {
    try { return localStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
  },
  markSeen() {
    try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* blocked: nothing to remember */ }
  },
};

export function mountDialogs({ tourDialog, aboutDialog, openTour, openAbout, returnFocus }) {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let step = 0;
  let frame = 0;
  let timer = null;

  // About and sources
  aboutDialog.querySelector('.dialog-close').addEventListener('click', () => aboutDialog.close());
  openAbout.addEventListener('click', () => aboutDialog.showModal());

  // Tour
  const counter = el('p', { class: 'tour-count' });
  const heading = el('h2', { id: 'tour-title' });
  const close = el('button', { type: 'button', class: 'dialog-close', 'aria-label': 'Close tour' }, closeIcon());
  const stage = el('div', { class: 'tour-stage' });
  const images = STEPS.map((s) => s.frames.map((name) => el('img', { src: frameSrc(name), alt: '', class: 'tour-frame', loading: 'lazy', decoding: 'async' })));
  const caption = el('p', { class: 'tour-caption', id: 'tour-caption' });
  const marks = el('span', { class: 'tour-marks', 'aria-hidden': 'true' }, ...STEPS.map(() => el('i')));
  const skip = el('button', { type: 'button', class: 'link-button tour-skip' }, 'Skip tour');
  const back = el('button', { type: 'button', class: 'button button-secondary tour-back' }, 'Back');
  const next = el('button', { type: 'button', class: 'button tour-next' }, 'Next');

  tourDialog.setAttribute('aria-describedby', 'tour-caption');
  tourDialog.append(
    el('div', { class: 'dialog-head' }, el('div', {}, counter, heading), close),
    el('div', { class: 'dialog-body' }, stage, caption,
      el('div', { class: 'tour-actions' }, marks, skip, back, next)),
  );

  function showFrame() {
    const frames = images[step];
    stage.replaceChildren(frames[frame]);
  }

  function stopLoop() {
    clearInterval(timer);
    timer = null;
  }

  function render() {
    stopLoop();
    const s = STEPS[step];
    counter.textContent = `Step ${step + 1} of ${STEPS.length}`;
    heading.textContent = s.title;
    caption.textContent = s.caption;
    [...marks.children].forEach((m, i) => { m.className = i === step ? 'now' : i < step ? 'done' : ''; });
    back.hidden = step === 0;
    next.textContent = step === STEPS.length - 1 ? 'Start' : 'Next';
    // With reduced motion, show where the step ends and don't loop.
    frame = reducedMotion ? s.frames.length - 1 : 0;
    showFrame();
    if (!reducedMotion && s.frames.length > 1) {
      timer = setInterval(() => {
        frame = (frame + 1) % s.frames.length;
        showFrame();
      }, FRAME_MS);
    }
  }

  function open() {
    step = 0;
    render();
    tourDialog.showModal();
    next.focus();
  }

  function finish() {
    tourDialog.close();
  }

  tourDialog.addEventListener('close', () => {
    stopLoop();
    storage.markSeen();
    returnFocus?.();
  });
  close.addEventListener('click', finish);
  skip.addEventListener('click', finish);
  back.addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
  next.addEventListener('click', () => {
    if (step === STEPS.length - 1) return finish();
    step += 1;
    render();
  });
  openTour.addEventListener('click', open);

  if (!storage.seen()) open();
  return { openTour: open };
}
