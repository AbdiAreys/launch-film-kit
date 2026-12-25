// node films/nodalong/sound/score.mjs: fourteen seconds of sound, made from sums and noise (no recording, no licence).
// The street is the drum kit. Every knock comes from walk.ts, the same list that shakes the picture, and the pace was chosen so that a row
// of cobbles passes in an eighth note. A lullaby plays from the first frame, but you can only hear it well once the knocking stops.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {FPS} from '../../../src/engine/grid.ts';
import {rand} from '../../../src/engine/motion.ts';
import {at, T, TIMING} from '../timing.ts';
import {KNOCKS, rough} from '../walk.ts';

const SR = 48000;
const N = Math.round((TIMING.grid.total / FPS) * SR);
const bus = () => [new Float32Array(N), new Float32Array(N)];
const [dry, wet] = [bus(), bus()];
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const {sin, exp, PI} = Math;

/** `voice(t, u)` for `long` seconds from frame `f`; t in seconds, u 0 to 1. */
const play = (f, long, gain, voice, {pan = 0, send = 0.2} = {}) => {
  const [from, n] = [Math.round((f / FPS) * SR), Math.round(long * SR)];
  const [l, r] = [Math.cos(((pan + 1) * PI) / 4), sin(((pan + 1) * PI) / 4)];
  for (let i = 0; i < n && from + i < N; i++) {
    if (from + i < 0) continue;
    const v = voice(i / SR, i / n) * gain * Math.min(1, i / 60) * Math.min(1, (n - i) / 400);
    dry[0][from + i] += v * l;
    dry[1][from + i] += v * r;
    wet[0][from + i] += v * l * send;
    wet[1][from + i] += v * r * send;
  }
};
/** air, darker or brighter as `cut(u)` says, from 0 to 1 */
const air = (f, frames, gain, cut, loud, o) => {
  let [a, b] = [0, 0];
  play(f, frames / FPS, gain, (t, u) => {
    const k = cut(u);
    a += k * (noise() - a);
    b += k * (a - b);
    return b * loud(u);
  }, o);
};
const warm = (p) => sin(p) + 0.3 * sin(2 * p) + 0.1 * sin(3 * p);
const pad = (f, frames, notes, gain) => notes.forEach((n, i) => play(f, frames / FPS, gain, (t, u) => (warm(2 * PI * hz(n) * t) + warm(2 * PI * hz(n + 0.06) * t)) * sin(PI * Math.min(1, u * 1.02)) ** 0.6, {pan: i % 2 ? 0.6 : -0.6, send: 0.5}));
const bass = (f, n, gain, long = 0.9) => play(f, long, gain, (t) => warm(2 * PI * hz(n) * t) * exp(-t / 0.34), {send: 0.04});

// ---- the pram on the ground
for (const k of KNOCKS) {
  const [front, r] = [k.wheel === 'front', rand(k.f * 3.3)];
  if (k.on === 'joint') {
    play(k.f, 0.06, 0.16, (t) => sin(2 * PI * (front ? 210 : 160) * t) * exp(-t / 0.014), {pan: -0.2, send: 0.1});
    continue;
  }
  let low = 0;
  // the wheel in the gap, the frame that answers, and something loose that rattles
  play(k.f, 0.2, 0.5 * k.hard, (t) => {
    low += 0.3 * (noise() - low);
    return 1.1 * sin(2 * PI * ((front ? 118 : 84) * t + 0.7 * (1 - exp(-t / 0.012)))) * exp(-t / 0.045) + 0.8 * low * exp(-t / 0.011);
  }, {pan: front ? -0.25 : 0.2, send: 0.1});
  play(k.f + 0.25, 0.16, 0.085 * k.hard, (t) => (sin(2 * PI * (1720 + 300 * r) * t) + 0.7 * sin(2 * PI * (2630 + 400 * r) * t)) * exp(-t / 0.022) * (1 + sin(2 * PI * 46 * t)), {pan: 0.35, send: 0.2});
}
// rubber on stone, then rubber on asphalt, until it stops
const [smooth, stop] = [at('choose', 'smooth'), at('home', 'stop')];
air(0, smooth + 14, 0.75, () => 0.17, (u) => Math.min(1, (1 - u) * 9), {pan: -0.1, send: 0.05});
air(smooth - 4, stop - smooth + 8, 1.5, () => 0.035, (u) => Math.min(1, u * 9) * Math.min(1, (1 - u) * 5) * 0.8, {pan: -0.1, send: 0.1});
// one step on every beat, as people walk
for (let f = 0; f <= at('home', 'brake') + 15; f += TIMING.grid.beat) air(f, 5, f < smooth ? 0.8 : 1.15, (u) => 0.16 - 0.12 * u, (u) => (1 - u) ** 2, {pan: f % 30 ? 0.12 : -0.12, send: 0.08});

