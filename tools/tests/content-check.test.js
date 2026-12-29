import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkContent } from '../../site/js/content-check.js';

// A small valid baseline. Each test copies it and breaks one thing.
function validContent() {
  return {
    questions: [
      {
        id: 'q1',
        prompt: 'Which workloads?',
        stage: 'Get it in',
        selection: 'multi',
        answers: [
          { id: 'a', label: 'Analytics', tags: ['analytics'] },
          { id: 'b', label: 'Streaming', tags: ['streaming'] },
        ],
      },
      {
        id: 'q2',
        prompt: 'How fresh?',
        stage: 'Keep it fresh',
        selection: 'single',
        showIf: { any: ['streaming'] },
        answers: [
          { id: 'fast', label: 'Seconds', tags: ['real-time'] },
          { id: 'slow', label: 'Daily', tags: [] },
        ],
      },
    ],
    capabilities: [
      {
        id: 'cap1',
        name: 'Streaming ingestion',
        summary: 'Low-latency loading.',
        example: 'A delivery firm tracks van positions as they arrive.',
        tags: ['streaming', 'real-time'],
        snowflake: {
          products: ['Snowpipe Streaming'],
          summary: 'Write-up.',
          links: [{ label: 'Docs', url: 'https://docs.snowflake.com/' }],
        },
        databricks: {
          products: ['Structured Streaming'],
          summary: 'Write-up.',
          links: [{ label: 'Docs', url: 'https://docs.databricks.com/' }],
        },
      },
    ],
  };
}

const hasProblem = (problems, ...fragments) =>
  problems.some((p) => fragments.every((f) => p.includes(f)));

test('valid content has no problems', () => {
  assert.deepEqual(checkContent(validContent()), []);
});

test('the real content files are valid', () => {
  const q = JSON.parse(readFileSync(new URL('../../site/content/questions.json', import.meta.url)));
  const c = JSON.parse(readFileSync(new URL('../../site/content/capabilities.json', import.meta.url)));
  assert.deepEqual(checkContent({ questions: q.questions, capabilities: c.capabilities }), []);
});

test('missing top-level arrays are reported', () => {
  const problems = checkContent({});
  assert.ok(hasProblem(problems, 'questions'));
  assert.ok(hasProblem(problems, 'capabilities'));
});

test('a question with fewer than two answers is reported', () => {
  const c = validContent();
  c.questions[0].answers = [c.questions[0].answers[0]];
  assert.ok(hasProblem(checkContent(c), 'Question "q1"', 'at least two answers'));
});

test('an unknown selection mode is reported', () => {
  const c = validContent();
  c.questions[0].selection = 'many';
  assert.ok(hasProblem(checkContent(c), 'Question "q1"', 'selection'));
});

test('a missing prompt is reported', () => {
  const c = validContent();
  delete c.questions[0].prompt;
  assert.ok(hasProblem(checkContent(c), 'Question "q1"', 'prompt'));
});

test('a duplicate question id is reported', () => {
  const c = validContent();
  c.questions[1].id = 'q1';
  assert.ok(hasProblem(checkContent(c), 'Duplicate question id "q1"'));
});

test('a duplicate answer id within a question is reported', () => {
  const c = validContent();
  c.questions[0].answers[1].id = 'a';
  assert.ok(hasProblem(checkContent(c), 'Question "q1"', 'duplicate answer id "a"'));
});

test('the same answer id in different questions is allowed', () => {
  const c = validContent();
  c.questions[1].answers[0].id = 'a';
  assert.deepEqual(checkContent(c), []);
});

test('an answer with no tags is allowed', () => {
  const c = validContent();
  assert.deepEqual(c.questions[1].answers[1].tags, []);
  assert.deepEqual(checkContent(c), []);
});

test('a showIf with neither any nor all is reported', () => {
  const c = validContent();
  c.questions[1].showIf = {};
  assert.ok(hasProblem(checkContent(c), 'Question "q2"', 'showIf'));
});

test('a showIf using an unknown tag is reported', () => {
  const c = validContent();
  c.questions[1].showIf = { all: ['iot'] };
  assert.ok(hasProblem(checkContent(c), 'Question "q2"', '"iot"', 'no answer adds'));
});

test('a duplicate capability id is reported', () => {
  const c = validContent();
  c.capabilities.push({ ...structuredClone(c.capabilities[0]) });
  assert.ok(hasProblem(checkContent(c), 'Duplicate capability id "cap1"'));
});

