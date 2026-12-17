import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {addSlate, checkSlate, makeSlate, SLATE_ALPHABET, slateInstruction} from './slate.mjs';
import {parseJsonReply} from './check.mjs';
import {probe} from './lib.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'slate-test-'));
const clip = path.join(tmp, 'clip.mp4');
const silent = path.join(tmp, 'silent.mp4');
const out = path.join(tmp, 'out.mp4');
const outSilent = path.join(tmp, 'out-silent.mp4');

test.before(() => {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=64x64:rate=24:duration=2', '-f', 'lavfi', '-i', 'sine=duration=2', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', clip]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=64x64:rate=24:duration=2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-an', silent]);
});
test.after(() => fs.rmSync(tmp, {recursive: true, force: true}));

test('makeSlate uses the alphabet, 5 characters and 2 to 6 beeps; rand is injectable', () => {
  const vals = [0.1, 0.3, 0.5, 0.7, 0.9, 0.99];
  let i = 0;
  const slate = makeSlate({rand: () => vals[i++]});
  assert.equal(slate.code.length, 5);
  assert.ok([...slate.code].every((c) => SLATE_ALPHABET.includes(c)));
  assert.equal(slate.beeps, 6);
  const low = makeSlate({rand: () => 0});
  assert.equal(low.code, 'AAAAA');
  assert.equal(low.beeps, 2);
});

test('slateInstruction explains the slate without revealing the code', () => {
  const slate = {code: 'X7K9P', beeps: 4};
  const text = slateInstruction(slate);
  assert.match(text, /1\.5 seconds/);
  assert.match(text, /not part of the film/i);
  assert.match(text, /SLATE <code> <number of beeps>/);
  assert.match(text, /SLATE missing/);
  assert.ok(!text.includes(slate.code));
  assert.match(slateInstruction({code: 'ABCDE', beeps: null}), /none/);
});

test('checkSlate accepts plain, lower case and markdown lines and strips the line', () => {
  const slate = {code: 'ABCDE', beeps: 3};
  for (const reply of [
    'The shot is bright.\nSLATE ABCDE 3',
    'The shot is bright.\nslate abcde 3',
    'The shot is bright.\n**SLATE ABCDE 3**',
    'The shot is bright.\n`slate ABCDE 3`',
    'The shot is bright.\n- SLATE abcde 3.',
  ]) {
    const r = checkSlate(reply, slate);
    assert.equal(r.ok, true, reply);
    assert.equal(r.saw, true);
    assert.equal(r.heard, true);
    assert.match(r.text, /^The shot is bright\.$/);
  }
});

test('checkSlate catches wrong code, wrong beeps, missing line and silent clips', () => {
  const slate = {code: 'ABCDE', beeps: 3};
  const wrongCode = checkSlate('Answer\nSLATE ZZZZZ 3', slate);
  assert.equal(wrongCode.ok, false);
  assert.equal(wrongCode.saw, false);
  const wrongBeeps = checkSlate('Answer\nSLATE ABCDE 4', slate);
  assert.equal(wrongBeeps.ok, false);
  assert.equal(wrongBeeps.saw, true);
  assert.equal(wrongBeeps.heard, false);
  const missing = checkSlate('Answer without a slate line', slate);
  assert.equal(missing.ok, false);
  assert.equal(missing.saw, false);
  assert.equal(missing.text, 'Answer without a slate line');
  const saysMissing = checkSlate('Answer\nSLATE missing', slate);
  assert.equal(saysMissing.ok, false);
  assert.equal(saysMissing.saw, false);
  assert.equal(saysMissing.text, 'Answer');
  const silentSlate = {code: 'ABCDE', beeps: null};
  const silentOk = checkSlate('Answer\nSLATE abcde none', silentSlate);
  assert.equal(silentOk.ok, true);
  assert.equal(silentOk.saw, true);
});

test('checkSlate works after a JSON reply and inside a code fence, leaving valid JSON', () => {
  const slate = {code: 'ABCDE', beeps: 2};
  const plain = checkSlate('{"answer":"hi"}\nSLATE ABCDE 2', slate);
  assert.equal(plain.ok, true);
  assert.deepEqual(JSON.parse(plain.text), {answer: 'hi'});
  const fenced = '```json\n{"answer":"hi"}\nSLATE abcde 2\n```';
  const r = checkSlate(fenced, slate);
  assert.equal(r.ok, true);
  assert.deepEqual(parseJsonReply(r.text), {answer: 'hi'});
});

test('addSlate round trip: a 2 s clip grows by 1.5 s with sound, and a silent clip stays silent', async () => {
  const before = await probe(clip);
  assert.ok(Math.abs(before.duration - 2) < 0.15);
  await addSlate(clip, out, {code: 'ABCDE', beeps: 3, hasAudio: true, fps: 24, width: 64, height: 64});
  const after = await probe(out);
  assert.ok(Math.abs(after.duration - (before.duration + 1.5)) < 0.25, `duration ${after.duration}`);
  assert.equal(after.hasAudio, true);
  assert.equal(after.width, 64);
  assert.equal(after.height, 64);
  await addSlate(silent, outSilent, {code: 'ABCDE', beeps: null, hasAudio: false, fps: 24, width: 64, height: 64});
  const afterSilent = await probe(outSilent);
  assert.ok(Math.abs(afterSilent.duration - 3.5) < 0.25, `silent duration ${afterSilent.duration}`);
  assert.equal(afterSilent.hasAudio, false);
});
