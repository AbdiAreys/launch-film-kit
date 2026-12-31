// npm run bar -- <film id | video file> [...more] [--json]: score a finished film against the studied launch films,
// picture and sound. Each metric shows the film's value, the studied films' middle half (p25 to p75) and a verdict,
// then what to fix on the rows below the bar.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, readJson, rel, videoTarget, which} from './lib.mjs';
import {LOOKS, METRICS, besideMoons, lively, score, summary, thin} from '../audit/bar.mjs';
import {stripeWords, stripes} from '../audit/stripes.mjs';

const {values: o, positionals} = cli(
  `
npm run bar -- <film id | video file> [...more] [--film <film id>] [--energy lively|calm] [--look product|kinetic|tech|plates|colour] [--json]

Scores a finished film against the studied launch films, in picture and in sound:
movement, time standing still, frame used, colour, loudness, bass, top end, stereo width and more.
Prints one table per film: label, value, the studied films' p25 to p75, verdict, then the fixes for failing rows.
It also counts plain bars and lines: a film with three or more of them in most of its frames is a set of boxes, and does not pass.
A film meets the bar with no "far below" and at most two "below", and, unless it is meant to be calm, with every row of the
second table: how fast it starts, how long you wait for something new, how much colour and how many places.
Write "**Energy:** calm" in brief.md for a quiet film. For a video file, name its film with --film, or say --energy.
"**Look:**" in brief.md is world (the skill make-launch-film: only what is broken, and its other numbers beside those of films/moons, to be read), product (docs/screen-film.md: how often it rests, and whether it is dead or nervous), kinetic (docs/pictures/kinetic.md), tech (docs/pictures/tech.md), plates (docs/pictures/plates.md) or colour, and each is held to its own numbers. For a video file, --film or --look; without them, colour.

A film id picks its newest render in out/<film>/. A video path measures any file.
--json prints the scores and rows as JSON instead of tables.

Requires uv and ffmpeg. Exit 1 only when a film does not meet the bar, or when a tool or file is missing.
`,
  {json: {type: 'boolean'}, film: {type: 'string'}, energy: {type: 'string'}, look: {type: 'string'}},
);

if (o.film && !fs.existsSync(path.join(ROOT, 'films', o.film))) die(`There is no film called ${o.film} in films/.`);
const targets = (positionals.length ? positionals : [undefined]).map((arg) => videoTarget(arg));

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
  const brief = path.join(ROOT, 'films', o.film ?? t.name, 'brief.md');
  const text = fs.existsSync(brief) ? fs.readFileSync(brief, 'utf8') : '';
  const said = (field) => new RegExp(`\\*\\*${field}:\\*\\*\\s*(\\w+)`, 'i').exec(text)?.[1].toLowerCase();
  const energy = o.energy ?? said('Energy') ?? 'lively';
  const look = o.look ?? said('Look') ?? 'colour';
  if (!LOOKS[look]) die(`"${look}" is not a look. Write ${Object.keys(LOOKS).join(', ')}.`);
  const rows = score(got.m, bar, look);
  const own = look === 'product' || look === 'act';
  const pace = energy === 'calm' && !own ? [] : lively(got.m, look);
  const sum = summary(rows);
  const bars = own ? null : stripes(t.file); // a real window has rows and lines in it
  return {
    name: t.name,
    file: t.file === ROOT || t.file.startsWith(ROOT + path.sep) ? rel(t.file) : t.file,
    metrics: got.m,
    rows,
    energy,
    look,
    lively: pace,
    stripes: bars,
    summary: {...sum, meets: sum.meets && pace.every((p) => p.verdict === 'ok') && !(bars && stripeWords(bars))},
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
  for (const c of cells) {
    if (c.row.verdict === 'advice') console.log(`  advice: ${c.row.label}: ${c.meta.fix}`);
  }
  const short = rep.lively.filter((p) => p.verdict !== 'ok');
  if (rep.lively.length) {
    console.log(rep.look === 'product' ? '\n  a screen film: calm words, quick changes, a product that works' : rep.look === 'act' ? '\n  an act film: one real thing, on stage from the first frame to the last' : rep.look === 'world' ? '\n  a world film: is it nervous, or dead' : `\n  a lively film, ${rep.look} look`);
    for (const p of rep.lively) {
      const unit = LOOKS[rep.look].find((l) => l.key === p.key).unit;
      console.log(`  ${p.label.padEnd(32)}  ${fmtValue(p.value, unit).padStart(vw)}  ${`${p.side} ${fmtValue(p.need, unit)}`.padEnd(20)}  ${p.verdict}`);
    }
    for (const p of short) console.log(`  fix: ${p.label}: ${LOOKS[rep.look].find((l) => l.key === p.key).fix}`);
  }
  if (rep.look === 'world') {
    console.log(`\n  ${'to be read, not to be reached'.padEnd(32)}  ${'this film'.padStart(vw)}  Moons`);
    for (const p of besideMoons(rep.metrics)) console.log(`  ${p.label.padEnd(32)}  ${fmtValue(p.value, p.unit).padStart(vw)}  ${fmtValue(p.moons, p.unit)}`);
    if (thin(rep.metrics)) console.log('  It has less than half the movement of Moons. That comes from the pictures: they are small, or little happens in them. Nothing you add to this cut cures it, and an arc, a ring or a drift that is there for this number is seen at once. Go back to step 5, take the two weakest worlds, and draw them again round what the product does there.');
  }
  const empty = rep.look === 'product' || rep.look === 'act' ? rep.metrics.hollow ?? [] : [];
  if (empty.length) console.log(`\n  look at frames ${empty.map(([a, b]) => (a === b ? a : `${a} to ${b}`)).join(', ')}: almost nothing is on them. The name may stand like that. A picture on its way to the next one may not (pause anywhere, and it is a whole picture).`);
  if (rep.stripes) console.log(`\n  plain bars and lines: three or more in ${Math.round(rep.stripes.many * 100)}% of the frames  ${stripeWords(rep.stripes) ? 'too many' : 'ok'}`);
  if (rep.stripes && stripeWords(rep.stripes)) console.log(`  fix: ${stripeWords(rep.stripes)}`);
  console.log(rep.summary.meets ? 'Nothing is broken that a number can find. That does not make it good: only somebody who looks at it can say so.' : `Below the bar on ${rep.summary.failing} of ${rep.rows.length}${rep.lively.length ? `, short of ${rep.look === 'product' ? 'a screen film' : rep.look === 'act' ? 'an act film' : rep.look === 'world' ? 'a world film' : 'a lively film'} on ${short.length} of ${rep.lively.length}` : ''}.`);
};

if (o.json) {
  const data = reports.map(({name, file, metrics, rows, energy, look, lively: pace, stripes: bars, summary: sum}) => ({name, file, metrics, rows, energy, look, lively: pace, stripes: bars, summary: sum}));
  console.log(JSON.stringify(data.length === 1 ? data[0] : data, null, 2));
} else {
  reports.forEach((rep, i) => {
    if (i) console.log('');
    printFilm(rep);
  });
}

process.exit(reports.every((rep) => rep.summary.meets) ? 0 : 1);
