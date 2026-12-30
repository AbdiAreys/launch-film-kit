// "the amount of plain rectangles and plain lines across this photo is genuinely sickening, this is horrible work": the owner, about twelve frames of a film made with this kit.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {ROOT} from '../cli/lib.mjs';
import {MOST_STRIPES, linesIn, stripeWords, stripes} from './stripes.mjs';

const [w, h] = [320, 180];
const draw = (colour) => {
  const b = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.set(colour(x, y), (y * w + x) * 3);
  return b;
};

test('bars are counted, and a plain ground, a disc and a rough picture are not', () => {
  assert.equal(linesIn(draw(() => [255, 90, 31])), 0);
  assert.equal(linesIn(draw((x, y) => [[255, 90, 31], [13, 91, 67], [255, 200, 61], [146, 205, 251]][Math.floor(y / 45)])), 3);
  assert.equal(linesIn(draw((x) => (x < 100 ? [0, 0, 0] : [240, 240, 240]))), 1);
  assert.equal(linesIn(draw((x, y) => ((x - 160) ** 2 + (y - 90) ** 2 < 3600 ? [219, 20, 52] : [0, 0, 0]))), 0);
  assert.equal(linesIn(draw((x, y) => { const k = (x * 7919 + y * 104729) % 97; return y < 90 ? [k, k, k] : [150 + k, 150 + k, 150 + k]; })), 0);
});

test('a thin line on black counts as what it is', () => {
  assert.ok(linesIn(draw((x, y) => (y === 90 || y === 91 ? [240, 240, 240] : [0, 0, 0]))) >= 1);
});

test('the two films their owner likes are not made of bars', () => {
  for (const name of ['moons', 'press']) {
    const s = stripes(path.join(ROOT, 'docs', 'media', `${name}-720p.mp4`));
    assert.ok(s.many < MOST_STRIPES - 0.08, `${name}: ${s.many}`);
    assert.equal(stripeWords(s), '');
  }
  assert.match(stripeWords({many: 0.71, any: 0.96, at: [1, 2]}), /71% of the frames/);
});
