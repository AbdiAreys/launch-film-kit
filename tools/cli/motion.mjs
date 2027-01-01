// npm run motion -- <film id | video> [window]: movement as stills an agent can read.
// Resolves a window (time range, frame range, shot or event name) to frames, calls tools/motion/motion.py once, and
// prints one line per sheet with its path. With no window a film picks the busiest moves plus every cut, up to 20.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, loadTiming, rel, run, videoTarget, which} from './lib.mjs';
import {duration, videoInfo} from './media.mjs';
import {cutWindows, resolveWindow} from '../motion/windows.mjs';

const usage = `
npm run motion -- <film id | video> [window] [options]

Turns movement into still images: for each window, a 4x3 strip of 12 frames (numbered and timed), an onion overlay of up
to 8 frames over their median, and a curve of the largest mover's centre x, y, height and speed. Writes one
NN-<label>.jpg per window and motion.json under out/motion/<name>/.

Target: a film id (its newest render in out/<film>/) or any video file.

Window (with none, a film picks 8 windows with the most movement change plus every cut window, up to 20):
  --at T            half a second before and after time T (seconds, or minutes like 0:12.5)
  --from T --to T   a time range in seconds
  --frames A-B      an inclusive frame range at the working rate
  --shot NAME       a shot from films/<film>/timing.ts
  --event NAME      an event from films/<film>/timing.ts, for example hook.land.2
All of these but --from and --to can be repeated, to make several sheets in one call.

  --changes         every frame of every change in the whole film, large, 20 on a sheet: for the rounds of make-launch-film.
                    Small sheets hide half a word. Look at all of them, or give them to a new agent

Options:
  --fps N           frames per second to sample and label (default: the video's own rate)
  --out DIR         output directory (default out/motion/<name>)
  --max N           most sheets in the automatic no-window mode (default 20)
`;

const {values: o, positionals} = cli(usage, {
  at: {type: 'string', multiple: true},
  from: {type: 'string'},
  to: {type: 'string'},
  frames: {type: 'string', multiple: true},
  shot: {type: 'string', multiple: true},
  event: {type: 'string', multiple: true},
  fps: {type: 'string'},
  out: {type: 'string'},
  max: {type: 'string'},
  changes: {type: 'boolean'},
});

if (!which('ffmpeg') || !which('ffprobe')) die('ffmpeg and ffprobe are needed. Install ffmpeg, then run npm run doctor.');
if (!which('uv')) die('uv is needed to run tools/motion/motion.py. Install uv, then run this again.');

if (positionals.length > 1) die(`Unexpected argument "${positionals[1]}". Put the window in flags; run it with --help to see them.`);
const {name, film, file: video} = videoTarget(positionals[0]);

const info = videoInfo(video);
if (!info || !(info.width > 0) || !(info.height > 0) || !(info.fps > 0)) die(`Could not read ${rel(video)} with ffprobe.`);
const sourceFrames = info.frames > 0 ? info.frames : Math.round((duration(video) ?? 0) * info.fps);
if (!(sourceFrames > 0)) die(`${rel(video)} has no video frames.`);
if (o.changes) {
  const dir = path.resolve(o.out ?? path.join(ROOT, 'out', 'motion', name));
  const r = capture('uv', ['run', '--quiet', path.join(ROOT, 'tools', 'motion', 'changes.py'), video, '--out', dir, '--fps', String(info.fps)], {cwd: ROOT});
  if (!r.ok) die(`tools/motion/changes.py could not lay out the film. ${String(r.err || r.out).trim().split(/\r?\n/).pop()}`);
  const got = JSON.parse(r.out.trim().split(/\r?\n/).pop());
  for (const s of got.sheets) console.log(`${rel(path.join(dir, s.file))}  frames ${s.from} to ${s.to}`);
  console.log(`${got.shown} of ${got.frames} frames, ${got.changes.length} stretches in which something large moves, ${got.cuts.length} hard cut${got.cuts.length === 1 ? '' : 's'}${got.cuts.length ? ` (${got.cuts.join(', ')})` : ''}.`);
  process.exit(0);
}
const workFps = o.fps !== undefined ? Number(o.fps) : info.fps;
if (!(Number.isFinite(workFps) && workFps > 0 && workFps <= 240)) die('--fps must be a number above 0, for example 30.');
const totalFrames = Math.max(1, Math.round(sourceFrames * workFps / info.fps));

const specs = [];
for (const at of o.at ?? []) specs.push({at});
for (const frames of o.frames ?? []) specs.push({frames});
for (const shot of o.shot ?? []) specs.push({shot});
for (const event of o.event ?? []) specs.push({event});
if (o.from !== undefined || o.to !== undefined) specs.push({from: o.from, to: o.to});

let timing = null;
let events = null;
if (film && specs.some((s) => s.shot !== undefined || s.event !== undefined)) {
  const loaded = await loadTiming(film);
  timing = loaded.TIMING;
  events = loaded.filmEvents(loaded.TIMING);
}

const cutTimes = (file) => {
  const vf = "scale=320:-2,select='gt(scene,0.3)',showinfo";
  const r = capture('ffmpeg', ['-hide_banner', '-nostdin', '-i', file, '-an', '-vf', vf, '-f', 'null', '-']);
  if (!r.ok) die(`ffmpeg could not scan ${rel(file)} for cuts.`);
  return [...r.err.matchAll(/pts_time:\s*([0-9.]+)/g)].map((m) => Number(m[1]));
};

const auto = specs.length === 0;
let windows = [];
if (!auto) {
  for (const spec of specs) {
    try {
      windows.push(resolveWindow(spec, {fps: workFps, totalFrames, timing, events}));
    } catch (e) {
      die(e.message);
    }
  }
}

const outDir = path.resolve(o.out ?? path.join(ROOT, 'out', 'motion', name));
fs.mkdirSync(outDir, {recursive: true});
const maxAuto = o.max !== undefined ? Number(o.max) : 20;
if (!(Number.isInteger(maxAuto) && maxAuto > 0)) die('--max must be a whole number above 0.');
const cutList = auto && maxAuto > 0 ? cutWindows(cutTimes(video), workFps, totalFrames) : [];
const analysisWidth = Math.max(2, Math.min(960, info.width) - (Math.min(960, info.width) % 2));
const planPath = path.join(outDir, '.plan.json');
const plan = {
  video,
  videoLabel: rel(video),
  outDir,
  name,
  fps: workFps,
  sourceFps: info.fps,
  sourceWidth: info.width,
  sourceHeight: info.height,
  totalFrames,
  analysisWidth,
  auto,
  maxAuto,
  cutWindows: cutList,
  windows,
};
fs.writeFileSync(planPath, JSON.stringify(plan, null, 2));
let status = 1;
try {
  status = run('uv', ['run', path.join(ROOT, 'tools', 'motion', 'motion.py'), '--plan', planPath], {cwd: ROOT});
} finally {
  fs.rmSync(planPath, {force: true});
}
if (status !== 0) die('Motion analysis failed; the message above says why.', status || 1);
const jsonFile = path.join(outDir, 'motion.json');
if (!fs.existsSync(jsonFile)) die('tools/motion/motion.py finished without writing motion.json.');
const data = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
for (const w of data.windows) {
  console.log(`${rel(path.join(outDir, w.file))}  ${w.summary}`);
}
console.log(`${data.windows.length} sheet${data.windows.length === 1 ? '' : 's'} in ${rel(outDir)}`);
