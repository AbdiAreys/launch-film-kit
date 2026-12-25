// npm run render -- [film]: the review render. 1080p, 30 fps, good quality, BT.709, with the sound if there is a mix.
// For the 4K60 delivery master use npm run master.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, fmtSeconds, loadTiming, mb, pickFilm, rel} from './lib.mjs';
import {needStart} from '../start/start.mjs';
import {bundleFilm, pickComposition, renderVideo, shotRange} from './remotion.mjs';

const {values: o, positionals} = cli(
  `
npm run render -- [film] [--from shot] [--to shot] [--scale N] [--light] [--out file] [--concurrency N]

1080p30 at good quality to out/<film>/<film>-1080p.mp4. --from and --to take shot names from timing.ts and render just
that stretch (both included). --scale is a share of 1920x1080 (default 1).
--light is for a small computer or a quick send: 1280x720, two pages at once, and a quarter of the motion blur samples, to
out/<film>/<film>-720p.mp4. It is the same film.
--concurrency is how many browser pages draw at once: 2 to 4 for a drawn world with a lot of canvas. The film name can be left out when films/
holds only one film.
`,
  {from: {type: 'string'}, to: {type: 'string'}, out: {type: 'string'}, scale: {type: 'string'}, concurrency: {type: 'string'}, light: {type: 'boolean'}},
);
const {film} = pickFilm(positionals);
needStart(film);
const {TIMING} = await loadTiming(film);
let range;
try {
  range = shotRange(TIMING, o.from, o.to);
} catch (e) {
  die(e.message);
}
const out = path.resolve(o.out ?? path.join(ROOT, 'out', film, `${film}-${o.light ? '720p' : '1080p'}.mp4`));
const serveUrl = await bundleFilm(film, undefined, {light: o.light});
const composition = await pickComposition(serveUrl, film);
const secs = await renderVideo({serveUrl, composition, out, scale: o.scale ? +o.scale : o.light ? 2 / 3 : 1, crf: o.light ? 18 : 14, imageFormat: o.light ? 'jpeg' : 'png', range, concurrency: o.concurrency ? +o.concurrency : o.light ? 2 : null});
console.log(`${rel(out)}  ${mb(fs.statSync(out).size)}  rendered in ${fmtSeconds(secs)}`);
