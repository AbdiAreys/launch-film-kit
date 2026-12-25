import assert from 'node:assert/strict';
import {test} from 'node:test';
import {assetFindings, referencedAssets} from '../tools/cli/check-rules.mjs';
import {between as longest, cutsIn} from '../tools/footage/cuts.mjs';
import {licenceOf} from '../tools/footage/places.mjs';
import {changed, logProblems, readLog, sheets, writeLog} from '../tools/frames/log.mjs';
import {between, glide, see, visits} from '../src/engine/place.ts';

test('the page of looked-at frames survives being written and read', () => {
  const rows = sheets(75).map((s) => ({...s, seen: `sheet ${s.sheet}: the slip bends and drops`, fix: 'nothing'}));
  assert.deepEqual(rows.map((r) => [r.from, r.to]), [[0, 29], [30, 59], [60, 74]]);
  const log = readLog(writeLog({film: 'acme', print: 'abc1', rows}));
  assert.deepEqual(logProblems({log, print: 'abc1', total: 75}), []);
  assert.match(logProblems({log, print: 'other', total: 75})[0], /changed/);
  assert.match(logProblems({log: null, print: 'abc1', total: 75})[0], /nobody/);
  const open = {...log, rows: log.rows.map((r, i) => (i ? r : {...r, fix: 'the foot slides'}))};
  assert.match(logProblems({log: open, print: 'abc1', total: 75}).join(), /sheet 1 still has something/);
});

test('only the sheet whose frames changed comes back', () => {
  const size = 4;
  const a = Buffer.alloc(75 * size, 100);
  const b = Buffer.from(a);
  b.fill(140, 40 * size, 41 * size);
  assert.deepEqual(changed(b, a, size, 75), [2]);
  assert.deepEqual(changed(b, null, size, 75), [1, 2, 3]);
});

test('a cut in old footage is found, and steady movement is not one', () => {
  const size = 16;
  const gray = Buffer.alloc(40 * size);
  for (let i = 0; i < 40; i++) gray.fill((i < 24 ? 40 : 180) + (i % 2), i * size, (i + 1) * size);
  assert.deepEqual(cutsIn(gray, size), [24]);
  assert.deepEqual(longest([24], 40), [0, 24]);
});

test('only footage anybody may use passes', () => {
  assert.equal(licenceOf('https://creativecommons.org/publicdomain/zero/1.0/'), 'CC0');
  assert.equal(licenceOf('http://creativecommons.org/licenses/by/3.0/'), 'CC BY 3.0');
  for (const no of ['http://creativecommons.org/licenses/by-nc/3.0/', 'http://creativecommons.org/licenses/by-sa/4.0/', '']) assert.equal(licenceOf(no), null);
});

test('a clip the film uses and does not have is an error', () => {
  const refs = referencedAssets([`<Clip name="sea" i={f} w={W} h={H} />; clipFrames('fog')`]);
  assert.deepEqual([...refs.clips], ['sea', 'fog']);
  const found = assetFindings({shots: {}}, {sequences: {}, photos: {}, side: {}, clips: {sea: {frames: 10}}}, refs);
  assert.equal(found.length, 1);
  assert.match(found[0].msg, /Clip "fog"/);
});

test('the camera starts and lands exactly, and the middle of a view is the middle of the frame', () => {
  const a = {x: 100, y: 200, z: 1};
  const b = {x: 900, y: 500, z: 4};
  for (const [t, v] of [[0, a], [1, b]]) for (const k of ['x', 'y', 'z']) assert.ok(Math.abs(between(a, b, t)[k] - v[k]) < 1e-6, `${k} at ${t}`);
  const at = see(b, b.x, b.y);
  assert.deepEqual([at.x, at.y], [960, 540]);
  const go = (f) => visits(f, a, [[10, 40, b]]);
  assert.deepEqual(go(0), a);
  assert.ok(Math.abs(go(60).z - 4) < 1e-6);
  assert.ok(glide(5, [[0, 0], [10, 10]])[0] > 0);
});