test('a capability on one platform only is allowed', () => {
  const c = validContent();
  delete c.capabilities[0].snowflake;
  assert.deepEqual(checkContent(c), []);
});

test('a capability with no platform entry is reported', () => {
  const c = validContent();
  delete c.capabilities[0].snowflake;
  delete c.capabilities[0].databricks;
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'Snowflake entry'));
});

test('a link that is not https is reported', () => {
  const c = validContent();
  c.capabilities[0].databricks.links[0].url = 'http://docs.databricks.com/';
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1", databricks', 'https://'));
});

test('three links is reported', () => {
  const c = validContent();
  const link = c.capabilities[0].snowflake.links[0];
  c.capabilities[0].snowflake.links = [link, link, link];
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1", snowflake', 'links'));
});

test('two links is allowed', () => {
  const c = validContent();
  const link = c.capabilities[0].snowflake.links[0];
  c.capabilities[0].snowflake.links = [link, link];
  assert.deepEqual(checkContent(c), []);
});

test('zero links is reported', () => {
  const c = validContent();
  c.capabilities[0].databricks.links = [];
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1", databricks', 'links'));
});

test('a platform entry with no products is reported', () => {
  const c = validContent();
  c.capabilities[0].snowflake.products = [];
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1", snowflake', 'products'));
});

test('a capability tag no answer adds is reported', () => {
  const c = validContent();
  c.capabilities[0].tags = ['streaming', 'iot'];
  const problems = checkContent(c);
  assert.ok(hasProblem(problems, 'Capability "cap1"', '"iot"', 'no answer adds'));
  assert.ok(!hasProblem(problems, 'can never appear'));
});

test('a capability that can never appear is reported', () => {
  const c = validContent();
  c.capabilities[0].tags = ['iot'];
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'can never appear'));
});

test('several problems are all reported in one run', () => {
  const c = validContent();
  c.questions[1].id = 'q1';
  delete c.capabilities[0].snowflake;
  delete c.capabilities[0].databricks;
  const problems = checkContent(c);
  assert.ok(hasProblem(problems, 'Duplicate question id "q1"'));
  assert.ok(hasProblem(problems, 'Capability "cap1"', 'Snowflake entry'));
});

// Phase 2: optional fields and limits

const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');

test('a question with a hint is allowed', () => {
  const c = validContent();
  c.questions[0].hint = 'Ingestion is the word for getting data into the platform.';
  assert.deepEqual(checkContent(c), []);
});

test('an empty or non-string hint is reported', () => {
  for (const hint of ['', '   ', 42]) {
    const c = validContent();
    c.questions[0].hint = hint;
    assert.ok(hasProblem(checkContent(c), 'Question "q1"', 'hint'), `hint ${JSON.stringify(hint)}`);
  }
});

test('an answer with a description is allowed', () => {
  const c = validContent();
  c.questions[0].answers[0].label = 'Files through the day';
  c.questions[0].answers[0].description = 'Files land in cloud storage a few at a time and need loading as they arrive.';
  assert.deepEqual(checkContent(c), []);
});

test('an empty or non-string description is reported', () => {
  for (const description of ['', 7]) {
    const c = validContent();
    c.questions[0].answers[1].description = description;
    assert.ok(hasProblem(checkContent(c), 'Question "q1", answer "b"', 'description'));
  }
});

test('an answer label of 30 characters is allowed', () => {
  const c = validContent();
  c.questions[0].answers[0].label = 'x'.repeat(30);
  assert.deepEqual(checkContent(c), []);
});

test('an answer label of 31 characters is reported', () => {
  const c = validContent();
  c.questions[0].answers[0].label = 'x'.repeat(31);
  assert.ok(hasProblem(checkContent(c), 'Question "q1", answer "a"', 'label', '31'));
});

test('a capability summary of 60 words is allowed and 61 is reported', () => {
  const c = validContent();
  c.capabilities[0].summary = words(60);
  assert.deepEqual(checkContent(c), []);
  c.capabilities[0].summary = words(61);
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'summary', '61 words'));
});

test('a platform write-up of 40 words is allowed and 41 is reported', () => {
  const c = validContent();
  c.capabilities[0].snowflake.summary = words(40);
  assert.deepEqual(checkContent(c), []);
  c.capabilities[0].snowflake.summary = words(41);
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1", snowflake', 'write-up', '41 words'));
});

test('a platform entry with a note is allowed', () => {
  const c = validContent();
  c.capabilities[0].snowflake.note = 'Fail-safe keeps a further 7-day copy that only Snowflake support can recover.';
  assert.deepEqual(checkContent(c), []);
});

