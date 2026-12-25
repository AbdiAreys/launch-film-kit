import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {bend, bendable, centreline, curved, even, eyeBetween, headings, insideAt, lengthAtX, longOf, part, placeAt, rounded, seenBy, straightFor, strung, waitingIn} from '../src/engine/stroke.ts';
import {ROOT} from '../tools/cli/lib.mjs';

const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const flat = bendable([[0, 0], [1000, 0]], 200);

test('a line that bends keeps its length on every frame', () => {
  const up = bendable([[0, 0], [0, 1000]], 200);
  const hook = bendable(curved([[0, 0], [300, -200], [500, 100], [800, 0]]), 200);
  for (const t of [0, 0.2, 0.5, 0.8, 1]) {
    near(longOf(bend(flat, up, () => t)), 1000);
    near(longOf(bend(flat, hook, () => t)), 1000 + (longOf(hook.pts) - 1000) * t, 1e-6);
  }
  assert.deepEqual(bend(flat, hook, () => 0).map((p) => p.map(Math.round)), flat.pts.map((p) => p.map(Math.round)));
  bend(flat, hook, () => 1).forEach((p, i) => (near(p[0], hook.pts[i][0]), near(p[1], hook.pts[i][1])));
  assert.throws(() => bend(flat, bendable([[0, 0], [1, 0]], 10), () => 0), /as many pieces/);
});

test('the point that is held goes straight from one place to the other', () => {
  const down = bendable([[100, 0], [100, 1000]], 200);
  const p = bend(flat, down, () => 0.5, 1)[200];
  assert.deepEqual(p.map(Math.round), [550, 500]);
});

test('round corners share the room there is, and never leave the ends', () => {
  const r = rounded([[0, 0], [100, 0], [110, 10], [300, 10]], 500);
  assert.deepEqual([r[0], r.at(-1)], [[0, 0], [300, 10]]);
  assert.ok(r.every(([x, y]) => x >= 0 && x <= 300 && y >= -1e-9 && y <= 10 + 1e-9));
  const h = headings(even(r, 400));
  assert.ok(Math.max(...h.slice(1).map((v, i) => Math.abs(v - h[i]))) < 0.25, 'no sharp corner is left');
});

test('a drawing in one line is read, and one in two pieces is refused', () => {
  assert.deepEqual(centreline('M0 0 L10 0 v10 h-5'), [[0, 0], [10, 0], [10, 10], [5, 10]]);
  assert.deepEqual(centreline('M10-10c0 0 10 0 10 10').at(-1), [20, 0]);
  assert.throws(() => centreline('M0 0L1 1M5 5L6 6'), /more than one piece/);
  assert.throws(() => centreline('M0 0A5 5 0 0 1 9 9'), /has "A"/);
});

test('loops grow out of a straight line, and say how much of it they took', () => {
  const loop = centreline('M0 0C80 0 80 -100 40 -100C0 -100 0 0 80 0');
  const at = (size) => strung([{pts: loop, size}, {pts: loop, size}], {from: -500, x: 0, to: 2000, y: 50});
  assert.deepEqual(at(0).pts, [[-500, 50], [0, 50], [2000, 50]]);
  const s = at(2);
  assert.equal(s.end, 320);
  near(longOf(s.pts), 2500 + s.used);
  near(s.at[1][1], 500 + 2 * 2 * longOf(loop));
  // still level at both ends of each loop, so nothing kinks
  near(placeAt(s.pts, s.at[0][0] - 1).way, 0);
});

test('places on a line, parts of it, and past its end', () => {
  const l = [[0, 0], [100, 0], [100, 100]];
  assert.deepEqual(placeAt(l, 150), {x: 100, y: 50, way: Math.PI / 2});
  assert.deepEqual([placeAt(l, 230).y, placeAt(l, -20).x], [130, -20]);
  assert.deepEqual(part(l, 50, 150), [[50, 0], [100, 0], [100, 50]]);
  assert.deepEqual(part(l, 150, 50), []);
  assert.equal(lengthAtX(l, 40), 40);
});

test('the place that waits inside the line is exactly the frame when the camera arrives', () => {
  const eye = insideAt([[0, 0], [300, 400]], 250, 100);
  assert.ok(eye.zoom * 100 > 1080 && straightFor(100) < 180);
  // run a point through both transforms, as the browser does
  const through = (svg, p) =>
    [...svg.matchAll(/(\w+)\(([^)]+)\)/g)].reverse().reduce(([x, y], [, op, v]) => {
      const [a, b = a] = v.split(' ').map(Number);
      if (op === 'translate') return [x + a, y + b];
      if (op === 'scale') return [x * a, y * a];
      const r = (a * Math.PI) / 180;
      return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
    }, p);
  for (const p of [[0, 0], [1920, 1080], [960, 540]]) through(seenBy(eye), through(waitingIn(eye), p)).forEach((v, i) => near(v, p[i], 0.2));
});

test('a dive takes its target to the middle and never past it', () => {
  const [a, b] = [{x: 0, y: 0, zoom: 1}, {x: 400, y: 0, zoom: 20}];
  const off = Array.from({length: 21}, (_, i) => eyeBetween(a, b, i / 20)).map((e) => (b.x - e.x) * e.zoom);
  near(off[0], 400);
  near(off[20], 0);
  off.slice(1).forEach((v, i) => assert.ok(v <= off[i] + 1e-9));
});

test('the page of this taste links to things that are there', () => {
  const dir = path.join(ROOT, 'docs', 'tastes');
  for (const [, target] of fs.readFileSync(path.join(dir, 'one-line.md'), 'utf8').matchAll(/\]\(([^)#\s:]+)[^)]*\)/g)) assert.ok(fs.existsSync(path.join(dir, target)), target);
});
