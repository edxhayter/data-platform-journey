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
  if (ids.length > 1 && ids.some((id) => question.answers.find((a) => a.id === id)?.exclusive)) {
    throw new Error(`Question "${questionId}": an exclusive answer can't be combined with another.`);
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
export const setNodeId = (questionId, answerId) => `s:${questionId}:${answerId}`;
export const capabilityNodeId = (capabilityId) => `c:${capabilityId}`;
export const END_NODE_ID = 'end';
// Edge ids are keyed on the answer, because two answers can run between the same two nodes.
export const answerEdgeId = (questionId, answerId) => `e:${questionId}:${answerId}`;
export const setEdgeId = (questionId, answerId) => `e:${questionId}:${answerId}:next`;

const unlocks = (answer, capability) => answer.tags.some((t) => capability.tags.includes(t));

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
      if (unlocks(a, capability)) {
        reasons.push({ questionId: question.id, prompt: question.prompt, answerId: a.id, label: a.label });
      }
    }
  }
  return reasons;
}

/**
 * Walk the journey once: the questions on the path (every answered one, then the
 * current one), and for each chosen answer the capabilities it brings in for the
 * first time (each capability appears once, at the first answer that unlocks it).
 * Shared by buildGraph and buildList so the two views can't disagree.
 */
function walk(content, journey) {
  const current = nextQuestion(content, journey);
  const complete = current === null && journey.steps.length > 0;
  const path = journey.steps.map((s) => ({ question: findQuestion(content, s.questionId), answerIds: s.answerIds, current: false }));
  if (current) path.push({ question: current, answerIds: [], current: true });

  const shown = new Set();
  for (const entry of path) {
    entry.answers = entry.answerIds.map((answerId) => {
      const a = entry.question.answers.find((x) => x.id === answerId);
      const fresh = content.capabilities.filter((c) => !shown.has(c.id) && unlocks(a, c));
      fresh.forEach((c) => shown.add(c.id));
      return { answer: a, fresh };
    });
  }
  return { path, complete };
}

export const stageNodeId = (stage) => `st:${stage}`;

/**
 * Build the journey graph as plain nodes and edges with fixed, content-derived ids.
 *
 * The graph flows: question --answer--> capability set --> next question.
 * - Each chosen answer is an edge labelled with the answer.
 * - An answer that unlocks capabilities not already shown leads to a set holding
 *   them; the set leads to the next question.
 * - An answer that unlocks nothing new goes straight to the next question.
 * - Each capability appears once, in the set of the first answer that unlocks it.
 * - Each question and its sets sit inside a box for the question's stage.
 * - A completed journey ends at an End node.
 * - Stages named in `folded` are folded (see foldStages).
 *
 * Nodes: { id, type, label, ... }  (parent, when present, is a stage or set id)
 *   stage:      { stage, folded?, capabilityCount? }
 *   question:   { questionId, current }
 *   set:        { questionId, answerId }            (a group; its capabilities have parent = set id)
 *   capability: { capabilityId, parent, snowflake: bool, databricks: bool }
 *   end:        {}
 * Edges: { id, source, target, kind: 'answer'|'next', label?, questionId?, answerId?, skip? }
 *   skip is true for an answer edge that goes straight on (it skips the set column).
 *
 * Options:
 *   folded    stages drawn as single boxes (see foldStages)
 *   upcoming  draw the stages still ahead as placeholders after the current question
 *   focus     a capability id: in its stage, draw only the path to it (see focusOn)
 */
