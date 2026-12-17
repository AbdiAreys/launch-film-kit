import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {which} from '../cli/lib.mjs';
import {arrangement, arrangementChart, beatFrames, buildConform, formatWindow, gridTempos, makeGridLine, nearestTempos, suggestWindows, tempoReport, writeConform} from './beats.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lf-beats-'));

/** 16-bit mono PCM WAV from samples in -1..1. */
const wav = (samples, sr = 48000) => {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + samples.length * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
};

const bars = [
  {bar: 1, start: 0, level: -20, low: -25, kick: 0.2, snare: 0.2, hats: 0.2},
  {bar: 2, start: 2.4, level: -18, low: -23, kick: 0.2, snare: 0.2, hats: 0.2},
  {bar: 3, start: 4.8, level: -8, low: -10, kick: 0.5, snare: 0.5, hats: 0.5},
  {bar: 4, start: 7.2, level: -9, low: -11, kick: 0.5, snare: 0.5, hats: 0.5},
  {bar: 5, start: 9.6, level: -8, low: -10, kick: 0.5, snare: 0.5, hats: 0.5},
  {bar: 6, start: 12, level: -13, low: -15, kick: 0.3, snare: 0.3, hats: 0.3},
  {bar: 7, start: 14.4, level: -8, low: -10, kick: 0.6, snare: 0.5, hats: 0.5},
  {bar: 8, start: 16.8, level: -5, low: -6, kick: 0.8, snare: 0.8, hats: 0.8},
  {bar: 9, start: 19.2, level: -7, low: -8, kick: 0.9, snare: 0.7, hats: 0.7},
  {bar: 10, start: 21.6, level: -8, low: -9, kick: 0.9, snare: 0.6, hats: 0.6},
];

test('beatFrames and gridTempos: 100 BPM is 18 frames, possible grids are whole frames', () => {
  assert.equal(beatFrames(100), 18);
  assert.equal(beatFrames(120), 15);
  assert.equal(beatFrames(112.5), 16);
  const tempos = gridTempos().map((g) => g.bpm);
  for (const bpm of [90, 100, 112.5, 120, 150]) assert.ok(tempos.includes(bpm), `missing ${bpm}`);
  for (const g of gridTempos()) assert.ok(Number.isInteger(beatFrames(g.bpm)));
});

test('nearestTempos and tempoReport: whole beat says so, 97 BPM says choose another grid', () => {
  const exact = tempoReport(100, {scatter_ms: 2, halves_bpm: [100, 100]});
  assert.equal(exact.whole, true);
  assert.equal(exact.gridBpm, 100);
  assert.match(exact.lines.join('\n'), /18 frames/);
  assert.match(exact.lines.join('\n'), /whole number/);

  const near = tempoReport(100.5, {scatter_ms: 3, halves_bpm: [100.5, 100.5]});
  assert.equal(near.whole, false);
  assert.equal(near.gridBpm, 100);
  assert.match(near.lines.join('\n'), /not a whole number/);
  assert.match(near.lines.join('\n'), /inside conform\.py/);

  const off = nearestTempos(97);
  assert.deepEqual(off.map((g) => g.bpm), [100, 90]);
  assert.ok(Math.abs(off[0].stretch - 3.0928) < 0.01);
  const wide = tempoReport(97, {scatter_ms: 30, halves_bpm: [96, 98]});
  assert.match(wide.lines.join('\n'), /not a whole number/);
  assert.match(wide.lines.join('\n'), /100 BPM/);
  assert.match(wide.lines.join('\n'), /90 BPM/);
  assert.match(wide.lines.join('\n'), /choose another grid, do not stretch/);
  assert.match(wide.lines.join('\n'), /loose/);
  assert.match(wide.lines.join('\n'), /drifts/);
});

test('arrangement: simple rules mark intro, drop, breakdown and peak and draw a chart', () => {
  const a = arrangement(bars);
  assert.deepEqual(a.markers.intro, [0, 1]);
  assert.equal(a.markers.drop, 2);
  assert.deepEqual(a.markers.breakdown, [5, 5]);
  assert.equal(a.markers.peak, 7);
  const chart = arrangementChart(bars);
  const text = chart.lines.join('\n');
  assert.match(text, /intro/);
  assert.match(text, /drop/);
  assert.match(text, /breakdown/);
  assert.match(text, /peak/);
  assert.ok(chart.lines[2].includes('##'));
  assert.ok(chart.lines.every((l) => l.length <= 140));
});

