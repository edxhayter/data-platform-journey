import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  startJourney, restart, tagsOf, eligible, nextQuestion, isComplete, answer, chosenAnswers,
  capabilityReasons, buildGraph, everyAnswerQuestions, buildList,
  encodeJourney, decodeJourney, journeyFromHash,
} from '../../site/js/engine.js';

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
    for (const n of g.nodes.filter((x) => x.parent)) assert.ok(['set', 'stage'].includes(node(g, n.parent).type), n.id);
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

// Fixture with stages: two questions share "Prepare", and "store" is unlocked by
// every answer of its question (like the catalog in the real content).
const staged = {
  questions: [
    { id: 'in', prompt: 'Arrive?', stage: 'Get', selection: 'multi', answers: [
      { id: 'files', label: 'Files', tags: ['files'] },
      { id: 'stream', label: 'Stream', tags: ['stream'] },
    ] },
    { id: 'keep', prompt: 'Keep?', stage: 'Store', selection: 'single', answers: [
      { id: 'open', label: 'Open', tags: ['stored', 'open'] },
      { id: 'closed', label: 'Closed', tags: ['stored'] },
    ] },
    { id: 'quality', prompt: 'Quality?', stage: 'Prepare', selection: 'single', answers: [
      { id: 'yes', label: 'Yes', tags: ['quality'] },
      { id: 'no', label: 'No', tags: [] },
    ] },
    { id: 'python', prompt: 'Python?', stage: 'Prepare', selection: 'single', answers: [
      { id: 'yes', label: 'Yes', tags: ['python'] },
      { id: 'no', label: 'No', tags: [] },
    ] },
    { id: 'use', prompt: 'Use?', stage: 'Use', selection: 'single', answers: [
      { id: 'dash', label: 'Dashboards', tags: ['dash'] },
      { id: 'none', label: 'Nothing', tags: [] },
    ] },
  ],
  capabilities: [
    { id: 'load', name: 'File loading', tags: ['files'], snowflake: {}, databricks: {} },
    { id: 'ingest', name: 'Streaming', tags: ['stream'], snowflake: {}, databricks: {} },
    { id: 'catalog', name: 'Catalog', tags: ['stored'], snowflake: {}, databricks: {} },
    { id: 'formats', name: 'Open formats', tags: ['open'], snowflake: {}, databricks: {} },
    { id: 'dq', name: 'Data quality', tags: ['quality'], snowflake: {}, databricks: {} },
    { id: 'py', name: 'Python', tags: ['python'], snowflake: {}, databricks: {} },
    { id: 'dash', name: 'Dashboards', tags: ['dash'], snowflake: {}, databricks: {} },
  ],
};
const runStaged = (...steps) => steps.reduce((j, [q, ids]) => answer(staged, j, q, ids), startJourney());
const fullStaged = () => runStaged(['in', ['files', 'stream']], ['keep', ['open']], ['quality', ['yes']], ['python', ['no']], ['use', ['dash']]);

describe('stages', () => {
  const node = (g, id) => g.nodes.find((n) => n.id === id);

  test('questions and their sets sit in a box for their stage; capabilities stay in their sets', () => {
    const g = buildGraph(staged, runStaged(['in', ['files']]));
    assert.equal(node(g, 'q:in').parent, 'st:Get');
    assert.equal(node(g, 's:in:files').parent, 'st:Get');
    assert.equal(node(g, 'c:load').parent, 's:in:files');
    assert.equal(node(g, 'q:keep').parent, 'st:Store');
  });

  test('two questions in one stage share one stage box', () => {
    const g = buildGraph(staged, fullStaged());
    assert.equal(g.nodes.filter((n) => n.id === 'st:Prepare').length, 1);
    assert.equal(node(g, 'q:quality').parent, 'st:Prepare');
    assert.equal(node(g, 'q:python').parent, 'st:Prepare');
  });

  test('stage boxes follow journey order and come before their contents', () => {
    const g = buildGraph(staged, fullStaged());
    assert.deepEqual(g.nodes.filter((n) => n.type === 'stage').map((n) => n.id), ['st:Get', 'st:Store', 'st:Prepare', 'st:Use']);
    g.nodes.forEach((n, i) => { if (n.parent) assert.ok(g.nodes.findIndex((x) => x.id === n.parent) < i, n.id); });
  });
});

