import assert from 'node:assert/strict';
import test from 'node:test';
import {swaps} from './video.mjs';

const W = 160;
/** A bar of light `at` pixels from the left, half as wide as the frame, on a ground. */
const bar = (at, ground = 20) => Uint8Array.from({length: W * 4}, (_, i) => (i % W >= at && i % W < at + 80 ? 220 : ground));

test('swaps: a cut is one, a fast move and a still picture are not', () => {
  const still = Array.from({length: 10}, () => bar(0));
  assert.deepEqual(swaps(still), []);
  assert.deepEqual(swaps([...still, ...Array.from({length: 10}, () => bar(80))]), [10]);
  assert.deepEqual(swaps([...still, ...[10, 30, 50, 70, 80].map((x) => bar(x)), ...Array.from({length: 5}, () => bar(80))]), []);
  assert.deepEqual(swaps([]), []);
});

test('swaps: pictures that flash by are each one, and a small thing that pops is none', () => {
  const flash = [0, 0, 0, 80, 80, 80, 0, 0, 0].map((x) => bar(x));
  assert.deepEqual(swaps(flash), [3, 6]);
  const pop = Array.from({length: 6}, () => bar(0));
  pop[3] = pop[4] = pop[5] = Uint8Array.from(pop[0], (v, i) => (i % W > 150 ? 255 : v));
  assert.deepEqual(swaps(pop), []);
});
