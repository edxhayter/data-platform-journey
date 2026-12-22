// Entry point. Wires the content, the journey state and the views together.
import { loadContent } from './content.js';
import { createStore } from './state.js';
import { mountQuestionPanel } from './question-panel.js';
import { mountGraphView } from './graph-view.js';
import { mountDeepDive } from './deep-dive.js';
import { mountJourneyList, mountViewSwitch } from './journey-list.js';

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

  const store = createStore(content);
  mountQuestionPanel(document.getElementById('question-panel'), store);
  const graph = mountGraphView(document.getElementById('graph'), store, {
    fitButton: document.getElementById('fit-button'),
  });
  mountDeepDive(document.getElementById('deep-dive'), store);
  mountJourneyList(document.getElementById('panel-list'), store);
  mountViewSwitch({
    tabs: { diagram: document.getElementById('tab-diagram'), list: document.getElementById('tab-list') },
    panels: { diagram: document.getElementById('panel-diagram'), list: document.getElementById('panel-list') },
    onShow: (name) => { if (name === 'diagram') graph.show(); },
  });

  // Debug handle for the browser console and automated checks.
  window.dataPlatformJourney = { store, cy: graph.cy };
}

main();
