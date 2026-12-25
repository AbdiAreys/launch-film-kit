// npm run demo -- [film] [--from shot] [--to shot]: the fast look. 720p, 30 fps, H.264, with the sound if there is a
// mix, to out/<film>/demo.mp4. Name a shot range to look at just the part you are working on.
import path from 'node:path';
import {ROOT, cli, die, fmtSeconds, loadTiming, mb, pickFilm, rel} from './lib.mjs';
import {changes, rests} from '../start/moves.mjs';
import {needStart} from '../start/start.mjs';
import {bundleFilm, pickComposition, renderVideo, shotRange} from './remotion.mjs';
import fs from 'node:fs';

const {values: o, positionals} = cli(
  `
npm run demo -- [film] [--from shot] [--to shot] [--scale N] [--out file]

A quick 720p30 render with sound to out/<film>/demo.mp4. --from and --to take shot names from timing.ts and render
just that stretch (both included). --scale is a share of 1920x1080 (default 2/3, which is 720p). The film name can be left out when films/ holds only one film.
Afterwards it lists the stretches in which nothing moves, in film frames.
`,
  {from: {type: 'string'}, to: {type: 'string'}, out: {type: 'string'}, scale: {type: 'string'}},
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
const out = path.resolve(o.out ?? path.join(ROOT, 'out', film, 'demo.mp4'));
const serveUrl = await bundleFilm(film);
const composition = await pickComposition(serveUrl, film);
// 720 / 1080: a scale like 0.6667 gives a height of 720.036, which the encoder refuses
const secs = await renderVideo({serveUrl, composition, out, scale: o.scale ? +o.scale : 2 / 3, crf: 23, imageFormat: 'jpeg', range});
console.log(`${rel(out)}  ${mb(fs.statSync(out).size)}  rendered in ${fmtSeconds(secs)}`);
const still = rests(changes(out), 30, {from: range?.[0] ?? 0});
if (still.length) {
  const all = still.reduce((s, r) => s + r.seconds, 0);
  console.log(`It stands still for ${all.toFixed(1)} s in all. The next thing should start before these stretches do:`);
  for (const r of still.slice(0, 6)) console.log(`  frames ${r.from} to ${r.to} (${r.seconds.toFixed(1)} s)`);
}
