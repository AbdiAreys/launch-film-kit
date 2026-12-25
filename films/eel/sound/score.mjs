// node films/eel/sound/score.mjs: the twelve seconds of sound, made from sums and noise (no recording, no licence), every hit from timing.ts.
// The line is the instrument: where it runs you hear rail joints, and where it bends you hear its height as a pitch.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {FPS} from '../../../src/engine/grid.ts';
import {brake} from '../../../src/engine/motion.ts';
import {T, TIMING} from '../timing.ts';

const SR = 48000;
const N = Math.round((TIMING.grid.total / FPS) * SR);
const bus = () => [new Float32Array(N), new Float32Array(N)];
const [dry, wet] = [bus(), bus()];
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const film = (shot, frame) => T[shot].from + frame;
const E = (shot, name) => (Array.isArray(T[shot].events[name]) ? T[shot].events[name].map((v) => film(shot, v)) : film(shot, T[shot].events[name]));

/** `voice(t, u)` for `long` seconds from frame `f`; t in seconds, u 0 to 1. */
const play = (f, long, gain, voice, {pan = 0, send = 0.2} = {}) => {
  const [from, n] = [Math.round((f / FPS) * SR), Math.round(long * SR)];
  const [l, r] = [Math.cos(((pan + 1) * Math.PI) / 4), Math.sin(((pan + 1) * Math.PI) / 4)];
  for (let i = 0; i < n && from + i < N; i++) {
    if (from + i < 0) continue;
    const v = voice(i / SR, i / n) * gain * Math.min(1, i / 60) * Math.min(1, (n - i) / 400);
    dry[0][from + i] += v * l;
    dry[1][from + i] += v * r;
    wet[0][from + i] += v * l * send;
    wet[1][from + i] += v * r * send;
  }
};
const {sin, exp, PI} = Math;
const warm = (p) => sin(p) + 0.32 * sin(2 * p) + 0.12 * sin(3 * p);
const tone = (n, fall) => (t) => warm(2 * PI * hz(n) * t) * exp(-t / fall);
/** struck wood and metal: two short rings over a click */
const joint = (f, gain, pan = 0) => {
  let low = 0;
  play(f, 0.09, gain, (t) => {
    low += 0.35 * (noise() - low);
    return 0.9 * low * exp(-t / 0.006) + 0.5 * sin(2 * PI * 310 * t) * exp(-t / 0.018) + 0.22 * sin(2 * PI * 1270 * t) * exp(-t / 0.01);
  }, {pan, send: 0.12});
};
const clack = (f, gain, pan) => (joint(f, gain, pan), joint(f + 2.6, gain * 0.7, pan));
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
/** a voice that slides: `note(u)` is its pitch */
const slide = (f, frames, gain, note, loud, o) => {
  let p = 0;
  play(f, frames / FPS, gain, (t, u) => ((p += (2 * PI * hz(note(u))) / SR), warm(p) * loud(u)), o);
};
const chord = (f, notes, gain, long, fall) => notes.forEach((n, i) => play(f, long, gain, (t) => tone(n, fall)(t) + 0.5 * tone(n + 0.07, fall)(t), {pan: (i / (notes.length - 1) - 0.5) * 1.1, send: 0.45}));
const pad = (f, frames, notes, gain) => notes.forEach((n, i) => play(f, frames / FPS, gain, (t, u) => (warm(2 * PI * hz(n) * t) + warm(2 * PI * hz(n + 0.06) * t)) * sin(PI * Math.min(1, u * 1.02)) ** 0.6, {pan: i % 2 ? 0.6 : -0.6, send: 0.5}));
const kick = (f, gain) => play(f, 0.24, gain, (t) => sin(2 * PI * (46 * t + 5.2 * (1 - exp(-t / 0.028)))) * exp(-t / 0.085), {send: 0});
const bass = (f, n, gain, long = 0.22) => play(f, long, gain, (t) => Math.tanh(1.6 * warm(2 * PI * hz(n) * t)) * exp(-t / 0.16), {send: 0});

// ---- evening: the train runs in and brakes. A rail joint for every second window that passes
const rest = E('evening', 'rest');
air(0, rest + 6, 1.5, (u) => 0.12 * (1 - u) + 0.012, (u) => (1 - u) ** 1.1);
for (let f = 0, last = -1; f < rest; f += 0.25) {
  const k = Math.floor((1500 * brake(f, -1, rest, 2)) / 264);
  if (k > last) clack(f, 0.62 - 0.012 * f, -0.4 + 0.12 * k);
  last = k;
}
pad(0, 100, [45, 57, 60, 64, 71], 0.05);
[0, 15, 30].forEach((f) => bass(f, 33, 0.32, 0.42));
// the windows shut: soft, each a little lower than the one before
const lid = (f, n, gain, pan) => {
  joint(f + 3, gain * 0.55, pan);
  play(f + 3, 0.9, gain * 0.3, tone(n, 0.2), {pan, send: 0.5});
};
E('evening', 'shut').forEach((f, i) => lid(f, [88, 86, 84, 83, 81, 79, 77, 76][i], 0.42, (i % 2 ? -1 : 1) * (0.75 - 0.08 * i)));

