// Flash and glitch rules on made-up frames, plus one ffmpeg lavfi clip decoded the way the command decodes a film.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {decodeGray} from './video.mjs';
import {cardRunFindings, detectFlashes, glitchFindings} from './flash.mjs';

const W = 10;
const H = 10;
const solid = (value) => Uint8Array.from({length: W * H}, () => value);
const withBox = (value, x0, y0, x1, y1) => {
  const f = new Uint8Array(W * H);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) f[y * W + x] = value;
  return f;
};
const flashes = (frames) => detectFlashes(frames, {fps: 30, width: W, height: H});

test('flash: more than three opposing 10% changes in a second is an error', () => {
  const frames = Array.from({length: 45}, (_, i) => solid(Math.floor(i / 4) % 2 ? 255 : 0));
  const r = flashes(frames);
  assert.ok(r.flashes.length >= 4);
  assert.equal(r.findings.length, 1);
  assert.equal(r.findings[0].level, 'error');
  assert.equal(r.findings[0].rule, 'flash');
});

test('flash: every place that flashes too fast is named, not only the first', () => {
  const strobe = Array.from({length: 45}, (_, i) => solid(Math.floor(i / 4) % 2 ? 255 : 0));
  const r = flashes([...strobe, ...Array.from({length: 60}, () => solid(0)), ...strobe]);
  assert.equal(r.findings.length, 2);
  assert.ok(r.findings[1].time - r.findings[0].time > 3);
});

test('flash: three flashes in one second passes', () => {
  const frames = Array.from({length: 34}, (_, i) => solid(Math.floor(i / 5) % 2 ? 255 : 0));
  const r = flashes(frames);
  assert.equal(r.findings.length, 0);
});

test('flash: darker image at or over 0.8 luminance and changes under 10% do not count', () => {
  const bright = Array.from({length: 45}, (_, i) => solid(Math.floor(i / 4) % 2 ? 255 : 220));
  assert.equal(flashes(bright).findings.length, 0);
  const small = Array.from({length: 45}, (_, i) => solid(Math.floor(i / 4) % 2 ? 20 : 0));
  assert.equal(flashes(small).findings.length, 0);
  const enough = Array.from({length: 45}, (_, i) => solid(Math.floor(i / 4) % 2 ? 26 : 0));
  assert.equal(flashes(enough).findings.length, 1);
  const lowerDark = Array.from({length: 45}, (_, i) => solid(Math.floor(i / 4) % 2 ? 200 : 100));
  assert.equal(flashes(lowerDark).findings.length, 1);
});

test('flash: the change must cover at least 25% of the frame', () => {
  const box = (value) => withBox(value, 0, 0, 5, 5);
  const big = Array.from({length: 9}, (_, i) => (i % 2 ? box(255) : withBox(0, 0, 0, 5, 5)));
  // every frame toggles the same 25 pixel square; 8 transitions make four flashes inside 0.3 s
  assert.equal(flashes(big).findings.length, 1);
  const tiny = Array.from({length: 9}, (_, i) => (i % 2 ? withBox(255, 0, 0, 4, 4) : withBox(0, 0, 0, 4, 4)));
  const frames = tiny.map((f, i) => (i % 2 ? f : withBox(0, 0, 0, 4, 4)));
  assert.equal(flashes(frames).findings.length, 0);
});

