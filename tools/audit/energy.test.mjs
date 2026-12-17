// Energy, stills, pacing and sound rules on made-up series.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  audioRms,
  findStills,
  loudnessFindings,
  meanAbsDiff,
  motionSeries,
  onsetShare,
  pictureEnergyFindings,
  soundFindings,
  within15,
} from './energy.mjs';

const series = (fps, seconds, fn) => {
  const n = Math.round(fps * seconds);
  return Array.from({length: n}, (_, i) => (i === 0 ? 0 : fn(i / fps, i)));
};
const ruleList = (f) => f.map((x) => x.rule);

test('meanAbsDiff and motionSeries', () => {
  assert.equal(meanAbsDiff(Uint8Array.from([0, 10]), Uint8Array.from([5, 20])), 7.5);
  const frames = [Uint8Array.from([0, 0]), Uint8Array.from([0, 0]), Uint8Array.from([10, 10])];
  assert.deepEqual(motionSeries(frames), [0, 0, 10]);
});

test('audioRms gives 50 ms RMS windows including a short last one', () => {
  const r = audioRms(new Float32Array(2000).fill(0.5), 1000, 50);
  assert.equal(r.length, 40);
  assert.ok(r.every((v) => Math.abs(v - 0.5) < 1e-6));
  const last = audioRms(new Float32Array(120).fill(1), 1000, 50);
  assert.equal(last.length, 3);
  assert.ok(last.every((v) => Math.abs(v - 1) < 1e-6));
});

test('findStills finds runs and marks the one that reaches the end', () => {
  const fps = 10;
  const d = Array.from({length: 30}, (_, i) => (i === 0 ? 0 : 5));
  for (let i = 6; i <= 15; i++) d[i] = 0;
  for (let i = 21; i < 30; i++) d[i] = 0;
  const stills = findStills(d, fps, 3);
  assert.equal(stills.length, 2);
  assert.equal(stills[0].from, 0.5);
  assert.equal(stills[0].to, 1.6);
  assert.equal(stills[0].duration, 1.1);
  assert.equal(stills[0].ending, false);
  assert.equal(stills[1].ending, true);
  assert.equal(stills[1].to, 3);
});

test('within15: all values within 15% of their mean, all zero is flat', () => {
  assert.equal(within15([10, 10.5, 9.5, 10]), true);
  assert.equal(within15([10, 10, 10, 13]), false);
  assert.equal(within15([0, 0, 0]), true);
});

test('frozen poster: no movement in the first 0.5 s warns; one moving frame passes', () => {
  const flat = series(10, 4, (t) => (t <= 0.5 ? 0 : t < 2.9 ? 5 : 0));
  const f = pictureEnergyFindings({diffs: flat, fps: 10, cuts: [], duration: 4});
  assert.deepEqual(ruleList(f.findings), ['frozen-poster']);
  assert.equal(f.findings[0].time, 0);
  assert.equal(f.findings[0].level, 'warn');
  const moved = series(10, 4, (t, i) => (t <= 0.5 ? (i === 3 ? 5 : 0) : t < 2.9 ? 5 : 0));
  const ok = pictureEnergyFindings({diffs: moved, fps: 10, cuts: [], duration: 4});
  assert.equal(ok.findings.some((x) => x.rule === 'frozen-poster'), false);
});

test('long still stretch over 3 s that is not the ending warns at its start', () => {
  const d = series(10, 8.2, (t) => (t <= 0.9 ? 5 : t < 4.5 ? 0 : t < 7 ? 5 : 0));
  const f = pictureEnergyFindings({diffs: d, fps: 10, cuts: [], duration: 8.2});
  const still = f.findings.filter((x) => x.rule === 'still-stretch');
  assert.equal(still.length, 1);
  assert.equal(still[0].time, 0.9);
  assert.equal(still[0].level, 'warn');
  assert.equal(f.findings.some((x) => x.rule === 'ending-hold'), false);
  const shorter = series(10, 8.2, (t) => (t <= 0.9 ? 5 : t < 2.5 ? 0 : t < 7 ? 5 : 0));
  const no = pictureEnergyFindings({diffs: shorter, fps: 10, cuts: [], duration: 8.2});
  assert.equal(no.findings.some((x) => x.rule === 'still-stretch'), false);
});

test('ending hold under 1 s warns; 1 s or more passes', () => {
  const short = series(10, 3, (t) => (t <= 2.4 ? 5 : 0));
  const bad = pictureEnergyFindings({diffs: short, fps: 10, cuts: [], duration: 3});
  const hold = bad.findings.find((x) => x.rule === 'ending-hold');
  assert.ok(hold);
  assert.equal(hold.level, 'warn');
  assert.equal(hold.time, 2.4);
  const long = series(10, 3, (t) => (t <= 1.9 ? 5 : 0));
  const ok = pictureEnergyFindings({diffs: long, fps: 10, cuts: [], duration: 3});
  assert.equal(ok.findings.some((x) => x.rule === 'ending-hold'), false);
  const moving = series(10, 3, () => 5);
  const none = pictureEnergyFindings({diffs: moving, fps: 10, cuts: [], duration: 3});
  assert.ok(none.findings.some((x) => x.rule === 'ending-hold'));
});