describe('focus on a capability', () => {
  const node = (g, id) => g.nodes.find((n) => n.id === id);
  // Get: files -> load, stream -> ingest; Store: open -> catalog + formats; Prepare: two questions.
  const journey = () => runStaged(['in', ['files', 'stream']], ['keep', ['open']], ['quality', ['yes']], ['python', ['yes']]);

  test('in its stage, only the answer that brought it in and the capability are drawn', () => {
    const g = buildGraph(staged, journey(), { focus: 'load' });
    assert.ok(node(g, 'c:load'));
    assert.equal(node(g, 'c:ingest'), undefined);
    assert.equal(node(g, 's:in:stream'), undefined);
    assert.deepEqual(g.edges.filter((e) => e.source === 'q:in').map((e) => e.id), ['e:in:files']);
    // Other stages are untouched.
    assert.ok(node(g, 'c:catalog') && node(g, 'c:formats') && node(g, 'c:dq'));
  });

  test('other capabilities of the same answer are left out', () => {
    const g = buildGraph(staged, journey(), { focus: 'catalog' });
    assert.ok(node(g, 'c:catalog'));
    assert.equal(node(g, 'c:formats'), undefined);
    assert.ok(node(g, 's:keep:open'));
  });

  test('a question in the same stage keeps a plain line on, so the flow stays joined', () => {
    const g = buildGraph(staged, journey(), { focus: 'dq' });
    assert.equal(node(g, 'c:py'), undefined);
    const on = g.edges.find((e) => e.id === 'f:q:python');
    assert.deepEqual([on.source, on.target, on.kind], ['q:python', 'q:use', 'next']);
    assert.equal(g.edges.some((e) => e.source === 's:python:yes'), false);
  });

  test('an unknown capability changes nothing', () => {
    assert.deepEqual(buildGraph(staged, journey(), { focus: 'nope' }), buildGraph(staged, journey()));
  });

  test('focus and folding work together', () => {
    const g = buildGraph(staged, journey(), { focus: 'load', folded: ['Store', 'Prepare'] });
    assert.equal(node(g, 'st:Store').folded, true);
    assert.ok(node(g, 'c:load'));
  });
});

describe('upcoming stages', () => {
  const node = (g, id) => g.nodes.find((n) => n.id === id);
  test('off by default', () => {
    const g = buildGraph(staged, startJourney());
    assert.equal(g.nodes.some((n) => n.upcoming), false);
  });
  test('the stages ahead follow the current question in content order, as folded tiles', () => {
    const g = buildGraph(staged, runStaged(['in', ['files']]), { upcoming: true });
    const ahead = g.nodes.filter((n) => n.upcoming).map((n) => n.id);
    assert.deepEqual(ahead, ['st:Prepare', 'st:Use']);
    assert.equal(node(g, 'st:Prepare').folded, true);
    const chain = g.edges.filter((e) => e.kind === 'upcoming').map((e) => [e.source, e.target]);
    assert.deepEqual(chain, [['q:keep', 'st:Prepare'], ['st:Prepare', 'st:Use']]);
  });
  test('a stage already reached is not repeated', () => {
    const g = buildGraph(staged, runStaged(['in', ['files']], ['keep', ['open']], ['quality', ['yes']]), { upcoming: true });
    assert.deepEqual(g.nodes.filter((n) => n.upcoming).map((n) => n.id), ['st:Use']);
    assert.equal(node(g, 'st:Prepare').upcoming, undefined);
  });
  test('none once the journey is complete', () => {
    const g = buildGraph(staged, fullStaged(), { upcoming: true });
    assert.equal(g.nodes.some((n) => n.upcoming), false);
  });
});

