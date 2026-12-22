// Deep-dive panel: side-by-side Snowflake and Databricks detail for one capability.
import { capabilityReasons, everyAnswerQuestions } from './engine.js';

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

function renderPlatform({ key, name }, entry) {
  const column = el('section', { class: `dd-platform dd-${key}`, 'aria-label': name },
    el('h3', { class: 'dd-platform-name' }, name));
  if (!entry) {
    column.append(el('p', { class: 'dd-none' }, 'No direct equivalent'));
    return column;
  }
  column.append(...[
    el('p', { class: 'dd-products' }, entry.products.join(', ')),
    el('p', { class: 'dd-summary' }, entry.summary),
    entry.note ? el('p', { class: 'dd-note' }, el('strong', {}, 'Note: '), entry.note) : null,
    el('ul', { class: 'dd-links' },
      ...entry.links.map((link) =>
        el('li', {}, el('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer' }, link.label)))),
  ].filter(Boolean));
  return column;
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
    const closeButton = el('button', {
      type: 'button', class: 'dd-close', 'aria-label': 'Close', onclick: () => store.closeDeepDive(),
    }, '\u00d7');

    root.replaceChildren(
      el('header', { class: 'dd-header' },
        el('h2', { class: 'dd-title', id: 'dd-title' }, capability.name),
        closeButton),
      el('p', { class: 'dd-intro' }, capability.summary),
      el('div', { class: 'dd-why' },
        el('h3', {}, 'Why it\u2019s here'),
        everyAnswer.size ? el('p', { class: 'dd-every' }, EVERY_JOURNEY) : null,
        reasons.length ? el('ul', {},
          ...reasons.map((r) => el('li', {}, `${r.prompt} `, el('strong', {}, r.label)))) : null),
      el('div', { class: 'dd-columns' },
        ...PLATFORMS.map((p) => renderPlatform(p, capability[p.key]))),
      el('p', { class: 'dd-date' }, 'As of end of 2026'),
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
