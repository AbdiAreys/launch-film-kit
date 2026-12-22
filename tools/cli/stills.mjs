// npm run stills -- <film> <frames...>: single frames as JPEGs, and with --sheet a contact sheet of them, in order. The
// quickest way to look at what you just changed.
import fs from 'node:fs';
import path from 'node:path';
import {CHROMIUM, FRAME_TIMEOUT, ROOT, cli, die, loadTiming, needDeps, pickFilm} from './lib.mjs';
import {contactSheet} from './media.mjs';
import {bundleFilm, filmOf, pickComposition} from './remotion.mjs';

const {values: o, positionals} = cli(
  `
npm run stills -- <film> [frames...] [--scale 1] [--out dir] [--sheet cols] [--png] [--no-words]

Renders single frames to out/<film>/stills/<frame>.jpg. Frames can be given as:
  0,90,300        film frames
  title:8,20      frames counted from the start of a shot in timing.ts
  every:15        one frame in fifteen, over the whole film (with no frames named: every:18)
Several can follow each other: npm run stills -- my-film title:0,20 end:10 --sheet 3

  --sheet N   also tile them N across in <out>/sheet.jpg, in the order given
  --scale N   a share of 1920x1080 (default 1)
  --out DIR   another folder
  --png       PNG instead of JPEG
  --no-words  hide every word drawn as type, to see whether the pictures say anything on their own
Any composition id works in place of the film, such as <film>-60 (film frames only).
`,
  {scale: {type: 'string', default: '1'}, out: {type: 'string'}, sheet: {type: 'string'}, png: {type: 'boolean', default: false}, 'no-words': {type: 'boolean', default: false}},
);
needDeps();
const id = positionals[0] ?? pickFilm([]).film;
const which = positionals.length > 1 ? positionals.slice(1) : ['every:18'];
const cols = o.sheet === undefined ? 0 : Number(o.sheet);
if (o.sheet !== undefined && !(Number.isInteger(cols) && cols > 0)) die('--sheet takes the number of pictures across, for example --sheet 4.');
if (!(+o.scale > 0)) die('--scale must be a number above 0.');
const shots = fs.existsSync(path.join(ROOT, 'films', id, 'timing.ts')) ? (await loadTiming(id)).TIMING.shots : {};

const {openBrowser, renderStill} = await import('@remotion/renderer');
const serveUrl = await bundleFilm(filmOf(id));
const inputProps = o['no-words'] ? {wordless: true} : {};
const browser = await openBrowser('chrome', {chromiumOptions: CHROMIUM});
const composition = await pickComposition(serveUrl, id, browser, inputProps).catch((e) => die(e.message));
const last = composition.durationInFrames - 1;
const frames = which.flatMap((w) => {
  const [head, rest] = w.split(':');
  if (head === 'every') {
    if (!(Number.isInteger(+rest) && +rest > 0)) die(`"${w}" needs a number of frames, for example every:15.`);
    return Array.from({length: Math.ceil(composition.durationInFrames / +rest)}, (_, i) => i * +rest);
  }
  if (rest !== undefined && !shots[head]) die(`There is no shot "${head}" in ${id}. The shots are: ${Object.keys(shots).join(', ') || 'none'}.`);
  return (rest ?? head).split(',').map((n) => {
    const frame = (rest === undefined ? 0 : shots[head].from) + Number(n);
    if (n === '' || !Number.isInteger(frame) || frame < 0 || frame > last) die(`"${w}" does not name a frame of ${id}. Its frames are 0 to ${last}.`);
    return frame;
  });
});
const dir = path.resolve(o.out ?? path.join(ROOT, 'out', id, 'stills'));
fs.mkdirSync(dir, {recursive: true});
const [imageFormat, ext] = o.png ? ['png', 'png'] : ['jpeg', 'jpg'];
const files = frames.map((f) => path.join(dir, `${String(f).padStart(5, '0')}.${ext}`));
const queue = frames.map((f, i) => [f, files[i]]);
await Promise.all(
  Array.from({length: 4}, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      await renderStill({serveUrl, composition, inputProps, frame: job[0], output: job[1], imageFormat, jpegQuality: o.png ? undefined : 92, scale: +o.scale, puppeteerInstance: browser, timeoutInMilliseconds: FRAME_TIMEOUT});
    }
  }),
);
await browser.close({silent: true});
console.log(`${files.length} stills in ${path.relative(process.cwd(), dir) || dir}`);
if (cols) {
  const sheet = path.join(dir, 'sheet.jpg');
  const problem = contactSheet(files, sheet, cols);
  // the pictures carry no numbers, so the frames are printed in the order they were tiled
  if (problem) die(`No sheet: ${problem}`);
  console.log(`sheet: ${path.relative(process.cwd(), sheet)} (${cols} across: ${frames.join(', ')})`);
}
