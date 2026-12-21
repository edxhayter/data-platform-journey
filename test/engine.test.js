import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  startJourney, restart, tagsOf, eligible, nextQuestion, isComplete, answer, chosenAnswers,
  capabilityReasons, buildGraph,
} from '../src/engine.js';

// Fixture covering the awkward cases: multi-select, any/all rules, a skipped
// question, an answer with no tags, a capability brought in by two answers and
// a capability on one platform only.
const content = {
  questions: [
    {
      id: 'workloads', prompt: 'Workloads?', selection: 'multi',
      answers: [
        { id: 'analytics', label: 'Analytics', tags: ['analytics'] },
        { id: 'ml', label: 'ML', tags: ['ml'] },
        { id: 'streaming', label: 'Streaming', tags: ['streaming'] },
      ],
    },
    {
      id: 'freshness', prompt: 'Freshness?', selection: 'single',
      showIf: { any: ['streaming', 'analytics'] },
      answers: [
        { id: 'seconds', label: 'Seconds', tags: ['real-time'] },
        { id: 'daily', label: 'Daily', tags: ['batch'] },
      ],
    },
    {
      id: 'ml-stage', prompt: 'ML stage?', selection: 'single',
      showIf: { all: ['ml', 'streaming'] },
      answers: [
        { id: 'genai', label: 'GenAI', tags: ['genai'] },
        { id: 'custom', label: 'Custom', tags: ['custom-ml'] },
      ],
    },
    {
      id: 'sensitive', prompt: 'Sensitive data?', selection: 'single',
      answers: [
        { id: 'yes', label: 'Yes', tags: ['governance'] },
        { id: 'no', label: 'No', tags: [] },
      ],
    },
  ],
  capabilities: [
    { id: 'stream', name: 'Streaming ingestion', tags: ['streaming', 'real-time'], snowflake: {}, databricks: {} },
    { id: 'bi', name: 'BI serving', tags: ['analytics'], snowflake: {}, databricks: {} },
    { id: 'dbonly', name: 'DB only', tags: ['custom-ml'], databricks: {} },
    { id: 'gov', name: 'Governance', tags: ['governance'], snowflake: {}, databricks: {} },
  ],
};

const run = (...steps) =>
  steps.reduce((j, [q, ids]) => answer(content, j, q, ids), startJourney());

describe('eligibility', () => {
  test('no rule is always eligible', () => {
    assert.equal(eligible(content.questions[0], new Set()), true);
  });
  test('any: one matching tag is enough', () => {
    assert.equal(eligible(content.questions[1], new Set(['analytics'])), true);
  });
  test('any: no matching tag is not eligible', () => {
    assert.equal(eligible(content.questions[1], new Set(['ml'])), false);
  });
  test('all: every tag is needed', () => {
    assert.equal(eligible(content.questions[2], new Set(['ml'])), false);
    assert.equal(eligible(content.questions[2], new Set(['ml', 'streaming'])), true);
  });
  test('any and all together must both hold', () => {
    const q = { showIf: { any: ['a', 'b'], all: ['c'] } };
    assert.equal(eligible(q, new Set(['a'])), false);
    assert.equal(eligible(q, new Set(['b', 'c'])), true);
  });
});

describe('question flow', () => {
  test('starts with the first question eligible with no tags', () => {
    assert.equal(nextQuestion(content, startJourney()).id, 'workloads');
  });

  test('answers add their tags', () => {
    const j = run(['workloads', ['analytics', 'streaming']], ['freshness', ['seconds']]);
    assert.deepEqual([...tagsOf(content, j.steps)].sort(), ['analytics', 'real-time', 'streaming']);
  });

  test('a question is shown because of a tag', () => {
    const j = run(['workloads', ['streaming']]);
    assert.equal(nextQuestion(content, j).id, 'freshness');
  });

  test('questions are skipped when their rule is not met', () => {
    const j = run(['workloads', ['ml']]);
    // freshness needs streaming or analytics; ml-stage needs ml AND streaming.
    assert.equal(nextQuestion(content, j).id, 'sensitive');
  });

  test('the journey is complete when no question is eligible', () => {
    const j = run(['workloads', ['ml']], ['sensitive', ['no']]);
    assert.equal(nextQuestion(content, j), null);
    assert.equal(isComplete(content, j), true);
  });

  test('multi-select records several answers in authored order', () => {
    const j = run(['workloads', ['streaming', 'analytics']]);
    assert.deepEqual(chosenAnswers(j, 'workloads'), ['analytics', 'streaming']);
  });

  test('single-select rejects more than one answer', () => {
    const j = run(['workloads', ['streaming']]);
    assert.throws(() => answer(content, j, 'freshness', ['seconds', 'daily']), /exactly one/);
  });

  test('going on with nothing chosen is rejected', () => {
    assert.throws(() => answer(content, startJourney(), 'workloads', []), /at least one/);
  });

  test('a question that is not current cannot be answered', () => {
    assert.throws(() => answer(content, startJourney(), 'sensitive', ['yes']), /not the current/);
  });

  test('an unknown answer is rejected', () => {
    assert.throws(() => answer(content, startJourney(), 'workloads', ['nope']), /no answer "nope"/);
  });
});

