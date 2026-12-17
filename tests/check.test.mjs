import assert from 'node:assert/strict';
import test from 'node:test';
import {assetFindings, bannedFindings, creditFindings, cueFindings, missingComponents, mixFindings, parseBanned, referencedAssets, screenText, sortFindings, staleEvents} from '../tools/cli/check-rules.mjs';
import {parseLoudness} from '../tools/cli/media.mjs';

const timing = {grid: {total: 144}, shots: {hook: {from: 0, to: 72, events: {}}, stack: {from: 72, to: 144, events: {}}}};
const levels = (list) => list.map((x) => x.level);

test('every shot in timing.ts needs a component in Film.tsx', () => {
  assert.equal(missingComponents(timing, 'const shots = {\n  hook: Hook,\n  stack: Stack,\n};').length, 0);
  const m = missingComponents(timing, 'const shots = {\n  hook: Hook,\n};');
  assert.equal(m.length, 1);
  assert.match(m[0].msg, /"stack"/);
  assert.equal(missingComponents({shots: {'my-shot': {}}}, "{ 'my-shot': X }").length, 0);
});

test('referencedAssets: finds names in JSX and calls, ignores comments', () => {
  const r = referencedAssets([`// <Photo name="..." />\n<Shot3D name="stack" i={f} />\n<Photo name='fog' w={1} />\nphoto('hero')\nside<Box>('receipt')`]);
  assert.deepEqual([[...r.sequences], [...r.photos].sort(), [...r.side]], [['stack'], ['fog', 'hero'], ['receipt']]);
});

test('assets: a missing sequence, photo and side file are errors; a short or half-finished render is a warning', () => {
  const refs = {sequences: new Set(['stack', 'gone', 'hook']), photos: new Set(['fog', 'nope']), side: new Set(['box'])};
  const assets = {sequences: {stack: {frames: 57}, 'stack-4k60': {frames: 50}, hook: {frames: 72}}, photos: {fog: {}}, side: {}};
  const f = assetFindings(timing, assets, refs);
  assert.equal(f.filter((x) => x.level === 'error').length, 3);
  assert.ok(f.some((x) => x.level === 'warn' && /last frame is held/.test(x.msg)));
  assert.ok(f.some((x) => x.level === 'warn' && /4K60 master will use the 1080p/.test(x.msg)));
});

test('mix: length within one frame, -14 LUFS +-0.5, peak at or under -1', () => {
  assert.deepEqual(mixFindings({mixSeconds: 4.8, filmSeconds: 4.8, lufs: -14.2, peak: -1.2}), []);
  assert.deepEqual(mixFindings({mixSeconds: 4.82, filmSeconds: 4.8, lufs: -14, peak: -1}), []);
  assert.equal(mixFindings({mixSeconds: 4.9, filmSeconds: 4.8, lufs: -14, peak: -2}).length, 1);
  assert.equal(mixFindings({mixSeconds: 4.8, filmSeconds: 4.8, lufs: -12.9, peak: -2}).length, 1);
  assert.equal(mixFindings({mixSeconds: 4.8, filmSeconds: 4.8, lufs: -14, peak: -0.3}).length, 1);
  assert.deepEqual(levels(mixFindings({mixSeconds: null, filmSeconds: 4.8, lufs: null, peak: null})), ['error']);
});

test('loudness is read from ffmpeg ebur128 output', () => {
  assert.deepEqual(parseLoudness('x\n  Summary:\n\n  Integrated loudness:\n    I:         -13.9 LUFS\n    Threshold: -24 LUFS\n\n  True peak:\n    Peak:       -1.5 dBFS\n'), {lufs: -13.9, peak: -1.5});
});

test('events.json older than timing.ts is an error', () => {
  assert.deepEqual(staleEvents({events: {'a.x': 3}}, {'a.x': 3}), []);
  const s = staleEvents({events: {'a.x': 3}}, {'a.x': 5, 'a.y': 9});
  assert.equal(s.length, 1);
  assert.match(s[0].msg, /2 event\(s\) moved/);
});

test('cue sheet: each cue must sit on its picture event', () => {
  const events = {'a.x': 10, 'b.y.0': 80};
  assert.deepEqual(cueFindings([{event: 'a.x', frame: 10}, {event: 'b.y.0', frame: 80, error_frames: -0.4}, {sound: 'no event'}], events), []);
  assert.match(cueFindings({cues: [{event: 'a.x', frame: 10, error_frames: 2.5, sound: 'tap'}]}, events)[0].msg, /tap\) hits 2\.5 frames late/);
  const f = cueFindings({cues: [{event: 'a.x', frame: 13}, {event: 'zz', frame: 1}]}, events);
  assert.equal(f.length, 2);
  assert.match(f[0].msg, /frame 13 .* at 10 \(\+3\)/);
  assert.match(f[1].msg, /does not have/);
});

test('every photo needs a photographer and a link', () => {
  const photos = {fog: {}, hero: {}};
  const f = creditFindings(photos, {fog: {photographer: 'A', photo_url: 'https://x'}, hero: {photographer: 'B'}});
  assert.equal(f.length, 1);
  assert.match(f[0].msg, /"hero"/);
});

test('banned words: only what is on screen, whole words, any case', () => {
  assert.deepEqual(parseBanned('# comment\nUnleash\n\nseamless # trailing\n'), ['unleash', 'seamless']);
  const src = `import {unleash} from 'x';\n// seamless in a comment\nconst a = 'Unleash the power';\nconst b = <div>A seamless day</div>;\nconst c = 'unleashed';\nconst seamless = 1;`;
  assert.deepEqual(screenText(src).sort(), ['A seamless day', 'Unleash the power', 'unleashed'].sort());
  const f = bannedFindings({'a.tsx': src}, ['unleash', 'seamless']);
  assert.equal(f.length, 2);
});

test('findings sort errors first', () => {
  assert.deepEqual(levels(sortFindings([{level: 'warn', msg: 'a'}, {level: 'error', msg: 'b'}, {level: 'warn', msg: 'c'}])), ['error', 'warn', 'warn']);
});
