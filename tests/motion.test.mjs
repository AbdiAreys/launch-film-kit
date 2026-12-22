import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {ease, keyed, ramp} from '../src/engine/motion.ts';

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
