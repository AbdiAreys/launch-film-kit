// npm run pick -- <film> D4[,D9] [--reject D1,D2] [--note "<why>"]: resolves a person's pick against devices.md and
// the strikes, appends the record to the film's prefs.jsonl and memory/prefs.jsonl, and logs each picked device in
// memory/devices.log so later films cannot repeat it.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, rel} from './lib.mjs';
import {parseDevices, parseLog, strikes} from '../direct/direction.mjs';
import {logLine, pickRecord, resolvePick} from '../direct/sheet.mjs';

const {values: o, positionals: p} = cli(
  `
npm run pick -- <film> D4[,D9] [--reject D1,D2] [--note "<why>"]

Picks one or more alive devices for <film> from the contact sheet. Checks the pick against devices.md and against the
strikes (first three ideas, matches to average.md, devices used before in memory/devices.log); on any error it prints
them and exits 1.

Appends one JSON record to films/<film>/direction/prefs.jsonl and memory/prefs.jsonl, and one line per picked device
to memory/devices.log. --reject names devices turned down; by default every other alive device is recorded rejected.
--note adds the person's reason to the record.

Next: write films/<film>/direction/score.md with the invariant the picked device keeps fixed.
`,
  {reject: {type: 'string'}, note: {type: 'string'}},
);

const film = p[0];
if (!film) die('Name the film and the device to pick: npm run pick -- <film> D4[,D9]');
const pickedArg = p.slice(1).join(',');
const picked = pickedArg.split(',').map((s) => s.trim()).filter(Boolean);
if (!picked.length) die('Name the device to pick: npm run pick -- <film> D4[,D9]');

const filmDir = path.join(ROOT, 'films', film, 'direction');
if (!fs.existsSync(filmDir) || !fs.statSync(filmDir).isDirectory()) die(`films/${film}/direction/ is missing. Run: npm run direct -- ${film} --init`);
const devicesFile = path.join(filmDir, 'devices.md');
if (!fs.existsSync(devicesFile)) die(`films/${film}/direction/devices.md is missing.`);
const devices = parseDevices(fs.readFileSync(devicesFile, 'utf8'));
const averageText = fs.existsSync(path.join(filmDir, 'average.md')) ? fs.readFileSync(path.join(filmDir, 'average.md'), 'utf8') : '';
const logFile = path.join(ROOT, 'memory', 'devices.log');
const logText = fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8') : '';
const struck = strikes(devices, averageText, logText, {firstThree: true, share: 0.5});

const rejected = o.reject === undefined ? undefined : o.reject.split(',').map((s) => s.trim()).filter(Boolean);
const resolved = resolvePick(devices, struck, picked, rejected);
if (resolved.errors.length) {
  for (const e of resolved.errors) console.error(e);
  process.exit(1);
}

const byId = new Map(devices.map((d) => [d.id, d.device]));
const deviceMap = Object.fromEntries(resolved.picked.map((id) => [id, byId.get(id) ?? '']));
const at = new Date().toISOString();
let record = pickRecord({film, picked: resolved.picked, rejected: resolved.rejected, devices: deviceMap, at});
if (o.note !== undefined) record = JSON.stringify({...JSON.parse(record), note: o.note});

const appendLine = (file, line) => {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  let prefix = '';
  if (fs.existsSync(file)) {
    const text = fs.readFileSync(file, 'utf8');
    if (text.length && !text.endsWith('\n')) prefix = '\n';
  }
  fs.appendFileSync(file, `${prefix}${line}\n`);
};

const filmPrefs = path.join(filmDir, 'prefs.jsonl');
const memoryPrefs = path.join(ROOT, 'memory', 'prefs.jsonl');
appendLine(filmPrefs, record);
appendLine(memoryPrefs, record);

const date = at.slice(0, 10);
fs.mkdirSync(path.dirname(logFile), {recursive: true});
for (const id of resolved.picked) {
  appendLine(logFile, logLine({film, device: byId.get(id) ?? '', date}));
}

console.log(`Picked ${resolved.picked.join(', ')} for ${film}${o.note ? ` (note: ${o.note})` : ''}.`);
console.log(`Rejected: ${resolved.rejected.join(', ') || '(none)'}`);
console.log(`wrote ${rel(filmPrefs)}`);
console.log(`wrote ${rel(memoryPrefs)}`);
console.log(`wrote ${rel(logFile)} (${resolved.picked.length} line${resolved.picked.length === 1 ? '' : 's'})`);
console.log(`Next: write films/${film}/direction/score.md with the invariant ${resolved.picked.join(', ')} keeps fixed.`);
