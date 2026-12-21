// npm run sketch -- <film> [--scale 0.5] [--only D4,D7] [--force]: checks the direction material and devices, strikes
// the obvious and used ideas, renders one still per device sketch component to out/<film>/sketch/<id>.jpg and builds
// the 4-across contact.jpg and contact.html a person picks from.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {openBrowser, getCompositions, renderStill, selectComposition} from '@remotion/renderer';
import {CHROMIUM, FRAME_TIMEOUT, ROOT, cli, die, rel} from './lib.mjs';
import {bundleFilm} from './remotion.mjs';
import {deviceFindings, materialFindings, parseDevices, parseLog, parseMaterial, strikes} from '../direct/direction.mjs';
import {contactHtml} from '../direct/sheet.mjs';

const {values: o, positionals: p} = cli(
  `
npm run sketch -- <film> [--scale 0.5] [--only D4,D7] [--force]

Checks films/<film>/direction/material.md and devices.md, strikes the first three ideas, any device that matches
average.md and any device used before in memory/devices.log, then renders one still per device whose sketch component
is registered (the still: field, default the device id) to out/<film>/sketch/<id>.jpg. Builds the 4-across contact
sheet out/<film>/sketch/contact.jpg and the page contact.html for a person to pick from.

Exit 1 on material or device errors unless --force. --scale sets the still scale (default 1). --only renders just
the named comma-separated device ids.
`,
  {scale: {type: 'string', default: '1'}, only: {type: 'string'}, force: {type: 'boolean', default: false}},
);

const film = p[0];
if (!film) die('Name the film: npm run sketch -- <film>');
const scale = Number(o.scale);
if (!Number.isFinite(scale) || scale <= 0) die(`--scale "${o.scale}" is not a positive number.`);

const filmDir = path.join(ROOT, 'films', film, 'direction');
if (!fs.existsSync(filmDir) || !fs.statSync(filmDir).isDirectory()) die(`films/${film}/direction/ is missing. Run: npm run direct -- ${film} --init`);
const readRequired = (name) => {
  const file = path.join(filmDir, name);
  if (!fs.existsSync(file)) die(`films/${film}/direction/${name} is missing.`);
  return fs.readFileSync(file, 'utf8');
};
const readOptional = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');

