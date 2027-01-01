// Scoring a film against the studied percentiles, and deciding whether it meets the bar.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {ROOT, which} from '../cli/lib.mjs';
import {LOOKS, METRICS, STILL_MAX, score, summary} from './bar.mjs';

const bar = {
  motion: {p10: 2.39, p25: 4.93, p50: 7.89, p75: 12.2, p90: 14.63},
  still_share: {p10: 0.012, p25: 0.043, p50: 0.101, p75: 0.155, p90: 0.322},
  colour: {p10: 0.011, p25: 0.023, p50: 0.045, p75: 0.115, p90: 0.2},
};

const row = (rows, key) => rows.find((r) => r.key === key);

test('METRICS lists 16 metrics in order with labels, units, worse side and a fix', () => {
  assert.equal(METRICS.length, 16);
  assert.deepEqual(
    METRICS.map((m) => m.key),
    [
      'motion',
      'still_share',
      'longest_still',
      'fill',
      'empty_share',
      'flat_share',
      'ground_changes_30s',
      'colour',
      'lufs',
      'loudness_range',
      'onsets_per_s',
      'low_db',
      'air_db',
      'width_db',
      'low_swing_db',
      'level_swing_db',
    ],
  );
  for (const m of METRICS) {
    assert.ok(m.label.length > 0);
    assert.ok('unit' in m);
    assert.ok(['low', 'high', 'none'].includes(m.worse));
    assert.ok(m.fix.endsWith('.'));
  }
  assert.equal(row(METRICS, 'colour').worse, 'none');
  assert.equal(row(METRICS, 'still_share').worse, 'high');
  assert.equal(row(METRICS, 'low_db').worse, 'low');
  assert.equal(row(METRICS, 'flat_share').worse, 'none');
  // the owner of the first films called literal knocks cheap: the bar must never ask for more of them
  assert.match(row(METRICS, 'onsets_per_s').fix, /score/);
});

test('score: a low-ranked metric is below p25 and far below p10', () => {
  const rows = score({motion: 4.93, still_share: 0.1, colour: 0.02}, bar);
  assert.equal(row(rows, 'motion').verdict, 'ok');
  assert.equal(row(rows, 'motion').low, 4.93);
  assert.equal(row(rows, 'motion').high, 12.2);
  assert.equal(row(rows, 'motion').label, 'movement');
  assert.equal(score({motion: 4.92}, bar)[0].verdict, 'below');
  assert.equal(score({motion: 2.39}, bar)[0].verdict, 'below');
  assert.equal(score({motion: 2.38}, bar)[0].verdict, 'far below');
});

test('score: a high-ranked metric is below over p75 and far below over p90', () => {
  const long = {longest_still: {p25: 0.7, p75: 1.5, p90: 3}};
  assert.deepEqual([1.5, 1.6, 3.1].map((v) => score({longest_still: v}, long)[2].verdict), ['ok', 'below', 'far below']);
});

test('score: time standing still has one limit, the same in both tables', () => {
  assert.equal(STILL_MAX, 0.2);
  for (const [name, look] of Object.entries(LOOKS)) assert.equal(row(look, 'still_share').max, {product: 0.3, act: 0.1}[name] ?? STILL_MAX, name);
  assert.equal(score({still_share: 0.2}, bar)[1].verdict, 'ok');
  assert.equal(score({still_share: 0.201}, bar)[1].verdict, 'below');
  assert.equal(score({still_share: 0.322}, bar)[1].verdict, 'below');
  assert.equal(score({still_share: 0.323}, bar)[1].verdict, 'far below');
});

test('score: metrics with worse none are always info, even out of range', () => {
  const rows = score({colour: 0}, bar);
  assert.equal(row(rows, 'colour').verdict, 'info');
  const loud = score({colour: 99}, bar);
  assert.equal(row(loud, 'colour').verdict, 'info');
  const none = score({}, bar);
  assert.equal(row(none, 'lufs').verdict, 'info');
  assert.equal(row(none, 'loudness_range').verdict, 'info');
});

test('score: a missing ranked value fails and value is null', () => {
  const rows = score({}, bar);
  const motion = row(rows, 'motion');
  assert.equal(motion.value, null);
  assert.equal(motion.verdict, 'far below');
  const loud = row(score({motion: 7.89}, bar), 'low_db');
  assert.equal(loud.value, null);
  assert.equal(loud.verdict, 'far below');
});

test('summary: meets with no far below and at most two below', () => {
  const rows = (verdicts) => verdicts.map((verdict) => ({verdict}));
  const pass = summary(rows(['ok', 'below', 'below', 'info', 'ok']));
  assert.equal(pass.meets, true);
  assert.deepEqual(pass.counts, {ok: 2, below: 2, farBelow: 0, info: 1});
  assert.equal(pass.total, 5);
  assert.equal(pass.failing, 2);

  const threeBelow = summary(rows(['below', 'below', 'below', 'ok']));
  assert.equal(threeBelow.meets, false);
  assert.equal(threeBelow.failing, 3);

  const oneFar = summary(rows(['far below', 'ok', 'ok']));
  assert.equal(oneFar.meets, false);
  assert.equal(oneFar.counts.farBelow, 1);
  assert.equal(oneFar.failing, 1);

  const allOk = summary(rows(['ok', 'ok', 'info']));
  assert.equal(allOk.meets, true);
  assert.equal(allOk.failing, 0);
});

const skip = which('uv') && which('ffmpeg') ? false : 'uv or ffmpeg is not installed';

test('bar.py: a flat ground is nearly all flat, and a textured one is not', {skip}, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-bar-'));
  test.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const make = (name, src) => {
    const file = path.join(dir, name);
    const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', src, '-t', '2', '-pix_fmt', 'yuv420p', file], {encoding: 'utf8'});
    assert.equal(r.status, 0, r.stderr);
    return file;
  };
  const flat = make('flat.mp4', 'color=c=0xF2A93B:s=960x540:r=30');
  const worked = make('worked.mp4', 'testsrc2=s=960x540:r=30,noise=alls=60:allf=t');
  const r = spawnSync(which('uv'), ['run', '--quiet', path.join(ROOT, 'tools', 'audit', 'bar.py'), flat, worked], {cwd: ROOT, encoding: 'utf8'});
  const [a, b] = r.stdout.trim().split(/\r?\n/).map((l) => JSON.parse(l).m);
  assert.ok(a.flat_share > 0.95, `flat ${a.flat_share}`);
  assert.ok(b.flat_share < 0.5, `worked ${b.flat_share}`);
  assert.deepEqual(a.hollow, [[0, 59]], 'every frame of a plain colour is empty');
  assert.deepEqual(b.hollow, []);
});
