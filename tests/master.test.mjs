import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {estimateSeconds, fingerprint, phoneKbps, planChunks, resumePlan} from '../tools/cli/master-plan.mjs';
import {crowdFindings, lumaStd, maxTileDiff, meanAbsDiff, pictureFindings, pictureFrames, saturation, wordFindings} from '../tools/cli/qc-metrics.mjs';

test('planChunks: whole film in order, last chunk shorter, no gaps', () => {
  const c = planChunks(3024, 1000);
  assert.deepEqual(c.map((x) => [x.from, x.to, x.frames]), [[0, 999, 1000], [1000, 1999, 1000], [2000, 2999, 1000], [3000, 3023, 24]]);
  assert.equal(c[1].name, 'part-01-1000-1999.mp4');
  assert.equal(planChunks(504, 504).length, 1);
});

test('resumePlan: keeps finished chunks, redoes missing, short, vanished and stale ones', () => {
  const c = planChunks(300, 100);
  const markers = {[c[0].name]: {frames: 100, fingerprint: 'A'}, [c[1].name]: {frames: 100, fingerprint: 'OLD'}, [c[2].name]: {frames: 50, fingerprint: 'A'}};
  const p = resumePlan(c, markers, (n) => n !== c[2].name, 'A');
  assert.deepEqual(p.map((x) => x.action), ['keep', 'render', 'render']);
  assert.match(p[1].why, /changed/);
  assert.match(p[2].why, /gone/);
  assert.match(resumePlan(c.slice(0, 1), {[c[0].name]: {frames: 90, fingerprint: 'A'}}, () => true, 'A')[0].why, /holds 90 frames/);
  assert.equal(resumePlan(c.slice(0, 1), {}, () => false, 'A')[0].why, 'not rendered yet');
});

test('fingerprint changes with a source file or a 3D frame, not with the mix or the generated asset list', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-fp-'));
  test.after(() => fs.rmSync(root, {recursive: true, force: true}));
  const w = (p, t) => {
    fs.mkdirSync(path.dirname(path.join(root, p)), {recursive: true});
    fs.writeFileSync(path.join(root, p), t);
  };
  w('src/a.ts', '1');
  w('src/engine/assets.generated.json', '{}');
  w('films/f/Film.tsx', 'x');
  w('public/f/3d/s/0001.jpg', 'abc');
  const a = fingerprint(root, 'f');
  w('public/f/audio/mix.wav', 'audio');
  w('src/engine/assets.generated.json', '{"mix":1}');
  w('films/f/sound/score.json', '{}');
  w('films/f/qa.json', '{}');
  w('films/f/brief.md', 'words');
  assert.equal(fingerprint(root, 'f'), a);
  w('films/f/Film.tsx', 'y');
  assert.notEqual(fingerprint(root, 'f'), a);
  w('films/f/Film.tsx', 'x');
  assert.equal(fingerprint(root, 'f'), a);
  w('public/f/3d/s/0002.jpg', 'abc');
  assert.notEqual(fingerprint(root, 'f'), a);
});

test('phoneKbps: fits the target, never above the cap', () => {
  const k = phoneKbps(50, 27e6);
  assert.ok(k <= 8000 && ((k + 256) * 1000 * 50) / 8 < 27e6);
  assert.equal(phoneKbps(2, 27e6), 8000);
  assert.ok(phoneKbps(600, 27e6) < phoneKbps(50, 27e6));
});

test('estimateSeconds', () => assert.equal(estimateSeconds(3000, 10, 5), 1500));

// ---- picture metrics
const solid = (w, h, [r, g, b]) => Buffer.from(Array.from({length: w * h}, () => [r, g, b]).flat());
const withBlock = (w, h, base, [x0, y0, x1, y1], c) => {
  const buf = Buffer.from(base);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) buf.set(c, (y * w + x) * 3);
  return buf;
};