test('flash: a lavfi clip generated and decoded by ffmpeg flags a strobe', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-test-'));
  const clip = path.join(dir, 'strobe.mp4');
  try {
    const gen = spawnSync(
      'ffmpeg',
      ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=black:s=160x90:r=30:d=2', '-vf', "geq=lum='if(lt(mod(N,4),2),0,255)':cb=128:cr=128", '-c:v', 'libx264', '-pix_fmt', 'yuv420p', clip],
      {windowsHide: true, encoding: 'utf8'},
    );
    assert.equal(gen.status, 0, gen.stderr);
    const frames = decodeGray(clip);
    assert.ok(frames && frames.length >= 45);
    const r = detectFlashes(frames, {fps: 30, width: 160, height: 90});
    assert.ok(r.findings.some((f) => f.level === 'error' && f.rule === 'flash'));
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

const at160 = (n, value) => Array.from({length: n}, (_, i) => Uint8Array.from({length: 160 * 90}, (_, p) => value(i, p)));

test('flash: grain that changes every frame and stays as bright overall passes', () => {
  // a fixed shuffle: no two frames alike, half the specks light and half dark
  const speck = (i, p) => ((Math.imul(p + 1, 2654435761) ^ Math.imul(i + 1, 1597334677)) >>> 15) & 1;
  const r = detectFlashes(at160(45, (i, p) => (speck(i, p) ? 150 : 70)));
  assert.equal(r.findings.length, 0);
});

test('flash: a quarter of the picture flashing is still an error', () => {
  const r = detectFlashes(at160(45, (i, p) => (p % 160 < 80 && p < 160 * 48 && i % 6 < 3 ? 200 : 60)));
  assert.equal(r.findings[0]?.rule, 'flash');
});

test('flash: stripes that slide past are not an error', () => {
  const stripes = detectFlashes(at160(45, (i, p) => (((p % 160) + i) % 8 < 4 ? 200 : 60)));
  assert.equal(stripes.findings.length, 0);
});

test('pulse: a whole picture that pulses by a few percent warns, a slow change does not', () => {
  const r = detectFlashes(at160(45, (i) => 95 + [0, 9, -9][i % 3]));
  assert.equal(r.findings[0]?.level, 'warn');
  assert.equal(r.findings[0]?.rule, 'pulse');
  assert.equal(detectFlashes(at160(45, (i) => 60 + i * 2)).findings.length, 0);
});

const diffs = (n, values) => Array.from({length: n}, (_, i) => values[i] ?? 0);

test('glitch: a picture change followed 1 to 3 frames later by another warns', () => {
  const one = glitchFindings(diffs(20, {5: 20, 6: 20}), 30);
  assert.equal(one.length, 1);
  assert.equal(one[0].level, 'warn');
  assert.equal(one[0].rule, 'glitch');
  assert.equal(one[0].time, 0.167);
  const three = glitchFindings(diffs(20, {5: 20, 8: 20}), 30);
  assert.equal(three.length, 1);
});

test('glitch: a single change, a change over 12, or a change 4 frames later is not flagged', () => {
  assert.equal(glitchFindings(diffs(20, {5: 20}), 30).length, 0);
  assert.equal(glitchFindings(diffs(20, {5: 12, 6: 12}), 30).length, 0);
  assert.equal(glitchFindings(diffs(20, {5: 20, 9: 20}), 30).length, 0);
});

test('glitch: a run of three or more quick cuts is a montage and a fast pan that keeps moving is not flagged', () => {
  assert.equal(glitchFindings(diffs(30, {5: 20, 7: 20, 9: 20}), 30).length, 0);
  assert.equal(glitchFindings(diffs(30, {5: 20, 7: 20, 9: 20, 11: 20}), 30).length, 0);
  assert.equal(glitchFindings(diffs(20, {5: 20, 6: 20, 7: 15}), 30).length, 0);
  assert.equal(glitchFindings(diffs(20, {5: 20, 6: 20, 7: 5}), 30).length, 1);
});

test('glitch: frame gaps are expressed at 30 fps equivalent', () => {
  assert.equal(glitchFindings(diffs(30, {10: 20, 12: 20}), 60).length, 1);
  assert.equal(glitchFindings(diffs(30, {10: 20, 11: 20}), 60).length, 0);
  assert.equal(glitchFindings(diffs(30, {10: 20, 16: 20}), 60).length, 1);
  assert.equal(glitchFindings(diffs(30, {10: 20, 17: 20}), 60).length, 0);
});

test('card run: three short cards that flip the ground at each cut is a warning', () => {
  const card = (ground) => Array.from({length: 15}, () => withBox(255 - ground, 1, 3, 9, 6).map((v, p) => (v ? v : ground)));
  const frames = [...card(20), ...card(240), ...card(110)];
  const r = cardRunFindings(frames, [0.5, 1.0], 30);
  assert.equal(r.length, 1);
  assert.equal(r[0].rule, 'card-run');
  assert.equal(r[0].time, 0);
});

test('card run: two cards, one long card, one ground or photos pass', () => {
  const flat = (v, n = 15) => Array.from({length: n}, () => solid(v));
  const noise = (n) => Array.from({length: n}, (_, i) => Uint8Array.from({length: W * H}, (_, p) => (p * 37 + i * 11) % 256));
  assert.equal(cardRunFindings([...flat(20), ...flat(240)], [0.5], 30).length, 0);
  assert.equal(cardRunFindings([...flat(20), ...flat(240, 60), ...flat(110)], [0.5, 2.5], 30).length, 0);
  assert.equal(cardRunFindings([...flat(20), ...flat(30), ...flat(25)], [0.5, 1.0], 30).length, 0);
  assert.equal(cardRunFindings([...noise(15), ...noise(15), ...noise(15)], [0.5, 1.0], 30).length, 0);
});
