// node tools/cli/stills.mjs <film> <frames...> [--scale 1] [--out dir] [--sheet cols]
// Renders single frames as JPEGs, and with --sheet a contact sheet of them, in order. The quickest way to look at what
// you just changed. Frames can be film frames (0,90,300), every:18, or a shot's own frames: ask:8,20,108 sign:0,36
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {CHROMIUM, FRAME_TIMEOUT} from './lib.mjs';
import {bundleFilm} from './remotion.mjs';
import {ROOT} from './scan.mjs';

const {values: o, positionals: p} = parseArgs({
  allowPositionals: true,
  options: {scale: {type: 'string', default: '1'}, out: {type: 'string'}, sheet: {type: 'string'}, png: {type: 'boolean', default: false}},
});
const [id = 'hourfold', ...which] = p;
if (!which.length) which.push('every:18');
const serveUrl = await bundleFilm();
const browser = await openBrowser('chrome', {chromiumOptions: CHROMIUM});
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
const timingFile = path.join(ROOT, 'films', id, 'timing.ts');
const shots = fs.existsSync(timingFile) ? (await import(pathToFileURL(timingFile).href)).TIMING.shots : {};
const frames = which.flatMap((w) => {
  const [head, rest] = w.split(':');
  if (head === 'every') return Array.from({length: Math.ceil(composition.durationInFrames / +rest)}, (_, i) => i * +rest);
  if (rest === undefined) return head.split(',').map(Number);
  if (!shots[head]) throw new Error(`No shot "${head}" in ${id}. Shots: ${Object.keys(shots).join(', ')}`);
  return rest.split(',').map((n) => shots[head].from + Number(n));
});
const dir = path.resolve(o.out ?? path.join(ROOT, 'out', id, 'stills'));
fs.mkdirSync(dir, {recursive: true});
const ext = o.png ? 'png' : 'jpeg';
const files = frames.map((f) => path.join(dir, `${String(f).padStart(5, '0')}.${o.png ? 'png' : 'jpg'}`));
const queue = frames.map((f, i) => [f, files[i]]);
await Promise.all(
  Array.from({length: 4}, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      await renderStill({serveUrl, composition, frame: job[0], output: job[1], imageFormat: ext, jpegQuality: ext === 'jpeg' ? 92 : undefined, scale: +o.scale, puppeteerInstance: browser, timeoutInMilliseconds: FRAME_TIMEOUT});
    }
  }),
);
await browser.close({silent: true});
console.log(`${files.length} stills in ${path.relative(process.cwd(), dir) || dir}`);
if (o.sheet) {
  const cols = +o.sheet;
  const rows = Math.ceil(files.length / cols);
  const sheet = path.join(dir, 'sheet.jpg');
  // ffmpeg's own drawtext needs a font file on some machines, so the frame numbers go in the order printed here
  const listFile = path.join(dir, 'sheet.txt');
  fs.writeFileSync(listFile, files.map((f) => `file '${f.replaceAll('\\', '/')}'\nduration 1\n`).join(''));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-vf', `scale=${Math.floor(1920 / cols)}:-2,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', '-q:v', '3', sheet], {stdio: 'inherit'});
  if (r.status === 0) console.log(`sheet: ${path.relative(process.cwd(), sheet)} (${cols} across: ${frames.join(', ')})`);
}
