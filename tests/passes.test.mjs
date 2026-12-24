import assert from 'node:assert/strict';
import test from 'node:test';
import {brightness, burstAt, cells, charFor, coarse, evenOut, grain, negative, smear, tone} from '../src/engine/passes.ts';

const make = (width, height, at) => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([...at(x, y), 255], (y * width + x) * 4);
  return {width, height, data};
};
const px = (p, x, y) => [...p.data.slice((y * p.width + x) * 4, (y * p.width + x) * 4 + 3)];
const ramp = make(64, 32, (x) => [x * 4, x * 4, x * 4]);

test('passes: every pass leaves the picture it was given alone, and gives the same answer twice', () => {
  const before = [...ramp.data];
  for (const pass of [(p) => coarse(p, 8), (p) => smear(p, 0.7, 3), (p) => negative(p), (p) => tone(p, {dark: '#001018', bright: '#F4E8C8'}), (p) => grain(p, 0.2, 9)]) {
    assert.deepEqual([...pass(ramp).data], [...pass(ramp).data]);
    assert.notDeepEqual([...pass(ramp).data], before);
  }
  assert.deepEqual([...ramp.data], before);
});

test('passes: cells average, and coarse squares follow `where`', () => {
  const g = cells(make(20, 10, (x) => (x < 10 ? [255, 255, 255] : [0, 0, 0])), 10);
  assert.deepEqual([g.cols, g.rows, Math.round(g.light[0]), Math.round(g.light[1])], [2, 1, 1, 0]);
  const half = coarse(ramp, 16, (x) => (x > 32 ? 1 : 0));
  assert.deepEqual(px(half, 5, 5), px(ramp, 5, 5));
  assert.deepEqual(px(half, 40, 5), px(half, 46, 20));
});

test('passes: characters run from empty to full', () => {
  assert.equal(charFor(0, ' .:#'), ' ');
  assert.equal(charFor(1, ' .:#'), '#');
  assert.equal(charFor(5, ' .:#'), '#');
});

test('passes: a smear of nothing is the picture, a flat picture only burns, a full one is far from it', () => {
  assert.equal(smear(ramp, 0).data, ramp.data);
  const flat = smear(make(64, 32, () => [100, 100, 100]), 1, 1, 0);
  assert.ok(flat.data.every((v, i) => (i % 4 === 3 ? v === 255 : Math.abs(v - 100) <= 1)));
  assert.ok(brightness(smear(ramp, 1)) > brightness(ramp));
});

test('passes: a negative twice is the picture, and two tones end on the two colours', () => {
  assert.deepEqual([...negative(negative(ramp)).data], [...ramp.data]);
  const t = tone(make(2, 1, (x) => (x ? [255, 255, 255] : [0, 0, 0])), {dark: '#001018', bright: '#F4E8C8', keep: 0});
  assert.deepEqual([px(t, 0, 0), px(t, 1, 0)], [[0, 16, 24], [244, 232, 200]]);
});

test('passes: pictures in a run are brought near one brightness, within limits', () => {
  for (const now of [0.2, 0.35, 0.6]) assert.ok(Math.abs(now * evenOut(now, 0.35) - 0.35) < Math.abs(now - 0.35) + 1e-9);
  assert.equal(evenOut(0.001, 0.4), 1.9);
});

test('passes: a burst gets faster and never goes back', () => {
  const b = burstAt(30, 7);
  const gaps = b.slice(1).map((v, i) => v - b[i]);
  assert.equal(b[0], 30);
  assert.deepEqual([gaps[0], gaps.at(-1)], [6, 3]);
  assert.ok(gaps.every((g, i) => !i || g <= gaps[i - 1]));
});

test('passes: the size survives when the picture is a canvas one, whose width and height are not its own', () => {
  class Canvasy {
    #w; #h;
    constructor(p) { this.data = p.data; this.#w = p.width; this.#h = p.height; }
    get width() { return this.#w; }
    get height() { return this.#h; }
  }
  const p = {width: 8, height: 4, data: new Uint8ClampedArray(8 * 4 * 4).fill(120)};
  const c = new Canvasy(p);
  for (const out of [coarse(c, 2), negative(c), tone(c, {dark: '#000000', bright: '#ffffff'}), grain(c, 0.1, 3), smear(c, 0.5, 1)]) assert.deepEqual([out.width, out.height], [8, 4]);
});