test('suggestWindows: finds windows near the length and explains each criterion', () => {
  const ws = suggestWindows(bars, 22, {bar: 2.4});
  assert.ok(ws.length >= 1 && ws.length <= 2);
  const w = ws[0];
  assert.equal(w.quiet, true);
  assert.equal(w.met, 4);
  assert.ok(w.duration >= 18 && w.duration <= 26);
  assert.ok(w.reasons.some((r) => /starts on a quiet bar/.test(r)));
  assert.ok(w.reasons.some((r) => /drop at bar/.test(r)));
  assert.ok(w.reasons.some((r) => /breakdown at bar/.test(r)));
  assert.ok(w.reasons.some((r) => /ends on a strong downbeat/.test(r)));
  const text = formatWindow(w, 0);
  assert.match(text, /bars \d+-\d+/);
  assert.equal(ws.length < 2 || ws[1].from !== ws[0].from, true);
});

test('buildConform and writeConform: a starting map, never overwriting an existing file', () => {
  const cfg = buildConform({first_downbeat: 0.123}, {from: 3, to: 14}, 16);
  assert.deepEqual(cfg.map, [['1-12', 3], ['13-16', null]]);
  assert.equal(cfg.first_downbeat, 0.123);
  const dir = tmp();
  const a = writeConform(dir, cfg);
  assert.equal(path.basename(a.file), 'conform.json');
  assert.equal(a.existed, false);
  const b = writeConform(dir, {...cfg, tail: 0.2});
  assert.equal(path.basename(b.file), 'conform.suggested.json');
  assert.equal(b.existed, true);
  const first = JSON.parse(fs.readFileSync(path.join(dir, 'conform.json'), 'utf8'));
  assert.equal(first.tail, 0.12);
  const c = writeConform(dir, cfg);
  assert.equal(c.skipped, true);
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'conform.json'), 'utf8')).tail, 0.12);
  fs.rmSync(dir, {recursive: true, force: true});
});

test('makeGridLine: plain timing.ts line', () => {
  assert.equal(makeGridLine(100, 21), 'export const G = makeGrid(100, 21);');
  assert.equal(makeGridLine(112.5, 8), 'export const G = makeGrid(112.5, 8);');
});

test('analyze.py finds a generated 100 BPM click track at 100 and 18 frames a beat', {skip: which('uv') ? false : 'uv is not installed (Python sound tests skipped)'}, () => {
  const dir = tmp();
  const sr = 48000;
  const per = 0.6;
  const samples = new Float64Array(Math.round(sr * (per * 20 + 1)));
  for (let k = 0; k < 20; k++) {
    const at = Math.round(k * per * sr);
    for (let i = 0; i < Math.round(0.08 * sr) && at + i < samples.length; i++) {
      const t = i / sr;
      const env = Math.exp(-t / 0.018);
      samples[at + i] += env * (0.45 * Math.sin(2 * Math.PI * 80 * t) + 0.35 * Math.sin(2 * Math.PI * 1800 * t));
    }
  }
  const click = path.join(dir, 'click.wav');
  fs.writeFileSync(click, wav(samples, sr));
  const json = path.join(dir, 'click.json');
  const r = spawnSync(which('uv'), ['run', '--quiet', path.join('tools', 'sound', 'analyze.py'), click, '--json', json], {cwd: path.resolve(import.meta.dirname, '..', '..'), encoding: 'utf8'});
  assert.equal(r.status, 0, r.stderr || r.stdout);
  const m = JSON.parse(fs.readFileSync(json, 'utf8'));
  assert.ok(Math.abs(m.bpm - 100) < 0.05, `measured ${m.bpm}`);
  assert.equal(Math.round(beatFrames(m.bpm)), 18);
  const report = tempoReport(m.bpm, m);
  assert.equal(report.gridBpm, 100);
  assert.equal(report.whole, true);
  assert.match(report.lines.join('\n'), /18 frames/);
  fs.rmSync(dir, {recursive: true, force: true});
});
