import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkContent } from '../src/content-check.js';

// A small valid baseline. Each test copies it and breaks one thing.
function validContent() {
  return {
    questions: [
      {
        id: 'q1',
        prompt: 'Which workloads?',
        selection: 'multi',
        answers: [
          { id: 'a', label: 'Analytics', tags: ['analytics'] },
          { id: 'b', label: 'Streaming', tags: ['streaming'] },
        ],
      },
      {
        id: 'q2',
        prompt: 'How fresh?',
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
  const q = JSON.parse(readFileSync(new URL('../content/questions.json', import.meta.url)));
  const c = JSON.parse(readFileSync(new URL('../content/capabilities.json', import.meta.url)));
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

test('more than three links is reported', () => {
  const c = validContent();
  const link = c.capabilities[0].snowflake.links[0];
  c.capabilities[0].snowflake.links = [link, link, link, link];
  assert.ok(hasProblem(checkContent(c), 'Capability "cap1", snowflake', 'between 1 and 3'));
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
