import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';
import {ROOT} from '../tools/cli/lib.mjs';
import {fill, newFilm, tokens} from '../tools/cli/new.mjs';

// a folder that looks like a checkout: the engine's grid maths, which every timing.ts imports
const checkout = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-new-'));
  fs.mkdirSync(path.join(root, 'src', 'engine'), {recursive: true});
  fs.copyFileSync(path.join(ROOT, 'src', 'engine', 'grid.ts'), path.join(root, 'src', 'engine', 'grid.ts'));
  return root;
};

test('new: copies the starter film, fills every token, leaves none behind', () => {
  const root = checkout();
  const files = newFilm({root, id: 'northwind', name: 'Northwind "Pro"', bpm: 100, bars: 21});
  for (const f of ['timing.ts', 'theme.ts', 'fonts.json', 'Film.tsx', 'index.ts', 'kit.tsx', 'shots/Title.tsx', 'shots/Field.tsx', 'shots/End.tsx', 'treatment.md', 'brief.md', 'banned.txt', 'sound/score.json', 'blender/.gitkeep']) {
    assert.ok(files.includes(f), `${f} is copied`);
  }
  for (const f of files) {
    const text = fs.readFileSync(path.join(root, 'films', 'northwind', f), 'utf8');
    assert.doesNotMatch(text, /__[A-Z_0-9]+__/, `${f} has no unfilled token`);
  }
  assert.match(fs.readFileSync(path.join(root, 'films', 'northwind', 'theme.ts'), 'utf8'), /NAME = "Northwind \\"Pro\\""/);
  assert.match(fs.readFileSync(path.join(root, 'films', 'northwind', 'index.ts'), 'utf8'), /id: 'northwind'/);
  assert.match(fs.readFileSync(path.join(root, 'films', 'northwind', 'treatment.md'), 'utf8'), /1512 frames\s*= 50\.4 s/);
  JSON.parse(fs.readFileSync(path.join(root, 'films', 'northwind', 'sound', 'score.json'), 'utf8'));
  const {fonts} = JSON.parse(fs.readFileSync(path.join(root, 'films', 'northwind', 'fonts.json'), 'utf8'));
  for (const f of Object.values(fonts)) for (const x of f.files) assert.ok(fs.existsSync(path.join(root, 'public', 'northwind', 'fonts', x.file)), `${x.file} comes with the film`);
});

test('new: the starter timing is clean for other tempos and lengths', async () => {
  const grid = await import(pathToFileURL(path.join(ROOT, 'src', 'engine', 'grid.ts')).href);
  for (const [bpm, bars] of [[90, 5], [112.5, 12], [120, 40]]) {
    const root = checkout();
    newFilm({root, id: 'x', bpm, bars});
    const {TIMING} = await import(pathToFileURL(path.join(root, 'films', 'x', 'timing.ts')).href + `?${bpm}-${bars}`);
    assert.deepEqual(grid.timingProblems(TIMING), [], `${bpm} BPM, ${bars} bars`);
    assert.equal(TIMING.grid.total, grid.makeGrid(bpm, bars).total);
  }
});

test('new: refuses a taken name, a bad name, a tempo with a fractional beat and too few bars', () => {
  const root = checkout();
  newFilm({root, id: 'a', bpm: 100, bars: 8});
  assert.throws(() => newFilm({root, id: 'a', bpm: 100, bars: 8}), /films\/a already exists/);
  assert.throws(() => newFilm({root, id: 'Bad Name', bpm: 100, bars: 8}), /not a usable film name/);
  assert.throws(() => newFilm({root, id: 'b', bpm: 97, bars: 8}), /whole beat/);
  assert.throws(() => newFilm({root, id: 'b', bpm: 100, bars: 3}), /5 to 200/);
});

test('tokens and fill', () => {
  const t = tokens({id: 'abc', bpm: 120, bars: 10});
  assert.equal(t.NAME, 'Abc');
  assert.equal(t.BAR, '60');
  assert.equal(fill('__ID__ __NOPE__', t), 'abc __NOPE__');
});
