// npm run stills -- <film> <frames...>: single frames as JPEGs, and with --sheet a contact sheet of them, in order. The
// quickest way to look at what you just changed.
import fs from 'node:fs';
import path from 'node:path';
import {FRAME_TIMEOUT, ROOT, browserOptions, cli, die, loadTiming, needDeps, pickFilm} from './lib.mjs';
import {IDEAS, ideaFindings, lookOf} from './check-rules.mjs';
import {besideMoons, contactSheet} from './media.mjs';
import {bundleFilm, filmOf, pickComposition} from './remotion.mjs';
import {SHIPPED} from '../qa/gate.mjs';

/** As many frames as one scene takes. */
const FEW = 4;
const {values: o, positionals} = cli(
  `
npm run stills -- <film> [frames...] [--scale 1] [--out dir] [--sheet cols] [--png] [--no-words]
npm run stills -- <film> --ideas

Renders single frames to out/<film>/stills/<frame>.jpg. Frames can be given as:
  0,90,300        film frames
  title:8,20      frames counted from the start of a shot in timing.ts
  every:15        one frame in fifteen, over the whole film (with no frames named: every:18)
Several can follow each other: npm run stills -- my-film title:0,20 end:10 --sheet 3

  --sheet N   also tile them N across in <out>/sheet.jpg, in the order given. For a world film, beside.jpg too: your frames, and as many of Moons under them
  --ideas     the pictures in films/<film>/ideas.tsx instead of frames, to out/<film>/ideas/, with both sheets
  --scale N   a share of 1920x1080 (default 1)
  --out DIR   another folder
  --png       PNG instead of JPEG
  --no-words  hide every word drawn as type, to see whether the pictures say anything on their own
Any composition id works in place of the film, such as <film>-60 (film frames only).

A world film is drawn in an order: three ideas, one of them finished in one scene, then the rest. Until brief.md says who chose the idea and who saw that
scene, no more than ${FEW} frames are drawn at once (make-launch-film, steps 1 and 5).
`,
  {scale: {type: 'string', default: '1'}, out: {type: 'string'}, sheet: {type: 'string'}, png: {type: 'boolean', default: false}, 'no-words': {type: 'boolean', default: false}, ideas: {type: 'boolean', default: false}},
);
needDeps();
const id = positionals[0] ?? pickFilm([]).film;
const which = positionals.length > 1 ? positionals.slice(1) : ['every:18'];
const cols = o.sheet === undefined ? (o.ideas ? 3 : 0) : Number(o.sheet);
if (o.sheet !== undefined && !(Number.isInteger(cols) && cols > 0)) die('--sheet takes the number of pictures across, for example --sheet 4.');
if (!(+o.scale > 0)) die('--scale must be a number above 0.');
const shots = fs.existsSync(path.join(ROOT, 'films', id, 'timing.ts')) ? (await loadTiming(id)).TIMING.shots : {};

const briefFile = path.join(ROOT, 'films', filmOf(id) ?? id, 'brief.md');
const brief = fs.existsSync(briefFile) ? fs.readFileSync(briefFile, 'utf8') : '';
const world = lookOf(brief) === 'world';

const {getCompositions, openBrowser, renderStill} = await import('@remotion/renderer');
const serveUrl = await bundleFilm(filmOf(id));
const inputProps = o['no-words'] ? {wordless: true} : {};
const browser = await openBrowser('chrome', browserOptions());
const drawn = o.ideas ? (await getCompositions(serveUrl, {inputProps, puppeteerInstance: browser, ...browserOptions()})).filter((c) => c.id.startsWith(`${id}-still-idea-`)) : [];
if (o.ideas && drawn.length < IDEAS) die(`films/${id}/ideas.tsx has ${drawn.length} of ${IDEAS} ideas. Draw each as one whole frame, as good as you can make it, and put it into IDEAS there.`);
const composition = o.ideas ? null : await pickComposition(serveUrl, id, browser, inputProps).catch((e) => die(e.message));
const last = o.ideas ? 0 : composition.durationInFrames - 1;
const frames = o.ideas ? drawn.map((c) => c.id.split('-still-idea-')[1]) : which.flatMap((w) => {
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
const waits = world && !o.ideas && frames.length > FEW && !SHIPPED.includes(filmOf(id)) && !id.startsWith('zz-') ? ideaFindings(brief) : [];
if (waits.length) die(`These would be ${frames.length} frames of ${id}, and the first scene is not settled yet. A weak idea does not get better in seven worlds:\n${waits.map((x) => `  ${x.msg}`).join('\n')}\n\nUp to ${FEW} frames at once are drawn at any time.`);
const dir = path.resolve(o.out ?? path.join(ROOT, 'out', id, o.ideas ? 'ideas' : 'stills'));
fs.mkdirSync(dir, {recursive: true});
const [imageFormat, ext] = o.png ? ['png', 'png'] : ['jpeg', 'jpg'];
const files = frames.map((f) => path.join(dir, `${o.ideas ? f : String(f).padStart(5, '0')}.${ext}`));
const queue = frames.map((f, i) => [f, files[i], drawn[i] ?? composition]);
await Promise.all(
  Array.from({length: 4}, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      await renderStill({serveUrl, composition: job[2], inputProps, frame: o.ideas ? 0 : job[0], output: job[1], imageFormat, jpegQuality: o.png ? undefined : 92, scale: +o.scale, puppeteerInstance: browser, timeoutInMilliseconds: FRAME_TIMEOUT});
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
  const beside = path.join(dir, 'beside.jpg');
  if (world && filmOf(id) !== 'moons' && besideMoons(sheet, Math.min(12, files.length), cols, path.join(ROOT, 'docs', 'media', 'moons-720p.mp4'), beside)) console.log(`beside: ${path.relative(process.cwd(), beside)}. Open this one: yours are above the white line, Moons is below it. Which would the person hang up?`);
}
