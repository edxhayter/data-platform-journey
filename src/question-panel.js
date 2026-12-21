// Question panel: shows the current question (or one being re-answered),
// the completion message, and the Restart control.
import { nextQuestion, chosenAnswers } from './engine.js';

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, '');
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  node.append(...children.filter((c) => c != null));
  return node;
}

export function mountQuestionPanel(root, store) {
  let firstRender = true;

  function render(state) {
    const { content, journey, editing } = state;
    const question = editing
      ? content.questions.find((q) => q.id === editing)
      : nextQuestion(content, journey);
    const asked = journey.steps.length;

    const parts = [];
    if (question) {
      parts.push(renderQuestion(question, editing ? chosenAnswers(journey, editing) : [], Boolean(editing), asked));
    } else {
      parts.push(el('div', { class: 'qp-complete' },
        el('h2', { class: 'qp-title' }, 'Journey complete'),
        el('p', {}, 'Explore the graph. Click a capability to see how each platform handles it, or click a question to change your answer.'),
      ));
    }

    if (asked > 0 || editing) {
      parts.push(el('div', { class: 'qp-footer' },
        el('button', { type: 'button', class: 'button button-secondary qp-restart', onclick: () => store.restart() }, 'Restart'),
      ));
    }

    root.replaceChildren(...parts);
    if (!firstRender) root.querySelector('input, .qp-title')?.focus({ preventScroll: true });
    firstRender = false;
  }

  function renderQuestion(question, preselected, isEditing, askedCount) {
    const multi = question.selection === 'multi';
    const inputType = multi ? 'checkbox' : 'radio';
    const name = `answer-${question.id}`;

    const submit = el('button', { type: 'submit', class: 'button qp-continue' }, isEditing ? 'Update answer' : 'Continue');

    const options = question.answers.map((a) =>
      el('label', { class: 'qp-option' },
        el('input', { type: inputType, name, value: a.id, checked: preselected.includes(a.id) }),
        el('span', { class: 'qp-option-text' },
          el('span', { class: 'qp-option-label' }, a.label),
          a.description ? el('span', { class: 'qp-option-desc' }, a.description) : null,
        ),
      ));

    const info = question.hint ? renderInfo(question) : null;

    const form = el('form', { class: 'qp-form' },
      el('fieldset', {},
        el('legend', { class: 'qp-title', tabindex: '-1' },
          el('span', {}, question.prompt),
          info?.button,
        ),
        info?.text,
        el('p', { class: 'qp-hint' }, multi ? 'Choose all that apply.' : 'Choose one.'),
        ...options,
      ),
      el('div', { class: 'qp-actions' },
        submit,
        isEditing
          ? el('button', { type: 'button', class: 'button button-secondary qp-cancel', onclick: () => store.cancelReanswer() }, 'Cancel')
          : null,
      ),
    );

    const selected = () => [...form.querySelectorAll('input:checked')].map((i) => i.value);
    const sync = () => { submit.disabled = selected().length === 0; };
    form.addEventListener('change', sync);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ids = selected();
      if (ids.length) store.answer(question.id, ids);
    });
    sync();

    const heading = isEditing
      ? el('p', { class: 'qp-step' }, 'Changing an earlier answer. Later answers will be cleared if you change it.')
      : el('p', { class: 'qp-step' }, `Question ${askedCount + 1}`);

    return el('div', { class: 'qp-question' }, heading, form);
  }

  // The hint sits behind an (i) button. Pointer hover and keyboard focus show it
  // for as long as they last; a click or tap pins it open until a second one (or Escape) closes it.
  function renderInfo(question) {
    const id = `qp-info-${question.id}`;
    const text = el('p', { class: 'qp-info-text', id, hidden: true }, question.hint);
    const button = el('button', {
      type: 'button',
      class: 'qp-info-button',
      'aria-label': 'What does this question mean?',
      'aria-expanded': 'false',
      'aria-controls': id,
      'aria-describedby': id,
    }, 'i');

    let pinned = false;
    let hovered = false;
    let focused = false;
    const update = () => {
      const open = pinned || hovered || focused;
      text.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    };
    button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = true; update(); } });
    button.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hovered = false; update(); } });
    button.addEventListener('focus', () => { focused = button.matches(':focus-visible'); update(); });
    // Blur does not unpin: closing the hint here would move the options while the user is clicking one.
    button.addEventListener('blur', () => { focused = false; update(); });
    button.addEventListener('click', () => {
      pinned = !pinned;
      if (!pinned) { hovered = false; focused = false; }
      update();
    });
    button.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { pinned = false; hovered = false; focused = false; update(); }
    });
    return { button, text };
  }

  store.subscribe((state, prev) => {
    if (state.journey !== prev.journey || state.editing !== prev.editing) render(state);
  });
  render(store.get());
}
