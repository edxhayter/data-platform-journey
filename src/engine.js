// Journey engine: pure functions with no DOM access.
//
// A journey is { steps: [{ questionId, answerIds }] } in the order the questions
// were asked. Tags are always worked out from the steps and never stored, so
// they can't drift out of step with the answers.

/** An empty journey. */
export function startJourney() {
  return { steps: [] };
}

/** Restart: clears all answers (and so all tags). */
export function restart() {
  return startJourney();
}

const findQuestion = (content, questionId) => content.questions.find((q) => q.id === questionId);

/** The set of tags added by every chosen answer in the given steps. */
export function tagsOf(content, steps) {
  const tags = new Set();
  for (const step of steps) {
    const question = findQuestion(content, step.questionId);
    for (const answerId of step.answerIds) {
      const answer = question?.answers.find((a) => a.id === answerId);
      answer?.tags.forEach((t) => tags.add(t));
    }
  }
  return tags;
}

/** Whether a question's show-if rule is met by the given tags. No rule means always eligible. */
export function eligible(question, tags) {
  const rule = question.showIf;
  if (!rule) return true;
  const anyOk = !rule.any || rule.any.some((t) => tags.has(t));
  const allOk = !rule.all || rule.all.every((t) => tags.has(t));
  return anyOk && allOk;
}

/**
 * The next question to ask: the first question, in authored order, that hasn't
 * been asked in this journey and whose rule is met by the journey's tags.
 * Returns null when the journey is complete.
 */
export function nextQuestion(content, journey) {
  const asked = new Set(journey.steps.map((s) => s.questionId));
  const tags = tagsOf(content, journey.steps);
  return content.questions.find((q) => !asked.has(q.id) && eligible(q, tags)) ?? null;
}

/** True when no further question is eligible. */
export function isComplete(content, journey) {
  return nextQuestion(content, journey) === null;
}

/**
 * Answer a question.
 * - If the question is the current (next) question, a new step is added.
 * - If it was answered earlier, this is a re-answer: with the same selection the
 *   journey is returned unchanged; with a different selection every later step
 *   is dropped and this step is replaced.
 * Throws if the question can't be answered now or the selection is invalid.
 */
export function answer(content, journey, questionId, answerIds) {
  const question = findQuestion(content, questionId);
  if (!question) throw new Error(`Unknown question "${questionId}".`);

  const ids = [...new Set(answerIds)];
  for (const id of ids) {
    if (!question.answers.some((a) => a.id === id)) {
      throw new Error(`Question "${questionId}" has no answer "${id}".`);
    }
  }
  if (question.selection === 'single' && ids.length !== 1) {
    throw new Error(`Question "${questionId}" needs exactly one answer.`);
  }
  if (ids.length === 0) {
    throw new Error(`Question "${questionId}" needs at least one answer.`);
  }
  // Keep answers in authored order, so the graph and its ids are stable.
  const ordered = question.answers.map((a) => a.id).filter((id) => ids.includes(id));

  const index = journey.steps.findIndex((s) => s.questionId === questionId);
  if (index === -1) {
    const current = nextQuestion(content, journey);
    if (!current || current.id !== questionId) {
      throw new Error(`Question "${questionId}" is not the current question.`);
    }
    return { steps: [...journey.steps, { questionId, answerIds: ordered }] };
  }

  if (sameSelection(journey.steps[index].answerIds, ordered)) return journey;
  return { steps: [...journey.steps.slice(0, index), { questionId, answerIds: ordered }] };
}

const sameSelection = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

/** The answer ids chosen for a question in this journey, or [] if it hasn't been answered. */
export function chosenAnswers(journey, questionId) {
  return journey.steps.find((s) => s.questionId === questionId)?.answerIds ?? [];
}

// ---------------------------------------------------------------------------
// Graph

export const questionNodeId = (questionId) => `q:${questionId}`;
export const answerNodeId = (questionId, answerId) => `a:${questionId}:${answerId}`;
export const capabilityNodeId = (capabilityId) => `c:${capabilityId}`;
const edgeId = (source, target) => `${source}->${target}`;

/**
 * The chosen answers that bring a capability into the journey: each chosen answer
 * that adds at least one of the capability's tags, in journey order.
 * @returns {{questionId, prompt, answerId, label}[]}
 */
export function capabilityReasons(content, journey, capabilityId) {
  const capability = content.capabilities.find((c) => c.id === capabilityId);
  if (!capability) return [];
  const reasons = [];
  for (const step of journey.steps) {
    const question = findQuestion(content, step.questionId);
    for (const answerId of step.answerIds) {
      const a = question.answers.find((x) => x.id === answerId);
      if (a.tags.some((t) => capability.tags.includes(t))) {
        reasons.push({ questionId: question.id, prompt: question.prompt, answerId: a.id, label: a.label });
      }
    }
  }
  return reasons;
}

/**
 * Build the journey graph as plain nodes and edges with fixed, content-derived ids.
 *
 * Nodes: { id, type: 'question'|'answer'|'capability', label, ... }
 *   question:   { questionId, current }
 *   answer:     { questionId, answerId }
 *   capability: { capabilityId, snowflake: bool, databricks: bool }
 * Edges: { id, source, target }
 */
export function buildGraph(content, journey) {
  const nodes = [];
  const edges = [];
  const current = nextQuestion(content, journey);

  // The questions on the path, in order: every answered one, then the current one.
  const path = journey.steps.map((s) => ({ question: findQuestion(content, s.questionId), answerIds: s.answerIds }));
  if (current) path.push({ question: current, answerIds: [] });

  path.forEach(({ question, answerIds }, i) => {
    const qId = questionNodeId(question.id);
    nodes.push({
      id: qId,
      type: 'question',
      label: question.prompt,
      questionId: question.id,
      current: current !== null && i === path.length - 1,
    });

    const next = path[i + 1];
    for (const answerId of answerIds) {
      const a = question.answers.find((x) => x.id === answerId);
      const aId = answerNodeId(question.id, a.id);
      nodes.push({ id: aId, type: 'answer', label: a.label, questionId: question.id, answerId: a.id });
      edges.push({ id: edgeId(qId, aId), source: qId, target: aId });
      // Every chosen answer rejoins at the next question asked.
      if (next) {
        const nId = questionNodeId(next.question.id);
        edges.push({ id: edgeId(aId, nId), source: aId, target: nId });
      }
    }
  });

  // Capabilities appear once, linked from every chosen answer that brings them in.
  for (const capability of content.capabilities) {
    const reasons = capabilityReasons(content, journey, capability.id);
    if (reasons.length === 0) continue;
    const cId = capabilityNodeId(capability.id);
    nodes.push({
      id: cId,
      type: 'capability',
      label: capability.name,
      capabilityId: capability.id,
      snowflake: Boolean(capability.snowflake),
      databricks: Boolean(capability.databricks),
    });
    for (const r of reasons) {
      const aId = answerNodeId(r.questionId, r.answerId);
      edges.push({ id: edgeId(aId, cId), source: aId, target: cId });
    }
  }

  return { nodes, edges };
}
