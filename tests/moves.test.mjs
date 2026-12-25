import assert from 'node:assert/strict';
import test from 'node:test';
import {stillness} from '../tools/start/moves.mjs';

const run = (...parts) => parts.flatMap(([n, x]) => Array(n).fill(x));

test('a move that is going from its first frame to its last says nothing', () => {
  assert.deepEqual(stillness(run([90, 0.05])), []);
});
test('waiting to begin, resting at the end and stopping between are each named', () => {
  assert.match(stillness(run([20, 0], [70, 0.05])).join(), /first 0\.7 s/);
  assert.match(stillness(run([60, 0.05], [30, 0.001])).join(), /last 1\.0 s/);
  assert.match(stillness(run([20, 0.05], [40, 0], [20, 0.05])).join(), /50% of the frames/);
  assert.deepEqual(stillness(run([90, 0])), ['nothing in it moves']);
});
