import assert from 'node:assert/strict';
import test from 'node:test';
import {after, coming, corners, css, facing, into, laid, moon, opened, under} from '../src/engine/doors-math.ts';

const FRAME = {x: 0, y: 0, w: 1920, h: 1080};
const WALL = [[969, 611.2], [1492.8, 506.8], [1549.8, 859.6], [969, 847.6]];
const near = (a, b, by = 1e-6) => a.flat(2).forEach((v, i) => assert.ok(Math.abs(v - b.flat(2)[i]) <= by, `${v} is not ${b.flat(2)[i]}`));

test('doors: the screen lies on the four corners of the wall, and there and back is where it was', () => {
  const on = facing(corners(FRAME), WALL);
  near(corners(FRAME).map((c) => laid(on, c)), WALL);
  const back = after(facing(WALL, corners(FRAME)), on);
  near([laid(back, [700, 300])], [[700, 300]]);
  assert.match(css(on), /^matrix3d\((-?[\d.e-]+,){15}1\)$/);
  assert.throws(() => facing(corners(FRAME), [[0, 0], [1, 0], [2, 0], [3, 0]]), /one line/);
});

test('doors: the wall starts where it is, ends as the frame, and never shrinks on the way', () => {
  near(coming(WALL, 0), WALL);
  near(coming(WALL, 1), corners(FRAME));
  const width = (q) => q[1][0] - q[0][0];
  for (let p = 0.05; p <= 1; p += 0.05) assert.ok(width(coming(WALL, p)) > width(coming(WALL, p - 0.05)));
});

test('doors: the camera goes into a box until it fills the frame', () => {
  const box = {x: 1280, y: 60, w: 600, h: 400};
  near([Object.values(into(box, 0)).map((v) => v + 0)], [[1, 0, 0]]);
  const end = under(box, into(box, 1));
  assert.ok(end.x <= 1e-6 && end.y <= 1e-6 && end.x + end.w >= 1920 - 1e-6 && end.y + end.h >= 1080 - 1e-6);
});

test('doors: an opening grows from its box to the frame and stays in it', () => {
  const box = {x: 1500, y: 40, w: 180, h: 52};
  near([Object.values(opened(box, 0))], [Object.values(box)]);
  near([Object.values(opened(box, 1))], [[0, 0, 1920, 1080]]);
  for (let p = 0; p <= 1; p += 0.1) {
    const o = opened(box, p);
    assert.ok(o.x >= -1e-6 && o.y >= -1e-6 && o.x + o.w <= 1920 + 1e-6 && o.y + o.h <= 1080 + 1e-6);
  }
});

test('doors: the moon is new and full when it was', () => {
  const off = (a, b) => Math.min(Math.abs(a - b), 1 - Math.abs(a - b));
  assert.ok(off(moon(2000, 1, 6), 0) < 0.03);
  assert.ok(off(moon(2024, 4, 8), 0) < 0.03, 'the day of a solar eclipse');
  assert.ok(off(moon(2022, 11, 8), 0.5) < 0.03, 'the day of a lunar eclipse');
});