describe('folding stages', () => {
  const node = (g, id) => g.nodes.find((n) => n.id === id);
  const valid = (g) => {
    const ids = new Set(g.nodes.map((n) => n.id));
    assert.equal(ids.size, g.nodes.length);
    assert.equal(new Set(g.edges.map((e) => e.id)).size, g.edges.length);
    for (const e of g.edges) assert.ok(ids.has(e.source) && ids.has(e.target), `dangling ${e.id}`);
    for (const n of g.nodes) if (n.parent) assert.ok(ids.has(n.parent), `orphan ${n.id}`);
  };

  test('folding a middle stage removes its contents and re-points edges at its box', () => {
    const g = buildGraph(staged, fullStaged(), { folded: ['Prepare'] });
    valid(g);
    assert.equal(node(g, 'q:quality'), undefined);
    assert.equal(node(g, 'c:dq'), undefined);
    assert.equal(node(g, 'st:Prepare').folded, true);
    // Into the folded stage from Store's set, and out of it to the Use question.
    assert.ok(g.edges.some((e) => e.source === 's:keep:open' && e.target === 'st:Prepare'));
    assert.ok(g.edges.some((e) => e.source === 'st:Prepare' && e.target === 'q:use'));
    // Edges inside the stage are gone.
    assert.ok(!g.edges.some((e) => e.source === 'st:Prepare' && e.target === 'st:Prepare'));
  });

  test('folding the first stage merges its outgoing edges into one', () => {
    const g = buildGraph(staged, fullStaged(), { folded: ['Get'] });
    valid(g);
    const out = g.edges.filter((e) => e.source === 'st:Get');
    assert.deepEqual(out.map((e) => e.target), ['q:keep']);
  });

  test('a folded stage counts the capabilities it holds', () => {
    const g = buildGraph(staged, fullStaged(), { folded: ['Get', 'Prepare'] });
    assert.equal(node(g, 'st:Get').capabilityCount, 2);
    assert.equal(node(g, 'st:Prepare').capabilityCount, 1);
    valid(g);
  });

  test('folding adjacent stages joins them directly', () => {
    const g = buildGraph(staged, fullStaged(), { folded: ['Store', 'Prepare'] });
    valid(g);
    assert.ok(g.edges.some((e) => e.source === 'st:Store' && e.target === 'st:Prepare'));
  });

  test('a single answer edge into a folded stage keeps its label', () => {
    const g = buildGraph(staged, fullStaged(), { folded: ['Use'] });
    valid(g);
    const into = g.edges.filter((e) => e.target === 'st:Use');
    assert.deepEqual(into.map((e) => e.label), ['No']);
  });

  test('folding nothing, or a stage not in the journey, leaves the graph unchanged', () => {
    const j = runStaged(['in', ['files']]);
    assert.deepEqual(buildGraph(staged, j, { folded: ['Use'] }), buildGraph(staged, j));
  });
});

describe('every-answer questions', () => {
  test('a capability every answer of an asked question brings in is reported', () => {
    assert.deepEqual(everyAnswerQuestions(staged, fullStaged(), 'catalog'), ['keep']);
  });
  test('a capability brought in by one answer is not', () => {
    assert.deepEqual(everyAnswerQuestions(staged, fullStaged(), 'formats'), []);
    assert.deepEqual(everyAnswerQuestions(staged, fullStaged(), 'load'), []);
  });
  test('an unasked question does not count', () => {
    assert.deepEqual(everyAnswerQuestions(staged, runStaged(['in', ['files']]), 'catalog'), []);
  });
});

describe('journey list', () => {
  test('groups questions by stage in journey order, with answers and their new capabilities', () => {
    const list = buildList(staged, runStaged(['in', ['files', 'stream']], ['keep', ['open']], ['quality', ['yes']]));
    assert.deepEqual(list.stages.map((s) => s.stage), ['Get', 'Store', 'Prepare']);
    const prepare = list.stages[2];
    assert.deepEqual(prepare.questions.map((q) => q.prompt), ['Quality?', 'Python?']);
    assert.deepEqual(prepare.questions[0].answers, [{ answerId: 'yes', label: 'Yes', capabilities: [{ capabilityId: 'dq', name: 'Data quality' }] }]);
    assert.equal(prepare.questions[1].current, true);
    assert.deepEqual(prepare.questions[1].answers, []);
    assert.equal(list.complete, false);
  });

  test('an answer with nothing new lists no capabilities', () => {
    const list = buildList(staged, fullStaged());
    const python = list.stages[2].questions[1];
    assert.deepEqual(python.answers, [{ answerId: 'no', label: 'No', capabilities: [] }]);
  });

  test('a capability is listed once, under the first answer that brings it in', () => {
    const list = buildList(staged, fullStaged());
    const names = list.stages.flatMap((s) => s.questions.flatMap((q) => q.answers.flatMap((a) => a.capabilities.map((c) => c.capabilityId))));
    assert.equal(names.length, new Set(names).size);
    assert.equal(list.complete, true);
    assert.ok(list.stages.every((s) => s.questions.every((q) => !q.current)));
  });
});