// ---- sleep: the hill of the sleeper, heard as a pitch, and one breath
const lie = E('sleep', 'lie');
slide(E('sleep', 'bend') + 2, 20, 0.13, (u) => 57 + 12 * sin(PI * u) ** 1.5 + 3 * u, (u) => sin(PI * u), {send: 0.6});
bass(45, 33, 0.3, 0.5);
bass(60, 29, 0.34, 0.8);
chord(60, [65, 69, 72, 76], 0.055, 1.6, 0.7);
lid(E('sleep', 'last'), 72, 0.6, 0.3);
air(lie - 4, 13, 0.5, (u) => 0.06 + 0.08 * u, (u) => sin(PI * u) ** 1.4, {send: 0.4});
air(lie + 10, 16, 0.55, (u) => 0.12 - 0.08 * u, (u) => sin(PI * u) ** 1.2, {send: 0.4});
air(E('sleep', 'leave') + 2, 28, 0.9, (u) => 0.02 + 0.16 * u * u, (u) => u * u);

// ---- night: the line lands on its stations, and the train keeps time
const beat = TIMING.grid.beat;
E('night', 'land').forEach((f, i) => {
  joint(f, 0.5, -0.5 + i * 0.25);
  play(f, 0.9, 0.16, tone([88, 84, 81, 79, 76][i], 0.24), {pan: -0.5 + i * 0.25, send: 0.5});
});
pad(85, 116, [41, 57, 60, 64, 67], 0.05);
const LOW = [29, 29, 36, 36, 33, 33, 31];
const HIGH = [[], [65, 69, 72], [64, 67, 72], [64, 67, 72], [64, 69, 72], [64, 69, 76], [67, 71, 74]];
LOW.forEach((n, b) => {
  const f = T.night.from + b * beat;
  kick(f, 0.72);
  bass(f, n, 0.36);
  bass(f + beat / 2, n + 12, 0.28, 0.16);
  clack(f + beat / 4, 0.3, -0.3);
  clack(f + (3 * beat) / 4, 0.34, 0.3);
  if (b) chord(f + beat / 2, HIGH[b], 0.075, 0.5, 0.12);
});

// ---- morning: into the line, and out into the day
const [dive, inside] = [T.morning.from, E('morning', 'inside')];
air(dive - 6, inside - dive + 6, 1.7, (u) => 0.01 + 0.42 * u ** 2.4, (u) => u ** 1.7 * (u > 0.93 ? (1 - u) / 0.07 : 1), {send: 0.3});
slide(dive, inside - dive, 0.13, (u) => 55 + 24 * u ** 1.6, (u) => u ** 1.4 * (u > 0.94 ? (1 - u) / 0.06 : 1), {send: 0.4});
kick(dive, 0.7);
const DAY = [[48, 64, 67, 71, 74], [45, 64, 67, 72, 76], [41, 65, 69, 72, 76], [43, 62, 67, 71, 74], [45, 64, 69, 72, 76], [41, 65, 69, 72, 76], [43, 62, 67, 71, 74], [48, 64, 67, 72, 79]];
const first = 225; // the first beat with the camera at rest inside
chord(inside, [72, 76, 79, 83, 88], 0.085, 2.2, 0.6);
play(inside, 0.9, 0.62, (t) => sin(2 * PI * (32.7 * t + 3 * (1 - exp(-t / 0.05)))) * exp(-t / 0.3), {send: 0.05});
pad(inside, 134, [48, 60, 64, 67, 71], 0.036);
DAY.forEach((notes, b) => {
  const f = first + b * beat;
  kick(f, 0.74);
  bass(f, notes[0] - 12, 0.36, b === 7 ? 0.9 : 0.22);
  if (b === 7) return;
  bass(f + beat / 2, notes[0], 0.27, 0.15);
  chord(f + beat / 2, notes.slice(1), 0.075, 0.5, 0.14);
  clack(f + beat / 4, 0.25, 0.3);
  clack(f + (3 * beat) / 4, 0.28, -0.3);
});
// the line backs out, turns, and runs through the name: up in every loop, and a note where the loop closes
air(E('morning', 'leave') + 2, 18, 0.8, (u) => 0.02 + 0.2 * u * u, (u) => u * u, {pan: 0.4});
E('morning', 'loops').forEach((f, i) => {
  const n = [76, 79, 84][i];
  slide(f - 8, 9, 0.15, (u) => n - 12 + 12 * u ** 0.6, (u) => sin(PI * u) ** 0.8, {pan: -0.4 + 0.4 * i, send: 0.4});
  play(f, 1.4, 0.19, tone(n, 0.4), {pan: -0.4 + 0.4 * i, send: 0.55});
});
// the lights go round the name and stop
const [tour, stand] = [E('morning', 'tour'), E('morning', 'stand')];
air(tour, stand - tour, 0.5, () => 0.05, (u) => sin(PI * u));
chord(stand, [84, 88, 91], 0.06, 0.8, 0.4);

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
const fade = Math.round(0.12 * SR);
out.forEach((x) => { for (let i = 0; i < fade; i++) x[N - 1 - i] *= i / fade; });
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const c of [0, 1]) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[c][i])) * 32767), 44 + i * 4 + c * 2);
// the wav is only a step on the way: the film takes the flac
const wav = fileURLToPath(new URL('../../../out/eel/mix.wav', import.meta.url));
fs.mkdirSync(new URL('../../../out/eel/', import.meta.url), {recursive: true});
fs.writeFileSync(wav, buf);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, fileURLToPath(new URL('../../../public/eel/audio/mix.flac', import.meta.url))]);
const {lufs, blocks} = loudness(out);
const peak = out.reduce((p, x) => x.reduce((a, v) => Math.max(a, Math.abs(v)), p), 0);
console.log(`${lufs.toFixed(1)} LUFS, peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS, gain ${gain.toFixed(2)}`);
console.log('every half second:', blocks.filter((_, i) => i % 5 === 0).map((v) => v.toFixed(0)).join(' '));
