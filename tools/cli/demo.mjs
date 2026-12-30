// npm run demo -- [film] [--from shot] [--to shot] [--60]: the fast look. 720p, 30 fps, H.264, with the sound if there is a
// mix, to out/<film>/demo.mp4. With --60 it is drawn at 60 fps, to out/<film>/demo-60.mp4. Name a shot range to look at just the part you are working on.
import path from 'node:path';
import {ROOT, cli, die, fmtSeconds, loadTiming, mb, pickFilm, rel} from './lib.mjs';
import {bundleFilm, pickComposition, renderVideo, shotRange} from './remotion.mjs';
import {FPS} from '../../src/engine/grid.ts';
import {needProof, standingLine} from '../qa/gate.mjs';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {scan} from './scan.mjs';

const {values: o, positionals} = cli(
  `
npm run demo -- [film] [--from shot] [--to shot] [--60] [--scale N] [--out file]

A quick 720p30 render with sound to out/<film>/demo.mp4. That one is for you and for the tools, which count in it. --60 draws every half frame as well, to
out/<film>/demo-60.mp4: send that one, because at 30 a quick move goes in steps twice as large and a person sees them. --from and --to take shot names from timing.ts and render
just that stretch (both included). Nothing longer than 14 seconds is drawn before a proof of the film was found good (docs/pictures/taste.md). --scale is a share of 1920x1080 (default 2/3, which is 720p). The film name can be left out when films/ holds only one film.
`,
  {from: {type: 'string'}, to: {type: 'string'}, out: {type: 'string'}, scale: {type: 'string'}, 60: {type: 'boolean'}},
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
const out = path.resolve(o.out ?? path.join(ROOT, 'out', film, o[60] ? 'demo-60.mp4' : 'demo.mp4'));
const serveUrl = await bundleFilm(film);
const composition = await pickComposition(serveUrl, o[60] ? `${film}-60` : film);
if (o[60] && range) range = [range[0] * 2, range[1] * 2 + 1];
// 720 / 1080: a scale like 0.6667 gives a height of 720.036, which the encoder refuses
const secs = await renderVideo({serveUrl, composition, out, scale: o.scale ? +o.scale : 2 / 3, crf: 23, imageFormat: 'jpeg', range});
// at 60 the film stands still on every half frame, and a film that stands still plays no sound: the mix is laid under it here
const mix = o[60] ? scan()[film]?.mix : null;
if (mix) {
  const silent = out.replace(/\.mp4$/, '-silent.mp4');
  fs.renameSync(out, silent);
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', silent, '-ss', String(range ? range[0] / 60 : 0), '-i', path.join(ROOT, 'public', mix), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out]);
  fs.rmSync(silent);
}
console.log(`${rel(out)}  ${mb(fs.statSync(out).size)}  rendered in ${fmtSeconds(secs)}`);
if (!range) console.log(standingLine(film));
