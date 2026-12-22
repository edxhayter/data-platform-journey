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
    showError('The graph library could not be loaded.', 'Check that vendor/cytoscape.min.js is present.');
    return;
  }

  let content;
  try {
    content = await loadContent();
  } catch (err) {
    showError('The content could not be loaded.', err.message);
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
  mountDeepDive(document.getElementById('deep-dive'), store);
  mountJourneyList(document.getElementById('panel-list'), store);
  mountViewSwitch({
    tabs: { diagram: document.getElementById('tab-diagram'), list: document.getElementById('tab-list') },
    panels: { diagram: document.getElementById('panel-diagram'), list: document.getElementById('panel-list') },
    onShow: (name) => { if (name === 'diagram') graph.show(); },
  });

  mountFullScreenLink(document.getElementById('full-screen-link'), store);

  mountDialogs({
    tourDialog: document.getElementById('tour-dialog'),
    aboutDialog: document.getElementById('about-dialog'),
    openTour: document.getElementById('open-tour'),
    openAbout: document.getElementById('open-about'),
    // After the tour, put the reader on the question to answer.
    returnFocus: () => document.querySelector('#question-panel input, #question-panel .qp-title')?.focus({ preventScroll: true }),
  });

  // Debug handle for the browser console and automated checks.
  window.dataPlatformJourney = { store, cy: graph.cy };
}

main();
