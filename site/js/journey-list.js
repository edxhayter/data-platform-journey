// List view: the journey as stages, questions, chosen answers and the capabilities
// they bring in. An accessible alternative to the graph (keyboard, screen reader, phone).
import { buildList } from './engine.js';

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

export function mountJourneyList(root, store) {
  function renderQuestion(q, state) {
    const editing = state.editing === q.questionId;
    const head = el('div', { class: 'jl-question-head' },
      el('h3', { class: 'jl-prompt' }, q.prompt),
      q.current
        ? el('span', { class: 'jl-current' }, 'Answering now')
        : el('button', {
          type: 'button',
          class: 'jl-reanswer',
          'aria-label': `Edit: ${q.prompt}`,
          'aria-pressed': editing ? 'true' : 'false',
          onclick: () => store.openForReanswer(q.questionId),
        }, editing ? 'Editing\u2026' : 'Edit'));

    const answers = q.answers.length
      ? el('ul', { class: 'jl-answers' },
        ...q.answers.map((a) => el('li', { class: 'jl-answer' },
          el('span', { class: 'jl-answer-label' }, a.label),
          a.capabilities.length
            ? el('ul', { class: 'jl-capabilities', 'aria-label': `Brought in by ${a.label}` },
              ...a.capabilities.map((c) => el('li', {},
                el('button', {
                  type: 'button',
                  class: 'jl-capability',
                  'data-capability-id': c.capabilityId,
                  'aria-pressed': state.deepDive === c.capabilityId ? 'true' : 'false',
                  onclick: () => store.openDeepDive(c.capabilityId),
                }, c.name))))
            : el('span', { class: 'jl-nothing-new' }, 'Nothing new')))) : null;

    return el('li', { class: `jl-question${q.current ? ' is-current' : ''}` }, head, answers);
  }

  function render(state) {
    const list = buildList(state.content, state.journey);
    root.replaceChildren(...[
      ...list.stages.map((stage) => el('section', { class: 'jl-stage' },
        el('h2', { class: 'jl-stage-title' }, stage.stage),
        el('ol', { class: 'jl-questions' }, ...stage.questions.map((q) => renderQuestion(q, state))))),
      list.complete ? el('p', { class: 'jl-complete' }, 'All questions answered') : null,
    ].filter(Boolean));
  }

  store.subscribe((state, prev) => {
    if (state.journey !== prev.journey || state.editing !== prev.editing || state.deepDive !== prev.deepDive) render(state);
  });
  render(store.get());
}

/**
 * The Diagram / List switch: an ARIA tab list. Starts on the list on narrow
 * screens and on the diagram otherwise. onShow(name) runs after a view is shown.
 */
export function mountViewSwitch({ tabs, panels, onShow }) {
  const names = Object.keys(tabs);
  function select(name, { focus = false } = {}) {
    for (const n of names) {
      const on = n === name;
      tabs[n].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[n].tabIndex = on ? 0 : -1;
      panels[n].hidden = !on;
    }
    if (focus) tabs[name].focus();
    onShow?.(name);
  }
  names.forEach((name, i) => {
    tabs[name].addEventListener('click', () => select(name));
    tabs[name].addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      select(names[(i + step + names.length) % names.length], { focus: true });
    });
  });
  const startOnList = window.matchMedia('(max-width: 700px)').matches;
  select(startOnList ? 'list' : 'diagram');
  return { select };
}
