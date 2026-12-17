// Decode what the audit measures: 160x90 grey frames at the source rate, mono 16 kHz audio samples, and ffmpeg's
// scene-detected cut times. All programs are spawned with argument arrays, never a shell.
import {capture} from '../cli/lib.mjs';

export const GRAY_W = 160;
export const GRAY_H = 90;

/** [{time, items}] from ffmpeg rawvideo, or null when ffmpeg cannot decode the file. */
export const decodeGray = (file, width = GRAY_W, height = GRAY_H) => {
  const r = capture(
    'ffmpeg',
    ['-v', 'error', '-i', file, '-an', '-sn', '-vf', `scale=${width}:${height}:flags=area,format=gray`, '-f', 'rawvideo', '-'],
    {encoding: 'buffer'},
  );
  const size = width * height;
  if (!r.ok || !r.out || r.out.length < size) return null;
  const n = Math.floor(r.out.length / size);
  const frames = new Array(n);
  for (let i = 0; i < n; i++) frames[i] = r.out.subarray(i * size, (i + 1) * size);
  return frames;
};

/** Mono float samples from the first audio stream, or null when there is no audio. */
export const decodeAudio = (file, sampleRate = 16000) => {
  const r = capture('ffmpeg', ['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', String(sampleRate), '-f', 'f32le', '-'], {encoding: 'buffer'});
  if (!r.ok || !r.out || r.out.length < 4) return null;
  const n = Math.floor(r.out.length / 4);
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) samples[i] = r.out.readFloatLE(i * 4);
  return samples;
};

/** Cut times from ffmpeg select=gt(scene,0.3) showinfo output. */
export const parseShowinfoTimes = (stderr) => {
  const seen = new Set();
  for (const m of String(stderr).matchAll(/pts_time:\s*([0-9.]+)/g)) seen.add(Number(m[1]));
  return [...seen].filter(Number.isFinite).sort((a, b) => a - b);
};

/** Hard cuts, in seconds from the start, inside the film (excluding 0 and the last frame). */
export const detectCuts = (file, duration, threshold = 0.3) => {
  const r = capture('ffmpeg', ['-hide_banner', '-nostdin', '-i', file, '-an', '-vf', `select='gt(scene,${threshold})',showinfo`, '-f', 'null', '-']);
  if (!r.ok) return [];
  return parseShowinfoTimes(r.err).filter((t) => t > 0.02 && t < duration - 0.02);
};
