import assert from 'node:assert/strict';
import {test} from 'node:test';
import {blade, clothOf, comb, leans, lookTo, nest, onCloth, onFrame, outside, ring, sheen, slab, wake} from '../src/engine/lean.ts';

const cloth = clothOf(96, 54, 1920, 1080);
const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;

test('a cloth is the same every time, and has as many marks as it says', () => {
  assert.equal(cloth.n, 96 * 54);
  assert.deepEqual(clothOf(96, 54, 1920, 1080).x, cloth.x);
  assert.ok(cloth.x.every((x) => x > 0 && x < 1920) && cloth.y.every((y) => y > 0 && y < 1080));
});

test('an edge has touched nothing at 0 and everything at 1, and never goes back', () => {
  for (const opts of [{}, {teeth: 40, bow: 0.15}, {wide: 0.3}]) {
    const at = (p) => leans(cloth, 0, [{by: comb(p, [0, 500], [1920, 600], opts), to: 90}]);
    assert.ok(at(0).every((a) => a === 0));
    assert.ok(at(1).every((a) => a === 90));
    // and there is no jump on the first or the last frame
    assert.ok(at(0.001).every((a) => a < 2) && at(0.999).every((a) => a > 88), JSON.stringify(opts));
    const [early, late] = [at(0.4), at(0.45)];
    assert.ok(late.every((a, i) => a >= early[i] - 1e-3));
  }
});

test('words are only marks that lean another way, and can be told from the cloth', () => {
  const inside = (x, y) => x > 600 && x < 1200 && y > 300 && y < 700;
  const a = leans(cloth, 0, [{by: comb(1, [0, 0], [1920, 0]), to: (x, y) => (inside(x, y) ? 66 : 4)}]);
  for (const light of [-5, 0, 5]) {
    const [word, rest] = [true, false].map((want) => mean([...a].filter((_, i) => inside(cloth.x[i], cloth.y[i]) === want).map((v) => sheen(v, light))));
    assert.ok(word > 0.8 && rest < 0.1, `${word} beside ${rest} with the light at ${light}`);
  }
});

test('a mark is dark along the light, bright across it, and the same after half a turn', () => {
  assert.equal(sheen(20, 20), 0);
  assert.ok(Math.abs(sheen(110, 20) - 1) < 1e-9);
  assert.ok(Math.abs(sheen(50, 0) - sheen(230, 0)) < 1e-9);
});

test('a pointer leaves the marks beside it lying the way it went, by the short way, and the rest alone', () => {
  const a = leans(cloth, 184, [wake([[200, 540], [900, 540], [900, 1000]], 80)]);
  const near = (x, y) => a[[...cloth.x].reduce((best, _, i) => (Math.hypot(cloth.x[i] - x, cloth.y[i] - y) < Math.hypot(cloth.x[best] - x, cloth.y[best] - y) ? i : best), 0)];
  assert.ok(Math.abs(near(500, 540) - 180) < 1, `${near(500, 540)}`);
  assert.ok(Math.abs(Math.abs(near(900, 800) - 184) - 86) < 1.5 || Math.abs(near(900, 800) - 270) < 1.5, `${near(900, 800)}`);
  assert.equal(near(1500, 200), 184);
  assert.ok(leans(cloth, 10, [wake([[5, 5]], 80)]).every((v) => v === 10));
});

test('a ring turns what is inside it', () => {
  const by = ring(500, [960, 540], 100);
  assert.equal(by(960, 540, 0.5), 1);
  assert.equal(by(960, 1050, 0), 0);
  assert.equal(ring(0, [960, 540])(960, 540, 0), 0);
});

test('the camera ends where it is told and keeps the place it closes on still', () => {
  const [a, b] = [{x: 960, y: 540, zoom: 1}, {x: 1600, y: 500, zoom: 8}];
  assert.deepEqual(lookTo(a, b, 0), a);
  const end = lookTo(a, b, 1);
  ['x', 'y', 'zoom'].forEach((k) => assert.ok(Math.abs(end[k] - b[k]) < 1e-9));
  // the point it closes on moves in one straight line to the middle, and never away from it
  const far = Array.from({length: 11}, (_, i) => Math.hypot(...onFrame(lookTo(a, b, i / 10), [1600, 500]).map((v, d) => v - [960, 540][d])));
  assert.ok(far.every((v, i) => !i || v <= far[i - 1] + 1e-9));
  const p = onCloth(b, onFrame(b, [1234, 432]));
  assert.ok(Math.abs(p[0] - 1234) < 1e-9 && Math.abs(p[1] - 432) < 1e-9);
});

test('a mark and a sheet have the same points in the same order', () => {
  const [m, s] = [blade(100, 100, -90, 80, 10), slab(100, 100, 300, 200)];
  assert.equal(m.length, s.length);
  assert.deepEqual(m[0].map(Math.round), [100, 60]);
  assert.deepEqual(s[0].map(Math.round), [100, 0]);
  const reach = (pts, d) => [Math.min(...pts.map((p) => p[d])), Math.max(...pts.map((p) => p[d]))].map(Math.round);
  assert.deepEqual([reach(m, 0), reach(m, 1), reach(s, 0), reach(s, 1)], [[95, 105], [60, 140], [-50, 250], [0, 200]]);
  // both start at the top and go clockwise: a quarter of the way round, each is on the right
  assert.ok(m[30][0] > 104 && s[30][0] === 250);
});

test('a sheet lies in the pile: flat under it, standing against its edge, untouched further off', () => {
  const [at, half] = [[960, 540], [300, 150]];
  const a = leans(cloth, 4, [nest(at, half, 184, 60)]);
  const by = (from, to) => [...a].filter((_, i) => { const d = outside(cloth.x[i], cloth.y[i], at, half); return d >= from && d <= to; });
  assert.ok(by(0, 0).every((v) => sheen(v, 0) < 0.05));
  assert.ok(mean(by(0.01, 12).map((v) => sheen(v, 0))) > 0.4);
  assert.ok(by(60, 5000).every((v) => v === 4));
});

test('the corners of a slab can be rounded, and nothing else moves', () => {
  const [sharp, soft] = [slab(0, 0, 400, 200, 480), slab(0, 0, 400, 200, 480, 30)];
  assert.ok(soft.every(([x, y]) => Math.abs(x) <= 200.001 && Math.abs(y) <= 100.001));
  assert.ok(soft.every(([x, y]) => Math.abs(x) < 170 || Math.abs(y) < 70 || Math.abs(Math.hypot(Math.abs(x) - 170, Math.abs(y) - 70) - 30) < 0.001));
  assert.deepEqual(soft[0], sharp[0]);
});
