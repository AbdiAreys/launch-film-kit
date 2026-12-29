import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {clock, ease, keyed, ramp, wave} from '../src/engine/motion.ts';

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

test('clock: each thing steps on its own beat, and one can go backwards', () => {
  const beat = 16;
  assert.equal(clock(0, beat), 0);
  assert.equal(clock(64, beat, 1), 4);
  assert.equal(clock(64, beat, 0.5), 8);
  assert.equal(clock(64, beat, 4), 1);
  assert.equal(clock(64, beat, -2), -2);
  assert.equal(clock(24, beat, 1, 0.5), 1, 'half a beat after the others');
  for (let f = 1; f < 200; f++) assert.ok(clock(f, beat, 0.5) >= clock(f - 1, beat, 0.5) && clock(f, beat, -1) <= clock(f - 1, beat, -1), `it never turns round (frame ${f})`);
  let still = 0;
  for (let f = 17; f < 200; f++) if (clock(f, beat) === clock(f - 1, beat)) still++;
  assert.equal(still, 0, 'it never stands');
});

test('wave: a press reaches the near part first and the far one within a third of a second', () => {
  assert.equal(wave(10, 10, 0), 0);
  assert.ok(wave(14, 10, 0) > wave(14, 10, 700) && wave(14, 10, 700) >= wave(14, 10, 1400));
  assert.equal(wave(24, 10, 0), 1);
  assert.equal(wave(34, 10, 99999), 1, 'nothing is left behind');
  assert.equal(wave(19, 10, 1400), 0);
});