test('pace: every quarter within 15% in cuts and motion warns no contrast', () => {
  const d = series(10, 8, (t) => (t > 0 ? 4 : 0));
  const cuts = [1.5, 3.5, 5.5, 7.5];
  const f = pictureEnergyFindings({diffs: d, fps: 10, cuts, duration: 8});
  const pace = f.findings.find((x) => x.rule === 'pace');
  assert.ok(pace);
  assert.equal(pace.level, 'warn');
  assert.equal(pace.msg, 'No contrast: nothing speeds up or rests.');
  assert.equal(f.pace.noContrast, true);
  assert.equal(f.quarters.every((q) => q.cuts === 1), true);
  const variedCuts = pictureEnergyFindings({diffs: d, fps: 10, cuts: [1.1, 1.5, 1.9, 7.5], duration: 8});
  assert.equal(variedCuts.findings.some((x) => x.rule === 'pace'), false);
  const variedMotion = series(10, 8, (t) => (t > 6 ? 8 : 4));
  const vm = pictureEnergyFindings({diffs: variedMotion, fps: 10, cuts, duration: 8});
  assert.equal(vm.findings.some((x) => x.rule === 'pace'), false);
});

test('loudness: no audio is an error; band, quiet and peak limits', () => {
  assert.deepEqual(ruleList(loudnessFindings({hasAudio: false, loudness: null})), ['no-audio']);
  assert.equal(loudnessFindings({hasAudio: false, loudness: null})[0].level, 'error');
  assert.deepEqual(loudnessFindings({hasAudio: true, loudness: {lufs: -14, peak: -1.5}}), []);
  assert.deepEqual(loudnessFindings({hasAudio: true, loudness: {lufs: -17, peak: -0.5}}), []);
  assert.deepEqual(loudnessFindings({hasAudio: true, loudness: {lufs: -11, peak: -0.6}}), []);
  const quiet = loudnessFindings({hasAudio: true, loudness: {lufs: -17.1, peak: -1}});
  assert.deepEqual(ruleList(quiet), ['loudness']);
  assert.equal(quiet[0].level, 'warn');
  assert.equal(loudnessFindings({hasAudio: true, loudness: {lufs: -10.9, peak: -1}})[0].level, 'warn');
  const edge = loudnessFindings({hasAudio: true, loudness: {lufs: -22, peak: -1}});
  assert.equal(edge.length, 1);
  assert.equal(edge[0].level, 'warn');
  const tooQuiet = loudnessFindings({hasAudio: true, loudness: {lufs: -22.1, peak: -1}});
  assert.equal(tooQuiet.length, 1);
  assert.equal(tooQuiet[0].level, 'error');
  const hot = loudnessFindings({hasAudio: true, loudness: {lufs: -14, peak: 0}});
  assert.deepEqual(ruleList(hot), ['true-peak']);
  assert.equal(hot[0].level, 'warn');
  assert.equal(loudnessFindings({hasAudio: true, loudness: {lufs: -14, peak: 0.1}})[0].level, 'error');
  assert.equal(loudnessFindings({hasAudio: true, loudness: {lufs: -14, peak: -0.4}})[0].level, 'warn');
  assert.equal(loudnessFindings({hasAudio: true, loudness: null})[0].level, 'warn');
});

test('onset share: an RMS rise near a cut counts, quiet rises below -40 dBFS do not', () => {
  const rms = [0.005, 0.005, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3];
  const r = onsetShare([0.12, 0.6], rms, {step: 0.05, fps: 30});
  assert.equal(r.cuts, 2);
  assert.equal(r.withOnset, 1);
  assert.equal(r.share, 0.5);
  const tiny = [0.001, 0.001, 0.008, 0.008, 0.008];
  assert.equal(onsetShare([0.12], tiny, {step: 0.05, fps: 30}).withOnset, 0);
});

test('soundFindings reports the onset share as info and skips it without audio or cuts', () => {
  const rms = Array.from({length: 20}, (_, i) => (i < 2 ? 0.005 : 0.2));
  const s = soundFindings({hasAudio: true, loudness: {lufs: -14, peak: -1}, rms, cuts: [0.12], fps: 30, rmsStep: 0.05});
  assert.equal(s.findings.filter((x) => x.level === 'warn' || x.level === 'error').length, 0);
  const info = s.findings.find((x) => x.rule === 'sound-onsets');
  assert.ok(info);
  assert.equal(info.level, 'info');
  assert.match(info.msg, /1 of 1 cuts/);
  assert.equal(s.onset.share, 1);
  const silent = soundFindings({hasAudio: false, loudness: null, rms: [], cuts: [], fps: 30});
  assert.deepEqual(ruleList(silent.findings), ['no-audio']);
  assert.equal(silent.onset, null);
});
