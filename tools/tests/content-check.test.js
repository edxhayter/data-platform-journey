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
        fits: { in: 'Events from apps', out: 'Rows ready in seconds' },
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
  // Until phase 4 task 2.3 adds the agreed text, the missing fits and example are expected.
  // Remove this filter in task 2.3.
  const pending = /: (missing fits|missing example)/;
  const problems = checkContent({ questions: q.questions, capabilities: c.capabilities });
  assert.deepEqual(problems.filter((p) => !pending.test(p)), []);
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

test('a capability with fits and an example is allowed', () => {
  const c = validContent();
  c.capabilities[0].fits = { in: 'Files in cloud storage', out: 'Tables ready to query' };
  c.capabilities[0].example = "A retailer's till files land in cloud storage every few minutes and load into a sales table as they arrive.";
  assert.deepEqual(checkContent(c), []);
});

test('missing fits is reported', () => {
  const c = validContent();
  delete c.capabilities[0].fits;
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'missing fits'));
});

test('a missing or empty fits phrase is reported', () => {
  for (const [side, value] of [['in', undefined], ['in', ''], ['out', '  '], ['out', 7]]) {
    const c = validContent();
    c.capabilities[0].fits[side] = value;
    assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', `fits.${side}`), `${side}=${JSON.stringify(value)}`);
  }
});

test('a fits phrase of 40 characters is allowed and 41 is reported', () => {
  const c = validContent();
  c.capabilities[0].fits.in = 'x'.repeat(40);
  assert.deepEqual(checkContent(c), []);
  c.capabilities[0].fits.out = 'x'.repeat(41);
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1"', 'fits.out', '41 characters'));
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
