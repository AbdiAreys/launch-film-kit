import assert from 'node:assert/strict';
import test from 'node:test';
import {after, flow, flowBox, go} from '../src/engine/flow.ts';

const speeds = (v) => v.slice(1).map((x, i) => x - v[i]);
const frames = (n, f) => Array.from({length: n}, (_, i) => f(i));

test('a move is fastest on its own frame, and is there soon after', () => {
  const v = speeds(frames(60, (f) => flow(f, [[0, 0], [20, 1000]])));
  assert.ok(Math.abs(v.indexOf(Math.max(...v)) + 0.5 - 20) <= 1);
  assert.ok(flow(32, [[0, 0], [20, 1000]]) > 950);
  assert.equal(flow(5, [[0, 0], [20, 1000]]), 0);
});

test('told something new on its way, it hands its speed on: no jump and no stop', () => {
  const v = speeds(frames(70, (f) => flow(f, [[0, 0], [20, 1000], [27, 1800]])));
  const jumps = speeds(v).map(Math.abs);
  assert.ok(Math.max(...jumps) < 0.06 * 1000, `speed jumped by ${Math.max(...jumps)}`);
  assert.ok(Math.min(...v.slice(18, 28)) > 40, 'it stood between the two moves');
});

test('it never goes past the place it was sent to', () => {
  assert.ok(Math.max(...frames(90, (f) => flow(f, [[0, 0], [20, 1000]]))) <= 1000);
  assert.ok(Math.max(...frames(90, (f) => go(f, 20))) <= 1);
});

test('a box reaches out with the side in front and draws the other one in', () => {
  const box = (f) => flowBox(f, [[0, {x: 200, y: 400, w: 300, h: 100, r: 20}], [20, {x: 1200, y: 400, w: 300, h: 100, r: 50}]]);
  const wide = frames(60, (f) => box(f).w);
  assert.ok(Math.max(...wide) > 330, 'it does not stretch');
  assert.ok(Math.min(...wide) > 295, 'it shrinks on the way');
  const end = box(70);
  for (const [k, v] of Object.entries({x: 1200, y: 400, w: 300, h: 100, r: 50})) assert.ok(Math.abs(end[k] - v) < 1, `${k} is ${end[k]}`);
});

test('neighbours follow, the far ones later, and never by more than the limit', () => {
  assert.equal(after(0, 0, 0, 0), 0);
  assert.ok(after(340, 0, 0, 0) < after(680, 0, 0, 0));
  assert.equal(after(9000, 0, 0, 0), 12);
});
