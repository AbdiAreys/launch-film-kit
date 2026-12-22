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
  const files = newFilm({root, id: 'northwind', name: 'Northwind "Pro"', bpm: 120, bars: 18});
  for (const f of ['timing.ts', 'theme.ts', 'fonts.json', 'Film.tsx', 'index.ts', 'kit.tsx', 'shots/Ask.tsx', 'shots/Things.tsx', 'shots/End.tsx', 'brief.md', 'banned.txt', 'sound/score.json']) {
    assert.ok(files.includes(f), `${f} is copied`);
  }
  assert.ok(!files.some((f) => /^(direction|blender)\//.test(f)), 'the folders only some films need stay out');
  assert.ok(!files.includes('letters.json'), 'stretched letters are an option (docs/parts.md), not where every film starts');
  for (const f of files) {
    const text = fs.readFileSync(path.join(root, 'films', 'northwind', f), 'utf8');
    assert.doesNotMatch(text, /__[A-Z_0-9]+__/, `${f} has no unfilled token`);
  }
  assert.match(fs.readFileSync(path.join(root, 'films', 'northwind', 'theme.ts'), 'utf8'), /NAME = "Northwind \\"Pro\\""/);
  assert.match(fs.readFileSync(path.join(root, 'films', 'northwind', 'index.ts'), 'utf8'), /id: 'northwind'/);
  JSON.parse(fs.readFileSync(path.join(root, 'films', 'northwind', 'sound', 'score.json'), 'utf8'));
  const {fonts} = JSON.parse(fs.readFileSync(path.join(root, 'films', 'northwind', 'fonts.json'), 'utf8'));
  for (const f of Object.values(fonts)) for (const x of f.files) assert.ok(fs.existsSync(path.join(root, 'public', 'northwind', 'fonts', x.file)), `${x.file} comes with the film`);
});

test('new: the starter timing is clean for other tempos and lengths', async () => {
  const grid = await import(pathToFileURL(path.join(ROOT, 'src', 'engine', 'grid.ts')).href);
  for (const [bpm, bars] of [[90, 5], [112.5, 12], [120, 40], [150, 24]]) {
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

test('a credits page lists photographs and fonts, and keeps what was written by hand', async () => {
  const {creditsPage, ELSE} = await import('../tools/photos/credits.mjs');
  const photos = {kettle: {photographer: 'A Person', photographer_url: 'https://example.com/a', photo_url: 'https://example.com/p', source: 'Unsplash'}};
  const first = creditsPage({film: 'demo', photos, fonts: {voice: {family: 'Some Sans', license: 'OFL-1.1'}}});
  assert.match(first, /kettle: \[A Person\]/);
  assert.match(first, /Some Sans, OFL-1\.1/);
  const again = creditsPage({film: 'demo', photos: {}, fonts: {}, old: `${first}\n- The oak table: Poly Haven, CC0\n`});
  assert.ok(again.includes(ELSE) && again.includes('The oak table'), 'the hand-written line is still there');
  assert.ok(!again.includes('kettle'), 'a photo that has gone is gone');
});