test('metrics: a block appearing lights a tile; an identical frame does not', () => {
  const [w, h] = [64, 64];
  const a = solid(w, h, [240, 240, 240]);
  const b = withBlock(w, h, a, [0, 0, 8, 8], [0, 0, 0]);
  assert.ok(maxTileDiff(a, b, w, h) > 200);
  assert.equal(maxTileDiff(a, a, w, h), 0);
  assert.equal(meanAbsDiff(a, a), 0);
  assert.equal(lumaStd(a), 0);
  assert.ok(lumaStd(b) > 10);
  assert.equal(saturation(a), 0);
  assert.ok(saturation(solid(4, 4, [255, 0, 0])) === 255);
});

test('pictureFindings: flags a dead event, a flat shot and a cut that changes nothing; passes a lively film', () => {
  const [w, h] = [64, 64];
  const paper = solid(w, h, [240, 240, 240]);
  const lively = (n) => withBlock(w, h, paper, [n % 40, 0, (n % 40) + 20, 20], [10, 10, 10]);
  const shots = {a: {from: 0, to: 20, events: {}}, b: {from: 20, to: 40, events: {}}};
  const ok = pictureFindings({events: {'a.x': 10}, shots, total: 40, frame: (n) => (n < 20 ? lively(n * 7) : withBlock(w, h, solid(w, h, [20, 20, 90]), [30, 30, 50, 50], [250, 250, 250])), size: [w, h]});
  assert.deepEqual(ok, []);
  const bad = pictureFindings({events: {'a.x': 10}, shots, total: 40, frame: () => paper, size: [w, h]});
  const text = bad.map((x) => x.msg).join('\n');
  assert.match(text, /Nothing changes on screen around a\.x/);
  assert.match(text, /"a" is one flat colour/);
  assert.match(text, /cut from "a" to "b" .* changes almost nothing/);
  assert.equal(bad.filter((x) => x.level === 'error').length, 2);
});

test('pictureFindings: a join that takes over the old picture may start on it', () => {
  const [w, h] = [64, 64];
  const still = {a: {from: 0, to: 20, events: {}}, b: {from: 20, to: 40, events: {}, join: {how: 'seam'}}};
  const text = JSON.stringify(pictureFindings({events: {}, shots: still, total: 40, frame: () => solid(w, h, [240, 240, 235]), size: [w, h]}));
  assert.doesNotMatch(text, /changes almost nothing/);
});

test('pictureFrames: before and after every event, the ends and the middle of every shot, clamped and unique', () => {
  const f = pictureFrames({events: {x: 1, y: 38}, shots: {a: {from: 0, to: 20}, b: {from: 20, to: 40}}, total: 40});
  assert.deepEqual(f, [0, 3, 10, 19, 20, 30, 36, 39]);
});

test('wordFindings: a fault that stays is named once; one that passes, moves or belongs to a line in strips is not', () => {
  const line = (text, x, faults = []) => ({text, box: [x, 0, x + 100, 40], faults});
  const film = (at) => [0, 10, 20, 30].map((f, i) => ({f, words: at(i)}));
  const cut = 'is cut off by the edge of the frame';
  const [one, ...rest] = wordFindings(film(() => [line('I\'m in!', 0, [cut]), line('fine', 300)]));
  assert.equal(rest.length, 0);
  assert.match(one.msg, /"I'm in!" is cut off by the edge of the frame \(frames 0 to 30\)/);
  assert.deepEqual(wordFindings(film((i) => [line('passing', 0, i > 1 ? [cut] : [])])), []);
  assert.deepEqual(wordFindings(film((i) => [line('moving', i * 90, [cut])])), []);
  assert.deepEqual(wordFindings(film(() => [line('Your', 0, [cut]), line('Your', 2, [cut])])), []);
});

test('crowdFindings: a film that is a page to read is named, and one long line is not', () => {
  const film = (counts) => counts.map((n, i) => ({f: i * 10, words: n ? [{text: Array(n).fill('word').join(' ')}] : []}));
  assert.deepEqual(crowdFindings(film([0, 2, 4, 24, 4, 2, 0])), []);
  assert.deepEqual(crowdFindings([]), []);
  const [one] = crowdFindings(film([4, 19, 19, 40, 19]));
  assert.equal(one.level, 'warn');
  assert.match(one.msg, /19 words or more on screen at once \(40 at frame 30\)/);
});