describe('re-answering', () => {
  const full = () => run(['workloads', ['analytics', 'streaming']], ['freshness', ['seconds']], ['sensitive', ['yes']]);

  test('keeping the same choice leaves the journey unchanged', () => {
    const j = full();
    assert.equal(answer(content, j, 'workloads', ['streaming', 'analytics']), j);
  });

  test('a different choice drops later answers and recalculates tags', () => {
    const j = answer(content, full(), 'workloads', ['ml']);
    assert.deepEqual(j.steps, [{ questionId: 'workloads', answerIds: ['ml'] }]);
    assert.deepEqual([...tagsOf(content, j.steps)], ['ml']);
    assert.equal(nextQuestion(content, j).id, 'sensitive');
  });

  test('re-answering a middle question keeps earlier answers', () => {
    const j = answer(content, full(), 'freshness', ['daily']);
    assert.deepEqual(j.steps.map((s) => s.questionId), ['workloads', 'freshness']);
    assert.deepEqual(chosenAnswers(j, 'workloads'), ['analytics', 'streaming']);
    assert.equal(nextQuestion(content, j).id, 'sensitive');
  });

  test('restart clears everything', () => {
    const j = restart();
    assert.deepEqual(j.steps, []);
    assert.equal(nextQuestion(content, j).id, 'workloads');
  });
});

