import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {brake, carriedReach, ease, gather, keyed, pushIn, pushOut, ramp} from '../src/engine/motion.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('keyed rests at its keys and stays between them', () => {
  const keys = [[10, 0], [20, 5, ease.linear], [30, 5], [40, -1]];
  assert.equal(keyed(0, keys), 0);
  assert.equal(keyed(10, keys), 0);
  assert.equal(keyed(15, keys), 2.5);
  assert.equal(keyed(25, keys), 5);
  assert.equal(keyed(40, keys), -1);
  assert.equal(keyed(99, keys), -1);
  // at rest on a key: the default easing arrives without speed
  assert.ok(Math.abs(keyed(39.9, keys) - keyed(40, keys)) < 0.01);
});

test('keyed moves in time order in every film that uses it', () => {
  // a key earlier than the one before it makes a jump that only shows as a glitch in the picture
  const films = path.join(ROOT, 'films');
  for (const film of fs.readdirSync(films)) {
    const files = [];
    const walk = (d) => fs.readdirSync(d, {withFileTypes: true}).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.tsx') && files.push(path.join(d, e.name))));
    walk(path.join(films, film));
    for (const f of files) {
      for (const m of fs.readFileSync(f, 'utf8').matchAll(/keyed\(\w+, (\[\[.*?\]\])\)/g)) {
        const frames = [...m[1].matchAll(/\[(-?\d+(?:\.\d+)?), /g)].map((k) => Number(k[1]));
        const all = (m[1].match(/(?<!\w)\[(?!\[)/g) ?? []).length;
        if (frames.length !== all) continue; // some keys are named events
        assert.deepEqual(frames, [...frames].sort((a, b) => a - b), `${path.relative(ROOT, f)}: ${m[0].slice(0, 120)}`);
      }
    }
  }
});

test('ramp refuses frames that are not numbers or run backwards, and says which', () => {
  assert.equal(ramp(5, 0, 10, ease.linear), 0.5);
  assert.equal(ramp(5, 1e6, 1e6 + 10), 0);
  assert.throws(() => ramp(5, Infinity, Infinity), /ramp\(5, Infinity, Infinity\).*1e6/);
  assert.throws(() => ramp(5, 0, NaN), /ramp\(5, 0, NaN\)/);
  assert.throws(() => ramp(NaN, 0, 10), /ramp\(NaN, 0, 10\)/);
  assert.throws(() => ramp(5, undefined, 10), /ramp\(5, undefined, 10\)/);
  assert.throws(() => ramp(5, 10, 10), /second frame after its first.*ramp\(5, 10, 10\)/);
  assert.throws(() => ramp(5, 10, 4), /starts at 10 and ends at 4/);
});

test('a zoom and a whip cross the cut at one speed', () => {
  const grow = (g, f) => g(f + 1) / g(f) - 1;
  for (const [amount, out, into] of [[0.35, 10, 14], [0.2, 10, 14], [0.5, 12, 18]]) {
    const leave = grow((f) => pushOut(f, 60, amount, out), 58);
    const land = grow((f) => pushIn(f, amount, out, into), 0);
    assert.ok(land <= leave && land > leave * 0.6, `amount ${amount}: leaves at ${leave.toFixed(3)} a frame, lands at ${land.toFixed(3)}`);
  }
  assert.ok(Math.abs(pushOut(59, 60, 0.35) - 1.35) < 1e-9 && pushOut(49, 60) === 1);
  assert.ok(Math.abs(pushIn(14) - 1.06) < 1e-9 && Math.abs(pushIn(400) - 1.06) < 1e-9);
  // the edges show for two frames at the default, and a dive into a letter does not start the next shot any smaller than 0.86
  assert.ok(pushIn(0) > 0.86 && pushIn(2) >= 0.99, `${pushIn(0)} ${pushIn(2)}`);
  assert.ok(pushIn(0, 100) >= 0.86 - 1e-9);
  const reach = carriedReach(0.32, 6, 8);
  const last = 0.32 * (1 - gather(5, 0, 6));
  const first = reach * brake(1, 0, 8);
  assert.ok(Math.abs(first / last - 0.92) < 1e-9);
  for (let f = 0; f < 14; f++) assert.ok(grow(pushIn, f) >= grow(pushIn, f + 1) - 1e-9, 'it only ever brakes');
});

test('no part hands ramp a frame that is not a number when an option is left out', () => {
  const dir = new URL('../src/engine/', import.meta.url);
  for (const file of fs.readdirSync(dir, {recursive: true}).filter((x) => /\.tsx$/.test(x))) {
    assert.doesNotMatch(fs.readFileSync(new URL(String(file).replaceAll('\\', '/'), dir), 'utf8'), /\b(at|leave|from|to|until) = -?Infinity/, `${file}: for "never" the default is 1e6`);
  }
});
