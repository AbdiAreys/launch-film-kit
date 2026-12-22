// npm run smooth -- <film id | video file | folder of frames>: the frames where a film jumps, and where nothing moves.
// Runs tools/audit/smooth.py on the newest render and names the shot from timing.ts.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, loadTiming, videoTarget, which} from './lib.mjs';
import {videoInfo} from './media.mjs';
import {shotsIn} from '../audit/pace.mjs';

const {values: o, positionals} = cli(
  `
npm run smooth -- <film id | video file | folder of frames> [--strip out.jpg] [--from N]

Predicts every frame from the one before it and lists:
  JUMP    a frame that movement does not explain: a bare cut, a thing that pops, a colour that flips
  STILL   a stretch of 8 frames or more in which nothing at all moves
A film id picks its newest render and names the shot. --strip writes the worst jumps as rows of four frames.
--from is the film frame the first picture is, for one shot rendered alone.
Look at each one before fixing it: a very fast move that is properly blurred can show up too. A jump that is meant (a word that
grows out of one letter) is declared in the film's timing.ts, with its reason: declared: [{from, to, why}]. It is still
listed here, marked, and all of them together may cover at most 15% of the film.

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
const {TIMING, declaredAt, declaredProblems} = t.film ? await loadTiming(t.film) : {};
const shots = TIMING?.shots ?? {};
const badList = TIMING ? declaredProblems(TIMING) : [];
// a 60 fps master has two pictures for each frame of timing.ts
const perFrame = folder ? 1 : Math.max(1, Math.round((videoInfo(t.file)?.fps ?? 30) / 30));
const r = capture(
  uv,
  ['run', '--quiet', '--no-project', '--with', 'opencv-python-headless', '--with', 'numpy', 'python', '-B', path.join(ROOT, 'tools', 'audit', 'smooth.py'), t.file, '--from', String(from), ...(o.strip ? ['--strip', o.strip] : [])],
  {cwd: ROOT},
);
if (!r.ok) die((r.err || r.out || '').trim().split(/\r?\n/).slice(-2).join(' ') || `Could not measure ${t.name}.`);
console.log(t.name);
let meant = 0;
for (const line of r.out.trim().split(/\r?\n/)) {
  const at = /^(JUMP\s+frame|STILL\s+frames)\s+(\d+)/.exec(line);
  const frame = at ? from + Math.floor((Number(at[2]) - from) / perFrame) : 0;
  const where = at ? shotsIn(shots, frame, frame + 1).join(' + ') : '';
  // only a jump can be declared: a picture that stands still is never explained away
  const why = at && TIMING && at[1].startsWith('JUMP') ? declaredAt(TIMING, frame) : undefined;
  if (why) meant++;
  const total = /^\d+ jumps$/.test(line) && meant ? `, ${meant} of them declared in timing.ts` : '';
  console.log(`  ${line}${where ? `  ${where}` : ''}${why ? `  declared: ${why}` : ''}${total}`);
}
for (const p of badList) console.log(`  ERROR  timing.ts: ${p}. Nothing counts as declared until this is fixed.`);
process.exit(badList.length ? 1 : 0);
