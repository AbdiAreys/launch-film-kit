import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {demote, rowsWithoutTimestamp} from './pipeline.mjs';
import {namedTimes, nextRound, referenceSound, sheetLinks} from './review.mjs';
import {parseArgs} from './study.mjs';

test('named times: clock and seconds forms, deduplicated and sorted', () => {
  assert.deepEqual(namedTimes('At 0:12.4 and 1:04 the hit is late; also 12.4 s, 3 seconds in. Version 2.1 is not a time.'), [3, 12.4, 64]);
});

test('sheet links point to the nearest cut within 1.5 s and always to a contact sheet', () => {
  const measure = {
    info: {duration: 50},
    contactSheets: ['contact/contact-01.jpg', 'contact/contact-02.jpg'],
    frameSheets: [{time: 4.2, frame: 126, file: 'frames/a.jpg'}, {time: 30, frame: 900, file: 'frames/b.jpg'}],
  };
  const md = sheetLinks([4.0, 20, 41], measure, '/w', '/w/review/round-1.md');
  const rows = md.split('\n').slice(2);
  assert.match(rows[0], /frames\/a\.jpg/);
  assert.match(rows[1], /no cut within 1\.5 s/);
  assert.match(rows[2], /contact-02\.jpg/);
});

test('next round counts existing round files', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rounds-'));
  assert.equal(nextRound(d), 1);
  fs.writeFileSync(path.join(d, 'round-1.md'), '');
  fs.writeFileSync(path.join(d, 'round-3.md'), '');
  assert.equal(nextRound(d), 4);
  fs.rmSync(d, {recursive: true});
});

test('the reference sound standard is taken from the sound-pass sections', () => {
  const md = '## Film 1: a\n\n### Sound pass over the full audio (model)\n\n#### Tempo and key\nTempo (BPM): 90\n\n## Film 2: b\n\nx\n';
  assert.match(referenceSound(md), /Tempo \(BPM\): 90/);
  assert.doesNotMatch(referenceSound(md), /Film 2/);
});

test('vocabulary gate: rows without a timestamp are found', () => {
  const md = '| move | film | timestamps |\n|---|---|---|\n| hard cut | a | 0:04.2, 0:09.6 |\n| whip | a | sometimes |\n| flash | b | 12.5 s |';
  assert.deepEqual(rowsWithoutTimestamp(md), ['| whip | a | sometimes |']);
});

test('demote pushes headings down', () => {
  assert.equal(demote('# A\n## B\ntext', 3), '### A\n#### B\ntext');
});

test('argument parsing', () => {
  const a = parseArgs(['film', 'a.mp4', '--engine', 'agy', '--dry-run', '--clip', '6']);
  assert.deepEqual(a.positional, ['film', 'a.mp4']);
  assert.equal(a.flags.engine, 'agy');
  assert.equal(a.flags['dry-run'], true);
  assert.equal(a.flags.clip, '6');
  assert.throws(() => parseArgs(['--model']));
});
