// Entry point. Wires the content, the journey state and the views together.
import { loadContent } from './content.js';
import { createStore } from './state.js';
import { mountQuestionPanel } from './question-panel.js';
import { mountGraphView } from './graph-view.js';
import { mountDeepDive } from './deep-dive.js';
import { mountJourneyList, mountViewSwitch } from './journey-list.js';
import { decodeJourney, encodeJourney, journeyFromHash } from './engine.js';
import { mountDialogs } from './tour.js';

/** True when the page is shown inside a frame (including a cross-origin one). */
function inFrame() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/** Shows "Open in new tab" inside a frame, with the current journey in its link. */
function mountFullScreenLink(link, store) {
  if (!link || !inFrame()) return;
  const update = () => {
    const url = new URL(window.location.href);
    const text = encodeJourney(store.get().journey);
    url.hash = text ? `j=${text}` : '';
    link.href = url.href;
  };
  update();
  // Rebuild on press too, so the link is never a step behind.
  link.addEventListener('pointerdown', update);
  link.addEventListener('focus', update);
  store.subscribe((state, prev) => { if (state.journey !== prev.journey) update(); });
  link.hidden = false;
}

/**
 * In a mid-width blog iframe the footer's links move up into the title bar, so the
 * footer keeps to one line and the diagram keeps its height.
 */
function mountFootLinks() {
  const links = document.querySelector('.foot-links');
  const foot = links?.parentElement;
  const tools = document.querySelector('.mast-tools');
  if (!links || !tools || !inFrame()) return;
  const mq = window.matchMedia('(min-width: 701px) and (max-width: 900px)');
  const place = () => {
    if (mq.matches) tools.insertBefore(links, tools.querySelector('.view-switch'));
    else foot.append(links);
  };
  mq.addEventListener('change', place);
  place();
}

// Readers see what happened and what to do; the cause goes to the console.
const LOAD_FAILED = 'The questions didn\u2019t load.';
const RELOAD = 'Refresh the page to try again.';

function showError(message, detail) {
  const app = document.querySelector('.app');
  app.replaceChildren();
  const box = document.createElement('div');
  box.className = 'error-message';
  box.setAttribute('role', 'alert');
  const title = document.createElement('strong');
  title.textContent = message;
  box.append(title);
  if (detail) {
    const p = document.createElement('p');
    p.textContent = detail;
    box.append(p);
  }
  app.append(box);
}

