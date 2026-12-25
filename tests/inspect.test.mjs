// The ceilings on looking at a video, and the hook that keeps ffmpeg from going round them.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {ROOT} from '../tools/cli/lib.mjs';
import {refusal} from '../tools/inspect/guard.mjs';
import {CAPS, readScenes, readShots, storyTimes, zoomPlan, zoomRefusal} from '../tools/inspect/plan.mjs';

test('the storyboard never holds more than two sheets, and shows a film without a cut', () => {
  assert.equal(CAPS.sheet * CAPS.sheets, 40);
  const busy = storyTimes({duration: 45, scenes: Array.from({length: 300}, (_, i) => ({t: i * 0.15, score: 0.3 + (i % 7) / 10}))});
  assert.equal(busy.length, 40);
  const still = storyTimes({duration: 12});
  assert.equal(still.length, 20);
  assert.ok(still.every((t, i) => !i || (t > still[i - 1] && t - still[i - 1] < 1.6)));
  assert.equal(storyTimes({duration: 45, max: 500}).length, 40);
  assert.ok(storyTimes({duration: 45, scenes: [{t: 20.02, score: 0.9}]}).includes(20.02));
  assert.deepEqual(readScenes('frame:0 pts:1 pts_time:1.5\nlavfi.scene_score=0.41\nframe:1 pts:2 pts_time:3\nlavfi.scene_score=0.9\n'), [{t: 1.5, score: 0.41}, {t: 3, score: 0.9}]);
});

test('a close look holds twenty frames at most', () => {
  assert.equal(CAPS.zoom, 20);
  assert.equal(zoomPlan({start: 3, end: 5, fps: 10, duration: 45}).frames, 20);
  assert.throws(() => zoomPlan({start: 3, end: 6, fps: 10, duration: 45}), /30 frames, and 20 is the most.*2\.00 s.*--fps 6\.6/);
  assert.throws(() => zoomPlan({start: 0, end: 45, fps: 60, duration: 45}), /2700 frames/);
  assert.throws(() => zoomPlan({start: 5, end: 3, duration: 45}), /after --start/);
  assert.equal(zoomPlan({start: 0, end: 0.5, fps: 500, duration: 45, sourceFps: 30}).frames, 15);
});

test('somebody else’s film is looked at only where it was flagged, three times', () => {
  const list = {moments: [{start: 3, end: 4.5, what: 'the lid opens'}]};
  assert.match(zoomRefusal({start: 3, end: 4, list: null}), /Nobody has watched/);
  assert.match(zoomRefusal({start: 20, end: 21, list}), /Nothing was flagged there.*the lid opens/);
  assert.equal(zoomRefusal({start: 3, end: 4, list}), null);
  const looks = [{start: 3, end: 4}, {start: 3, end: 4.2}, {start: 3.5, end: 4.5}];
  assert.match(zoomRefusal({start: 3.1, end: 4, list, looks}), /3 close looks/);
  assert.equal(zoomRefusal({start: 3, end: 4, list, looks}), null);
});

test('the shot list is read from its lines, and an answer without them is refused', () => {
  const list = readShots('Here it is\nSHOT | 0-2.4 | a window lights up | cut\n**SHOT** | 2.4-9 s | the app | end\nHIT | 2.4 | a latch | the cut\nMOMENT | 2.0-8 | the swing | easing\nMOMENT | 40-41 | not there | -', 9);
  assert.deepEqual(list.shots.map((s) => [s.start, s.end]), [[0, 2.4], [2.4, 9]]);
  assert.deepEqual(list.hits, [{t: 2.4, sound: 'a latch', picture: 'the cut'}]);
  assert.deepEqual(list.moments, [{start: 2, end: 4, what: 'the swing', why: 'easing'}]);
  assert.throws(() => readShots('A lovely film.', 9), /no SHOT/);
});

test('the hook stops a video that is turned into pictures, and nothing else', () => {
  const stopped = [
    'ffmpeg -i film.mp4 frames/%05d.png',
    'ffmpeg -i film.mp4 -vf fps=2 out.jpg',
    'cd x && timeout 60 ffmpeg -nostdin -y -i "a b.mp4" -vf "select=\'not(mod(n,15))\',scale=640:-1,tile=5x8" -frames:v 1 o.jpg',
    'for t in 1 2 3; do ffmpeg -ss $t -i film.mp4 -frames:v 1 f$t.png; done',
    '& "C:\\tools\\ffmpeg.exe" -i film.mp4 -vsync 0 f_%d.jpg',
    'ffmpeg -i film.mp4 \\\n  -f image2pipe -c:v png - | cat',
    'ffmpeg -i "$1" -filter_complex "[0:v]fps=1[a];[a]scale=9:9" s_%03d.webp',
  ];
  const passed = [
    'ffmpeg -ss 12.4 -i film.mp4 -frames:v 1 f.png',
    'ffmpeg -i pic.mp4 -i mix.flac -map 0:v -map 1:a -c:v copy out.mp4',
    'ffmpeg -i film.mp4 -af ebur128 -f null -',
    'ffmpeg -y -i a.png -vf scale=10:10 b.jpg',
    'ffmpeg -framerate 30 -i in.mp4 -vf fps=30 out.mp4',
    'grep -rn "ffmpeg -i film.mp4 frames/%05d.png" docs',
    'npm run frames -- sorrel',
    'npm run inspect -- zoom a.mp4 --start 1 --end 2',
  ];
  for (const c of stopped) assert.ok(refusal(c), c);
  for (const c of passed) assert.equal(refusal(c), null, c);
});

test('the hook answers Claude Code with exit code 2 and the way to go', () => {
  const ask = (input) => spawnSync(process.execPath, [path.join(ROOT, 'tools', 'inspect', 'guard.mjs')], {input, encoding: 'utf8'});
  const no = ask(JSON.stringify({tool_name: 'Bash', tool_input: {command: 'ffmpeg -i a.mp4 %d.png'}}));
  assert.equal(no.status, 2);
  assert.match(no.stderr, /npm run inspect -- shots/);
  assert.equal(ask(JSON.stringify({tool_name: 'Bash', tool_input: {command: 'ls'}})).status, 0);
  assert.equal(ask('not json').status, 0);
  const {hooks} = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude', 'settings.json'), 'utf8'));
  assert.match(hooks.PreToolUse[0].hooks[0].command, /tools\/inspect\/guard\.mjs/);
});
