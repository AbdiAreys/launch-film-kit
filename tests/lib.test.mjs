import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {imageSize} from '../tools/cli/scan.mjs';
import {blenderCandidates, cli, filmForAssets, filmIds, pickFilm, renderFor, videoTarget} from '../tools/cli/lib.mjs';
import {evenScale, filmOf, ofFilm, onlyFilm, shotRange} from '../tools/cli/remotion.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lf-'));

test('cli: parses flags and positionals, and rejects an unknown flag without a stack trace', () => {
  const r = cli('usage', {scale: {type: 'string'}, picture: {type: 'boolean'}}, ['hourfold', '--scale', '2', '--picture']);
  assert.deepEqual([r.positionals, r.values.scale, r.values.picture], [['hourfold'], '2', true]);
  const exit = process.exit;
  const err = console.error;
  let said = '';
  console.error = (m) => (said = m);
  process.exit = (c) => {
    throw new Error(`exit ${c}`);
  };
  try {
    assert.throws(() => cli('usage', {}, ['--nope']), /exit 1/);
    assert.match(said, /Unknown option '--nope'\. Run it with --help/);
  } finally {
    process.exit = exit;
    console.error = err;
  }
});

test('pickFilm: the film name is optional when there is one film, required when there are several', () => {
  const root = tmp();
  for (const id of ['one']) {
    fs.mkdirSync(path.join(root, 'films', id), {recursive: true});
    fs.writeFileSync(path.join(root, 'films', id, 'index.ts'), '');
  }
  assert.deepEqual(pickFilm(['stack'], root), {film: 'one', rest: ['stack']});
  assert.deepEqual(pickFilm(['one', 'stack'], root), {film: 'one', rest: ['stack']});
  fs.mkdirSync(path.join(root, 'films', 'two'));
  fs.writeFileSync(path.join(root, 'films', 'two', 'index.ts'), '');
  assert.deepEqual(filmIds(root), ['one', 'two']);
  const exit = process.exit;
  const err = console.error;
  let said = '';
  console.error = (m) => (said = m);
  process.exit = () => {
    throw new Error('exit');
  };
  try {
    assert.throws(() => pickFilm(['stack'], root));
    assert.match(said, /several films \(one, two\)/);
  } finally {
    process.exit = exit;
    console.error = err;
  }
});

test('videoTarget: a film means its newest render, whichever command made it, and a file means itself', () => {
  const root = tmp();
  const out = path.join(root, 'out', 'one');
  fs.mkdirSync(path.join(root, 'films', 'one'), {recursive: true});
  fs.writeFileSync(path.join(root, 'films', 'one', 'index.ts'), '');
  fs.mkdirSync(out, {recursive: true});
  assert.equal(renderFor('one', root), null);
  const made = (name, at) => {
    fs.writeFileSync(path.join(out, name), '');
    fs.utimesSync(path.join(out, name), at, at);
  };
  made('demo.mp4', 1000);
  made('one-master.mp4', 500);
  assert.equal(videoTarget('one', root).file, path.join(out, 'demo.mp4'));
  made('one-1080p.mp4', 2000);
  assert.equal(videoTarget('one', root).file, path.join(out, 'one-1080p.mp4'));
  made('My film (2).mp4', 3000);
  const file = path.join(out, 'My film (2).mp4');
  assert.deepEqual(videoTarget(file, root), {name: 'My-film-2', film: null, file});
});

test('filmForAssets: takes a film that only has a direction folder, and never falls back to another film', () => {
  const root = tmp();
  fs.mkdirSync(path.join(root, 'films', 'one'), {recursive: true});
  fs.writeFileSync(path.join(root, 'films', 'one', 'index.ts'), '');
  fs.mkdirSync(path.join(root, 'films', 'sketched', 'direction'), {recursive: true});
  assert.equal(filmForAssets(undefined, root), 'one');
  assert.equal(filmForAssets('one', root), 'one');
  assert.equal(filmForAssets('sketched', root), 'sketched');
  const exit = process.exit;
  const err = console.error;
  let said = '';
  console.error = (m) => (said = m);
  process.exit = () => {
    throw new Error('exit');
  };
  try {
    assert.throws(() => filmForAssets('nope', root));
    assert.match(said, /no film called "nope"/);
    assert.throws(() => filmForAssets('../films/one', root));
  } finally {
    process.exit = exit;
    console.error = err;
  }
});