async function main() {
  if (typeof window.cytoscape !== 'function') {
    console.error('The graph library could not be loaded: check that vendor/cytoscape.min.js is present.');
    showError(LOAD_FAILED, RELOAD);
    return;
  }

  let content;
  try {
    content = await loadContent();
  } catch (err) {
    console.error('The content could not be loaded:', err);
    showError(LOAD_FAILED, RELOAD);
    return;
  }

  // The graph measures its labels in the brand font, so wait for it before the first
  // layout. Never wait more than 1.5 s: after that, draw anyway and lay out again
  // when the font arrives (design Decision 2).
  const fontReady = document.fonts?.load('400 14px Lexend') ?? Promise.resolve();
  const fontInTime = await Promise.race([
    fontReady.then(() => true, () => true),
    new Promise((resolve) => { setTimeout(() => resolve(false), 1500); }),
  ]);

  // A journey carried in the address ("#j=...", from "Open in new tab").
  const carried = journeyFromHash(window.location.hash);
  const store = createStore(content, carried === null ? {} : { journey: decodeJourney(content, carried) });
  mountQuestionPanel(document.getElementById('question-panel'), store);
  const graph = mountGraphView(document.getElementById('graph'), store, {
    fitButton: document.getElementById('fit-button'),
    zoomIn: document.getElementById('zoom-in'),
    zoomOut: document.getElementById('zoom-out'),
    zoomLevel: document.getElementById('zoom-level'),
  });
  if (!fontInTime) fontReady.then(() => graph.show(), () => {});
  const listPanel = document.getElementById('panel-list');
  const diagramPanel = document.getElementById('panel-diagram');
  // Where the deep dive grows from: the tile in the diagram, or the item in the list.
  const onScreen = (r) => r.width > 0 && r.top >= 0 && r.left >= 0
    && r.bottom <= window.innerHeight && r.right <= window.innerWidth;
  mountDeepDive(document.getElementById('deep-dive'), store, {
    originRect(id) {
      if (!listPanel.hidden) {
        const item = listPanel.querySelector(`[data-capability-id="${CSS.escape(id)}"]`);
        const r = item?.getBoundingClientRect();
        return r && onScreen(r) ? r : null;
      }
      return graph.capabilityRect(id);
    },
    // No tile to use: the view itself, kept to the part inside the window.
    fallbackRect() {
      const r = (listPanel.hidden ? diagramPanel : listPanel).getBoundingClientRect();
      const top = Math.max(r.top, 0);
      const bottom = Math.min(r.bottom, window.innerHeight);
      return bottom > top ? { left: r.left, top, width: r.width, height: bottom - top } : null;
    },
    settle: () => graph.settle(),
    reflow: () => graph.settle(false),
    layoutRoot: document.querySelector('.app'),
    questionPanel: document.getElementById('question-panel'),
    canFold: () => listPanel.hidden,
    onLanded: (id) => graph.revealCapability(id),
    onClosed: () => (listPanel.hidden ? graph.unfocus() : null),
    makeRoom: (id, bottom) => (listPanel.hidden ? graph.focusOn(id, bottom) : Promise.resolve(false)),
    returnFocus: () => (listPanel.hidden ? document.getElementById('graph') : listPanel).focus({ preventScroll: true }),
    // What the open panel lies over, made inert so Tab and a screen reader can't reach it.
    coveredParts() {
      const $ = (sel) => document.querySelector(sel);
      if (window.matchMedia('(max-width: 700px)').matches) {
        return [$('.mast'), $('.intro'), $('#question-panel'), $('.view-area'), $('.foot')];
      }
      if (window.matchMedia('(min-width: 1000px) and (min-height: 721px)').matches) {
        return listPanel.hidden ? [] : [$('.view-area')];
      }
      return [$('#question-panel'), $('.view-area')];
    },
  });
  mountJourneyList(document.getElementById('panel-list'), store);
  const views = mountViewSwitch({
    tabs: { diagram: document.getElementById('tab-diagram'), list: document.getElementById('tab-list') },
    panels: { diagram: document.getElementById('panel-diagram'), list: document.getElementById('panel-list') },
    onShow: (name) => {
      document.documentElement.classList.toggle('view-list', name === 'list');
      if (name !== 'diagram') return;
      graph.show();
      // On a phone the diagram sits below the questions: bring it into view.
      if (window.matchMedia('(max-width: 700px)').matches) {
        diagramPanel.closest('.view-area').scrollIntoView({ block: 'start' });
      }
    },
  });

  // The intro line is for a first visit: once a question is answered it gives its
  // height back to the diagram. Start over brings it back.
  const markStarted = () => document.documentElement.classList.toggle('started', store.get().journey.steps.length > 0);
  markStarted();
  store.subscribe((state, prev) => { if (state.journey !== prev.journey) markStarted(); });

  // Keyboard users can't move through the diagram: the list has every capability.
  document.getElementById('skip-to-list').addEventListener('click', () => {
    views.select('list');
    listPanel.focus();
  });

  // The address carries the journey, so a reload or a shared link keeps the answers.
  const writeAddress = () => {
    const text = encodeJourney(store.get().journey);
    const url = new URL(window.location.href);
    url.hash = text ? `j=${text}` : '';
    if (url.href !== window.location.href) history.replaceState(history.state, '', text ? url.href : url.pathname + url.search);
  };
  writeAddress();
  store.subscribe((state, prev) => { if (state.journey !== prev.journey) writeAddress(); });

  mountFullScreenLink(document.getElementById('full-screen-link'), store);
  mountFootLinks();

  const dialogs = mountDialogs({
    tourDialog: document.getElementById('tour-dialog'),
    aboutDialog: document.getElementById('about-dialog'),
    openTour: document.getElementById('open-tour'),
    openAbout: document.getElementById('open-about'),
    // After the tour, put the reader on the question to answer.
    returnFocus: () => document.querySelector('#question-panel input, #question-panel .qp-title')?.focus({ preventScroll: true }),
  });

  // Shortcuts for people who come back: ? for How to use, D and L for the views.
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if (document.querySelector('dialog[open]') || store.get().deepDive) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (e.key === '?') { e.preventDefault(); dialogs.openTour(); }
    else if (e.key === 'd' || e.key === 'D') views.select('diagram', { focus: true });
    else if (e.key === 'l' || e.key === 'L') views.select('list', { focus: true });
  });

  // Debug handle for the browser console and automated checks.
  window.dataPlatformJourney = { store, cy: graph.cy };
}

main();
