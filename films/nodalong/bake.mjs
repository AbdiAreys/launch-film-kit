// node films/nodalong/bake.mjs <folder for the raw maps>
// Every surface in this film is a photographed material from Poly Haven (CC0), and all of them are lit HERE, once, by the same sun. A
// material comes as a flat colour picture and a map of which way each point faces. Colour times light gives a picture that belongs in the
// scene, instead of six photographs from six different afternoons. Light on the machine: one picture at a time, about a second each.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {SUN, TURN} from './walk.ts';

const raw = process.argv[2];
if (!raw) throw new Error('Say where the raw maps go: node films/nodalong/bake.mjs out/nodalong/raw');
fs.mkdirSync(raw, {recursive: true});
const out = fileURLToPath(new URL('../../public/nodalong/photos/', import.meta.url));
fs.mkdirSync(out, {recursive: true});

const AFTER = SUN.turn + TURN; // the sun, for things that lie the way we walk after the turn
/** name in the film: Poly Haven id, size in pixels, where the sun is (degrees round from the right of the picture), exposure, how deep the relief reads, a tint, how much colour is kept */
const MATERIALS = {
  cobbles: {id: 'cobblestone_floor_08', px: 1024, sun: SUN.turn, gain: 1.22, relief: 1.35, keep: 0.8},
  asphalt: {id: 'clean_asphalt', px: 900, sun: AFTER, gain: 1.05, relief: 3.2, tint: [0.96, 1, 1.05]},
  slabs: {id: 'concrete_pavement_02', px: 900, sun: AFTER, gain: 1.75, relief: 1.6, tint: [1.05, 1, 0.94]},
  grass: {id: 'leafy_grass', px: 900, sun: AFTER, gain: 1.75, relief: 1.1, tint: [0.78, 1.04, 0.72]},
  blanket: {id: 'waffle_pique_cotton', px: 800, sun: 5, gain: 1.45, relief: 1.5},
  hood: {id: 'ribbed_corduroy', px: 700, sun: 5, gain: 0.95, relief: 1.2},
  leather: {id: 'brown_leather', px: 500, sun: 5, gain: 2.4, relief: 1.6},
  mat: {id: 'hessian_380', px: 800, sun: AFTER, gain: 1.15, relief: 1.7},
};

const fetched = async (id, map) => {
  const file = path.join(raw, `${id}_${map}.jpg`);
  if (fs.existsSync(file)) return file;
  const list = await (await fetch(`https://api.polyhaven.com/files/${id}`)).json();
  const at = {diff: 'Diffuse', nor: 'nor_gl', ao: 'AO'}[map];
  fs.writeFileSync(file, Buffer.from(await (await fetch(list[at]['1k'].jpg.url)).arrayBuffer()));
  return file;
};
const read = (file, px) => execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `scale=${px}:${px}:flags=lanczos`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {maxBuffer: 1 << 28});
const write = (name, px, data, q = 5) => {
  const file = path.join(out, `${name}.jpg`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${px}x${px}`, '-i', '-', '-q:v', String(q), '-pix_fmt', 'yuvj420p', file], {input: data});
  console.log(name.padEnd(9), `${px}px`, `${Math.round(fs.statSync(file).size / 1024)} KB`);
};
const linear = (v) => (v / 255) ** 2.2;
const screen = (v) => 255 * Math.min(1, Math.max(0, v)) ** (1 / 2.2);

for (const [name, m] of Object.entries(MATERIALS)) {
  const [colour, faces, dirt] = [read(await fetched(m.id, 'diff'), m.px), read(await fetched(m.id, 'nor'), m.px), read(await fetched(m.id, 'ao'), m.px)];
  const a = (m.sun * Math.PI) / 180;
  const flat = Math.cos(Math.asin(SUN.high));
  const L = [Math.cos(a) * flat, Math.sin(a) * flat, SUN.high];
  const done = Buffer.alloc(colour.length);
  for (let i = 0; i < colour.length; i += 3) {
    const n = [((faces[i] / 127.5) - 1) * m.relief, ((faces[i + 1] / 127.5) - 1) * m.relief, faces[i + 2] / 127.5 - 1];
    const long = Math.hypot(...n) || 1;
    const lit = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / long) / SUN.high; // 1 on level ground
    const shut = (dirt[i] / 255) ** 1.3;
    const c = [0, 1, 2].map((k) => linear(colour[i + k]) * (m.tint?.[k] ?? 1));
    const grey = 0.21 * c[0] + 0.72 * c[1] + 0.07 * c[2];
    for (let k = 0; k < 3; k++) {
      const light = [1.02, 0.97, 0.88][k] * 0.74 * lit + [0.23, 0.26, 0.32][k]; // a warm sun and a blue sky
      done[i + k] = screen((grey + (c[k] - grey) * (m.keep ?? 1)) * light * shut * m.gain);
    }
  }
  write(name, m.px, done);
}

// The shade of a tree: soft leaves that darken what is under them, in a tile that repeats.
{
  const px = 512;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shade = new Float32Array(px * px);
  for (let twig = 0; twig < 15; twig++) {
    const [tx, ty, way] = [rnd() * px, rnd() * px, rnd() * 6.28];
    for (let k = 0; k < 9; k++) {
      const [x, y, turn] = [tx + Math.cos(way) * k * 13 + (rnd() - 0.5) * 34, ty + Math.sin(way) * k * 13 + (rnd() - 0.5) * 34, way + (rnd() - 0.5) * 2.2];
      const [long, wide] = [17 + rnd() * 13, 7 + rnd() * 5];
      for (let j = -46; j <= 46; j++)
        for (let i = -46; i <= 46; i++) {
          const [u, v] = [(i * Math.cos(turn) + j * Math.sin(turn)) / long, (-i * Math.sin(turn) + j * Math.cos(turn)) / wide];
          const r = Math.hypot(u, v);
          const at = ((((Math.round(y) + j) % px) + px) % px) * px + ((((Math.round(x) + i) % px) + px) % px);
          shade[at] = Math.max(shade[at], Math.min(1, Math.max(0, (1.35 - r) / 0.7)));
        }
    }
  }
  const done = Buffer.alloc(px * px * 3);
  shade.forEach((s, i) => [0.66, 0.6, 0.48].forEach((dark, k) => (done[i * 3 + k] = 255 * (1 - s * dark * 0.92))));
  write('shade', px, done, 6);
}
