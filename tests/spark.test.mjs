import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';
import {newFilm} from '../tools/cli/new.mjs';
import {LIMITS, asLines, briefs, draw} from '../tools/cli/spark.mjs';

const all = Object.values(LIMITS).flat();

test('spark: enough limits that films do not share them, and none twice', () => {
  assert.equal(new Set(all).size, all.length);
  for (const [list, limits] of Object.entries(LIMITS)) assert.ok(limits.length >= 12, `${list} has at least twelve`);
  // `used` is searched as text, so no limit may be a part of another one
  for (const a of all) for (const b of all) assert.ok(a === b || !b.includes(a), `"${a}" is inside "${b}"`);
});

test('spark: one from each list, and none that a film here has had', () => {
  const drawn = draw('', () => 0);
  assert.deepEqual(drawn.map((d) => d.list), Object.keys(LIMITS));
  assert.deepEqual(drawn.map((d) => d.limit), Object.values(LIMITS).map((l) => l[0]));
  assert.deepEqual(draw(asLines(drawn), () => 0).map((d) => d.limit), Object.values(LIMITS).map((l) => l[1]));
  assert.deepEqual(draw('', () => 0.999999).map((d) => d.limit), Object.values(LIMITS).map((l) => l.at(-1)));
});

test('spark: when every limit was used it draws from all of them again', () => {
  assert.equal(draw(all.join('\n')).length, Object.keys(LIMITS).length);
});

test('new: every film gets three limits, and the second film gets others', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-spark-'));
  try {
    fs.mkdirSync(path.join(root, 'src', 'engine'), {recursive: true});
    fs.copyFileSync(path.join(ROOT, 'src', 'engine', 'grid.ts'), path.join(root, 'src', 'engine', 'grid.ts'));
    const of = (id) => {
      newFilm({root, id, bpm: 120, bars: 18, picture: true, rand: () => 0});
      const text = fs.readFileSync(path.join(root, 'films', id, 'brief.md'), 'utf8');
      assert.match(text, /^## Drawn by lot$/m);
      return all.filter((l) => text.includes(l));
    };
    const [one, two] = [of('one'), of('two')];
    assert.equal(one.length, 3);
    assert.equal(two.length, 3);
    assert.ok(one.every((l) => !two.includes(l)));
    assert.ok(briefs(root).includes(one[0]) && briefs(root).includes(two[0]));
  } finally {
    fs.rmSync(root, {recursive: true, force: true});
  }
});
