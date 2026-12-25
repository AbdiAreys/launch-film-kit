import assert from 'node:assert/strict';
import {test} from 'node:test';
import {drawLand, farFrom, heightsAlong, hill, lookUp, lowWay, rgb, ridge, ringAt, rough, shelf, walk} from '../src/engine/land.ts';

const BOX = {x: 0, y: 0, w: 400, h: 300};
/** a wall across the box from top to bottom, with one gap near its foot */
const wall = (x, y) => 0.1 + 0.8 * ridge(x, y, [200, -100], [200, 400], 40)[0] * (1 - hill(0, y, 0, 260, 40));

test('the shapes stay between 0 and 1 and are where they were put', () => {
  assert.equal(hill(50, 50, 50, 50, 20), 1);
  assert.equal(hill(50, 200, 50, 50, 20), 0);
  assert.deepEqual(ridge(100, 0, [0, 0], [200, 0], 10), [1, 0.5]);
  const box = {x: 100, y: 100, w: 200, h: 100};
  assert.equal(shelf(200, 150, box, 20, 40), 1);
  assert.equal(shelf(200, 241, box, 20, 40), 0);
  assert.ok(Math.abs(shelf(200, 220, box, 20, 40) - 0.5) < 1e-9);
  for (let i = 0; i < 500; i++) {
    const v = rough(i * 0.37 - 60, i * 0.91 - 200, 4);
    assert.ok(v >= 0 && v <= 1);
    assert.equal(v, rough(i * 0.37 - 60, i * 0.91 - 200, 4));
  }
  assert.ok(Math.abs(rough(2.9999, 1.5, 1) - rough(3.0001, 1.5, 1)) < 1e-3, 'no step between two bumps');
});

test('the low way goes through the gap, and the straight one over the wall', () => {
  const [a, b] = [[40, 60], [360, 60]];
  const low = lowWay(wall, a, b, BOX, {cell: 10, mind: 10});
  assert.deepEqual([low[0], low.at(-1)], [a, b]);
  const top = (line) => Math.max(...heightsAlong(wall, line, 100));
  assert.ok(top([a, b]) > 0.85);
  assert.ok(top(low) < 0.3, `the low way climbs to ${top(low)}`);
  assert.ok(top(lowWay(wall, a, b, BOX, {cell: 10, mind: 0})) > 0.85, 'with nothing against climbing it is a straight line');
});

test('a ring runs round the hill at its height and closes', () => {
  const land = (x, y) => hill(x, y, 200, 150, 60);
  const ring = ringAt(land, 0.5, BOX, 5);
  assert.ok(ring.length > 20);
  const r = 60 * Math.sqrt(Math.log(2));
  for (const [x, y] of ring) assert.ok(Math.abs(Math.hypot(x - 200, y - 150) - r) < 1);
  assert.ok(Math.hypot(ring[0][0] - ring.at(-1)[0], ring[0][1] - ring.at(-1)[1]) < 1e-6);
  assert.ok(Math.abs(walk(ring).length - 2 * Math.PI * r) < 3);
  assert.deepEqual(ringAt(land, 2, BOX), []);
});

test('the distance to a painted shape: more than 0 outside, less than 0 inside', () => {
  const [w, h] = [40, 30];
  const alpha = Uint8Array.from({length: w * h}, (_, i) => (i % w >= 10 && i % w < 20 && i >= 5 * w && i < 25 * w ? 255 : 0));
  const d = farFrom(alpha, w, h);
  const at = (x, y) => d[y * w + x];
  assert.deepEqual([at(9, 15), at(5, 15), at(10, 15), at(14, 15)], [0.5, 4.5, -0.5, -4.5]);
  assert.ok(Math.abs(at(6, 1) - (Math.hypot(4, 4) - 0.5)) < 1e-6, 'round a corner it is the straight line to it');
  assert.equal(lookUp(d, w, h, 2)(11, 31), at(5, 15));
});

test('the picture: flat inks, a shadow on the side away from the light, prints on their layers', () => {
  const [pw, ph] = [192, 108];
  const inks = ['#204040', '#a0a060', '#f0e8d8'].map(rgb);
  // a step in the middle of the frame: the lowest layer to the right of it, the highest to the left
  const land = (x) => (x < 960 ? 0.9 : 0.1);
  const paint = (look = {}) => {
    const out = new Uint8ClampedArray(pw * ph * 4);
    drawLand(land, {x: 960, y: 540, zoom: 1}, out, pw, ph, {inks, light: [-1, 0], lift: 20, dark: 0.5, ...look}, {step: 3});
    return (x, y = 54) => [...out.slice((y * pw + x) * 4, (y * pw + x) * 4 + 3)];
  };
  const plain = paint();
  assert.deepEqual(plain(20), [...inks[2]]);
  assert.deepEqual(plain(180), [...inks[0]]);
  assert.ok(plain(98)[0] < 0.6 * inks[0][0], 'the low ground beside the step is in its shadow');
  assert.deepEqual(paint({light: [1, 0]})(100), [...inks[0]], 'and is not when the light comes from the other side');
  const red = new Uint8ClampedArray(pw * ph * 4).map((_, i) => [255, 0, 0, 255][i % 4]);
  const printed = paint({prints: [{rgba: red, from: 2}]});
  assert.deepEqual([printed(20), printed(180)], [[255, 0, 0], [...inks[0]]]);
});
