// Question panel: a strip across the top of the page. Shows where the reader is
// (question number, stage, stage progress, selection mode), the question as a
// headline, its options, and the actions. Also the completion message and Start over.
import { nextQuestion, chosenAnswers } from './engine.js';
import { el } from './dom.js';

// The long thin arrow on the main action, from the owner's brand.
function arrow() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 56 12');
  svg.setAttribute('class', 'button-arrow');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M0 6h53M48 1l5 5-5 5');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.6');
  svg.append(path);
  return svg;
}

/** The prompt as headline content, with its key phrase (if any) in <strong>. */
export function headlineParts(prompt, keyPhrase) {
  const at = keyPhrase ? prompt.indexOf(keyPhrase) : -1;
  if (at < 0) return [prompt];
  return [prompt.slice(0, at), el('strong', {}, keyPhrase), prompt.slice(at + keyPhrase.length)].filter((p) => p !== '');
}

/** Lifecycle stages in content order. */
function stagesOf(content) {
  return [...new Set(content.questions.map((q) => q.stage))];
}

export function mountQuestionPanel(root, store) {
  let firstRender = true;
  // The panel is redrawn on every change, so the announcement lives outside it.
  const live = el('p', { class: 'visually-hidden', role: 'status' });
  root.after(live);

  function render(state) {
    const { content, journey, editing } = state;
    const question = editing
      ? content.questions.find((q) => q.id === editing)
      : nextQuestion(content, journey);
    const asked = journey.steps.length;
    let startOver = asked > 0 || editing
      ? el('button', { type: 'button', class: 'qp-start-over qp-restart', onclick: () => store.restart() }, 'Start over')
      : null;
    if (state.cleared) {
      startOver = el('span', { class: 'qp-start-over qp-undo' }, 'Answers cleared. ',
        el('button', { type: 'button', class: 'qp-undo-button', onclick: () => store.undoRestart() }, 'Undo'));
    }

    let part;
    if (question) {
      part = renderQuestion(state, question, startOver);
    } else {
      const stages = stagesOf(content);
      part = el('div', { class: 'qp-complete' },
        el('p', { class: 'qp-scope' }, el('span', {}, el('b', {}, `${asked} questions`), ' answered'),
          progress(stages, stages.length), startOver),
        el('h2', { class: 'qp-title', tabindex: '-1' }, 'All questions answered'),
        // Each view says how it works: the diagram is clicked, the list has Edit.
        el('p', { class: 'qp-complete-text' },
          el('span', { class: 'qp-done-diagram' },
            'Explore the diagram. Click a capability to compare how each platform provides it, or click a question to change your answer.'),
          el('span', { class: 'qp-done-list' },
            'Choose a capability to compare how each platform provides it, or use Edit to change an answer.')));
    }

    root.replaceChildren(part);
    if (!firstRender) root.querySelector('input, .qp-title')?.focus({ preventScroll: true });
    firstRender = false;
  }

  // Start over is announced, and can be undone until the next answer.
  store.subscribe((state, prev) => {
    if (state.cleared === prev.cleared) return;
    live.textContent = state.cleared ? 'Answers cleared.' : '';
  });

  // One mark per stage: done, current (doneCount marks the current one), or not reached.
  // The marks are drawn only: the stage is named in words beside them (or, once the
  // journey is complete, in words for screen readers).
  function progress(stages, currentIndex, currentName) {
    const marks = el('span', { class: 'qp-steps', 'aria-hidden': 'true' },
      ...stages.map((_, i) => el('i', { class: i < currentIndex ? 'done' : i === currentIndex ? 'now' : '' })));
    return currentName ? marks
      : el('span', {}, marks, el('span', { class: 'visually-hidden' }, `All ${stages.length} stages done`));
  }

  function renderQuestion(state, question, startOver) {
    const multi = question.selection === 'multi';
    const inputType = multi ? 'checkbox' : 'radio';
    const name = `answer-${question.id}`;
    const isEditing = Boolean(state.editing);
    const preselected = isEditing ? chosenAnswers(state.journey, question.id) : [];
    const stages = stagesOf(state.content);

    const submit = el('button', { type: 'submit', class: 'button qp-continue' },
      isEditing ? 'Update answer' : 'Next', arrow());
    const lastAsked = state.journey.steps.at(-1)?.questionId;
    const secondary = isEditing
      ? el('button', { type: 'button', class: 'button button-secondary qp-cancel', onclick: () => store.cancelReanswer() }, 'Cancel')
      : lastAsked
        ? el('button', { type: 'button', class: 'button button-secondary qp-back', onclick: () => store.openForReanswer(lastAsked) }, 'Back')
        : null;

    const options = question.answers.map((a) =>
      el('label', { class: 'qp-option' },
        el('input', { type: inputType, name, value: a.id, checked: preselected.includes(a.id) }),
        el('span', { class: 'qp-option-text' },
          el('span', { class: 'qp-option-label' }, a.label),
          a.description ? el('span', { class: 'qp-option-desc' }, a.description) : null,
        ),
      ));

    const info = question.hint ? renderInfo(question) : null;
    const scope = el('p', { class: 'qp-scope' },
      isEditing
        ? el('span', {}, 'Changing an earlier answer. Later answers will be cleared if you change it.')
        : el('span', {}, 'Stage ', el('b', {}, String(stages.indexOf(question.stage) + 1)), ` of ${stages.length} \u00b7 `, el('b', {}, question.stage)),
      progress(stages, stages.indexOf(question.stage), question.stage),
      el('span', { class: 'qp-hint' }, multi ? 'Choose all that apply' : 'Choose one'),
      startOver);

    const form = el('form', { class: 'qp-form' },
      el('fieldset', {},
        el('legend', { class: 'qp-title', tabindex: '-1' },
          el('span', {}, ...headlineParts(question.prompt, question.keyPhrase)),
          info?.button,
        ),
        info?.text,
        el('div', { class: 'qp-body' },
          el('div', { class: 'qp-options' }, ...options),
          el('div', { class: 'qp-actions' }, secondary, submit)),
      ),
    );

    const selected = () => [...form.querySelectorAll('input:checked')].map((i) => i.value);
    const sync = () => { submit.disabled = selected().length === 0; };
    // An exclusive answer ("None of these") stands alone: ticking it clears the
    // others, and ticking another clears it.
    const exclusive = new Set(question.answers.filter((a) => a.exclusive).map((a) => a.id));
    form.addEventListener('change', (e) => {
      info?.close(); // a choice made: the pinned hint has done its job
      const input = e.target;
      if (multi && input.checked && exclusive.size) {
        for (const other of form.querySelectorAll('input:checked')) {
          if (other !== input && (exclusive.has(input.value) || exclusive.has(other.value))) other.checked = false;
        }
      }
      sync();
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ids = selected();
      if (ids.length) store.answer(question.id, ids);
    });
    sync();

    return el('div', { class: 'qp-question' }, scope, form);
  }

  // The hint sits behind an (i) button. Pointer hover and keyboard focus show it
  // for as long as they last; a click or tap pins it open until a second one, Escape,
  // a click outside it or a choice closes it. The button and the hint are one hover
  // area, so the pointer can move onto the hint to read it.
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
    let leaveTimer = null;
    const update = () => {
      const open = pinned || hovered || focused;
      text.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    };
    const enter = (e) => { if (e.pointerType === 'mouse') { clearTimeout(leaveTimer); hovered = true; update(); } };
    // A short grace, so crossing the gap between the button and the hint keeps it open.
    const leave = (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => { hovered = false; update(); }, 200);
    };
    for (const target of [button, text]) {
      target.addEventListener('pointerenter', enter);
      target.addEventListener('pointerleave', leave);
    }
    const close = () => { pinned = false; hovered = false; focused = false; update(); };
    // A click or tap anywhere else unpins it (the panel is redrawn on each answer, so
    // the listener goes when the hint does).
    const outside = (e) => {
      if (!text.isConnected) { document.removeEventListener('pointerdown', outside, true); return; }
      if (pinned && !button.contains(e.target) && !text.contains(e.target)) close();
    };
    document.addEventListener('pointerdown', outside, true);
    button.addEventListener('focus', () => { focused = button.matches(':focus-visible'); update(); });
    // Blur does not unpin: closing the hint here would move the options while the user is clicking one.
    button.addEventListener('blur', () => { focused = false; update(); });
    button.addEventListener('click', () => {
      pinned = !pinned;
      if (!pinned) { hovered = false; focused = false; }
      update();
    });
    button.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
    return { button, text, close };
  }

  store.subscribe((state, prev) => {
    if (state.journey !== prev.journey || state.editing !== prev.editing) render(state);
    // Only the Undo offer ended: take the note away in place, so focus stays put
    // (unless it was on Undo itself).
    else if (prev.cleared && !state.cleared) {
      const note = root.querySelector('.qp-undo');
      const hadFocus = note?.contains(document.activeElement);
      note?.remove();
      if (hadFocus) root.querySelector('input, .qp-title')?.focus({ preventScroll: true });
    }
  });
  render(store.get());
}
