import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {cutWindows, evenIndices, parseClock, parseFramesRange, resolveWindow, sheetFilename} from './windows.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const timing = {
  shots: {
    hook: {from: 0, to: 72, events: {land: [6, 15, 24, 33]}},
    sign: {from: 1368, to: 1512, events: {}},
  },
};
const events = {'hook.land.2': 24};
const base = {fps: 30, totalFrames: 1512, filmFps: 30, timing, events};

test('parseClock reads seconds and minute forms, and rejects nonsense', () => {
  assert.equal(parseClock('12.5'), 12.5);
  assert.equal(parseClock('0:12.5'), 12.5);
  assert.equal(parseClock('1:02:03.5'), 3723.5);
  assert.throws(() => parseClock('soon'), /Could not read/);
  assert.throws(() => parseClock('-2'), /Could not read/);
  assert.equal(parseFramesRange('120-180').start, 120);
  assert.equal(parseFramesRange('120:180').end, 180);
  assert.throws(() => parseFramesRange('180-120'), /ends before it starts/);
});

test('resolveWindow: shot and event names become inclusive frame ranges', () => {
  assert.deepEqual(
    (({label, startFrame, endFrame}) => ({label, startFrame, endFrame}))(resolveWindow({shot: 'hook'}, base)),
    {label: 'hook', startFrame: 0, endFrame: 71},
  );
  const ev = resolveWindow({event: 'hook.land.2'}, base);
  assert.equal(ev.label, 'hook.land.2');
  assert.equal(ev.startFrame, 16);
  assert.equal(ev.endFrame, 27);
  assert.throws(() => resolveWindow({shot: 'zzz'}, base), /There is no shot "zzz"/);
  assert.throws(() => resolveWindow({event: 'hook.nope'}, base), /There is no event "hook.nope"/);
  assert.throws(() => resolveWindow({shot: 'hook'}, {...base, timing: undefined}), /needs a film timing/);
});

test('resolveWindow: at, from/to and frames use the working frame rate', () => {
  const at = resolveWindow({at: '12.5'}, base);
  assert.equal(at.startFrame, 360);
  assert.equal(at.endFrame, 389);
  assert.equal(at.label, 'at-12.5s');
  const range = resolveWindow({from: '2', to: '3'}, base);
  assert.deepEqual([range.startFrame, range.endFrame], [60, 89]);
  const frames = resolveWindow({frames: '120-130'}, base);
  assert.deepEqual([frames.startFrame, frames.endFrame], [120, 130]);
  const late = resolveWindow({event: 'hook.land.2'}, {...base, fps: 60, totalFrames: 3024});
  assert.deepEqual([late.startFrame, late.endFrame], [32, 54]);
  const shot60 = resolveWindow({shot: 'hook'}, {...base, fps: 60, totalFrames: 3024});
  assert.deepEqual([shot60.startFrame, shot60.endFrame], [0, 143]);
  assert.throws(() => resolveWindow({from: '3'}, base), /both --from and --to/);
  assert.throws(() => resolveWindow({from: '4', to: '2'}, base), /later than --from/);
  assert.throws(() => resolveWindow({frames: '1600-1610'}, base), /outside the video/);
});

test('cutWindows gives 4 frames before to 8 after, clamped and unique', () => {
  const wins = cutWindows([1, 2.5, 2.5, 4.1], 30, 90);
  assert.deepEqual(wins.map((w) => [w.label, w.startFrame, w.endFrame]), [
    ['cut-f30', 26, 38],
    ['cut-f75', 71, 83],
  ]);
  const end = cutWindows([89 / 30], 30, 90);
  assert.deepEqual([end[0].startFrame, end[0].endFrame], [85, 89]);
});

test('labels and even frame picks are safe and stable', () => {
  assert.equal(sheetFilename(1, 'hook.land.2'), '01-hook.land.2.jpg');
  assert.equal(sheetFilename(12, 'cut f 30'), '12-cut-f-30.jpg');
  assert.deepEqual(evenIndices(12, 12), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(evenIndices(30, 8), [0, 4, 8, 12, 17, 21, 25, 29]);
  assert.deepEqual(evenIndices(3, 8), [0, 1, 2]);
});

test('real run: a box moving at constant speed gives a flat speed curve and no overshoot', (t) => {
  const uv = spawnSync('uv', ['--version'], {encoding: 'utf8'});
  if (uv.error || uv.status !== 0) return t.skip('uv is not installed');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-motion-'));
  const clip = path.join(dir, 'box.mp4');
  const make = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-v', 'error', '-y',
      '-f', 'lavfi', '-i', 'color=c=black:s=640x360:r=30:d=2',
      '-f', 'lavfi', '-i', 'color=c=white:s=48x48:r=30:d=2',
      '-filter_complex', 'overlay=x=40+120*t:y=150:shortest=1',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '0', '-pix_fmt', 'yuv420p', clip],
    {encoding: 'utf8'},
  );
  assert.equal(make.status, 0, make.stderr || make.stdout);
  const out = path.join(dir, 'out');
  const cli = path.join(ROOT, 'tools', 'cli', 'motion.mjs');
  const r = spawnSync(process.execPath, [cli, clip, '--from', '0.2', '--to', '1.2', '--out', out], {
    cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 180000,
  });
  assert.equal(r.status, 0, r.stderr || r.stdout);
  const data = JSON.parse(fs.readFileSync(path.join(out, 'motion.json'), 'utf8'));
  assert.equal(data.windows.length, 1);
  const w = data.windows[0];
  assert.ok(fs.statSync(path.join(out, w.file)).size > 5000);
  const c = w.curve;
  assert.equal(c.clearMover, true);
  const speeds = c.speed.filter((v) => v !== null && Number.isFinite(v));
  assert.ok(speeds.length >= 20, `only ${speeds.length} speed points`);
  const spread = Math.max(...speeds) - Math.min(...speeds);
  assert.ok(spread <= 0.35, `speed curve is not flat: min ${Math.min(...speeds)}, max ${Math.max(...speeds)}`);
  assert.equal(c.overshootPercent, 0);
});
