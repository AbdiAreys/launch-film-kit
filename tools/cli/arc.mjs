// npm run arc -- <film | video or audio file> [--ref other.mp4]: draws out/<name>/sound/arc.png and lists what a
// listener would punish. For a film it finds the delivered mix, its picture events, cues and explained silences;
// for any file it measures the audio alone. The measurement and drawing live in tools/sound/arc.py.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, filmIds, loadTiming, rel, run, which} from './lib.mjs';

const USAGE = `
npm run arc -- <film | video or audio file> [--ref other.mp4]

Draws out/<name>/sound/arc.png (2400 px wide): loudness over time (400 ms), low, mid and high bands as three thin
curves, vertical lines for picture events when it is a film (from out/<film>/events.json), silences shaded. With
--ref, the reference's loudness curve is drawn under it, stretched to the same width.

Prints findings like npm run check does:
  no contrast (flat), no silence or near-silence, a picture event with no onset within 2 frames and no reason in
  cues.json "silent", an unexplained silence over 1.5 s in the middle, a cut off ending, a dull or harsh top octave.
  When out/<film>/sound/cues-placed.json is newer than timing.ts, its measured hits are reused.

Options:
  --ref FILE   a reference video or audio file to draw underneath and compare the top octave against
`;

const {values: o, positionals} = cli(USAGE, {ref: {type: 'string'}});
if (positionals.length !== 1) die('Name one film or one video or audio file, for example: npm run arc -- hourfold\nRun it with --help to see what it takes.');
const arg = positionals[0];
const uv = which('uv');
if (!uv) die('uv is not installed or not on your PATH, so arc.py cannot run. Install: https://docs.astral.sh/uv/');
const ref = o.ref ? path.resolve(o.ref) : null;
if (ref && !fs.existsSync(ref)) die(`No such reference file: ${rel(ref)}.`);

const args = [path.join('tools', 'sound', 'arc.py')];
const cleanup = [];
try {
  if (filmIds().includes(arg)) {
    const film = arg;
    const {TIMING, filmEvents} = await loadTiming(film);
    const audioCandidates = ['mix.flac', 'mix.wav', 'mix.m4a'].map((n) => path.join(ROOT, 'public', film, 'audio', n));
    const audio = audioCandidates.find((p) => fs.existsSync(p));
    if (!audio) die(`No mix for ${film}: add public/${film}/audio/mix.flac (run: npm run sound -- ${film}).`);
    const outDir = path.join(ROOT, 'out', film, 'sound');
    fs.mkdirSync(outDir, {recursive: true});
    const out = path.join(outDir, 'arc.png');
    const eventsFile = path.join(ROOT, 'out', film, 'events.json');
    let eventsPath = eventsFile;
    if (!fs.existsSync(eventsFile)) {
      eventsPath = path.join(outDir, `.events-${process.pid}.json`);
      fs.writeFileSync(eventsPath, JSON.stringify({film, ...TIMING.grid, events: filmEvents(TIMING)}, null, 1) + '\n', 'utf8');
      cleanup.push(eventsPath);
    }
    // a film with sfx-plan.json: plan.mjs wrote the same cues to out/
    const planned = fs.existsSync(path.join(ROOT, 'films', film, 'sound', 'sfx-plan.json'));
    const cuesFile = planned ? path.join(outDir, 'cues.json') : path.join(ROOT, 'films', film, 'sound', 'cues.json');
    const timingFile = path.join(ROOT, 'films', film, 'timing.ts');
    const placedFile = path.join(outDir, 'cues-placed.json');
    const placedFresh = fs.existsSync(placedFile) && fs.existsSync(timingFile) && fs.statSync(placedFile).mtimeMs > fs.statSync(timingFile).mtimeMs;
    args.push(path.relative(ROOT, audio), '--name', film, '--out', path.relative(ROOT, out), '--fps', '30', '--bpm', String(TIMING.grid.bpm));
    args.push('--events', path.relative(ROOT, eventsPath));
    if (fs.existsSync(cuesFile)) args.push('--cues', path.relative(ROOT, cuesFile));
    if (placedFresh) args.push('--placed', path.relative(ROOT, placedFile));
    const conformFile = path.join(ROOT, 'films', film, 'sound', 'conform.json');
    if (fs.existsSync(conformFile)) {
      try {
        const cfg = JSON.parse(fs.readFileSync(conformFile, 'utf8'));
        const beatSec = 60 / TIMING.grid.bpm;
        const beatsAt = (place) => {
          const [bar, , beat] = String(place).split(':');
          return (parseInt(bar, 10) - 1) * 4 + (beat ? parseFloat(beat) - 1 : 0);
        };
        const span = (text) => {
          const [a, b0] = String(text).split('-');
          const b = b0 || a;
          return [beatsAt(a), beatsAt(b) + (String(b).includes(':') ? 1 : 4)];
        };
        for (const [where, source] of cfg.map || []) {
          if (source !== null) continue;
          const [a, b] = span(where);
          args.push('--explain', `${(a * beatSec).toFixed(4)}-${(b * beatSec).toFixed(4)}`);
        }
      } catch {
        // a broken conform.json is not arc's job; it just means no silences are explained here
      }
    }
    if (ref) args.push('--ref', path.relative(ROOT, ref));
  } else {
    const file = path.resolve(arg);
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      die(`There is no film or file named "${arg}". Films: ${filmIds().join(', ') || 'none'}.`);
    }
    const name = path.basename(file, path.extname(file));
    const out = path.join(ROOT, 'out', name, 'sound', 'arc.png');
    args.push(path.relative(ROOT, file), '--name', name, '--out', path.relative(ROOT, out));
    if (ref) args.push('--ref', path.relative(ROOT, ref));
  }
  const code = run(uv, ['run', '--quiet', ...args], {cwd: ROOT});
  process.exitCode = code;
} finally {
  for (const f of cleanup) fs.rmSync(f, {force: true});
}
