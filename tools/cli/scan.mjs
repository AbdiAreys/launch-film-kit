// Looks at public/<film>/ and writes src/engine/assets.generated.json: which Blender sequences exist and how many
// frames they have, their JSON side files, the photos, and the mix. The films read that file and draw a labelled
// placeholder for anything missing, so a film always renders, even on its first day. Every npm script runs this first.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ROOT, cli, readJson} from './lib.mjs';

const PUB = path.join(ROOT, 'public');
const OUT = path.join(ROOT, 'src', 'engine', 'assets.generated.json');

const url = (p) => path.relative(PUB, p).split(path.sep).join('/');
const list = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, {withFileTypes: true}) : []);

/** Width and height from the header of a PNG, JPEG or WebP. */
export const imageSize = (file) => {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 1, 4) === 'PNG') return {width: b.readUInt32BE(16), height: b.readUInt32BE(20)};
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') return {width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3)};
    if (kind === 'VP8L') {
      const n = b.readUInt32LE(21);
      return {width: (n & 0x3fff) + 1, height: ((n >> 14) & 0x3fff) + 1};
    }
    return {width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff};
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9; ) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return {width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5)};
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return {width: null, height: null};
};

const scanFilm = (id) => {
  const dir = path.join(PUB, id);
  const sequences = {};
  const side = {};
  for (const e of list(path.join(dir, '3d'))) {
    const p = path.join(dir, '3d', e.name);
    if (e.isFile() && e.name.endsWith('.json')) side[e.name.slice(0, -5)] = readJson(p);
    if (!e.isDirectory()) continue;
    const frames = fs.readdirSync(p).filter((f) => /^\d+\.(png|jpe?g|webp)$/i.test(f)).sort();
    if (!frames.length) continue;
    const nums = new Set(frames.map((f) => parseInt(f, 10)));
    const first = Math.min(...nums);
    // only the unbroken run from the first frame, so a sequence that is still being written is not over-counted
    let run = 0;
    while (nums.has(first + run)) run++;
    const [pad, ext] = [frames[0].split('.')[0].length, frames[0].split('.')[1]];
    sequences[e.name] = {dir: url(p), first, frames: run, pad, ext, ...imageSize(path.join(p, frames[0]))};
  }
  // footage: each stretch is a folder of pictures, with clip.json beside them
  const clips = {};
  for (const e of list(path.join(dir, 'clips'))) {
    const files = e.isDirectory() ? fs.readdirSync(path.join(dir, 'clips', e.name)).filter((f) => /^\d+\.(jpe?g|webp|png)$/i.test(f)).sort() : [];
    if (!files.length) continue;
    const p = path.join(dir, 'clips', e.name);
    clips[e.name] = {dir: url(p), first: parseInt(files[0], 10), frames: files.length, pad: files[0].split('.')[0].length, ext: files[0].split('.')[1], ...imageSize(path.join(p, files[0]))};
  }
  const photos = {};
  for (const e of list(path.join(dir, 'photos'))) {
    const m = e.name.match(/^(.+)\.(jpe?g|png|webp)$/i);
    if (m) photos[m[1]] = {file: url(path.join(dir, 'photos', e.name)), ...imageSize(path.join(dir, 'photos', e.name))};
  }
  const mix = ['mix.flac', 'mix.m4a', 'mix.wav'].map((f) => path.join(dir, 'audio', f)).find((p) => fs.existsSync(p) && fs.statSync(p).size > 1000);
  return {sequences, side, clips, photos, mix: mix ? url(mix) : null};
};

export const scan = () => {
  const films = {};
  for (const e of list(path.join(ROOT, 'films'))) if (e.isDirectory()) films[e.name] = scanFilm(e.name);
  const text = JSON.stringify({note: 'Written by tools/cli/scan.mjs. Do not edit, do not commit.', films}) + '\n';
  // leave the file alone when nothing changed, so a running studio does not reload for no reason
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) fs.writeFileSync(OUT, text);
  return films;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  cli(`
npm run assets

Lists what each film has in public/<film>/: 3D sequences and footage with their frame counts, photos, and the mix.
Every command that renders does this first, so run it only to see the list.
`);
  for (const [id, f] of Object.entries(scan())) {
    const seqs = Object.entries(f.sequences).map(([k, s]) => `${k} ${s.frames}f`);
    console.log(`${id}: 3D ${seqs.join(', ') || 'none yet'} | clips ${Object.entries(f.clips).map(([k, c]) => `${k} ${c.frames}f`).join(', ') || 'none'} | photos ${Object.keys(f.photos).length} | mix ${f.mix ? 'yes' : 'none yet'}`);
  }
}