describe('graph', () => {
  const ids = (g, type) => g.nodes.filter((n) => !type || n.type === type).map((n) => n.id);
  const edge = (g, id) => g.edges.find((e) => e.id === id);
  const node = (g, id) => g.nodes.find((n) => n.id === id);
  const childrenOf = (g, setId) => g.nodes.filter((n) => n.parent === setId).map((n) => n.id);

  test('at the start only the current first question is shown', () => {
    const g = buildGraph(content, startJourney());
    assert.deepEqual(g.nodes, [{ id: 'q:workloads', type: 'question', label: 'Workloads?', questionId: 'workloads', current: true }]);
    assert.deepEqual(g.edges, []);
  });

  test('answers are labelled edges, not nodes, and only chosen answers are drawn', () => {
    const g = buildGraph(content, run(['workloads', ['analytics', 'streaming']]));
    assert.deepEqual(ids(g, 'answer'), []);
    const fromQ1 = g.edges.filter((e) => e.source === 'q:workloads' && e.kind === 'answer');
    assert.deepEqual(fromQ1.map((e) => e.label), ['Analytics', 'Streaming']);
  });

  test('an answer that unlocks capabilities leads to a set holding them, and the set leads to the next question', () => {
    const g = buildGraph(content, run(['workloads', ['analytics', 'streaming']]));
    assert.deepEqual(edge(g, 'e:workloads:analytics'), {
      id: 'e:workloads:analytics', source: 'q:workloads', target: 's:workloads:analytics',
      kind: 'answer', label: 'Analytics', questionId: 'workloads', answerId: 'analytics',
    });
    assert.deepEqual(childrenOf(g, 's:workloads:analytics'), ['c:bi']);
    assert.deepEqual(childrenOf(g, 's:workloads:streaming'), ['c:stream']);
    // Both sets rejoin at the next question, which is current.
    assert.equal(edge(g, 'e:workloads:analytics:next').target, 'q:freshness');
    assert.equal(edge(g, 'e:workloads:streaming:next').target, 'q:freshness');
    assert.equal(node(g, 'q:freshness').current, true);
    assert.equal(node(g, 'q:workloads').current, false);
  });

  test('an answer that unlocks nothing goes straight to the next question', () => {
    const g = buildGraph(content, run(['workloads', ['ml']]));
    const e = edge(g, 'e:workloads:ml');
    assert.equal(e.source, 'q:workloads');
    assert.equal(e.target, 'q:sensitive');
    assert.equal(e.label, 'ML');
    assert.equal(e.skip, true);
    assert.deepEqual(ids(g, 'set'), []);
  });

  test('a capability unlocked by two answers appears once, where it is first unlocked', () => {
    const g = buildGraph(content, run(['workloads', ['streaming']], ['freshness', ['seconds']]));
    assert.deepEqual(ids(g, 'capability'), ['c:stream']);
    assert.equal(node(g, 'c:stream').parent, 's:workloads:streaming');
    // "Seconds" unlocks nothing new, so it goes straight on.
    assert.equal(edge(g, 'e:freshness:seconds').target, 'q:sensitive');
    assert.equal(edge(g, 'e:freshness:seconds').skip, true);
  });

  test('a set holds only the capabilities not already shown', () => {
    const withRt = { ...content, capabilities: [...content.capabilities, { id: 'rt', name: 'Real-time', tags: ['real-time'], snowflake: {} }] };
    const j = ['workloads', ['streaming']];
    let journey = answer(withRt, startJourney(), ...j);
    journey = answer(withRt, journey, 'freshness', ['seconds']);
    const g = buildGraph(withRt, journey);
    assert.deepEqual(childrenOf(g, 's:freshness:seconds'), ['c:rt']);
    assert.equal(node(g, 'c:stream').parent, 's:workloads:streaming');
  });

  test('capabilities in a set keep content order and carry platform flags', () => {
    const g = buildGraph(content, run(['workloads', ['ml', 'streaming']], ['freshness', ['daily']], ['ml-stage', ['custom']]));
    const dbonly = node(g, 'c:dbonly');
    assert.equal(dbonly.parent, 's:ml-stage:custom');
    assert.equal(dbonly.snowflake, false);
    assert.equal(dbonly.databricks, true);
    const stream = node(g, 'c:stream');
    assert.equal(stream.snowflake && stream.databricks, true);
  });

  test('a completed journey ends at an End node', () => {
    const yes = buildGraph(content, run(['workloads', ['ml']], ['sensitive', ['yes']]));
    assert.ok(ids(yes).includes('end'));
    assert.equal(edge(yes, 'e:sensitive:yes').target, 's:sensitive:yes');
    assert.equal(edge(yes, 'e:sensitive:yes:next').target, 'end');
    assert.ok(yes.nodes.filter((n) => n.type === 'question').every((n) => !n.current));

    const no = buildGraph(content, run(['workloads', ['ml']], ['sensitive', ['no']]));
    assert.equal(edge(no, 'e:sensitive:no').target, 'end');
    assert.equal(edge(no, 'e:sensitive:no').skip, true);
  });

  test('there is no End node while the journey is incomplete', () => {
    assert.ok(!ids(buildGraph(content, run(['workloads', ['ml']]))).includes('end'));
    let j = run(['workloads', ['ml']], ['sensitive', ['yes']]);
    j = answer(content, j, 'workloads', ['analytics']); // reopens: freshness now eligible
    assert.ok(!ids(buildGraph(content, j)).includes('end'));
  });

  test('a capability is removed when its only answer is dropped', () => {
    let j = run(['workloads', ['analytics']], ['freshness', ['daily']], ['sensitive', ['yes']]);
    assert.ok(ids(buildGraph(content, j)).includes('c:gov'));
    j = answer(content, j, 'freshness', ['seconds']); // drops sensitive=yes
    const g = buildGraph(content, j);
    assert.ok(!ids(g).includes('c:gov'));
    assert.ok(!ids(g).includes('s:sensitive:yes'));
    assert.ok(ids(g).includes('q:sensitive')); // asked again as the current question
  });

  test('after a re-answer, a capability moves to the first remaining answer that unlocks it', () => {
    let j = run(['workloads', ['streaming']], ['freshness', ['seconds']]);
    assert.equal(node(buildGraph(content, j), 'c:stream').parent, 's:workloads:streaming');
    j = answer(content, j, 'workloads', ['analytics']); // drops freshness
    j = answer(content, j, 'freshness', ['seconds']);
    const g = buildGraph(content, j);
    assert.equal(node(g, 'c:stream').parent, 's:freshness:seconds');
    assert.equal(edge(g, 'e:freshness:seconds').target, 's:freshness:seconds');
  });

  test('ids are unique, edges join existing nodes, and every parent is a set', () => {
    const g = buildGraph(content, run(['workloads', ['analytics', 'ml', 'streaming']], ['freshness', ['seconds']], ['ml-stage', ['genai']], ['sensitive', ['no']]));
    const nodeIds = new Set(ids(g));
    assert.equal(nodeIds.size, g.nodes.length);
    assert.equal(new Set(g.edges.map((e) => e.id)).size, g.edges.length);
    for (const e of g.edges) assert.ok(nodeIds.has(e.source) && nodeIds.has(e.target), e.id);
    for (const n of g.nodes.filter((x) => x.parent)) assert.equal(node(g, n.parent).type, 'set', n.id);
    // Sets are listed before their children, so they can be added in one go.
    g.nodes.forEach((n, i) => { if (n.parent) assert.ok(g.nodes.findIndex((x) => x.id === n.parent) < i); });
  });
});

describe('capability reasons', () => {
  test('lists each answer that brings the capability in, in journey order', () => {
    const j = run(['workloads', ['streaming']], ['freshness', ['seconds']]);
    assert.deepEqual(capabilityReasons(content, j, 'stream'), [
      { questionId: 'workloads', prompt: 'Workloads?', answerId: 'streaming', label: 'Streaming' },
      { questionId: 'freshness', prompt: 'Freshness?', answerId: 'seconds', label: 'Seconds' },
    ]);
  });
  test('is empty for a capability not in the journey', () => {
    assert.deepEqual(capabilityReasons(content, startJourney(), 'stream'), []);
  });
});
