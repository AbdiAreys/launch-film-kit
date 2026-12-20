// npm run beats -- <track> [--film id] [--seconds 45] [--write]: measure a track and say how to build a film on its
// bars. Tempo against the 30 fps grid, the arrangement bar by bar, the two best windows near --seconds, and with
// --write a starting conform.json and the makeGrid line for timing.ts. The rules are at the top of tools/sound/beats.mjs.
import fs from 'node:fs';
import path from 'node:path';
import {
  arrangementChart, buildConform, formatWindow, makeGridLine, readAnalysis, suggestWindows, tempoReport, writeConform,
} from '../sound/beats.mjs';
import {ROOT, capture, cli, die, filmIds, loadTiming, rel, which} from './lib.mjs';

const USAGE = `
npm run beats -- <track> [--film id] [--seconds 45] [--write]

Measures a track with tools/sound/analyze.py and turns it into film decisions:
  - tempo, how steady it is, and whether a beat is whole frames at 30 fps (a beat is 1800 / BPM frames), with the
    nearest whole-frame tempos and the stretch in percent; over 1% says to choose another grid, not stretch;
  - the arrangement bar by bar as a small chart of loudness, low end and drums, with likely intro, drop, breakdown
    and peak marked;
  - the two best windows of about --seconds: quiet start, drop between 5% and 25% in, breakdown before the last
    third, strong ending downbeat, with the reason for each.

Options:
  --film id     use the film's bar count for the makeGrid line and its sound folder for --write
  --seconds N   the window length to look for (default 45)
  --write       write a starting conform.json (or conform.suggested.json when one exists, never overwriting either)
`;

const {values: o, positionals} = cli(USAGE, {film: {type: 'string'}, seconds: {type: 'string'}, write: {type: 'boolean'}});
if (positionals.length !== 1) die('Name one track file, for example: npm run beats -- song.wav --film hourfold\nRun it with --help to see what it takes.');
const track = path.resolve(positionals[0]);
if (!fs.existsSync(track) || !fs.statSync(track).isFile()) die(`No such track: ${rel(track)}.`);
const seconds = o.seconds === undefined ? 45 : Number(o.seconds);
if (!Number.isFinite(seconds) || seconds < 4) die('--seconds must be a number of seconds, 4 or more.');
const film = o.film;
let filmInfo = null;
if (film) {
  if (!filmIds().includes(film)) die(`There is no film "${film}" in films/. The films are: ${filmIds().join(', ') || 'none'}.`);
  filmInfo = await loadTiming(film);
}
if (o.write && !film) die('--write needs --film <id> so it knows the film\'s sound folder.');
const uv = which('uv');
if (!uv) die('uv is not installed or not on your PATH, so analyze.py cannot run. Install: https://docs.astral.sh/uv/');

fs.mkdirSync(path.join(ROOT, 'out'), {recursive: true}); // a fresh clone has no out/ yet
const tmp = fs.mkdtempSync(path.join(ROOT, 'out', 'beats-'));
const jsonFile = path.join(tmp, 'analysis.json');
try {
  const r = capture(uv, ['run', '--quiet', path.join('tools', 'sound', 'analyze.py'), track, '--json', jsonFile], {cwd: ROOT});
  if (!r.ok) {
    const msg = (r.err || r.out || '').trim().split(/\r?\n/).filter((l) => l && !/^Traceback/.test(l)).slice(-2).join(' ');
    die(msg || 'analyze.py could not measure that track.');
  }
  const m = readAnalysis(jsonFile);
  const t = tempoReport(m.bpm, m);
  const chart = arrangementChart(m.bars);
  const windows = suggestWindows(m.bars, seconds, m);

  console.log(`${rel(track)}: ${m.seconds} s, ${m.bars.length} bars`);
  console.log(`tempo     ${m.bpm} BPM`);
  for (const line of t.lines) console.log(line);
  if (m.key?.length) console.log(`key       ${m.key.map(([k, v]) => `${k} (${v})`).join(', ')}`);
  console.log('');
  for (const line of chart.lines) console.log(line);
  console.log('');
  if (!windows.length) {
    console.log(`No window of about ${seconds} s has a quiet starting bar: leave --seconds out or try a shorter length.`);
  } else {
    console.log(`suggested windows for about ${seconds} s:`);
    windows.forEach((w, i) => console.log(formatWindow(w, i)));
  }
  const barsForGrid = filmInfo ? filmInfo.TIMING.grid.bars : windows[0] ? windows[0].to - windows[0].from + 1 : m.bars.length;
  const line = makeGridLine(t.gridBpm, barsForGrid);
  console.log('');
  console.log(`tempo for timing.ts: ${line}${Math.abs(t.stretch) > 1 ? `  (nearest whole-frame grid is ${Math.abs(t.stretch).toFixed(2)}% off: choose another grid, do not stretch)` : ''}`);
  if (o.write) {
    if (!windows.length) die('No suggested window to write into conform.json.');
    const cfg = buildConform(m, windows[0], filmInfo ? filmInfo.TIMING.grid.bars : undefined);
    const soundDir = path.join(ROOT, 'films', film, 'sound');
    const wrote = writeConform(soundDir, cfg);
    if (wrote.skipped) console.log(`Both ${rel(path.join(soundDir, 'conform.json'))} and ${rel(path.join(soundDir, 'conform.suggested.json'))} exist; nothing was overwritten.`);
    else console.log(`Wrote ${rel(wrote.file)}${wrote.existed ? ' (conform.json already exists, so this is the suggestion)' : ''}`);
  }
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}