export function buildGraph(content, journey, { folded = [], upcoming = false, focus = null } = {}) {
  const nodes = [];
  const edges = [];
  const { path, complete } = walk(content, journey);
  const stages = new Set();
  const onwardOf = new Map(); // question node -> the node its answers lead on to

  path.forEach(({ question, answers, current }, i) => {
    const qId = questionNodeId(question.id);
    const inStage = {};
    if (question.stage) {
      const stId = stageNodeId(question.stage);
      if (!stages.has(stId)) {
        stages.add(stId);
        nodes.push({ id: stId, type: 'stage', label: question.stage, stage: question.stage });
      }
      inStage.parent = stId;
    }
    nodes.push({ id: qId, type: 'question', label: question.prompt, questionId: question.id, current, ...inStage });

    // Where this question's answers lead: the next question, or End once complete.
    const next = path[i + 1];
    const onward = next ? questionNodeId(next.question.id) : complete ? END_NODE_ID : null;
    if (onward) onwardOf.set(qId, onward);

    for (const { answer: a, fresh } of answers) {
      const ids = { questionId: question.id, answerId: a.id };
      if (fresh.length > 0) {
        const sId = setNodeId(question.id, a.id);
        nodes.push({ id: sId, type: 'set', label: '', ...ids, ...inStage });
        for (const c of fresh) {
          nodes.push({
            id: capabilityNodeId(c.id),
            type: 'capability',
            label: c.name,
            capabilityId: c.id,
            parent: sId,
            snowflake: Boolean(c.snowflake),
            databricks: Boolean(c.databricks),
          });
        }
        edges.push({ id: answerEdgeId(question.id, a.id), source: qId, target: sId, kind: 'answer', label: a.label, ...ids });
        if (onward) edges.push({ id: setEdgeId(question.id, a.id), source: sId, target: onward, kind: 'next', ...ids });
      } else if (onward) {
        edges.push({ id: answerEdgeId(question.id, a.id), source: qId, target: onward, kind: 'answer', label: a.label, skip: true, ...ids });
      }
    }
  });

  if (complete) nodes.push({ id: END_NODE_ID, type: 'end', label: 'End' });
  const graph = { nodes, edges };
  if (focus) focusOn(graph, focus, onwardOf);

  // The stages still ahead, as plain tiles in a line after the current question, so
  // the reader sees where the journey goes. Each becomes its real stage when reached.
  // Only a stage with a question every journey is asked is sure to come.
  if (upcoming && !complete && path.length) {
    let from = questionNodeId(path.at(-1).question.id);
    const sure = content.questions.filter((q) => q.stage && !q.showIf).map((q) => q.stage);
    for (const stage of new Set(sure)) {
      const stId = stageNodeId(stage);
      if (stages.has(stId)) continue;
      graph.nodes.push({ id: stId, type: 'stage', label: stage, stage, folded: true, upcoming: true });
      graph.edges.push({ id: `u:${stId}`, source: from, target: stId, kind: 'upcoming' });
      from = stId;
    }
  }

  return foldStages(graph, folded);
}

/**
 * Focus on one capability, in place: in its stage, keep only the answer that brought
 * it in and the capability itself. Every other answer, set and capability in that
 * stage goes; a question left with nothing leading on gets a plain line to the node
 * after it, so the flow stays joined. Does nothing if the capability is not drawn.
 */
function focusOn(graph, capabilityId, onwardOf) {
  const cap = graph.nodes.find((n) => n.type === 'capability' && n.capabilityId === capabilityId);
  const set = cap && graph.nodes.find((n) => n.id === cap.parent);
  if (!set) return;
  const stage = set.parent;
  // The stage still says how many capabilities it holds in all.
  const stageNode = stage && graph.nodes.find((n) => n.id === stage);
  if (stageNode) {
    const sets = new Set(graph.nodes.filter((n) => n.type === 'set' && n.parent === stage).map((n) => n.id));
    stageNode.focusCount = graph.nodes.filter((n) => n.type === 'capability' && sets.has(n.parent)).length;
  }
  const gone = new Set();
  for (const n of graph.nodes) {
    const otherSet = n.type === 'set' && n.id !== set.id && (stage ? n.parent === stage : true);
    if (otherSet) gone.add(n.id);
    if (n.type === 'capability' && (gone.has(n.parent) || (n.parent === set.id && n.id !== cap.id))) gone.add(n.id);
  }
  const questions = new Set(graph.nodes
    .filter((n) => n.type === 'question' && (stage ? n.parent === stage : n.id === questionNodeId(set.questionId)))
    .map((n) => n.id));
  const keptAnswer = answerEdgeId(set.questionId, set.answerId);
  graph.edges = graph.edges.filter((e) => {
    if (gone.has(e.source) || gone.has(e.target)) return false;
    return !(e.kind === 'answer' && questions.has(e.source) && e.id !== keptAnswer);
  });
  for (const q of questions) {
    const target = onwardOf.get(q);
    if (target && !graph.edges.some((e) => e.source === q)) {
      graph.edges.push({ id: `f:${q}`, source: q, target, kind: 'next' });
    }
  }
  graph.nodes = graph.nodes.filter((n) => !gone.has(n.id));
}

/**
 * Fold stages into single boxes. Everything inside a folded stage is removed; the
 * stage node is marked folded with the number of capabilities it holds. Edges that
 * cross its border are re-pointed at the stage node, edges inside it are dropped,
 * and edges that end up joining the same two nodes merge into one. A re-pointed
 * edge keeps its answer label only when it stands for a single answer.
 */