test('an empty or non-string note is reported', () => {
  for (const note of ['', ['x']]) {
    const c = validContent();
    c.capabilities[0].databricks.note = note;
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1", databricks', 'note'));
  }
});

test('a note of 30 words is allowed and 31 is reported', () => {
  const c = validContent();
  c.capabilities[0].databricks.note = words(30);
  assert.deepEqual(checkContent(c), []);
  c.capabilities[0].databricks.note = words(31);
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1", databricks', 'note', '31 words'));
});

test('question without a stage is reported', () => {
  for (const stage of [undefined, '', 7]) {
    const c = validContent();
    c.questions[0].stage = stage;
    assert.ok(hasProblem(checkContent(c), 'Question "q1"', 'stage'), String(stage));
  }
});

test('a stage split by another stage is reported', () => {
  const c = validContent();
  c.questions.push({ ...c.questions[0], id: 'q3', stage: 'Get it in', showIf: undefined });
  assert.ok(hasProblem(checkContent(c), 'Stage "Get it in"', 'next to each other'));
});

test('consecutive questions may share a stage', () => {
  const c = validContent();
  c.questions[1].stage = 'Get it in';
  assert.deepEqual(checkContent(c), []);
});

test('a question with a key phrase from its prompt is allowed', () => {
  const c = validContent();
  c.questions[0].prompt = 'Once it is running, what do you want to keep an eye on?';
  c.questions[0].keyPhrase = 'keep an eye on';
  assert.deepEqual(checkContent(c), []);
});

test('an empty or non-string key phrase is reported', () => {
  for (const keyPhrase of ['', '   ', 42]) {
    const c = validContent();
    c.questions[0].keyPhrase = keyPhrase;
    assert.ok(hasProblem(checkContent(c), 'Question "q1"', 'keyPhrase'), `keyPhrase ${JSON.stringify(keyPhrase)}`);
  }
});

test('a key phrase missing from the prompt, or in it twice, is reported', () => {
  const missing = validContent();
  missing.questions[0].prompt = 'How does your data arrive?';
  missing.questions[0].keyPhrase = 'keep an eye on';
  assert.ok(hasProblem(checkContent(missing), 'Question "q1"', 'exactly once'));
  const twice = validContent();
  twice.questions[0].prompt = 'Is data in the same place as data out?';
  twice.questions[0].keyPhrase = 'data';
  assert.ok(hasProblem(checkContent(twice), 'Question "q1"', 'exactly once'));
});

test('an exclusive answer in a multi question is accepted', () => {
  const c = validContent();
  c.questions[0].answers.push({ id: 'none', label: 'None of these', tags: [], exclusive: true });
  assert.deepEqual(checkContent(c), []);
});

test('an exclusive answer in a single question is refused', () => {
  const c = validContent();
  c.questions[1].answers[1].exclusive = true;
  assert.ok(hasProblem(checkContent(c), 'q2', 'exclusive'));
});

test('exclusive must be true if present', () => {
  const c = validContent();
  c.questions[0].answers[0].exclusive = 'yes';
  assert.ok(hasProblem(checkContent(c), 'q1', 'exclusive'));
});

test('a missing or empty example is reported', () => {
  for (const value of [undefined, '', '   ']) {
    const c = validContent();
    c.capabilities[0].example = value;
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'missing example'));
  }
});

test('an example of 30 words is allowed and 31 is reported', () => {
  const c = validContent();
  c.capabilities[0].example = Array(30).fill('word').join(' ');
  assert.deepEqual(checkContent(c), []);
  c.capabilities[0].example = Array(31).fill('word').join(' ');
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'example', '31 words'));
});

test('an example that names a platform is reported, in any case', () => {
  for (const name of ['Snowflake', 'databricks', 'DATABRICKS']) {
    const c = validContent();
    c.capabilities[0].example = `A team loads files into ${name} every hour.`;
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'example names'), name);
  }
});

// Key terms, steps and code (all optional)
const termList = (n) => Array.from({ length: n }, (_, k) => ({ term: `Term ${k + 1}`, meaning: 'What it means.' }));
const stepList = (n) => Array.from({ length: n }, (_, k) => `Step ${k + 1}`);
const codeOf = (lines, width = 10, language = 'sql') => ({ language, text: Array(lines).fill('x'.repeat(width)).join('\n') });

