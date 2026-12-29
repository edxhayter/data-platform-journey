// Deep-dive panel: side-by-side Snowflake and Databricks detail for one capability.
import { capabilityReasons, everyAnswerQuestions } from './engine.js';
import { SHOW_LOGOS, LOGO_FILES } from './config.js';
import { closeIcon } from './icons.js';
import { el } from './dom.js';
import { animateOpen, animateClose, reducedMotion, FADE_MS } from './deep-dive-motion.js';

export const EVERY_JOURNEY = 'Every data platform needs this, so it\u2019s part of every journey.';

const PLATFORMS = [
  { key: 'snowflake', name: 'Snowflake' },
  { key: 'databricks', name: 'Databricks' },
];

// The comparison: one grid of rows (Product, How it works, Step by step, Note, Platform
// terms, In code, Docs), so each row
// lines up across both platforms. A row both platforms lack is left out.
function renderMatrix(capability) {
  const heading = ({ key, name }) => el('h3', { class: `dd-platform-name dd-${key}` },
    SHOW_LOGOS ? el('img', { class: 'dd-logo', src: LOGO_FILES[key], alt: '' }) : null, name);
  const cell = ({ key, name }, row, label) => {
    const entry = capability[key];
    if (!entry) return el('div', { class: `dd-cell dd-${key}${row === 'docs' ? ' dd-cell-last' : ''}` }, row === 'product' ? [el('p', { class: 'dd-cell-label', 'aria-hidden': 'true' }, label), el('p', { class: 'dd-none' }, el('span', { class: 'visually-hidden' }, `${name}: `), 'No direct equivalent')] : null);
    const value = {
      product: () => el('p', { class: 'dd-products' }, entry.products.join(', ')),
      how: () => el('p', { class: 'dd-summary' }, entry.summary),
      steps: () => (entry.steps ? renderSteps(entry) : null),
      terms: () => (entry.terms ? termList(entry.terms) : null),
      code: () => (entry.code ? renderCode(entry, name) : null),
      // A note reads like a footnote: a run-in label, then the note.
      note: () => (entry.note ? el('p', { class: 'dd-note' }, el('span', { class: 'dd-note-label' }, 'Note'), entry.note) : null),
      docs: () => el('ul', { class: 'dd-links' },
        ...entry.links.map((link) => el('li', {}, el('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer' }, link.label)))),
    }[row]();
    // Read in order, a cell would not say whose it is: name the platform for screen readers.
    if (!value) return el('div', { class: `dd-cell dd-${key}` });
    // Side by side, each platform's column is its own tinted area, so each cell carries
    // the row's label itself (the shared row label is then for screen readers only).
    const ownLabel = row === 'note' ? null : el('p', { class: 'dd-cell-label', 'aria-hidden': 'true' }, label);
    return el('div', { class: `dd-cell dd-${key}${row === 'note' ? ' dd-cell-note' : ''}${row === 'docs' ? ' dd-cell-last' : ''}` },
      ownLabel, el('span', { class: 'visually-hidden' }, `${name}: `), value);
  };
  const has = (row) => PLATFORMS.some(({ key }) => {
    const e = capability[key];
    if (!e) return false;
    if (row === 'note') return Boolean(e.note);
    if (row === 'steps' || row === 'code' || row === 'terms') return Boolean(e[row]);
    return row === 'docs' ? e.links.length > 0 : true;
  });
  const rows = [['product', 'Product'], ['how', 'How it works'], ['steps', 'Step by step'], ['note', 'Note'], ['terms', 'Platform terms'], ['code', 'In code'], ['docs', 'Docs']]
    .filter(([row]) => row === 'product' || has(row));
  return el('div', { class: 'dd-matrix' },
    ...PLATFORMS.map(heading),
    // The Note row needs no spanning label: each note starts with its own.
    ...rows.flatMap(([row, label]) => [row === 'note' ? null : el('p', { class: 'dd-row-label' }, label), ...PLATFORMS.map((p) => cell(p, row, label))].filter(Boolean)));
}

