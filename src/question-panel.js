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
        el('span', {}, a.label),
      ));

    const form = el('form', { class: 'qp-form' },
      el('fieldset', {},
        el('legend', { class: 'qp-title', tabindex: '-1' }, question.prompt),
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

  store.subscribe((state, prev) => {
    if (state.journey !== prev.journey || state.editing !== prev.editing) render(state);
  });
  render(store.get());
}
