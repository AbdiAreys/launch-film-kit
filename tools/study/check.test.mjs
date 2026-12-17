import assert from 'node:assert/strict';
import test from 'node:test';
import {agreement, checkBpm, normalizeClipLog, parseBpm, parseJsonReply, shotBoundaries} from './check.mjs';
import {fmtTime, parseTime} from './lib.mjs';
import {cutsOnBeats, parseEbur128, parseShowinfoTimes, parseSilences} from './measure.mjs';

test('parseTime reads the formats models write', () => {
  assert.equal(parseTime('12.5'), 12.5);
  assert.equal(parseTime('12.5s'), 12.5);
  assert.equal(parseTime('0:12.5'), 12.5);
  assert.equal(parseTime('00:12.500'), 12.5);
  assert.equal(parseTime('1:02:03.5'), 3723.5);
  assert.equal(parseTime('0:01:02'), 62);
  assert.equal(parseTime('1,5'), 1.5);
  assert.equal(parseTime(3), 3);
  assert.equal(parseTime('soon'), null);
  assert.equal(parseTime(''), null);
});

test('fmtTime round-trips and does not print 60 seconds', () => {
  assert.equal(fmtTime(4.2), '0:04.200');
  assert.equal(fmtTime(65.25, 2), '1:05.25');
  assert.equal(fmtTime(59.9996), '1:00.000');
  assert.equal(parseTime(fmtTime(83.123)), 83.123);
});

test('parseJsonReply copes with fences, prose and trailing commas', () => {
  assert.deepEqual(parseJsonReply('```json\n{"a": 1}\n```'), {a: 1});
  assert.deepEqual(parseJsonReply('Here you go: {"a": [1,2,],} thanks'), {a: [1, 2]});
  assert.throws(() => parseJsonReply('no json at all'));
});

test('normalizeClipLog moves clip seconds to film seconds and drops rows without a time', () => {
  const log = normalizeClipLog({shots: [{in: 0, out: '0:01.5', on_screen: 'a  door'}, {out: 3}], text: [{in: 2, words: 'Hi there'}], audio: [{at: '1.0', sound: 'click'}]}, 10);
  assert.equal(log.shots.length, 1);
  assert.equal(log.shots[0].in, 10);
  assert.equal(log.shots[0].out, 11.5);
  assert.equal(log.shots[0].on_screen, 'a door');
  assert.equal(log.text[0].in, 12);
  assert.equal(log.audio[0].at, 11);
});

test('agreement flags rows more than 2 frames from a measured cut and scores both directions', () => {
  const fps = 30;
  const cuts = [4.2, 4.8, 9.6];
  const a = agreement([4.2 + 1 / 30, 4.8 + 5 / 30, 12.0], cuts, fps);
  assert.equal(a.matched, 1); // 1 frame off is fine
  assert.equal(a.flagged.length, 2);
  assert.ok(Math.abs(a.flagged[0].offFrames - 5) < 1e-6);
  assert.equal(a.flagged[1].time, 12.0);
  assert.deepEqual(a.missed, [4.8, 9.6]);
  // F1 = 2*1 / (2*1 + 2 + 2)
  assert.ok(Math.abs(a.score - 2 / 6) < 1e-9);
  assert.equal(agreement([4.2, 4.8, 9.6], cuts, fps).score, 1);
  assert.equal(agreement([], [], fps).score, 1);
});

test('shotBoundaries leaves out the shot that opens each clip', () => {
  const clips = [{start: 0}, {start: 8}];
  const logs = [{shots: [{in: 0}, {in: 3}]}, {shots: [{in: 8}, {in: 9.5}]}];
  assert.deepEqual(shotBoundaries(logs, clips, 24), [3, 9.5]);
  assert.deepEqual(shotBoundaries(logs, clips, 24, [8]), [3, 8, 9.5]); // clip 2 starts on a measured cut
});

test('BPM parsing and the check against the measured tempo', () => {
  assert.equal(parseBpm('Tempo (BPM): 100\nKey: C#m'), 100);
  assert.equal(parseBpm('roughly 92.5 BPM, steady'), 92.5);
  assert.equal(parseBpm('no tempo here'), null);
  assert.equal(checkBpm(101, 100).status, 'agree');
  assert.equal(checkBpm(50, 100).status, 'octave');
  assert.equal(checkBpm(95, 84).status, 'disagree');
  assert.equal(checkBpm(95, null).status, 'unchecked');
});

test('ffmpeg output parsers', () => {
  assert.deepEqual(parseShowinfoTimes('n: 0 pts_time:4.2 x\n n: 1 pts_time:4.8\n pts_time:4.2'), [4.2, 4.8]);
  const eb = 'junk\n  Integrated loudness:\n    I:         -14.5 LUFS\n    Threshold: -24.5 LUFS\n\n  Loudness range:\n    LRA:        10.9 LU\n  True peak:\n    Peak:       -1.4 dBFS\n';
  assert.deepEqual(parseEbur128('lots\nSummary:\n' + eb), {integrated: -14.5, range: 10.9, truePeak: -1.4});
  const sil = parseSilences('silence_start: 1.5\nsilence_end: 2.25 | silence_duration: 0.75\nsilence_start: 10\n');
  assert.equal(sil.length, 1);
  assert.equal(sil[0].duration, 0.75);
});

test('cutsOnBeats counts cuts near beats and downbeats', () => {
  const music = {period: 0.6, phase: 0.1, firstDownbeat: 0.1};
  const r = cutsOnBeats([0.1, 0.7, 1.31, 2.2], music, 50);
  assert.equal(r.onBeat, 3);
  assert.equal(r.onDownbeat, 1);
});
