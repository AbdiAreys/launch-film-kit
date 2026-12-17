import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {ROOT, which} from '../cli/lib.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lf-arc-'));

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

const runArc = (dir, name, samples) => {
  const audio = path.join(dir, `${name}.wav`);
  const png = path.join(dir, `${name}.png`);
  fs.writeFileSync(audio, wav(samples));
  const r = spawnSync(which('uv'), ['run', '--quiet', path.join(ROOT, 'tools', 'sound', 'arc.py'), audio, '--name', name, '--out', png], {cwd: ROOT, encoding: 'utf8'});
  return {r, png, out: `${r.stdout || ''}\n${r.stderr || ''}`};
};

const skip = which('uv') ? false : 'uv is not installed (Python sound tests skipped)';

test('arc.py flags a constant tone as flat and draws a 2400 px wide PNG', {skip}, () => {
  const dir = tmp();
  const sr = 48000;
  const n = sr * 8;
  const samples = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const fade = t > 6.5 ? Math.cos(((t - 6.5) / 1.5) * Math.PI / 2) ** 2 : 1;
    samples[i] = 0.2 * Math.sin(2 * Math.PI * 440 * t) * fade;
  }
  const {r, png, out} = runArc(dir, 'flat', samples);
  assert.notEqual(r.status, 0, 'a flat tone should be reported as an error');
  assert.match(out, /flat/i);
  assert.match(out, /no contrast/i);
  assert.match(out, /LU apart/);
  assert.ok(fs.existsSync(png));
  const header = fs.readFileSync(png).subarray(0, 24);
  assert.equal(header.readUInt32BE(16), 2400);
  fs.rmSync(dir, {recursive: true, force: true});
});

test('arc.py flags an ending that is cut off', {skip}, () => {
  const dir = tmp();
  const sr = 48000;
  const n = sr * 6;
  const samples = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    samples[i] = 0.25 * Math.sin(2 * Math.PI * 330 * t) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.3 * t));
  }
  const {r, png, out} = runArc(dir, 'cut', samples);
  assert.notEqual(r.status, 0);
  assert.match(out, /ending is cut off/i);
  assert.match(out, /louder than -35 dBFS/i);
  assert.ok(fs.existsSync(png));
  fs.rmSync(dir, {recursive: true, force: true});
});
