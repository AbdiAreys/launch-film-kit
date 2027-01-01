// npm run pace -- <film id | video file> [...more] [--tail 1.2]: where a film goes quiet, and which shot that is.
// Runs tempo.py of the bundled Cinetic guide on the newest render and names the shots from timing.ts.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, loadTiming, readJson, videoTarget, which} from './lib.mjs';
import {shotsIn} from '../audit/pace.mjs';
import {against, rhythm} from '../audit/rhythm.mjs';

const {values: o, positionals} = cli(
  `
npm run pace -- <film id | video file> [...more] [--tail 1.2]

Compares pictures 0.2 s apart over the whole film and lists:
  quiet    the longest stretches where almost nothing changes
  inspect  the least active windows: look at these first
  compare  the most active window, to judge the others against
A film id picks its newest render and names the shot each window falls in. --tail leaves out the last seconds, where
the name is held (default 1.2). It says where to look, never whether a shot is good: a line being read should be quiet.

For a film with a plan ("The rhythm" in brief.md) it first lays the two beside each other: the pace you planned for each
part, and how much the picture moves in it. Two steps apart, and either the film or the plan is wrong.

Requires uv and ffmpeg.
`,
  {tail: {type: 'string'}},
);
const tail = o.tail === undefined ? 1.2 : Number(o.tail);
if (!Number.isFinite(tail) || tail < 0) die('--tail must be a number of seconds, 0 or more.');
const uv = which('uv');
if (!uv) die('uv is not installed or not on your PATH. Install: https://docs.astral.sh/uv/');

const targets = (positionals.length ? positionals : [undefined]).map((arg) => videoTarget(arg));

/** How much a picture changes from one thirtieth of a second to the next, in percent, all through a film. */
const changes = (file) => {
  const [w, h] = [192, 108];
  const r = capture('ffmpeg', ['-nostdin', '-v', 'error', '-i', file, '-vf', `fps=30,scale=${w}:${h}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {encoding: 'buffer', maxBuffer: 1 << 30});
  const size = w * h * 3;
  const out = [0];
  for (let f = 1; f < Math.floor(r.out.length / size); f++) {
    let sum = 0;
    for (let i = f * size; i < (f + 1) * size; i += 3) sum += Math.max(Math.abs(r.out[i] - r.out[i - size]), Math.abs(r.out[i + 1] - r.out[i + 1 - size]), Math.abs(r.out[i + 2] - r.out[i + 2 - size]));
    out.push((sum / (w * h) / 255) * 100);
  }
  return out;
};

const script = path.join(ROOT, '.agents', 'skills', 'make-launch-film', 'cinetic', 'scripts', 'tempo.py');
fs.mkdirSync(path.join(ROOT, 'out'), {recursive: true});
const tmp = fs.mkdtempSync(path.join(ROOT, 'out', 'pace-'));
try {
  for (const [i, t] of targets.entries()) {
    const json = path.join(tmp, `${i}.json`);
    const r = capture(uv, ['run', '--quiet', '--no-project', '--with', 'numpy', 'python', '-B', script, t.file, '--out', json, '--tail', String(tail)], {cwd: ROOT});
    if (!r.ok) die((r.err || r.out || '').trim().split(/\r?\n/).slice(-2).join(' ') || `Could not measure ${t.name}.`);
    const [m] = readJson(json);
    const shots = t.film ? (await loadTiming(t.film)).TIMING.shots : {};
    const pct = (x) => `${(x * 100).toFixed(1)}%`;
    console.log(`\n${t.name}  ${m.seconds.toFixed(1)} s  median change ${pct(m.median_area)}, under 1% in ${pct(m.localized_fraction)} of it`);
    const brief = t.film && path.join(ROOT, 'films', t.film, 'brief.md');
    const plan = brief && fs.existsSync(brief) ? rhythm(fs.readFileSync(brief, 'utf8')) : [];
    if (plan.length) {
      console.log('  planned  moves, and how much of the picture changes in a thirtieth of a second');
      for (const r of against(plan, changes(t.file))) console.log(`  ${'#'.repeat(r.pace).padEnd(7)}  ${'#'.repeat(r.does).padEnd(6)}${r.change.toFixed(1).padStart(5)}%${r.from.toFixed(1).padStart(5)} to ${r.to.toFixed(1).padStart(4)} s  ${r.part.padEnd(8)}${Math.abs(r.off) < 2 ? '' : r.off < 0 ? 'moves less than the plan says' : 'moves more than the plan says'}`);
    }
    for (const [label, spans] of [['quiet', m.quiet_runs.slice(0, 3)], ['inspect', m.inspect.slice(0, 2)], ['compare', [m.strongest]]]) {
      for (const s of spans) {
        const where = shotsIn(shots, s.start * 30, s.end * 30).join(' + ');
        console.log(`  ${label.padEnd(8)}${s.start.toFixed(1).padStart(5)} to ${s.end.toFixed(1).padStart(4)} s  ${pct(s.mean_area).padStart(6)}  ${where}`);
      }
    }
  }
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}
console.log('\nLook at the inspect windows with the sound off. Quiet is right while a line is being read.');
