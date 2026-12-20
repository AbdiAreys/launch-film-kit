// npm run pace -- <film id | video file> [...more] [--tail 1.2]: where a film goes quiet, and which shot that is.
// Runs tempo.py of the bundled Cinetic guide on the newest render and names the shots from timing.ts.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, filmIds, loadTiming, pickFilm, readJson, rel, renderFor, which} from './lib.mjs';
import {shotsIn} from '../audit/pace.mjs';

const {values: o, positionals} = cli(
  `
npm run pace -- <film id | video file> [...more] [--tail 1.2]

Compares pictures 0.2 s apart over the whole film and lists:
  quiet    the longest stretches where almost nothing changes
  inspect  the least active windows: look at these first
  compare  the most active window, to judge the others against
A film id picks its newest render and names the shot each window falls in. --tail leaves out the last seconds, where
the name is held (default 1.2). It says where to look, never whether a shot is good: a line being read should be quiet.

Requires uv and ffmpeg.
`,
  {tail: {type: 'string'}},
);
const tail = o.tail === undefined ? 1.2 : Number(o.tail);
if (!Number.isFinite(tail) || tail < 0) die('--tail must be a number of seconds, 0 or more.');
const uv = which('uv');
if (!uv) die('uv is not installed or not on your PATH. Install: https://docs.astral.sh/uv/');

const ids = filmIds();
const names = positionals.length ? positionals : [pickFilm([]).film];
const targets = names.map((name) => {
  if (ids.includes(name)) return {name, film: name, file: renderFor(name) ?? die(`No render for ${name}. Run: npm run demo -- ${name}`)};
  const file = path.resolve(name);
  return fs.existsSync(file) ? {name: rel(file), file} : die(`No film and no file called "${name}".`);
});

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
