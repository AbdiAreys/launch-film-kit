// `npm run capture -- clean`: trims, crops and converts a screen recording to the same constant frame rate H.264
// format as a played capture: crf 12, yuv420p, a keyframe every 10 frames.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, which} from '../cli/lib.mjs';
import {parseCrop} from './page.mjs';
import {writeCaptureEntry} from './store.mjs';
import {safeName} from './timeline.mjs';
import {probeVideo} from './video.mjs';

const seconds = (raw, label) => {
  if (raw === undefined || raw === null || raw === '') return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new Error(`--${label} must be a number of seconds, 0 or more.`);
  return n;
};

export const parseCleanOptions = ({from, to, fps, crop}) => {
  const start = seconds(from, 'from');
  const end = seconds(to, 'to');
  if (start !== null && end !== null && end <= start) throw new Error('--to must be later than --from.');
  const rate = fps === undefined || fps === null || fps === '' ? 60 : Number(fps);
  if (!Number.isInteger(rate) || rate < 1 || rate > 240) throw new Error('--fps must be a whole number from 1 to 240.');
  return {from: start, to: end, fps: rate, crop: parseCrop(crop)};
};

export const cleanArgs = (input, output, {from, to, fps, crop}) => {
  const filters = [];
  if (from !== null || to !== null) {
    const start = from ?? 0;
    filters.push(`trim=start=${start}${to !== null ? `:end=${to}` : ''}`, 'setpts=PTS-STARTPTS');
  }
  if (crop) filters.push(`crop=${Math.round(crop.w)}:${Math.round(crop.h)}:${Math.round(crop.x)}:${Math.round(crop.y)}`);
  filters.push(`fps=${fps}`, 'scale=trunc(iw/2)*2:trunc(ih/2)*2');
  return [
    '-y',
    '-v',
    'error',
    '-i',
    input,
    '-vf',
    filters.join(','),
    '-an',
    '-c:v',
    'libx264',
    '-crf',
    '12',
    '-pix_fmt',
    'yuv420p',
    '-g',
    '10',
    '-keyint_min',
    '10',
    '-sc_threshold',
    '0',
    '-preset',
    'medium',
    '-movflags',
    '+faststart',
    output,
  ];
};

export const runClean = ({input, film, name, from, to, fps, crop, root = ROOT}) => {
  if (!input) throw new Error('Say which recording to clean: npm run capture -- clean <recording.mp4> --film <id>.');
  const file = path.resolve(input);
  if (!fs.existsSync(file)) throw new Error(`There is no file called ${input}.`);
  const opts = parseCleanOptions({from, to, fps, crop});
  const clipName = safeName(name || path.basename(file, path.extname(file)));
  const outDir = path.join(root, 'public', film, 'captures');
  fs.mkdirSync(outDir, {recursive: true});
  const outFile = path.join(outDir, `${clipName}.mp4`);
  const ffmpeg = which('ffmpeg') || 'ffmpeg';
  const r = spawnSync(ffmpeg, cleanArgs(file, outFile, opts), {encoding: 'utf8', windowsHide: true, maxBuffer: 16 << 20});
  if (r.error) throw new Error(`ffmpeg could not be started: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffmpeg could not clean the recording: ${String(r.stderr || '').trim().split('\n')[0]}`);
  const video = probeVideo(outFile);
  const entry = writeCaptureEntry(
    film,
    clipName,
    {
      file: `${film}/captures/${clipName}.mp4`,
      kind: 'clean',
      width: video.width,
      height: video.height,
      fps: video.fps,
      frames: video.frames,
      duration: video.duration,
    },
    root,
  );
  return {outFile, name: clipName, video, entry};
};
