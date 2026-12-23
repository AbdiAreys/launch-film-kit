import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {pluck, swell} from '../src/engine/motion.ts';
import {pointsOf, seededRandom} from '../src/engine/points.ts';
import {along, behind, morph, outline, zoomed} from '../src/engine/shapes.ts';
import {letterPath, letterPoints, share} from '../src/engine/stretch.ts';
import {ROOT} from '../tools/cli/lib.mjs';

// a letter that is a plain bar: 100 units wide at its narrowest, 200, then 400
const bar = (w) => [0, 0, w, 0, w, 1000, 0, 1000];
const FONT = {weights: [100, 400, 900], widths: [50, 100, 150], cap: 1000, tall: 1000, letters: {I: {ops: 'MLLLZ', at: [100, 200, 400, 120, 240, 440, 160, 280, 480].map(bar)}}};

test('a stretched letter fills its box exactly, at any width and weight', () => {
  for (const w of [30, 200, 900]) {
    for (const weight of [100, 333, 900]) {
      const pts = letterPoints(FONT, 'I', {x: 10, y: 20, w, h: 500}, weight);
      const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
      assert.deepEqual([Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)].map((v) => +v.toFixed(6)), [10, 10 + w, 20, 520]);
    }
  }
  assert.equal(letterPath(FONT, 'I', {x: 0, y: 0, w: 100, h: 500}, 400), 'M0.00 500.00L100.00 500.00L100.00 0.00L0.00 0.00Z');
  assert.throws(() => letterPoints(FONT, 'Q', {x: 0, y: 0, w: 1, h: 1}, 400), /fonts -- stretch/);
});

test('share always fills the length, whatever is asked for', () => {
  const parts = share([1, 0, 3, -2], 100, 800);
  assert.deepEqual(parts.map((p) => p.size), [200, 0, 600, 0]);
  assert.deepEqual(parts.map((p) => p.at), [100, 300, 300, 900]);
  assert.equal(share([0, 0], 0, 10)[1].size, 0);
});

test('one outline turns into another with no jump at either end', () => {
  const a = along([[0, 0], [10, 0], [10, 10]], 5);
  assert.deepEqual(a, [[0, 0], [5, 0], [10, 0], [10, 5], [10, 10]]);
  const b = along([[0, 5], [20, 5]], 5);
  assert.deepEqual(morph(a, b, () => 0), a);
  assert.deepEqual(morph(a, b, () => 1), b);
  assert.throws(() => morph(a, b.slice(1), () => 0), /along/);
  assert.equal(outline([[0, 0], [1, 2]]), 'M0.0 0.0L1.0 2.0Z');
});

test('a front starts outside the frame, ends past it, and its bands run ahead', () => {
  const ys = (clip) => [...clip.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map((m) => Number(m[2])).slice(2); // without the two far corners
  for (const shape of ['straight', 'chevron', 'slant', 'roll']) {
    for (const ahead of [0, 150]) {
      assert.ok(Math.max(...ys(behind(0, 1920, 1080, {shape, ahead, runUp: 150, f: 7}))) < 0, `${shape}: nothing at 0`);
      assert.ok(Math.min(...ys(behind(1, 1920, 1080, {shape, ahead, runUp: 150, f: 7}))) > 1080, `${shape}: everything at 1`);
    }
    const [near, far] = [0, 150].map((ahead) => Math.min(...ys(behind(0.5, 1920, 1080, {shape, ahead, runUp: 150}))));
    assert.ok(Math.abs(far - near - 150) < 0.2);
  }
});

test('envelopes rise to 1 and die away; a zoom grows by the same share each frame', () => {
  assert.equal(pluck(7, 10), 0);
  assert.ok(Math.abs(pluck(11, 10) - 1) < 1e-9 && pluck(30, 10) < 0.02);
  assert.ok(swell(10, 10) === 1 && swell(20, 10) < 0.001);
  assert.ok(Math.abs(zoomed(1, 16, 0.5) - 4) < 1e-9);
});

test('the parts page names files that are there', () => {
  for (const [, name] of fs.readFileSync(path.join(ROOT, 'docs', 'parts.md'), 'utf8').matchAll(/`(\w+\.tsx?)` \|$/gm)) assert.ok(fs.existsSync(path.join(ROOT, 'src', 'engine', name)), name);
});

test('a drawing becomes the same points every time, in its own colours, standing on its foot', () => {
  const [w, h] = [40, 20];
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 10; y < 20; y++) for (let x = 10; x < 30; x++) rgba.set([200, 40, 10, 255], (y * w + x) * 4);
  const make = () => pointsOf(rgba, w, h, 500, seededRandom(7), 0);
  const p = make();
  assert.deepEqual(p.pos, make().pos);
  const xs = [...p.pos].filter((_, i) => i % 2 === 0);
  const ys = [...p.pos].filter((_, i) => i % 2 === 1);
  assert.ok(Math.min(...xs) >= -10 && Math.max(...xs) <= 10);
  assert.ok(Math.min(...ys) >= -10 && Math.max(...ys) <= 0);
  assert.ok(p.col[0] >= 180 && p.col[0] <= 220 && p.col[3] === 255);
  assert.throws(() => pointsOf(new Uint8ClampedArray(w * h * 4), w, h, 5, seededRandom(1)), /empty/);
});