const readText = readRequired('read.md');
const materialText = readRequired('material.md');
const devicesText = readRequired('devices.md');
const averageText = readOptional(path.join(filmDir, 'average.md'));
const logText = readOptional(path.join(ROOT, 'memory', 'devices.log'));
const nameMatch = readText.match(/^\s*-\s*name:\s*(.+?)\s*$/m);
const brand = nameMatch ? nameMatch[1].replace(/^(["'])([\s\S]*)\1$/, '$2').trim() || film : film;

const material = parseMaterial(materialText);
const devices = parseDevices(devicesText);
const found = [...materialFindings(material), ...deviceFindings(devices, material, {brand})];
const rank = {error: 0, warn: 1};
found.sort((a, b) => (rank[a.level] ?? 2) - (rank[b.level] ?? 2));
for (const f of found) console.log(`${f.level === 'error' ? 'ERROR' : 'warn '}  ${f.rule}: ${f.msg}`);
const errorCount = found.filter((f) => f.level === 'error').length;
if (errorCount && !o.force) {
  console.log(`${film}: ${errorCount} error${errorCount === 1 ? '' : 's'} in material.md or devices.md. Fix them, or pass --force to sketch anyway.`);
  process.exit(1);
}

const struck = strikes(devices, averageText, logText, {firstThree: true, share: 0.5});
const reasonOf = (id) => (struck instanceof Map ? struck.get(id) : struck?.[id]) ?? '';

const only = o.only ? o.only.split(',').map((s) => s.trim()).filter(Boolean) : null;
if (only) {
  const missing = only.filter((id) => !devices.some((d) => d.id === id));
  if (missing.length) die(`--only names ${missing.join(', ')}, which ${missing.length === 1 ? 'is' : 'are'} not in devices.md. The devices are: ${devices.map((d) => d.id).join(', ') || '(none)'}.`);
}

const outDir = path.join(ROOT, 'out', film, 'sketch');
fs.mkdirSync(outDir, {recursive: true});
const safeId = (s) => String(s).replace(/[^A-Za-z0-9-]/g, '-');
const prefix = `${safeId(film)}-sketch-`;
const compIdOf = (d) => `${prefix}${safeId(d.still)}`;

const serveUrl = await bundleFilm();
const browser = await openBrowser('chrome', {chromiumOptions: CHROMIUM});
let registeredIds = [];
try {
  const all = await getCompositions({serveUrl, puppeteerInstance: browser});
  const comps = new Map(all.filter((c) => c.id.startsWith(prefix)).map((c) => [c.id, c]));
  registeredIds = [...comps.keys()].map((id) => id.slice(prefix.length));
  const deviceStillIds = new Set(devices.map((d) => safeId(d.still)));
  const unregistered = devices.filter((d) => !comps.has(compIdOf(d)) && !reasonOf(d.id));
  const strays = registeredIds.filter((id) => !deviceStillIds.has(id));
  for (const d of unregistered) console.log(`no registered still for ${d.id} (expected composition ${compIdOf(d)})`);
  for (const id of strays) console.log(`still with no device in devices.md: ${id}`);

  const wanted = devices.filter((d) => comps.has(compIdOf(d)) && (!only || only.includes(d.id)));
  const queue = wanted.map((d) => {
    const reason = reasonOf(d.id);
    return {
      id: d.id,
      compositionId: compIdOf(d),
      output: path.join(outDir, `${d.id}.jpg`),
      props: {label: `${d.id}  ${d.device}`, struck: reason},
    };
  });
  let done = 0;
  await Promise.all(
    Array.from({length: 4}, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        const composition = await selectComposition({
          serveUrl,
          id: job.compositionId,
          inputProps: job.props,
          puppeteerInstance: browser,
        });
        await renderStill({
          serveUrl,
          composition,
          frame: 0,
          output: job.output,
          inputProps: job.props,
          imageFormat: 'jpeg',
          jpegQuality: 90,
          scale,
          overwrite: true,
          puppeteerInstance: browser,
          timeoutInMilliseconds: FRAME_TIMEOUT,
        });
        done++;
      }
    }),
  );
  console.log(`${done} sketch still${done === 1 ? '' : 's'} rendered to ${rel(outDir)}`);
} finally {
  await browser.close({silent: true});
}

const files = {};
const sheetFiles = [];
for (const d of devices) {
  const file = path.join(outDir, `${d.id}.jpg`);
  if (fs.existsSync(file)) {
    files[d.id] = `${d.id}.jpg`;
    sheetFiles.push(file);
  }
}

const html = contactHtml({film, devices, strikes: struck, files});
const htmlFile = path.join(outDir, 'contact.html');
fs.writeFileSync(htmlFile, html);

if (sheetFiles.length) {
  const cols = 4;
  const rows = Math.ceil(sheetFiles.length / cols);
  const contact = path.join(outDir, 'contact.jpg');
  const listFile = path.join(outDir, 'contact.txt');
  fs.writeFileSync(listFile, sheetFiles.map((f) => `file '${f.replaceAll('\\', '/')}'\nduration 1\n`).join(''));
  const r = spawnSync(
    'ffmpeg',
    ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-vf', `scale=${Math.floor(1920 / cols)}:-2,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', '-q:v', '3', contact],
    {stdio: 'inherit', windowsHide: true},
  );
  if (r.error?.code === 'ENOENT') console.log('ffmpeg is not installed, so contact.jpg was not built. Install ffmpeg, then run npm run doctor.');
  else if (r.status !== 0) console.log('ffmpeg could not build contact.jpg.');
  else {
    console.log(`contact: ${rel(contact)}`);
    fs.rmSync(listFile, {force: true});
  }
} else {
  console.log('No sketch stills exist yet, so contact.jpg was not built.');
}

const alive = devices.filter((d) => !reasonOf(d.id)).map((d) => d.id);
const struckCount = devices.length - alive.length;
console.log(`${film}: ${devices.length} device${devices.length === 1 ? '' : 's'}, ${struckCount} struck, alive: ${alive.join(', ') || '(none)'}`);
for (const d of devices) {
  const reason = reasonOf(d.id);
  if (reason) console.log(`  ${d.id}: struck: ${reason}`);
}
console.log(`Next: open ${rel(htmlFile)}, then npm run pick -- ${film} ${alive.join(',') || '<ids>'}`);
