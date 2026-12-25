// npm run frames -- <film>: every frame of the newest render, thirty on a sheet, and the page where you write down what you saw.
import fs from 'node:fs';
import path from 'node:path';
import {PER, changed, logProblems, readLog, sheets, writeLog} from '../frames/log.mjs';
import {ROOT, capture, cli, die, loadTiming, pickFilm, rel, renderFor, run} from './lib.mjs';
import {fingerprint} from './master-plan.mjs';
import {videoInfo} from './media.mjs';

const {values: o, positionals} = cli(
  `
npm run frames -- [film] [--file film.mp4]

Lays out every single frame of the newest render: out/<film>/frames/sheet-01.jpg and so on, 30 frames each, one second of the film, left to
right and down (5 across). Then writes films/<film>/frames.md, one row a sheet, for what you saw and what is wrong.

Look at all of them before anybody else sees the film: npm run check says which are left, and npm run master stops until none is. After a
change render again and run this again: only the rows whose frames changed are empty.

  --file    lay out another render of yours, under out/, and write no page. Any other video: npm run inspect
`,
  {file: {type: 'string'}},
);
const W = 384;
const layOut = (file, dir, fps) => {
  fs.rmSync(dir, {recursive: true, force: true});
  fs.mkdirSync(dir, {recursive: true});
  const rate = fps > 45 ? 'fps=30,' : '';
  if (run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-an', '-vf', `${rate}scale=${W}:-2,tile=5x${PER / 5}:padding=3:color=0x808080`, '-fps_mode', 'passthrough', '-q:v', '3', path.join(dir, 'sheet-%02d.jpg')]) !== 0) die('ffmpeg could not lay the frames out.');
  return fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).length;
};

if (o.file) {
  const own = rel(path.resolve(o.file)).match(/^out\/([\w-]+)\//)?.[1];
  if (!own || !fs.existsSync(path.join(ROOT, 'films', own))) die('This lays out every frame, which is for a render of yours. Look at any other video with: npm run inspect -- shots <video>');
  const info = videoInfo(o.file) ?? die(`${o.file} is not a video that can be read.`);
  const dir = path.join(ROOT, 'out', 'frames', path.basename(o.file, path.extname(o.file)).replace(/[^\w-]+/g, '-'));
  console.log(`${rel(dir)}: ${layOut(o.file, dir, info.fps)} sheets of 30 frames`);
  process.exit(0);
}

const {film} = pickFilm(positionals);
const file = renderFor(film) ?? die(`There is no render of ${film} yet. Run: npm run demo -- ${film}`);
const {TIMING} = await loadTiming(film);
const total = TIMING.grid.total;
const info = videoInfo(file) ?? die(`${rel(file)} cannot be read.`);
const shown = Math.round(info.frames / (info.fps > 45 ? 2 : 1));
if (Math.abs(shown - total) > 1) die(`${rel(file)} has ${shown} frames and the film has ${total}. Render the whole film first: npm run demo -- ${film}`);

// a render from before the last change shows a film that is gone
const newest = (dir, skip) => (fs.existsSync(dir) ? fs.readdirSync(dir, {withFileTypes: true}) : []).reduce((t, e) => (skip(e.name) ? t : Math.max(t, e.isDirectory() ? newest(path.join(dir, e.name), skip) : fs.statSync(path.join(dir, e.name)).mtimeMs)), 0);
const last = Math.max(newest(path.join(ROOT, 'films', film), (n) => ['sound', 'explore', 'direction', 'blender'].includes(n) || n.endsWith('.md')), newest(path.join(ROOT, 'src'), (n) => n === 'assets.generated.json'));
if (last > fs.statSync(file).mtimeMs) die(`${rel(file)} is older than the film. Render it again first: npm run demo -- ${film}`);

const dir = path.join(ROOT, 'out', film, 'frames');
const n = layOut(file, dir, info.fps);
const SIZE = [48, 27];
const small = capture('ffmpeg', ['-v', 'error', '-i', file, '-an', '-vf', `${info.fps > 45 ? 'fps=30,' : ''}scale=${SIZE.join(':')}:flags=area`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], {encoding: 'buffer'});
if (!small.ok) die('ffmpeg could not read the frames.');
const prints = path.join(ROOT, 'out', film, 'frames.gray');
const before = fs.existsSync(prints) ? fs.readFileSync(prints) : null;
const page = path.join(ROOT, 'films', film, 'frames.md');
const old = fs.existsSync(page) ? readLog(fs.readFileSync(page, 'utf8')) : null;
const fresh = new Set(changed(small.out, before, SIZE[0] * SIZE[1], Math.min(total, small.out.length / (SIZE[0] * SIZE[1]))));
const rows = sheets(total).map((s) => {
  const was = old?.rows.find((r) => r.sheet === s.sheet && r.from === s.from && r.to === s.to);
  return {...s, seen: '', fix: '', ...(was && !fresh.has(s.sheet) ? {seen: was.seen, fix: was.fix} : {})};
});
const print = fingerprint(ROOT, film);
fs.writeFileSync(prints, small.out);
fs.writeFileSync(page, writeLog({film, print, rows}));
const left = rows.filter((r) => !r.seen);
console.log(`${rel(dir)}: ${n} sheets, ${total} frames of ${rel(file)}`);
console.log(left.length ? `Look at sheet ${left.map((r) => r.sheet).join(', ')}, at full size, one at a time, and fill in ${rel(page)}.` : `Every row of ${rel(page)} still holds: no frame changed.`);
for (const p of logProblems({log: {print, rows}, print, total})) console.log(`  - ${p}`);
