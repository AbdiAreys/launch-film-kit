// npm run bar -- <film id | video file> [...more] [--json]: score a finished film against the studied launch films,
// picture and sound. Each metric shows the film's value, the studied films' middle half (p25 to p75) and a verdict,
// then what to fix on the rows below the bar.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, filmIds, pickFilm, readJson, rel, renderFor, which} from './lib.mjs';
import {METRICS, score, summary} from '../audit/bar.mjs';

const {values: o, positionals} = cli(
  `
npm run bar -- <film id | video file> [...more] [--json]

Scores a finished film against the studied launch films, in picture and in sound:
movement, time standing still, frame used, colour, loudness, bass, top end, stereo width and more.
Prints one table per film: label, value, the studied films' p25 to p75, verdict, then the fixes for failing rows.
A film meets the bar with no "far below" and at most two "below".

A film id picks the newest of out/<film>/demo.mp4, a preview and a master. A video path measures any file.
--json prints the scores and rows as JSON instead of tables.

Requires uv and ffmpeg. Exit 1 only when a film does not meet the bar, or when a tool or file is missing.
`,
  {json: {type: 'boolean'}},
);

const safeName = (s) => String(s).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '') || 'video';
const ids = filmIds();

const targets = [];
const addFilm = (film) => {
  const file = renderFor(film);
  if (!file) die(`No render for ${film} in out/${film}/ (demo.mp4, preview or master). Run: npm run demo -- ${film}`);
  targets.push({name: film, file});
};

if (!positionals.length) {
  const {film} = pickFilm([]);
  addFilm(film);
} else {
  for (const arg of positionals) {
    if (ids.includes(arg)) {
      addFilm(arg);
    } else {
      const candidate = path.resolve(process.cwd(), arg);
      if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) die(`No video file "${arg}" and no film with that id.`);
      targets.push({name: safeName(path.basename(candidate, path.extname(candidate))), file: candidate});
    }
  }
}

if (!which('uv')) die('uv is not installed. Install it from https://docs.astral.sh/uv/ and run npm run doctor.');

const bar = readJson(path.join(ROOT, 'tools', 'audit', 'bar.json'));
const r = capture('uv', ['run', path.join(ROOT, 'tools', 'audit', 'bar.py'), ...targets.map((t) => t.file)], {cwd: ROOT});
if (!r.ok) {
  const tail = String(r.err || r.out || '').trim().split(/\r?\n/).filter(Boolean).pop() || '';
  die(`bar.py could not measure the film${tail ? ` (${tail})` : ''}.`);
}
const measured = r.out
  .split(/\r?\n/)
  .map((s) => s.trim())
  .filter(Boolean)
  .map((line) => {
    try {
      return JSON.parse(line);
    } catch {
      return {error: 'unreadable output'};
    }
  });

const reports = targets.map((t, i) => {
  const got = measured[i];
  if (!got || got.error || !got.m) die(`Could not measure ${t.name}: ${got?.error || 'no output from bar.py'}.`);
  const rows = score(got.m, bar);
  return {
    name: t.name,
    file: t.file === ROOT || t.file.startsWith(ROOT + path.sep) ? rel(t.file) : t.file,
    metrics: got.m,
    rows,
    summary: summary(rows),
  };
});

const byKey = new Map(METRICS.map((m) => [m.key, m]));

const fmtValue = (v, unit) => {
  if (v == null || !Number.isFinite(v)) return 'n/a';
  if (unit === '%') return `${(v * 100).toFixed(1)}%`;
  if (unit === 's') return `${v.toFixed(1)} s`;
  if (unit === 'LUFS') return `${v.toFixed(1)} LUFS`;
  if (unit === 'LU') return `${v.toFixed(1)} LU`;
  if (unit === '/s') return `${v.toFixed(2)}/s`;
  if (unit === '/30s') return `${v.toFixed(1)}/30s`;
  if (unit === 'dB') return `${v.toFixed(1)} dB`;
  return v.toFixed(2);
};

const printFilm = (rep) => {
  const cells = rep.rows.map((row) => {
    const meta = byKey.get(row.key);
    return {
      row,
      meta,
      value: fmtValue(row.value, meta.unit),
      range: `${fmtValue(row.low, meta.unit)} to ${fmtValue(row.high, meta.unit)}`,
    };
  });
  const lw = Math.max(6, ...cells.map((c) => c.row.label.length));
  const vw = Math.max(5, ...cells.map((c) => c.value.length));
  const rw = Math.max(18, ...cells.map((c) => c.range.length));
  console.log(`${rep.name}: ${rep.file}`);
  console.log(`  ${'metric'.padEnd(lw)}  ${'value'.padStart(vw)}  ${'studied p25 to p75'.padEnd(rw)}  verdict`);
  for (const c of cells) {
    console.log(`  ${c.row.label.padEnd(lw)}  ${c.value.padStart(vw)}  ${c.range.padEnd(rw)}  ${c.row.verdict}`);
  }
  for (const c of cells) {
    if (c.row.verdict === 'below' || c.row.verdict === 'far below') console.log(`  fix: ${c.row.label}: ${c.meta.fix}`);
  }
  console.log(rep.summary.meets ? 'Meets the bar.' : `Below the bar on ${rep.summary.failing} of ${rep.rows.length}.`);
};

if (o.json) {
  const data = reports.map(({name, file, metrics, rows, summary: sum}) => ({name, file, metrics, rows, summary: sum}));
  console.log(JSON.stringify(data.length === 1 ? data[0] : data, null, 2));
} else {
  reports.forEach((rep, i) => {
    if (i) console.log('');
    printFilm(rep);
  });
}

process.exit(reports.every((rep) => rep.summary.meets) ? 0 : 1);