// ---- the lullaby, on a thumb piano: [beat, note, how long it rings]
const TUNE = [[0, 81], [2, 78], [3, 76], [4, 74], [6, 76], [8, 81], [10, 83], [11, 81], [13, 78], [14, 81], [16, 86], [18, 83], [19, 81], [20, 78], [21, 76], [22, 74], [23, 76]];
const thumb = (f, n, gain, o) => play(f, 1.9, gain, (t) => {
  const p = 2 * PI * hz(n) * t;
  return sin(p) * exp(-t / 0.5) + 0.22 * sin(2 * p) * exp(-t / 0.16) + 0.2 * sin(5.42 * p) * exp(-t / 0.03);
}, {send: 0.5, ...o});
for (const [beat, n] of TUNE) {
  const f = beat * TIMING.grid.beat;
  const free = 1 - rough(f); // the rougher it is, the less of it gets through
  thumb(f, n, 0.12 + 0.1 * free, {pan: 0.15});
  if (f >= smooth) thumb(f + 0.4, n - 12, 0.09, {pan: -0.3});
}
pad(0, 200, [50, 57, 62], 0.022);

// ---- the thumb, and the switch it pulls: down, across, and there
const [thumbs, pull, over] = [at('choose', 'thumb'), at('choose', 'pull'), at('choose', 'over')];
play(thumbs, 0.06, 0.3, (t) => sin(2 * PI * 190 * t) * exp(-t / 0.016), {pan: 0.25, send: 0.05});
air(pull, over - pull, 1.1, (u) => 0.1 + 0.35 * u, (u) => sin(PI * u) ** 0.7, {pan: 0.2, send: 0.15});
play(over, 0.08, 0.5, (t) => sin(2 * PI * 330 * t) * exp(-t / 0.02) + 0.4 * noise() * exp(-t / 0.003), {pan: 0.05, send: 0.1});
[78, 85].forEach((n, i) => thumb(over + 1 + 3 * i, n, 0.16, {pan: 0.1}));

// ---- the quiet way: the last wheel leaves the cobbles, and there is room for a bass and for birds
const open = T.quiet.from;
[[0, 38], [30, 42], [45, 43], [60, 43], [90, 45], [105, 47], [120, 40], [135, 45]].forEach(([d, n]) => bass(open + d, n, 0.34));
pad(open - 4, 70, [50, 57, 62, 66], 0.036);
pad(open + 56, 62, [55, 59, 62, 69], 0.036);
pad(open + 105, 58, [52, 57, 61, 67], 0.034);
const bird = (f, pan, notes) => notes.forEach(([d, a, b, long]) => {
  let p = 0;
  play(f + d, long, 0.045, (t, u) => ((p += (2 * PI * (a + (b - a) * u + 140 * sin(2 * PI * 31 * t))) / SR), sin(p) * sin(PI * u)), {pan, send: 0.6});
});
bird(open + 18, -0.75, [[0, 3300, 4200, 0.07], [4, 4300, 3500, 0.09], [8, 3400, 4500, 0.06]]);
bird(open + 66, 0.7, [[0, 2900, 2500, 0.12], [6, 3100, 2600, 0.12]]);
bird(open + 98, -0.6, [[0, 3500, 4400, 0.06], [3, 3500, 4400, 0.06], [6, 4500, 3300, 0.12]]);

