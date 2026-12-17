import assert from 'node:assert/strict';
import test from 'node:test';
import {planClips} from './clips.mjs';

test('clips of about 8 s break on cuts near the target', () => {
  const cuts = [1.2, 3.0, 7.5, 9.0, 15.7, 16.4, 22.0];
  const plan = planClips(30, cuts, 8, 24);
  assert.deepEqual(plan.map((c) => c.index), [1, 2, 3, 4]);
  assert.equal(plan[0].start, 0);
  assert.equal(plan.at(-1).end, 30);
  // contiguous and no gaps
  plan.slice(1).forEach((c, i) => assert.equal(c.start, plan[i].end));
  // the first edge is the cut closest to 8 s inside 4.8-11.2 s
  assert.equal(plan[0].end, 7.5);
  plan.forEach((c) => assert.ok(c.length > 8 * 0.5 && c.length <= 8 * 1.5 + 1e-9, `length ${c.length}`));
});

test('cuts inside a clip are given in clip seconds and the clip edges are not cuts', () => {
  const plan = planClips(20, [4.2, 4.8, 9.6, 16.8], 8, 30);
  const first = plan[0];
  assert.equal(first.end, 9.6);
  assert.deepEqual(first.cuts.map((t) => +t.toFixed(2)), [4.2, 4.8]);
  assert.deepEqual(plan[1].cuts.map((t) => +t.toFixed(2)), [7.2]); // 16.8 - 9.6
});

test('a short film is one clip; a film with no cuts splits on the grid', () => {
  assert.equal(planClips(6, [], 8, 24).length, 1);
  const plan = planClips(40, [], 8, 24);
  assert.equal(plan.length, 5);
  assert.ok(plan.every((c) => Math.abs(c.length - 8) < 0.05));
});

test('a sliver at the end joins the clip before it', () => {
  const plan = planClips(17, [], 8, 24);
  assert.equal(plan.length, 2);
  assert.equal(plan.at(-1).end, 17);
});
