// npm run render -- [film]: the review render. 1080p, 30 fps, good quality, BT.709, with the sound if there is a mix.
// For the 4K60 delivery master use npm run master.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, cli, die, fmtSeconds, loadTiming, mb, pickFilm, rel} from './lib.mjs';
import {bundleFilm, pickComposition, renderVideo, shotRange} from './remotion.mjs';
import {FPS} from '../../src/engine/grid.ts';
import {needProof, standingLine} from '../qa/gate.mjs';

const {values: o, positionals} = cli(
  `
npm run render -- [film] [--from shot] [--to shot] [--scale N] [--out file]

1080p30 at good quality to out/<film>/<film>-1080p.mp4. --from and --to take shot names from timing.ts and render just
that stretch (both included). Nothing longer than 14 seconds is drawn before a proof of the film was found good (docs/pictures/taste.md). --scale is a share of 1920x1080 (default 1). The film name can be left out when films/
holds only one film.
`,
  {from: {type: 'string'}, to: {type: 'string'}, out: {type: 'string'}, scale: {type: 'string'}},
);
const {film} = pickFilm(positionals);
const {TIMING} = await loadTiming(film);
let range;
try {
  range = shotRange(TIMING, o.from, o.to);
} catch (e) {
  die(e.message);
}
needProof(film, (range ? range[1] - range[0] + 1 : TIMING.grid.total) / FPS);
const out = path.resolve(o.out ?? path.join(ROOT, 'out', film, `${film}-1080p.mp4`));
const serveUrl = await bundleFilm(film);
const composition = await pickComposition(serveUrl, film);
const secs = await renderVideo({serveUrl, composition, out, scale: o.scale ? +o.scale : 1, crf: 14, imageFormat: 'png', range});
console.log(`${rel(out)}  ${mb(fs.statSync(out).size)}  rendered in ${fmtSeconds(secs)}`);
if (!range) console.log(standingLine(film));