test('shotRange: shot names to an inclusive frame range, at 30 or 60 fps', () => {
  const timing = {grid: {total: 144}, shots: {a: {from: 0, to: 72}, b: {from: 72, to: 144}}};
  assert.equal(shotRange(timing), null);
  assert.deepEqual(shotRange(timing, 'b'), [72, 143]);
  assert.deepEqual(shotRange(timing, 'a', 'a', 2), [0, 143]);
  assert.throws(() => shotRange(timing, 'zz'), /There is no shot "zz"\. The shots are: a, b/);
  assert.throws(() => shotRange(timing, 'b', 'a'), /comes before/);
});

test('blenderCandidates: BLENDER first, then the usual places for the system', () => {
  assert.equal(blenderCandidates({BLENDER: '/x/blender'}, 'linux', '/home/a')[0], '/x/blender');
  assert.ok(blenderCandidates({}, 'darwin', '/Users/a').includes('/Applications/Blender.app/Contents/MacOS/Blender'));
  assert.ok(blenderCandidates({}, 'linux', '/home/a').includes('/snap/bin/blender'));
});

test('imageSize reads a PNG header', () => {
  const dir = tmp();
  const png = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png);
  png.writeUInt32BE(640, 16);
  png.writeUInt32BE(360, 20);
  fs.writeFileSync(path.join(dir, 'a.png'), png);
  assert.deepEqual(imageSize(path.join(dir, 'a.png')), {width: 640, height: 360});
});

test('a render takes in its own film and no other: a broken one beside it cannot stop it', () => {
  assert.deepEqual(['acme', 'acme-60', 'acme-two-still-card', 'other'].map((id) => filmOf(id, ['acme', 'acme-two'])), ['acme', 'acme', 'acme-two', undefined]);
  class DefinePlugin {
    constructor(values) {
      this.values = values;
    }
  }
  class ContextReplacementPlugin {
    constructor(where, change) {
      Object.assign(this, {where, change});
    }
  }
  const webpack = {DefinePlugin, ContextReplacementPlugin};
  const [kept, say, only] = onlyFilm(webpack, 'acme')({plugins: ['kept']}).plugins;
  assert.deepEqual([kept, say], ['kept', new DefinePlugin({LAUNCH_FILM: '"acme"'})]);
  assert.match('/kit/films', only.where);
  // the very patterns src/Root.tsx looks for films with
  const patterns = [...fs.readFileSync(new URL('../src/Root.tsx', import.meta.url), 'utf8').matchAll(/require\.context\('\.\.\/films', true, \/(.+)\/\)/g)].map((m) => new RegExp(m[1]));
  assert.equal(patterns.length, 3);
  for (const [i, file] of ['index.ts', 'direction/sketch/index.ts', 'explore/boards/index.ts'].entries()) {
    const found = {regExp: patterns[i]};
    only.change(found);
    only.change(found);
    assert.match(`./acme/${file}`, found.regExp);
    assert.doesNotMatch(`./acme-two/${file}`, found.regExp);
  }
  assert.equal(ofFilm('acme', /x/).source, 'x');
  const config = {plugins: []};
  assert.equal(onlyFilm(webpack, undefined)(config), config, 'with no film named, every film is there');
});

test('render: every scale gives a size the encoder takes', () => {
  for (const scale of [0.6667, 0.667, 2 / 3, 0.5, 0.4, 0.33, 1, 2, 0.001]) {
    for (const side of [1920, 1080]) {
      const px = side * evenScale(scale);
      assert.ok(Math.abs(px - Math.round(px)) < 1e-6 && Math.round(px) % 2 === 0 && px > 0, `${scale} of ${side} is ${px}`);
    }
  }
  assert.equal(Math.round(1080 * evenScale(0.6667)), 720);
});
