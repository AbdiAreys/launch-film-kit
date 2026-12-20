// Packs a rendered PNG sequence for the repo and the edit:
//   out/3d/<film>/<shot>/0001.png ...  ->  public/<film>/3d/<shot>/0001.jpg (or .webp when it has transparency)
//   out/3d/<film>/<shot>.json          ->  public/<film>/3d/<shot>.json
// and draws a contact sheet next to the PNGs: out/3d/<film>/<shot>-sheet.jpg
//
//   node tools/blender/pack.mjs my-film object       one shot
//   node tools/blender/pack.mjs my-film all            every shot that has been rendered
//   node tools/blender/pack.mjs my-film object 2      with a JPEG quality: 2 is best, 3 is the default, 5 is small
//
// Needs ffmpeg on the PATH (or its path in FFMPEG). LF_OUT is read the same way as in common.py.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const [film, which, quality = '3'] = process.argv.slice(2);
if (!film || !which) {
  console.error('usage: node tools/blender/pack.mjs <film> <shot | all> [jpeg quality, 2 to 5]');
  process.exit(1);
}
const SRC = process.env.LF_OUT || path.join(ROOT, 'out', '3d', film);
const DST = path.join(ROOT, 'public', film, '3d');
const run = (...args) => execFileSync(FFMPEG, ['-v', 'error', '-y', ...args], {stdio: ['ignore', 'inherit', 'inherit']});
const framesIn = (dir) => fs.readdirSync(dir).filter((f) => /^\d{4}\.png$/.test(f)).sort();

/** PNG colour type 6 is RGBA: the only kind the harness writes for a transparent shot. */
const hasAlpha = (png) => fs.readFileSync(png).readUInt8(25) === 6;

const pack = (shot) => {
  const from = path.join(SRC, shot);
  const frames = framesIn(from);
  frames.forEach((f, i) => {
    if (parseInt(f, 10) !== i + 1) throw new Error(`${shot}: frame ${i + 1} is missing, the render is not finished`);
  });
  const alpha = hasAlpha(path.join(from, frames[0]));
  const to = path.join(DST, shot);
  fs.rmSync(to, {recursive: true, force: true});
  fs.mkdirSync(to, {recursive: true});
  const input = ['-framerate', '30', '-start_number', '1', '-i', path.join(from, '%04d.png')];
  if (alpha) {
    // one file at a time: ffmpeg would otherwise write a single animated WebP
    for (const f of frames) {
      run('-i', path.join(from, f), '-c:v', 'libwebp', '-quality', '92', '-compression_level', '6', '-pix_fmt', 'yuva420p', '-frames:v', '1', '-update', '1', path.join(to, f.replace('.png', '.webp')));
    }
  } else {
    run(...input, '-q:v', quality, '-pix_fmt', 'yuvj420p', '-start_number', '1', path.join(to, '%04d.jpg'));
  }
  const side = path.join(SRC, `${shot}.json`);
  if (fs.existsSync(side)) fs.copyFileSync(side, path.join(DST, `${shot}.json`));

  const n = Math.min(24, frames.length);
  const every = frames.length / n;
  const pick = Array.from({length: n}, (_, i) => `eq(n\\,${Math.floor(i * every)})`).join('+');
  const cols = n > 12 ? 6 : n > 6 ? 4 : 3;
  const ground = alpha ? ',split[a][b];[a]drawbox=c=0xDFE2DB:t=fill:replace=1[c];[c][b]overlay' : ''; // something light behind a cut-out
  run(...input, '-filter_complex', `[0]select='${pick}',scale=640:-2${ground},tile=${cols}x${Math.ceil(n / cols)}`, '-frames:v', '1', '-update', '1', '-q:v', '3', path.join(SRC, `${shot}-sheet.jpg`));
  const bytes = fs.readdirSync(to).reduce((sum, f) => sum + fs.statSync(path.join(to, f)).size, 0);
  console.log(`${shot}: ${frames.length} ${alpha ? 'webp' : 'jpg'} frames, ${(bytes / 1e6).toFixed(1)} MB${fs.existsSync(side) ? ', with json' : ''}`);
  return bytes;
};

const isShot = (d) => d.isDirectory() && d.name !== 'stills' && !d.name.endsWith('-4k60') && framesIn(path.join(SRC, d.name)).length > 0;
const shots = which === 'all' ? fs.readdirSync(SRC, {withFileTypes: true}).filter(isShot).map((d) => d.name) : [which];
const total = shots.reduce((sum, s) => sum + pack(s), 0);
if (shots.length > 1) console.log(`total ${(total / 1e6).toFixed(1)} MB`);