// Key terms: words a newcomer meets on this topic, each with a one-line meaning.
// Terms both platforms use sit with the capability; a platform's own words sit in its
// column of the comparison ("Platform terms").
const termList = (terms) => el('dl', { class: 'dd-term-list' },
  ...terms.flatMap((t) => [el('dt', {}, t.term), el('dd', {}, t.meaning)]));
function renderTerms(capability) {
  if (!capability.terms?.length) return null;
  return el('div', { class: 'dd-terms' }, el('h3', {}, 'Key terms'), termList(capability.terms));
}

// Steps: one platform's way of doing the job, as boxes joined by lines. It is an
// ordered list, so a screen reader hears the steps in order. A step that names one of
// the platform's products is navy, so the product stands out where it acts.
function renderSteps(entry) {
  return el('div', { class: 'dd-steps-wrap' },
    el('ol', { class: 'dd-steps' }, ...entry.steps.map((step) => el('li', {
      class: entry.products.some((p) => step.includes(p)) ? 'dd-step dd-step-product' : 'dd-step',
    }, step))));
}

// Code never wraps: a long line scrolls inside its own block, never the page.
const LANGUAGE_NAMES = { sql: 'SQL', python: 'Python', yaml: 'YAML' };
function renderCode(entry, platformName) {
  const language = LANGUAGE_NAMES[entry.code.language] ?? entry.code.language;
  return el('div', { class: 'dd-code' },
    el('p', { class: 'dd-code-lang' }, language),
    // Focusable, so a keyboard can scroll it sideways; named, so the stop makes sense.
    el('pre', { tabindex: '0', 'aria-label': `${platformName} ${language} code` },
      el('code', {}, entry.code.text.replace(/\n$/, ''))));
}

function renderExample(capability) {
  if (!capability.example) return null;
  return el('div', { class: 'dd-practice' },
    el('h3', {}, 'In practice'),
    el('p', {}, capability.example));
}

// The stage where the capability first comes into this journey, for the crumbs.
function stageOf(state, capabilityId) {
  const first = capabilityReasons(state.content, state.journey, capabilityId)[0];
  return first ? state.content.questions.find((q) => q.id === first.questionId)?.stage : undefined;
}

/**
 * Mounts the deep dive. Options (all optional):
 *   originRect(id)   the on-screen rect of the capability's tile or list item, or null
 *                    when it is off screen or folded away
 *   fallbackRect()   the rect to grow from or shrink towards when there is no tile
 *   settle()         brings the graph up to date with a layout change straight away
 *   layoutRoot       gets dd-open and dd-split while the panel is open over the
 *                    graph (on large screens the question panel folds to its
 *                    headline and the graph becomes a band above the panel)
 *   questionPanel    clicking it while collapsed opens it out again
 *   returnFocus()    where focus goes on close when the opener is gone
 *   canFold()        whether the question panel may fold while the panel is open
 *   onLanded(id)     called once the panel has finished growing into place
 *   makeRoom(id, y)  before the panel grows: moves the view so the tile is not hidden
 *                    by a panel whose top edge will be at window y; resolves when
 *                    still, with true if anything moved
 *   onClosed()       called once the panel has gone, before the question panel opens
 *                    out again; may return a promise to wait for
 *   coveredParts()   the elements the open panel lies over: made inert while it is
 *                    open, so keyboard and screen-reader users stay in the panel
 *   reflow()         brings the graph up to date with a layout change, moving it
 *                    with its canvas rather than holding it still
 */
