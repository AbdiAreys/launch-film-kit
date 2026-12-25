// The sun is arithmetic, so it is tested without a browser: lengths, corners, and the two promises the look rests on (a shadow starts sharp at its foot, and
// full shade is full shade).
import assert from 'node:assert/strict';
import test from 'node:test';
import {backToFront, blend, lateness, paintShade, raysOf, shadeRamp, slab, sunFrom, sweep} from '../src/engine/sun.ts';

const near = (a, b, d = 1e-6) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
const area = (l) => l.reduce((s, [x, y], i) => s + x * l[(i + 1) % l.length][1] - l[(i + 1) % l.length][0] * y, 0) / 2;
/** How often the lines go round a point: anything but 0 is inside, under the nonzero rule. */
const winding = (shape, [px, py]) =>
  shape.reduce((n, l) => n + l.reduce((w, [x, y], i) => {
    const [X, Y] = l[(i + 1) % l.length];
    if ((y <= py) === (Y <= py)) return w;
    return x + ((py - y) / (Y - y)) * (X - x) > px ? w + (Y > y ? 1 : -1) : w;
  }, 0), 0);

test('sun: overhead throws nothing, 45 degrees throws the height, and below the horizon is an error', () => {
  assert.deepEqual(sunFrom(90).map((v) => v + 0), [0, 0]);
  near(sunFrom(45)[1], 1);
  near(sunFrom(45, 90)[0], 1);
  assert.equal(lateness([0, 0]), 0);
  assert.equal(lateness([0, 9]), 1);
  assert.throws(() => sunFrom(0), /horizon/);
});

test('sun: the rays average to the sun, and spread more the lower it stands', () => {
  for (const sun of [[0, 0], [0.4, 1], [0.2, 3]]) {
    const rays = raysOf(sun, 51);
    near(rays.reduce((s, r) => s + r[0], 0) / 51, sun[0], 0.02);
    near(rays.reduce((s, r) => s + r[1], 0) / 51, sun[1], 0.02);
  }
  const spread = (sun) => Math.max(...raysOf(sun).map((r) => Math.hypot(r[0] - sun[0], r[1] - sun[1])));
  assert.ok(spread([0, 3]) > spread([0, 1]) * 3);
});

test('sweep: covers where a box was, where it went and the way between, in either drawing direction', () => {
  const box = slab(0, 0, 100, 40);
  for (const shape of [box, box.map((l) => [...l].reverse())]) {
    const s = sweep(shape, [30, 200]);
    for (const p of [[50, 20], [80, 220], [65, 120]]) assert.notEqual(winding(s, p), 0, `${p} is in the shadow`);
    for (const p of [[5, 200], [125, 20], [50, 260]]) assert.equal(winding(s, p), 0, `${p} is in the light`);
  }
});

test('sweep: light still falls through a hole when the shadow is short', () => {
  const ring = [slab(0, 0, 100, 100)[0], [...slab(30, 30, 40, 40)[0]].reverse()];
  assert.equal(winding(sweep(ring, [0, 5]), [50, 52]), 0);
  assert.notEqual(winding(sweep(ring, [0, 60]), [50, 52]), 0);
});

test('slab: rounding takes the corners and nothing else', () => {
  near(area(slab(10, 10, 100, 40)[0]), 4000);
  const round = area(slab(10, 10, 100, 40, 8)[0]);
  assert.ok(round < 4000 && round > 4000 - 4 * 64);
});

test('things are drawn from the back to the front', () => {
  const at = (id, y) => ({id, tall: 10, shape: slab(0, y, 10, 10)});
  assert.deepEqual(backToFront([at('c', 90), at('a', 0), at('b', 40)]).map((t) => t.id), ['a', 'b', 'c']);
  // what has sunk into the page never covers what still stands, wherever it lies
  assert.deepEqual(backToFront([at('a', 0), {...at('sunk', 90), tall: 0}]).map((t) => t.id), ['sunk', 'a']);
});

test('shade: nothing in the light, the whole colour in full shade, warm in between', () => {
  const ramp = shadeRamp('#5C40D6', '#FF6A3D');
  assert.deepEqual([...ramp[0]], [255, 255, 255]);
  assert.deepEqual(ramp[255].map(Math.round), [0x5c, 0x40, 0xd6]);
  const plain = shadeRamp('#5C40D6', '#FFFFFF');
  near(ramp[128][0], plain[128][0], 1e-6);
  assert.ok(ramp[128][2] < plain[128][2], 'blue is what the soft edge loses');
  assert.equal(blend('#000000', '#FFFFFF', 0.5), '#808080');
  assert.throws(() => blend('red', '#FFFFFF', 0.5), /not a colour/);
});

/** A canvas that only counts what it is asked for. */
const counting = (calls) => new Proxy({canvas: {width: 320, height: 180}}, {
  get: (t, k) => (k === 'canvas' ? t.canvas : k in t ? t[k] : () => void (calls[k] = (calls[k] ?? 0) + 1)),
  set: (t, k, v) => ((t[k] = v), true),
});

test('paintShade: one pass for each ray and level, and a ray count that would leave the shade thin is refused', () => {
  const [out, sum, one] = [{}, {}, {}];
  const scene = {solids: [{shape: slab(0, 0, 60, 30), tall: 20}]};
  const view = {x: 30, y: 30, zoom: 1, lift: 0.35};
  paintShade(counting(out), counting(sum), counting(one), scene, [0.2, 1], view, {rays: 15});
  assert.equal(sum.drawImage, 30, '15 rays on the page and 15 on the top');
  assert.equal(out.drawImage, 2);
  assert.throws(() => paintShade(counting({}), counting({}), counting({}), scene, [0, 1], view, {rays: 50}), /8 bits/);
});
