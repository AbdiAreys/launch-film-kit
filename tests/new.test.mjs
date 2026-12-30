import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';
import {ROOT} from '../tools/cli/lib.mjs';
import {lookOf} from '../tools/cli/check-rules.mjs';
import {fill, musicPlan, newFilm, tokens} from '../tools/cli/new.mjs';

// a folder that looks like a checkout: the engine's grid maths, which every timing.ts imports
const checkout = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-new-'));
  fs.mkdirSync(path.join(root, 'src', 'engine'), {recursive: true});
  fs.copyFileSync(path.join(ROOT, 'src', 'engine', 'grid.ts'), path.join(root, 'src', 'engine', 'grid.ts'));
  return root;
};

test('new: a film starts as a product film, nearly empty, with its brief, its sound and nothing to copy', () => {
  const root = checkout();
  const files = newFilm({root, id: 'northwind', name: 'Northwind "Pro"', bpm: 120, bars: 10});
  assert.deepEqual(files, ['Film.tsx', 'banned.txt', 'brief.md', 'credits.md', 'fonts.json', 'index.ts', 'kit.tsx', 'sound/cues.json', 'sound/foley.json', 'sound/music-plan.json', 'sound/score.json', 'timing.ts']);
  const of = (f) => fs.readFileSync(path.join(root, 'films', 'northwind', f), 'utf8');
  for (const f of files) assert.doesNotMatch(of(f), /__[A-Z_0-9]+__/, `${f} has no unfilled token`);
  for (const f of files.filter((x) => x.endsWith('.json'))) JSON.parse(of(f));
  assert.match(of('kit.tsx'), /NAME = "Northwind \\"Pro\\""/);
  assert.equal(lookOf(of('brief.md')), 'product');
  assert.ok(!fs.existsSync(path.join(root, 'public', 'northwind', 'photos')), 'no picture comes with it');
  for (const f of Object.values(JSON.parse(of('fonts.json')).fonts)) for (const x of f.files) assert.ok(fs.existsSync(path.join(root, 'public', 'northwind', 'fonts', x.file)));
});

test('new --picture: copies the other starter film, fills every token, leaves none behind', () => {
  const root = checkout();
  const files = newFilm({root, id: 'northwind', name: 'Northwind "Pro"', bpm: 120, bars: 18, picture: true});
  for (const f of ['timing.ts', 'theme.ts', 'fonts.json', 'Film.tsx', 'index.ts', 'kit.tsx', 'shots/Many.tsx', 'shots/Ask.tsx', 'shots/Done.tsx', 'shots/End.tsx', 'brief.md', 'banned.txt', 'sound/score.json', 'sound/music-plan.json', 'blender/.gitkeep']) {
    assert.ok(files.includes(f), `${f} is copied`);
  }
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
  const pictures = path.join(root, 'public', 'northwind', 'photos');
  const {film, photos} = JSON.parse(fs.readFileSync(path.join(pictures, 'credits.json'), 'utf8'));
  assert.equal(film, 'northwind');
  const shots = ['timing.ts', 'shots/Ask.tsx'].map((p) => fs.readFileSync(path.join(root, 'films', 'northwind', p), 'utf8'));
  for (const [name, x] of Object.entries(photos)) {
    assert.ok(fs.existsSync(path.join(pictures, x.file)), `${x.file} comes with the film`);
    assert.ok(x.photo_url && x.license && x.year, `${name} is credited`);
    assert.ok(shots.every((s) => s.includes(`'${name}'`)), `${name} is used, and timing.ts says when`);
  }
});

test('new: the starter timing is clean for other tempos and lengths', async () => {
  const grid = await import(pathToFileURL(path.join(ROOT, 'src', 'engine', 'grid.ts')).href);
  for (const [bpm, bars] of [[90, 5], [112.5, 12], [120, 40], [150, 24]]) {
    const root = checkout();
    for (const kind of ['x', 'p', 'a']) {
      const id = kind;
      newFilm({root, id, bpm, bars, picture: kind === 'p', act: kind === 'a'});
      const {TIMING} = await import(pathToFileURL(path.join(root, 'films', id, 'timing.ts')).href + `?${bpm}-${bars}`);
      assert.deepEqual(grid.timingProblems(TIMING), [], `${id}: ${bpm} BPM, ${bars} bars`);
      assert.equal(TIMING.grid.total, grid.makeGrid(bpm, bars).total);
    }
  }
});

test('new: --act starts an act film with a body that can act, and says so in its brief', () => {
  const root = checkout();
  const files = newFilm({root, id: 'acted', name: 'Acted', bpm: 120, bars: 5, act: true});
  const of = (f) => fs.readFileSync(path.join(root, 'films', 'acted', f), 'utf8');
  for (const f of files) assert.doesNotMatch(of(f), /__[A-Z_0-9]+__/, `${f} has no unfilled token`);
  assert.equal(lookOf(of('brief.md')), 'act');
  assert.match(of('brief.md'), /\*\*Eight things:\*\*/);
  for (const f of ['Film.tsx', 'kit.tsx', 'timing.ts', 'fonts.json', 'index.ts']) assert.ok(files.includes(f), f);
});

test('new: the music plan is dark techno with a blurred voice, and covers the film at any tempo and length', () => {
  for (const [bpm, bars] of [[90, 5], [120, 8], [112.5, 12], [112.5, 21], [150, 27], [180, 13], [180, 200]]) {
    const plan = musicPlan({title: 'X', bpm, bars});
    let next = 1;
    for (const s of plan.sections) {
      const [from, to = from] = s.bars.split('-').map(Number);
      assert.equal(from, next, `${bpm} BPM, ${bars} bars: ${s.name} follows on`);
      assert.ok(((to - from + 1) * 240) / bpm >= 3, `${bpm} BPM, ${bars} bars: ${s.name} is 3 s or more`);
      next = to + 1;
    }
    assert.equal(next - 1, bars);
    assert.match(plan.styles.join(', '), /techno/);
    for (const s of plan.sections) assert.equal(/voice/.test(s.styles.join(', ')), Boolean(s.voice?.length), `${s.name}: a voice is described where there are words for it`);
    assert.ok(plan.sections[0].voice.length);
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