describe('journey in the address', () => {
  const full = () => run(['workloads', ['analytics', 'streaming']], ['freshness', ['daily']], ['sensitive', ['yes']]);

  test('encodes steps in order with answers in authored order', () => {
    assert.equal(encodeJourney(full()), 'workloads:analytics,streaming;freshness:daily;sensitive:yes');
  });
  test('an empty journey encodes to empty text', () => {
    assert.equal(encodeJourney(startJourney()), '');
  });
  test('decode reverses encode', () => {
    assert.deepEqual(decodeJourney(content, encodeJourney(full())), full());
  });
  test('accepts a leading #j=', () => {
    assert.deepEqual(decodeJourney(content, '#j=workloads:ml'), run(['workloads', ['ml']]));
  });
  test('empty or missing text gives an empty journey', () => {
    assert.deepEqual(decodeJourney(content, ''), startJourney());
    assert.deepEqual(decodeJourney(content, undefined), startJourney());
  });
  test('an unknown answer stops replay and keeps the answers before it', () => {
    assert.deepEqual(decodeJourney(content, 'workloads:analytics;freshness:hourly;sensitive:yes'),
      run(['workloads', ['analytics']]));
  });
  test('an unknown question stops replay', () => {
    assert.deepEqual(decodeJourney(content, 'workloads:ml;nope:x;sensitive:yes'), run(['workloads', ['ml']]));
  });
  test('a question that is not eligible stops replay', () => {
    // Only ML chosen, so freshness is skipped and sensitive is current.
    assert.deepEqual(decodeJourney(content, 'workloads:ml;freshness:daily'), run(['workloads', ['ml']]));
  });
  test('two answers to a single-choice question stop replay', () => {
    assert.deepEqual(decodeJourney(content, 'workloads:analytics;freshness:daily,seconds'),
      run(['workloads', ['analytics']]));
  });
  test('a repeated question or a malformed part stops replay', () => {
    assert.deepEqual(decodeJourney(content, 'workloads:ml;workloads:analytics'), run(['workloads', ['ml']]));
    assert.deepEqual(decodeJourney(content, 'workloads:ml;garbage'), run(['workloads', ['ml']]));
    assert.deepEqual(decodeJourney(content, 'workloads:%E0%A4%A'), startJourney());
  });
  test('journeyFromHash reads only #j= hashes', () => {
    assert.equal(journeyFromHash('#j=a:b'), 'a:b');
    assert.equal(journeyFromHash('#other'), null);
    assert.equal(journeyFromHash(''), null);
  });
});

describe('exclusive answers', () => {
  const excl = {
    questions: [{
      id: 'prep', prompt: 'Prep?', selection: 'multi',
      answers: [
        { id: 'quality', label: 'Quality', tags: ['quality'] },
        { id: 'python', label: 'Python', tags: ['python'] },
        { id: 'none', label: 'None of these', tags: [], exclusive: true },
      ],
    }],
    capabilities: [],
  };
  test('an exclusive answer on its own is accepted', () => {
    assert.deepEqual(answer(excl, startJourney(), 'prep', ['none']).steps, [{ questionId: 'prep', answerIds: ['none'] }]);
  });
  test('other answers can still be combined', () => {
    assert.equal(answer(excl, startJourney(), 'prep', ['quality', 'python']).steps[0].answerIds.length, 2);
  });
  test('an exclusive answer combined with another is refused', () => {
    assert.throws(() => answer(excl, startJourney(), 'prep', ['quality', 'none']), /exclusive/);
  });
  test('a journey link that combines them stops there', () => {
    assert.deepEqual(decodeJourney(excl, 'prep:quality,none').steps, []);
  });
});
