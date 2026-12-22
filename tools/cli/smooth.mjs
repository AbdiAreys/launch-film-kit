// npm run smooth -- <film id | video file | folder of frames>: the frames where a film jumps, and where nothing moves.
// Runs tools/audit/smooth.py on the newest render and names the shot from timing.ts.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, loadTiming, videoTarget, which} from './lib.mjs';
import {shotsIn} from '../audit/pace.mjs';

const {values: o, positionals} = cli(
  `
npm run smooth -- <film id | video file | folder of frames> [--strip out.jpg] [--from N]

Predicts every frame from the one before it and lists:
  JUMP    a frame that movement does not explain: a bare cut, a thing that pops, a colour that flips
  STILL   a stretch of 8 frames or more in which nothing at all moves
A film id picks its newest render and names the shot. --strip writes the worst jumps as rows of four frames.
--from is the film frame the first picture is, for one shot rendered alone.
Look at each one before fixing it: a very fast move that is properly blurred can show up too.

Requires uv and ffmpeg.
`,
  {strip: {type: 'string'}, from: {type: 'string'}},
);
const uv = which('uv');
if (!uv) die('uv is not installed or not on your PATH. Install: https://docs.astral.sh/uv/');
const from = o.from === undefined ? 0 : Number(o.from);
if (!Number.isInteger(from) || from < 0) die('--from must be a whole frame number, 0 or more.');

const [arg] = positionals;
const folder = arg && fs.existsSync(arg) && fs.statSync(arg).isDirectory();
const t = folder ? {file: arg, name: arg} : videoTarget(arg);
const shots = t.film ? (await loadTiming(t.film)).TIMING.shots : {};
const r = capture(
  uv,
  ['run', '--quiet', '--no-project', '--with', 'opencv-python-headless', '--with', 'numpy', 'python', '-B', path.join(ROOT, 'tools', 'audit', 'smooth.py'), t.file, '--from', String(from), ...(o.strip ? ['--strip', o.strip] : [])],
  {cwd: ROOT},
);
if (!r.ok) die((r.err || r.out || '').trim().split(/\r?\n/).slice(-2).join(' ') || `Could not measure ${t.name}.`);
console.log(t.name);
for (const line of r.out.trim().split(/\r?\n/)) {
  const at = /^(?:JUMP\s+frame|STILL\s+frames)\s+(\d+)/.exec(line);
  const where = at ? shotsIn(shots, Number(at[1]), Number(at[1]) + 1).join(' + ') : '';
  console.log(`  ${line}${where ? `  ${where}` : ''}`);
}
