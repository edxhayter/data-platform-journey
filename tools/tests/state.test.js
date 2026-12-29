import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../site/js/state.js';

const content = {
  questions: [
    { id: 'q1', prompt: 'One?', stage: 'A', selection: 'single', answers: [{ id: 'a', label: 'A', tags: ['t'] }] },
    { id: 'q2', prompt: 'Two?', stage: 'B', selection: 'single', answers: [{ id: 'b', label: 'B', tags: [] }] },
  ],
  capabilities: [],
};

describe('Start over and undo', () => {
  test('Start over offers the cleared journey back', () => {
    const store = createStore(content);
    store.answer('q1', ['a']);
    store.setStageFold('A', 'folded');
    const before = store.get();
    store.restart();
    assert.equal(store.get().journey.steps.length, 0);
    assert.deepEqual(store.get().stageOverrides, {});
    store.undoRestart();
    assert.equal(store.get().journey, before.journey);
    assert.deepEqual(store.get().stageOverrides, { A: 'folded' });
    assert.equal(store.get().cleared, null);
  });

  test('answering again ends the offer', () => {
    const store = createStore(content);
    store.answer('q1', ['a']);
    store.restart();
    store.answer('q1', ['a']);
    assert.equal(store.get().cleared, null);
    const journey = store.get().journey;
    store.undoRestart();
    assert.equal(store.get().journey, journey);
  });

  test('nothing to undo when nothing was answered', () => {
    const store = createStore(content);
    store.restart();
    assert.equal(store.get().cleared, null);
  });

  test('dismissing ends the offer', () => {
    const store = createStore(content);
    store.answer('q1', ['a']);
    store.restart();
    store.dismissUndo();
    assert.equal(store.get().cleared, null);
  });
});