export function foldStages(graph, folded) {
  const foldedIds = new Set(folded.map(stageNodeId));
  if (![...foldedIds].some((id) => graph.nodes.some((n) => n.id === id))) return graph;

  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const stageOf = (id) => {
    let n = byId.get(id);
    while (n && n.type !== 'stage') n = byId.get(n.parent);
    return n?.id;
  };
  const isFoldedInside = (n) => n.type !== 'stage' && foldedIds.has(stageOf(n.id));
  const endpoint = (id) => (foldedIds.has(stageOf(id)) ? stageOf(id) : id);

  const nodes = graph.nodes
    .filter((n) => !isFoldedInside(n))
    .map((n) => {
      if (!foldedIds.has(n.id)) return n;
      const capabilityCount = graph.nodes.filter((x) => x.type === 'capability' && stageOf(x.id) === n.id).length;
      return { ...n, folded: true, capabilityCount };
    });

  const edges = [];
  const merged = new Map(); // "source>target" -> edges re-pointed onto that pair
  for (const e of graph.edges) {
    const source = endpoint(e.source);
    const target = endpoint(e.target);
    if (source === target) continue;
    if (source === e.source && target === e.target) {
      edges.push(e);
      continue;
    }
    const key = `${source}>${target}`;
    if (!merged.has(key)) merged.set(key, []);
    merged.get(key).push(e);
  }
  for (const [key, group] of merged) {
    const [source, target] = key.split('>');
    const one = group.length === 1 && group[0].kind === 'answer' ? { label: group[0].label } : {};
    edges.push({ id: `f:${key}`, source, target, kind: 'next', ...one });
  }
  return { nodes, edges };
}

/**
 * The questions in the journey for which every answer brings the capability in.
 * A capability brought in this way is one every journey has, whatever the reader picks.
 * @returns {string[]} question ids, in journey order
 */
export function everyAnswerQuestions(content, journey, capabilityId) {
  const capability = content.capabilities.find((c) => c.id === capabilityId);
  if (!capability) return [];
  return journey.steps
    .map((s) => findQuestion(content, s.questionId))
    .filter((q) => q.answers.every((a) => unlocks(a, capability)))
    .map((q) => q.id);
}

/**
 * The journey as a list: stages in journey order, each with its questions, each
 * with its chosen answers and the capabilities each answer brings in for the first time.
 * @returns {{ complete: boolean, stages: { stage, questions: { questionId, prompt, current,
 *   answers: { answerId, label, capabilities: { capabilityId, name }[] }[] }[] }[] }}
 */
export function buildList(content, journey) {
  const { path, complete } = walk(content, journey);
  const stages = [];
  for (const { question, answers, current } of path) {
    const stage = question.stage ?? '';
    let group = stages[stages.length - 1];
    if (!group || group.stage !== stage) {
      group = { stage, questions: [] };
      stages.push(group);
    }
    group.questions.push({
      questionId: question.id,
      prompt: question.prompt,
      current,
      answers: answers.map(({ answer: a, fresh }) => ({
        answerId: a.id,
        label: a.label,
        capabilities: fresh.map((c) => ({ capabilityId: c.id, name: c.name })),
      })),
    });
  }
  return { complete, stages };
}

// ---------------------------------------------------------------------------
// Journey in the address: "arrival:files,records;storage:open"

/** The journey as text for a `#j=` address, e.g. "arrival:files,records;storage:open". */
export function encodeJourney(journey) {
  return journey.steps
    .map((s) => `${encodeURIComponent(s.questionId)}:${s.answerIds.map(encodeURIComponent).join(',')}`)
    .join(';');
}

/**
 * Rebuild a journey from `encodeJourney` text (with or without a leading "#j=").
 * The steps are replayed in order through `answer`; replay stops at the first
 * part that is malformed, names an unknown question or answer, or names a
 * question that is not the current one. Everything before that part is kept.
 */
export function decodeJourney(content, text) {
  let journey = startJourney();
  const body = String(text ?? '').replace(/^#?j=/, '');
  if (!body) return journey;
  for (const part of body.split(';')) {
    const match = /^([^:]+):(.+)$/.exec(part);
    if (!match) break;
    try {
      const questionId = decodeURIComponent(match[1]);
      const answerIds = match[2].split(',').map(decodeURIComponent);
      if (journey.steps.some((s) => s.questionId === questionId)) break;
      journey = answer(content, journey, questionId, answerIds);
    } catch {
      break;
    }
  }
  return journey;
}

/** The journey part of an address hash ("#j=..."), or null when the hash has none. */
export function journeyFromHash(hash) {
  const match = /^#j=(.*)$/.exec(hash ?? '');
  return match ? match[1] : null;
}
