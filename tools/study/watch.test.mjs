import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {probe, readJson, readText} from './lib.mjs';
import {checkSlate} from './slate.mjs';
import {REPO, buildWatchPrompt, ensureWatchPack, estimateWatch, parseWatchRange, pickWatchFps, proofLine, proofOk, watchName} from './watch.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'watch-test-'));
const clip = path.join(tmp, 'clip.mp4');

test.before(() => {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=64x64:rate=24:duration=2', '-f', 'lavfi', '-i', 'sine=duration=2', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', clip]);
});
test.after(() => fs.rmSync(tmp, {recursive: true, force: true}));

test('watch range, fps cap, prompt and estimate', () => {
  assert.deepEqual(parseWatchRange({}, 10), {from: 0, to: 10, length: 10});
  assert.deepEqual(parseWatchRange({from: '0:02', to: '5.5'}, 10), {from: 2, to: 5.5, length: 3.5});
  assert.throws(() => parseWatchRange({from: '8', to: '3'}, 10), /after --from/);
  assert.equal(pickWatchFps(undefined, 24), 12);
  assert.equal(pickWatchFps('30', 24), 24);
  assert.equal(pickWatchFps('12', 10), 10);
  const prompt = buildWatchPrompt({question: 'What happens?', from: 4, to: 9, fps: 12, hasAudio: true});
  assert.match(prompt, /film second 4\.00/);
  assert.match(prompt, /film seconds/);
  assert.match(prompt, /cannot tell/);
  assert.match(prompt, /Describe only what is in the clip/);
  assert.ok(estimateWatch({length: 4, fps: 12, engineName: 'astra', model: 'gpt-6.3-astra'}).usd > 0);
});

test('ensureWatchPack cuts with slate once, saves the JSON slate and prompt, and reuses them', async () => {
  const info = await probe(clip);
  assert.ok(Math.abs(info.duration - 2) < 0.15);
  const dir = path.join(tmp, 'pack');
  const pack = await ensureWatchPack({video: clip, question: 'What is shown?', info, from: 0, to: 2, fps: 12, dir});
  const out = await probe(pack.clipFile);
  assert.ok(Math.abs(out.duration - (info.duration + 1.5)) < 0.25, `duration ${out.duration}`);
  assert.equal(out.hasAudio, true);
  const saved = readJson(pack.slateFile);
  assert.deepEqual(saved, pack.slate);
  assert.equal(saved.code.length, 5);
  assert.ok(Number.isInteger(saved.beeps));
  assert.match(readText(pack.promptFile), /What is shown\?/);
  assert.ok(!readText(pack.promptFile).includes(saved.code));
  const again = await ensureWatchPack({video: clip, question: 'What is shown?', info, from: 0, to: 2, fps: 12, dir});
  assert.deepEqual(again.slate, saved);
  assert.equal(fs.statSync(again.clipFile).size, fs.statSync(pack.clipFile).size);
});

test('proof line and check for a reply', () => {
  const slate = {code: 'ACDEF', beeps: 3};
  const check = checkSlate('A test answer\nSLATE ACDEF 3', slate);
  const coverage = {picture: 1, sound: 1, gaps: [], fps: 12};
  assert.equal(proofOk({check, coverage, hasAudio: true}), true);
  assert.equal(proofLine({check, slate, coverage, hasAudio: true}), 'Proof: slate read, 3 beeps heard, frames covered 100% at 12 fps, sound 100%.');
  const failed = checkSlate('A test answer\nSLATE ACDEF 4', slate);
  assert.equal(proofOk({check: failed, coverage, hasAudio: true}), false);
  assert.equal(watchName('/x/My Clip.mp4', 'What is shown?'), 'my-clip-what-is-shown');
});

test('watch CLI: dry run, pack, good reply exits 0 and bad reply exits 3', () => {
  const cli = path.join(REPO, 'tools', 'cli', 'watch.mjs');
  const question = 'What is shown?';
  const runCli = (args) => spawnSync(process.execPath, [cli, clip, question, ...args], {cwd: REPO, encoding: 'utf8'});
  const dir = path.join(REPO, 'out', 'watch', watchName(clip, question));
  try {
    const dry = runCli(['--engine', 'astra', '--dry-run']);
    assert.equal(dry.status, 0, dry.stderr);
    assert.match(dry.stdout, /dry run/);
    assert.match(dry.stdout, /Estimate:/);
    assert.ok(!fs.existsSync(dir));
    const packed = runCli(['--pack']);
    assert.equal(packed.status, 0, packed.stderr);
    assert.match(packed.stdout, /Pack written/);
    const slate = readJson(path.join(dir, 'clip.json'));
    const good = path.join(tmp, 'good.txt');
    fs.writeFileSync(good, `The test pattern is shown.\nSLATE ${slate.code} ${slate.beeps}\n`);
    const ok = runCli(['--reply', good]);
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /The test pattern is shown\./);
    assert.match(ok.stdout, /Proof: slate read, \d+ beeps heard, the app does not say how many frames it read\./);
    const bad = path.join(tmp, 'bad.txt');
    fs.writeFileSync(bad, `A guessed answer.\nSLATE ZZZZZ ${slate.beeps}\n`);
    const failed = runCli(['--reply', bad]);
    assert.equal(failed.status, 3);
    assert.match(failed.stderr, /Warning: proof failed/);
    assert.match(failed.stderr, /A guessed answer\./);
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});
