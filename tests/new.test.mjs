import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';
import {ROOT} from '../tools/cli/lib.mjs';
import {lookOf} from '../tools/cli/check-rules.mjs';
import {fill, kindOf, musicPlan, newFilm, tokens} from '../tools/cli/new.mjs';
import {cast, opened, pass, round} from '../src/engine/depth.ts';

// a folder that looks like a checkout: the engine's grid maths, which every timing.ts imports
const checkout = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-new-'));
  test.after(() => fs.rmSync(root, {recursive: true, force: true}));
  fs.mkdirSync(path.join(root, 'src', 'engine'), {recursive: true});
  fs.copyFileSync(path.join(ROOT, 'src', 'engine', 'grid.ts'), path.join(root, 'src', 'engine', 'grid.ts'));
  return root;
};

const FILES = ['Film.tsx', 'banned.txt', 'brief.md', 'credits.md', 'fonts.json', 'ideas.tsx', 'index.ts', 'kit.tsx', 'sound/music-plan.json', 'sound/score.json', 'sound/sfx-plan.json', 'timing.ts'];

test('new: a film starts as a world film, with its brief, its sound and six worlds that show how it is built', async () => {
  const root = checkout();
  assert.deepEqual(newFilm({root, id: 'northwind', name: 'Northwind "Pro"', bpm: 120, bars: 14}), FILES);
  const of = (f) => fs.readFileSync(path.join(root, 'films', 'northwind', f), 'utf8');
  for (const f of FILES) assert.doesNotMatch(of(f), /__[A-Z_0-9]+__/, `${f} has no unfilled token`);
  for (const f of FILES.filter((x) => x.endsWith('.json'))) JSON.parse(of(f));
  assert.match(of('kit.tsx'), /NAME = "Northwind \\"Pro\\""/);
  assert.equal(lookOf(of('brief.md')), 'world');
  assert.ok(!fs.existsSync(path.join(root, 'public', 'northwind', 'photos')), 'no picture comes with it');
  // the changes come in the order they are told in, and every request is typed before the change it causes
  const {E} = await import(pathToFileURL(path.join(root, 'films', 'northwind', 'timing.ts')).href);
  const order = ['askBig', 'big', 'rings', 'askAll', 'all', 'letters', 'askOne', 'one', 'name', 'line'];
  assert.deepEqual(Object.keys(E), order);
  order.slice(1).forEach((k, i) => assert.ok(E[k] > E[order[i]], `${k} comes after ${order[i]}`));
});

test('new: one kind of film at a time, and a world film when none is named', () => {
  assert.equal(kindOf({}), 'world');
  assert.equal(kindOf({screen: true}), 'screen');
  assert.throws(() => kindOf({screen: true, act: true}), /one kind: choose --screen or --act/);
});

test('depth: an opening is the shape at first and the whole frame at the end, and what is near passes faster', () => {
  const frame = {x: 700, y: 500, w: 1920, h: 1080, turn: 45};
  const inside = (pts, [px, py]) => pts.reduce((on, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return y > py !== v > py && px < ((u - x) * (py - y)) / (v - y) + x ? !on : on; }, false);
  const star = Array.from({length: 80}, (_, i) => { const a = (2 * Math.PI * i) / 80; const r = 90 + 40 * Math.cos(4 * a); return [r * Math.cos(a), r * Math.sin(a)]; });
  for (const shape of [round(100), star, [[-200, -40], [200, -40], [200, 40], [-200, 40]]]) {
    opened(shape, 0, frame).forEach(([x, y], i) => assert.ok(Math.hypot(x - 700 - shape[i][0], y - 500 - shape[i][1]) < 1e-9, 'at 0 it is the shape, in its place'));
    for (const corner of [[1, 1], [1919, 1], [1919, 1079], [1, 1079]]) assert.ok(inside(opened(shape, 1, frame), corner), `at 1 it holds ${corner}`);
  }
  for (const z of [0, 0.5, 1, 3]) assert.equal(pass(z, 1, 0), 1, 'in its place nothing is moved');
  assert.equal(pass(0, 0.2, 0), 1, 'the ground stands still');
  assert.ok(pass(3, 1, 0.5) > pass(1, 1, 0.5) && pass(1, 1, 0.5) > pass(0.3, 1, 0.5), 'leaving, the near one is ahead');
  assert.ok(pass(3, 0.5) < pass(1, 0.5) && pass(1, 0.5) < 1, 'coming, it has further to go');
  assert.equal(cast(0), undefined);
  assert.match(cast(20), /^drop-shadow\(7\.0px 20\.0px/);
});

test('new --screen: a film on the product\'s own screen starts nearly empty, with nothing to copy', () => {
  const root = checkout();
  const files = newFilm({root, id: 'northwind', name: 'Northwind "Pro"', bpm: 120, bars: 10, screen: true});
  assert.deepEqual(files, FILES.filter((x) => x !== 'ideas.tsx'));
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
    for (const kind of ['w', 's', 'p', 'a']) {
      const id = kind;
      newFilm({root, id, bpm, bars, screen: kind === 's', picture: kind === 'p', act: kind === 'a'});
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
