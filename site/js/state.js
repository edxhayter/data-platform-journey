// Journey state: one object, changed only through the actions below.
// Views subscribe and re-render from it.
import * as engine from './engine.js';

/**
 * State shape:
 *   content     the loaded content (never changes)
 *   journey     { steps } from the engine
 *   editing     id of an earlier question open for re-answering, or null
 *   deepDive    id of the capability shown in the deep-dive panel, or null
 *   stageOverrides  { [stage]: 'open' | 'folded' }: the reader's own fold choices,
 *                   which beat automatic folding until Restart
 */
export function createStore(content, { journey = engine.startJourney() } = {}) {
  let state = { content, journey, editing: null, deepDive: null, stageOverrides: {} };
  const listeners = new Set();

  const set = (patch) => {
    const prev = state;
    state = { ...state, ...patch };
    // Close the deep dive if its capability is no longer in the journey.
    if (state.deepDive && state.journey !== prev.journey &&
        engine.capabilityReasons(content, state.journey, state.deepDive).length === 0) {
      state = { ...state, deepDive: null };
    }
    listeners.forEach((fn) => fn(state, prev));
  };

  return {
    get: () => state,

    /** Calls fn(state, prevState) after every change. Returns an unsubscribe function. */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    /** Answer the question shown in the panel (current or being re-answered). */
    answer(questionId, answerIds) {
      set({ journey: engine.answer(content, state.journey, questionId, answerIds), editing: null });
    },

    /** Open an earlier question for re-answering. Does nothing for unanswered questions. */
    openForReanswer(questionId) {
      if (engine.chosenAnswers(state.journey, questionId).length === 0) return;
      set({ editing: questionId });
    },

    /** Stop re-answering without changing anything. */
    cancelReanswer() {
      if (state.editing !== null) set({ editing: null });
    },

    restart() {
      set({ journey: engine.restart(), editing: null, deepDive: null, stageOverrides: {} });
    },

    openDeepDive(capabilityId) {
      set({ deepDive: capabilityId });
    },

    /** The reader folds ('folded') or unfolds ('open') a stage in the graph. */
    setStageFold(stage, mode) {
      if (state.stageOverrides[stage] === mode) return;
      set({ stageOverrides: { ...state.stageOverrides, [stage]: mode } });
    },

    closeDeepDive() {
      if (state.deepDive !== null) set({ deepDive: null });
    },
  };
}