test('key terms, steps and code within their limits are allowed', () => {
  const c = validContent();
  const cap = c.capabilities[0];
  cap.terms = termList(4);
  cap.snowflake.terms = termList(3);
  cap.databricks.terms = termList(1);
  cap.terms[0].term = 'x'.repeat(32);
  cap.terms[1].meaning = Array(20).fill('word').join(' ');
  cap.snowflake.steps = stepList(5);
  cap.snowflake.steps[0] = 'x'.repeat(32);
  cap.databricks.steps = stepList(3);
  cap.snowflake.code = codeOf(12, 72);
  cap.databricks.code = codeOf(1, 10, 'python');
  assert.deepEqual(checkContent(c), []);
});

test('a capability without key terms, steps or code is allowed', () => {
  assert.deepEqual(checkContent(validContent()), []);
});

test('key terms out of bounds are reported', () => {
  const cases = [
    (cap) => { cap.terms = []; },
    (cap) => { cap.terms = termList(5); },
    (cap) => { cap.terms = 'Stage'; },
    (cap) => { cap.terms = termList(2); cap.terms[0].meaning = ''; },
    (cap) => { cap.terms = termList(2); cap.terms[1].term = 'x'.repeat(33); },
    (cap) => { cap.terms = termList(2); cap.terms[0].meaning = Array(21).fill('word').join(' '); },
  ];
  cases.forEach((breakIt, k) => {
    const c = validContent();
    breakIt(c.capabilities[0]);
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'term'), `case ${k + 1}`);
  });
});

test('steps out of bounds are reported, naming the platform', () => {
  const cases = [
    (e) => { e.steps = stepList(2); },
    (e) => { e.steps = stepList(6); },
    (e) => { e.steps = stepList(3); e.steps[1] = 'x'.repeat(33); },
    (e) => { e.steps = stepList(3); e.steps[2] = ''; },
  ];
  cases.forEach((breakIt, k) => {
    const c = validContent();
    breakIt(c.capabilities[0].snowflake);
    c.capabilities[0].databricks.steps = stepList(3);
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1", snowflake', 'step'), `case ${k + 1}`);
  });
});

test('code out of bounds is reported, naming the platform', () => {
  const cases = [
    (e) => { e.code = codeOf(13); },
    (e) => { e.code = codeOf(2, 73); },
    (e) => { e.code = { language: 'sql', text: 'SELECT\t1' }; },
    (e) => { e.code = { language: 'scala', text: 'val x = 1' }; },
    (e) => { e.code = { language: 'sql', text: '' }; },
  ];
  cases.forEach((breakIt, k) => {
    const c = validContent();
    breakIt(c.capabilities[0].databricks);
    c.capabilities[0].snowflake.code = codeOf(2);
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1", databricks', 'code'), `case ${k + 1}`);
  });
});

test('a trailing newline in code does not count as a line', () => {
  const c = validContent();
  c.capabilities[0].snowflake.code = { language: 'sql', text: Array(12).fill('SELECT 1;').join('\n') + '\n' };
  c.capabilities[0].databricks.code = codeOf(2, 10, 'python');
  assert.deepEqual(checkContent(c), []);
});

test('steps or code on one platform only are reported', () => {
  for (const field of ['steps', 'code']) {
    const c = validContent();
    c.capabilities[0].snowflake[field] = field === 'steps' ? stepList(3) : codeOf(2);
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', `${field} is on snowflake only`), field);
  }
});

test('steps or code on a one-platform capability are allowed', () => {
  const c = validContent();
  delete c.capabilities[0].databricks;
  c.capabilities[0].snowflake.steps = stepList(3);
  c.capabilities[0].snowflake.code = codeOf(2);
  assert.deepEqual(checkContent(c), []);
});

test('platform terms out of bounds are reported, naming the platform', () => {
  for (const breakIt of [(e) => { e.terms = []; }, (e) => { e.terms = termList(4); }, (e) => { e.terms = [{ term: 'Stage', meaning: '' }]; }]) {
    const c = validContent();
    breakIt(c.capabilities[0].snowflake);
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1", snowflake', 'term'));
  }
});

test('platform terms on one platform only are allowed', () => {
  const c = validContent();
  c.capabilities[0].snowflake.terms = termList(1);
  assert.deepEqual(checkContent(c), []);
});

test('YAML code is allowed', () => {
  const c = validContent();
  c.capabilities[0].snowflake.code = codeOf(2);
  c.capabilities[0].databricks.code = { language: 'yaml', text: 'resources:\n  jobs:\n    nightly: {}' };
  assert.deepEqual(checkContent(c), []);
});
