import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeSpace, sidesOf} from '../src/engine/space.ts';

const look = {x: 100, y: 50, k: 2, ox: 960, oy: 540};
const square = [[0, 0], [100, 0], [100, 100], [0, 100]];
const hole = [[25, 25], [25, 75], [75, 75], [75, 25]];
const near = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-6, `${a} is not ${b}`));

test('looked at straight on, the space is the flat drawing', () => {
  const s = makeSpace(look);
  near(s.at([100, 50, 0]), [960, 540]);
  near(s.at([150, 80, 0]), [1060, 480]); // y goes up in the drawing and down on the frame
  assert.equal(s.stand([150, 80, 0]), 'matrix(2.00000 0.00000 0.00000 2.00000 1060.00000 480.00000)');
});

test('what is farther away is smaller, and from above it is higher', () => {
  const s = makeSpace({...look, pitch: 0.5});
  const wide = (z) => s.at([200, 0, z])[0] - s.at([0, 0, z])[0];
  assert.ok(wide(400) < wide(0) && wide(0) < wide(-200));
  assert.ok(s.at([100, 0, 400])[1] < s.at([100, 0, 0])[1]);
  assert.ok(s.depth([100, 0, 400]) > s.depth([100, 0, 0]));
});

test('only the sides the viewer sees are given, whichever way round the outline goes', () => {
  const s = makeSpace({...look, x: 50, yaw: 0.5, pitch: 0.4});
  for (const outline of [square, [...square].reverse()]) {
    const sides = sidesOf(s, [outline], 40);
    assert.equal(sides.length, 2); // the right side and the roof
    assert.equal(sides.filter((x) => x.up).length, 1);
    near([sides.find((x) => !x.up).at(0.5, 1)[0], sides.find((x) => !x.up).at(0.5, 1)[2]], [100, 40]);
  }
});

test('through a hole the far walls show: its left side and its floor', () => {
  const sides = sidesOf(makeSpace({...look, x: 50, yaw: 0.5, pitch: 0.4}), [square, hole], 40);
  const inner = sides.filter((x) => { const [a, b] = x.at(0.5, 0); return a > 20 && a < 80 && b > 20 && b < 80; });
  assert.equal(inner.length, 2);
  assert.ok(inner.some((x) => x.up && x.at(0.5, 0)[1] === 25));
  assert.ok(inner.some((x) => !x.up && x.at(0.5, 0)[0] === 25));
});