export function mountDeepDive(root, store, {
  originRect = () => null, fallbackRect = () => null, settle = () => {},
  layoutRoot = null, questionPanel = null, returnFocus = () => {}, canFold = () => true,
  onLanded = () => {}, makeRoom = () => Promise.resolve(false), onClosed = () => {},
  coveredParts = () => [], reflow = settle,
} = {}) {
  let opener = null; // the element that had focus when the panel opened
  let preparing = false; // the view is making room; the panel has not appeared yet

  // While the panel covers part of the page, that part is inert. A resize can change
  // what it covers (a phone turned on its side), so it is worked out again then.
  let inerted = [];
  function setInert(on) {
    for (const node of inerted) node.inert = false;
    inerted = on ? coveredParts().filter(Boolean) : [];
    for (const node of inerted) node.inert = true;
  }
  window.addEventListener('resize', () => { if (inerted.length || !root.hidden) setInert(!root.hidden); });

  // Folding the question panel moves whatever is below it. The graph pans to stay
  // still; the list cannot, so the panel folds only when the diagram is shown.
  function setLayout(open) {
    layoutRoot?.classList.toggle('dd-open', open && canFold());
    // With the graph shown, a large window puts the panel under a band of graph.
    layoutRoot?.classList.toggle('dd-split', open && canFold());
    questionPanel?.classList.remove('is-expanded');
    settle();
  }

  let fadingOut = null; // the reduced-motion fade, while it runs

  function close(prevId) {
    if (root.hidden || fadingOut) return;
    if (preparing) {
      // Closed before it appeared: nothing to shrink away.
      preparing = false;
      root.style.visibility = '';
      layoutRoot?.classList.remove('dd-entering');
      root.hidden = true;
      root.replaceChildren();
      Promise.resolve(onClosed()).then(() => { if (root.hidden) setLayout(false); });
      setInert(false);
      restoreFocus();
      return;
    }
    if (reducedMotion()) {
      // A plain fade: the panel goes with its content, in place, then is hidden.
      fadingOut = root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: 'linear' });
      fadingOut.finished.then(() => {
        fadingOut = null;
        root.hidden = true;
        root.replaceChildren();
        Promise.resolve(onClosed()).then(() => { if (root.hidden) setLayout(false); });
      }, () => { fadingOut = null; });
      setInert(false);
      restoreFocus();
      return;
    }
    const panelRect = root.getBoundingClientRect();
    layoutRoot?.classList.remove('dd-entering');
    root.hidden = true;
    root.replaceChildren();
    // The graph takes its full height back at once (its top stays put, so nothing on
    // it moves), and the surface shrinks into the tile over it.
    layoutRoot?.classList.remove('dd-split');
    settle();
    // The question panel opens out again only once the surface has shrunk away, so the
    // two never overlap; the graph stays still through both changes.
    animateClose(root, panelRect, originRect(prevId), fallbackRect())
      // Then the graph goes back to where it was, and only then does the question panel
      // open out, so nothing on the graph is cut off by the move.
      .then(() => (root.hidden ? onClosed() : null))
      .then(() => { if (root.hidden) setLayout(false); });
    setInert(false);
    restoreFocus();
  }

  // Back to where the reader was: the list item or control that opened it. Waits until
  // every view has updated, since the list redraws on the same change.
  function restoreFocus() {
    const was = opener;
    opener = null;
    queueMicrotask(() => focusBack(was));
  }
  function focusBack(was) {
    let back = was;
    // The list redraws when the panel closes: find the same capability's new button.
    const id = back?.dataset?.capabilityId;
    if (back && !back.isConnected && id) back = document.querySelector(`[data-capability-id="${CSS.escape(id)}"]`);
    if (back && back.isConnected && back !== document.body && back.offsetParent !== null) back.focus({ preventScroll: true });
    else returnFocus();
  }

  function render(state, prev) {
    const capability = state.deepDive
      ? state.content.capabilities.find((c) => c.id === state.deepDive)
      : null;
    if (!capability) {
      close(prev?.deepDive);
      return;
    }
    // Opened again while fading out: stay open, and show the new capability.
    if (fadingOut) { fadingOut.cancel(); fadingOut = null; }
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
        el('p', { class: 'dd-crumbs' }, stage ?? '',
          // Shown once the title has scrolled under the header, so it still says what this is.
          el('span', { class: 'dd-crumb-name', 'aria-hidden': 'true' }, stage ? ` \u00b7 ${capability.name}` : capability.name)),
        closeButton),
      el('h2', { class: 'dd-title', id: 'dd-title' }, capability.name),
      el('p', { class: 'dd-in' }, 'in ', el('span', { class: 'sf' }, 'Snowflake'), ' and ', el('span', { class: 'db' }, 'Databricks')),
      el('p', { class: 'dd-intro' }, capability.summary),
      renderExample(capability),
      el('div', { class: 'dd-why' },
        el('h3', {}, 'Why you\u2019re seeing this'),
        everyAnswer.size ? el('p', { class: 'dd-every' }, EVERY_JOURNEY) : null,
        reasons.length ? el('ul', {},
          ...reasons.map((r) => el('li', {}, `${r.prompt} `, el('strong', {}, r.label)))) : null),
      renderMatrix(capability),
      // After the comparison when stacked (reference, not the main read); in the left
      // column under "Why you're seeing this" on large screens (styles.css).
      renderTerms(capability),
    );
    root.setAttribute('aria-labelledby', 'dd-title');
    watchTitle();
    const opening = root.hidden;
    // Only a new capability starts at the top: answering a question while the panel
    // is open keeps the reader's place in it.
    if (opening || state.deepDive !== prev?.deepDive) root.scrollTop = 0;
    if (!opening) return;

    // Measure the tile before the layout changes (the graph keeps it in place, but the
    // shorter canvas may hide it), and again after (a list item rewraps).
    const before = originRect(capability.id);
    const active = document.activeElement;
    opener = active && active !== document.body ? active : null;
    root.hidden = false;
    setInert(true);
    // While the panel grows it lies over the view, which keeps its size; the graph
    // becomes a band only once the panel covers the rest, so nothing is cut short early.
    layoutRoot?.classList.add('dd-entering');
    setLayout(true);
    root.scrollTop = 0;
    const work = root.parentElement;
    // The graph first moves the tile clear of where the panel will be (never while the
    // panel moves), then the panel grows out of the tile at its new place.
    // The band ends a gap above the panel.
    const gap = work ? parseFloat(getComputedStyle(work).rowGap) || 0 : 0;
    const panelTop = root.getBoundingClientRect().top - gap;
    root.style.visibility = 'hidden';
    preparing = true;
    makeRoom(capability.id, panelTop).then((moved) => {
      if (!preparing) return; // closed meanwhile
      preparing = false;
      root.style.visibility = '';
      const id = store.get().deepDive ?? capability.id;
      const origin = originRect(id) ?? (moved ? null : before) ?? fallbackRect();
      root.querySelector('.dd-close')?.focus({ preventScroll: true });
      animateOpen(root, origin).then(() => {
        layoutRoot?.classList.remove('dd-entering');
        settle();
        onLanded(store.get().deepDive);
      });
    });
  }

  // The header stays at the top while the panel scrolls; once the title has gone
  // under it, the header names the capability too.
  let titleWatch = null;
  function watchTitle() {
    titleWatch?.disconnect();
    const title = root.querySelector('.dd-title');
    const header = root.querySelector('.dd-header');
    if (!title || !header || typeof IntersectionObserver !== 'function') return;
    titleWatch = new IntersectionObserver(([entry]) => {
      header.classList.toggle('is-stuck', !entry.isIntersecting && entry.boundingClientRect.top < entry.rootBounds.top + header.offsetHeight);
    }, { root, rootMargin: `-${header.offsetHeight || 52}px 0px 0px 0px` });
    titleWatch.observe(title);
  }

  // Escape closes the top layer only: never the deep dive under an open dialog.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || !store.get().deepDive) return;
    if (document.querySelector('dialog[open]')) return;
    store.closeDeepDive();
  });

  // Clicking the collapsed question panel opens it out again until the panel closes.
  questionPanel?.addEventListener('click', () => {
    if (layoutRoot?.classList.contains('dd-open') && !questionPanel.classList.contains('is-expanded')) {
      questionPanel.classList.add('is-expanded');
      reflow();
    }
  });

  store.subscribe((state, prev) => {
    if (state.deepDive !== prev.deepDive || (state.deepDive && state.journey !== prev.journey)) render(state, prev);
  });
  render(store.get());
}