// ---- the door: the tune comes home on the frame the phone says so
const home = at('home', 'home');
play(stop, 0.1, 0.35, (t) => sin(2 * PI * 96 * t) * exp(-t / 0.03), {send: 0.1});
[62, 69, 74, 78].forEach((n, i) => thumb(home + 0.6 * i, n, 0.19 - 0.02 * i, {pan: -0.3 + 0.2 * i}));
bass(home, 38, 0.42, 1.9);
pad(home - 2, 66, [50, 57, 62, 66], 0.04);

// ---- the room, the loudness, the file
const room = (x, times) => {
  const out = new Float32Array(N);
  for (const ms of times) {
    const d = Math.round((ms / 1000) * SR);
    const line = new Float32Array(d);
    let low = 0;
    for (let i = 0, k = 0; i < N; i++, k = (k + 1) % d) {
      const v = line[k];
      low += 0.38 * (v - low);
      line[k] = x[i] + low * 0.76;
      out[i] += v * 0.3;
    }
  }
  return out;
};
const mix = [room(wet[0], [29.7, 37.1, 41.1, 43.7]), room(wet[1], [30.9, 36.3, 40.3, 44.9])].map((w, c) => w.map((v, i) => v + dry[c][i]));

/** Loudness as BS.1770 has it: two filters, blocks of 0.4 s, and the quiet blocks left out. */
const loudness = (chans) => {
  const filter = (x, [b0, b1, b2, a1, a2]) => {
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    return x.map((v) => {
      const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      [x2, x1, y2, y1] = [x1, v, y1, y];
      return y;
    });
  };
  const k = chans.map((x) => filter(filter(x, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]), [1, -2, 1, -1.99004745483398, 0.99007225036621]));
  const blocks = [];
  for (let s = 0; s + 0.4 * SR <= N; s += 0.1 * SR) blocks.push(k.reduce((a, x) => a + x.subarray(s, s + 0.4 * SR).reduce((q, v) => q + v * v, 0) / (0.4 * SR), 0));
  const lufs = (list) => -0.691 + 10 * Math.log10(list.reduce((a, v) => a + v, 0) / list.length);
  const loud = blocks.filter((b) => lufs([b]) > -70);
  return {lufs: lufs(loud.filter((b) => lufs([b]) > lufs(loud) - 10)), blocks: blocks.map((b) => lufs([b]))};
};
const press = (gain) => mix.map((x) => x.map((v) => 0.82 * Math.tanh((v * gain) / 0.82)));
let gain = 1;
for (let i = 0; i < 8; i++) gain *= 10 ** ((-14 - loudness(press(gain)).lufs) / 20);
const out = press(gain);
const fade = Math.round(0.3 * SR);
out.forEach((x) => { for (let i = 0; i < fade; i++) x[N - 1 - i] *= i / fade; });
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const c of [0, 1]) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[c][i])) * 32767), 44 + i * 4 + c * 2);
const wav = fileURLToPath(new URL('../../../out/nodalong/mix.wav', import.meta.url));
const file = fileURLToPath(new URL('../../../public/nodalong/audio/mix.m4a', import.meta.url));
fs.mkdirSync(new URL('../../../out/nodalong/', import.meta.url), {recursive: true});
fs.writeFileSync(wav, buf);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', file]);
const {lufs, blocks} = loudness(out);
const peak = out.reduce((p, x) => x.reduce((a, v) => Math.max(a, Math.abs(v)), p), 0);
console.log(`${lufs.toFixed(1)} LUFS, peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS, gain ${gain.toFixed(2)}`);
console.log('every half second:', blocks.filter((_, i) => i % 5 === 0).map((v) => v.toFixed(0)).join(' '));
