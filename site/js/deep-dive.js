// Deep-dive panel: side-by-side Snowflake and Databricks detail for one capability.
import { capabilityReasons, everyAnswerQuestions } from './engine.js';
import { SHOW_LOGOS, LOGO_FILES } from './config.js';
import { closeIcon } from './icons.js';

export const EVERY_JOURNEY = 'Every data platform needs this, so it\u2019s part of every journey.';

const PLATFORMS = [
  { key: 'snowflake', name: 'Snowflake' },
  { key: 'databricks', name: 'Databricks' },
];

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v != null) node.setAttribute(k, v);
  }
  node.append(...children.filter((c) => c != null));
  return node;
}

// The comparison: one grid of rows (Product, How it works, Note, Docs), so each row
// lines up across both platforms. A row both platforms lack is left out.
function renderMatrix(capability) {
  const heading = ({ key, name }) => el('h3', { class: `dd-platform-name dd-${key}` },
    SHOW_LOGOS ? el('img', { class: 'dd-logo', src: LOGO_FILES[key], alt: '' }) : null, name);
  const cell = ({ key, name }, row) => {
    const entry = capability[key];
    if (!entry) return el('div', { class: `dd-cell dd-${key}` }, row === 'product' ? el('p', { class: 'dd-none' }, el('span', { class: 'visually-hidden' }, `${name}: `), 'No direct equivalent') : null);
    const value = {
      product: () => el('p', { class: 'dd-products' }, entry.products.join(', ')),
      how: () => el('p', { class: 'dd-summary' }, entry.summary),
      // A note reads like a footnote: a run-in label, then the note.
      note: () => (entry.note ? el('p', { class: 'dd-note' }, el('span', { class: 'dd-note-label' }, 'Note'), entry.note) : null),
      docs: () => el('ul', { class: 'dd-links' },
        ...entry.links.map((link) => el('li', {}, el('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer' }, link.label)))),
    }[row]();
    // Read in order, a cell would not say whose it is: name the platform for screen readers.
    return el('div', { class: `dd-cell dd-${key}${row === 'note' ? ' dd-cell-note' : ''}` }, el('span', { class: 'visually-hidden' }, `${name}: `), value);
  };
  const has = (row) => PLATFORMS.some(({ key }) => {
    const e = capability[key];
    if (!e) return false;
    return row === 'note' ? Boolean(e.note) : row === 'docs' ? e.links.length > 0 : true;
  });
  const rows = [['product', 'Product'], ['how', 'How it works'], ['note', 'Note'], ['docs', 'Docs']]
    .filter(([row]) => row === 'product' || has(row));
  return el('div', { class: 'dd-matrix' },
    ...PLATFORMS.map(heading),
    // The Note row needs no spanning label: each note starts with its own.
    ...rows.flatMap(([row, label]) => [row === 'note' ? null : el('p', { class: 'dd-row-label' }, label), ...PLATFORMS.map((p) => cell(p, row))].filter(Boolean)));
}

// The stage where the capability first comes into this journey, for the crumbs.
function stageOf(state, capabilityId) {
  const first = capabilityReasons(state.content, state.journey, capabilityId)[0];
  return first ? state.content.questions.find((q) => q.id === first.questionId)?.stage : undefined;
}

export function mountDeepDive(root, store) {
  function render(state) {
    const capability = state.deepDive
      ? state.content.capabilities.find((c) => c.id === state.deepDive)
      : null;
    if (!capability) {
      root.hidden = true;
      root.replaceChildren();
      return;
    }

    // A capability every answer of some question brings in is one every journey has:
    // say so, rather than list answers that look unrelated to it.
    const everyAnswer = new Set(everyAnswerQuestions(state.content, state.journey, capability.id));
    const reasons = capabilityReasons(state.content, state.journey, capability.id)
      .filter((r) => !everyAnswer.has(r.questionId));
    const stage = stageOf(state, capability.id);
    const closeButton = el('button', {
      type: 'button', class: 'dd-close', 'aria-label': 'Close', onclick: () => store.closeDeepDive(),
    }, closeIcon());

    root.replaceChildren(
      el('header', { class: 'dd-header' },
        el('p', { class: 'dd-crumbs' }, stage ? `${stage}  /  ${capability.name}` : capability.name),
        closeButton),
      el('h2', { class: 'dd-title', id: 'dd-title' }, capability.name),
      el('p', { class: 'dd-in' }, 'in ', el('span', { class: 'sf' }, 'Snowflake'), ' and ', el('span', { class: 'db' }, 'Databricks')),
      el('p', { class: 'dd-intro' }, capability.summary),
      el('div', { class: 'dd-why' },
        el('h3', {}, 'Why you\u2019re seeing this'),
        everyAnswer.size ? el('p', { class: 'dd-every' }, EVERY_JOURNEY) : null,
        reasons.length ? el('ul', {},
          ...reasons.map((r) => el('li', {}, `${r.prompt} `, el('strong', {}, r.label)))) : null),
      renderMatrix(capability),
    );
    root.setAttribute('aria-labelledby', 'dd-title');
    const wasHidden = root.hidden;
    root.hidden = false;
    root.scrollTop = 0;
    if (wasHidden) closeButton.focus({ preventScroll: true });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && store.get().deepDive) store.closeDeepDive();
  });

  store.subscribe((state, prev) => {
    if (state.deepDive !== prev.deepDive || (state.deepDive && state.journey !== prev.journey)) render(state);
  });
  render(store.get());
}
