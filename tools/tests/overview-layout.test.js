import { test } from 'node:test';
import assert from 'node:assert/strict';
import { overviewGrid } from '../../site/js/overview-layout.js';

const box = { w: 240, h: 130 };
const gap = { x: 60, y: 70 };

test('a wide canvas keeps all seven stages in one row', () => {
  const g = overviewGrid(7, box, { w: 2400, h: 500 }, gap);
  assert.equal(g.cols, 7);
  assert.equal(g.rows, 1);
  assert.deepEqual(g.positions[0], { x: 120, y: 65 });
  assert.deepEqual(g.positions[6], { x: 6 * 300 + 120, y: 65 });
});

test('the 760 x 600 blog iframe wraps the stages onto more than one row', () => {
  // Canvas roughly what the iframe leaves for the diagram, padding removed.
  const g = overviewGrid(7, box, { w: 680, h: 260 }, gap);
  assert.ok(g.rows > 1, `expected more than one row, got ${g.rows}`);
  // Larger than squeezing all seven into one row.
  const oneRow = Math.min(680 / (7 * 240 + 6 * 60), 260 / 130);
  assert.ok(g.zoom > oneRow);
});

test('boxes read left to right, then down', () => {
  const g = overviewGrid(7, box, { w: 900, h: 600 }, gap);
  const { cols } = g;
  assert.ok(cols > 1 && cols < 7);
  assert.equal(g.positions[1].y, g.positions[0].y);
  assert.ok(g.positions[1].x > g.positions[0].x);
  assert.ok(g.positions[cols].y > g.positions[0].y);
  assert.equal(g.positions[cols].x, g.positions[0].x);
});

test('uses the fewest columns for its number of rows, so rows stay balanced', () => {
  for (let w = 300; w <= 2400; w += 50) {
    const g = overviewGrid(7, box, { w, h: 400 }, gap);
    if (g.cols > 1) assert.notEqual(Math.ceil(7 / (g.cols - 1)), g.rows);
  }
  // Seven boxes on two rows go four and three, not six and one.
  assert.equal(overviewGrid(7, box, { w: 1180, h: 414 }, gap).cols, 4);
});

test('no stages', () => {
  assert.deepEqual(overviewGrid(0, box, { w: 100, h: 100 }, gap), { cols: 0, rows: 0, zoom: 1, positions: [] });
});
