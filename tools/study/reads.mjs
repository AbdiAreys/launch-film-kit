// Client-side reads for the Astra video model: decode requested frame and audio ranges with ffmpeg, keep a log of
// what was served, and compute coverage. The model never names a path; only a video_id chosen by our caller.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ensureDir, ffmpegOk, run} from './lib.mjs';

export const MAX_FRAMES_PER_READ = 600;
export const MAX_INLINE_BYTES = 512 * 1024 * 1024 - 1;
export const MAX_JPEG_BYTES = 50 * 1024 * 1024;
export const MAX_AUDIO_URL_BYTES = 50 * 1024 * 1024;
export const AUDIO_RATE = 24000;
export const TOO_LARGE = 'This read would exceed the inline media limit. Try a shorter interval or smaller frames.';

/** Merge intervals [{start,end}] that overlap or touch. */
export function mergeIntervals(intervals) {
  const sorted = (intervals || [])
    .map((x) => ({...x, start: Number(x.start), end: Number(x.end)}))
    .filter((x) => Number.isFinite(x.start) && Number.isFinite(x.end) && x.end > x.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const out = [];
  for (const iv of sorted) {
    const last = out[out.length - 1];
    if (last && iv.start <= last.end + 1e-6) last.end = Math.max(last.end, iv.end);
    else out.push({...iv});
  }
  return out;
}

/** Merge frame intervals that overlap or touch and were read at the same fps; keep different fps reads apart. */
export function mergeFrameIntervals(intervals) {
  const sorted = (intervals || [])
    .map((x) => ({...x, start: Number(x.start), end: Number(x.end), fps: Number(x.fps)}))
    .filter((x) => Number.isFinite(x.start) && Number.isFinite(x.end) && x.end > x.start && Number.isFinite(x.fps))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const out = [];
  for (const iv of sorted) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.fps - iv.fps) < 1e-9 && iv.start <= last.end + 1e-6) last.end = Math.max(last.end, iv.end);
    else out.push({...iv});
  }
  return out;
}

function clipped(intervals, duration) {
  const dur = Math.max(0, Number(duration) || 0);
  return mergeIntervals((intervals || []).map((x) => ({
    start: Math.max(0, Number(x.start)),
    end: Math.min(dur, Number(x.end)),
  })).filter((x) => x.end > x.start));
}

function complement(merged, duration) {
  const gaps = [];
  let t = 0;
  for (const iv of merged) {
    if (iv.start > t + 1e-6) gaps.push({start: t, end: iv.start});
    t = Math.max(t, iv.end);
  }
  if (duration > t + 1e-6) gaps.push({start: t, end: duration});
  return gaps;
}

/** Uncovered ranges of intervals over 0..duration, as [{start,end}]. */
export function uncovered(intervals, duration, minGap = 0) {
  const dur = Math.max(0, Number(duration) || 0);
  return complement(clipped(intervals, dur), dur).filter((g) => g.end - g.start > minGap + 1e-9);
}

function entryOf(log, videoId) {
  if (!log) return {frames: [], audio: []};
  if (Array.isArray(log.frames) || Array.isArray(log.audio)) return log;
  if (log.videos) return entryOf(log.videos, videoId);
  if (videoId != null) return log[videoId] || {frames: [], audio: []};
  const keys = Object.keys(log).filter((k) => log[k] && (Array.isArray(log[k].frames) || Array.isArray(log[k].audio)));
  if (keys.length === 1) return log[keys[0]];
  return {
    frames: keys.flatMap((k) => log[k].frames || []),
    audio: keys.flatMap((k) => log[k].audio || []),
  };
}

/** Coverage of what was served for a video: picture and sound shares 0..1, gaps over 0.25 s, lowest fps used. */
export function coverage(log, duration, videoId) {
  const entry = entryOf(log, videoId);
  const dur = Math.max(0, Number(duration) || 0);
  const frames = entry.frames || [];
  const audio = entry.audio || [];
  const picMerged = clipped(frames, dur);
  const audMerged = clipped(audio, dur);
  const share = (merged) => (dur > 0 ? Math.min(1, merged.reduce((n, x) => n + (x.end - x.start), 0) / dur) : 0);
  const gaps = complement(picMerged, dur).filter((g) => g.end - g.start > 0.25 + 1e-9);
  const fpsList = frames.map((f) => Number(f.fps)).filter((x) => Number.isFinite(x));
  const fps = fpsList.length ? Math.min(...fpsList) : 0;
  return {picture: share(picMerged), sound: share(audMerged), gaps, fps};
}

/** Add a successful read to the log (merged intervals per video id). */
export function recordRead(log, videoId, call, result, source) {
  if (!result || typeof result !== 'object') return log;
  if (!log[videoId]) log[videoId] = {frames: [], audio: []};
  const entry = log[videoId];
  const duration = Number(source?.meta?.duration_seconds) || Infinity;
  const start = Math.max(0, Number(call.start_seconds));
  const end = Math.min(duration, Number(call.end_seconds));
  if (!(Number.isFinite(start) && Number.isFinite(end) && end > start)) return log;
  if (Array.isArray(result.frames) && result.frames.length) {
    const askedFps = Number(call.frames?.fps) || 0;
    const srcFps = Number(source?.meta?.source_fps) || askedFps;
    const fps = Math.min(askedFps, srcFps);
    entry.frames = mergeFrameIntervals([...entry.frames, {start, end, fps}]);
  }
  if (result.audio && result.audio.audio_url) {
    entry.audio = mergeIntervals([...entry.audio, {start, end}]);
  }
  return log;
}

/** Black 320x180 1 fps picture next to an audio file, for sending audio as a video reference to Astra. */
export async function ensureBlackVideo(audioFile) {
  const dir = path.dirname(audioFile);
  const base = path.parse(audioFile).name;
  const out = path.join(dir, `${base}.black.mp4`);
  let duration = 1;
  try {
    const r = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', audioFile]);
    const d = Number(r.stdout.trim());
    if (r.code === 0 && Number.isFinite(d) && d > 0) duration = d;
  } catch {
    /* fall back to one second */
  }
  if (fs.existsSync(out) && fs.statSync(out).size > 1000) {
    return {path: out, audioPath: audioFile, duration, meta: null};
  }
  ensureDir(dir);
  await ffmpegOk([
    '-y', '-f', 'lavfi', '-i', `color=c=black:s=320x180:r=1:d=${duration.toFixed(3)}`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', out,
  ], 'black picture for audio');
  return {path: out, audioPath: audioFile, duration, meta: null};
}

async function readFrames(source, start, end, options, remainingRef) {
  const askedFps = Number(options.fps);
  if (!Number.isFinite(askedFps) || askedFps <= 0) return 'Choose a positive frame rate.';
  const srcFps = Number(source.meta.source_fps) || askedFps;
  const fps = Math.min(askedFps, srcFps);
  const width = Number(source.meta.width);
  const height = Number(source.meta.height);
  const crop = options.crop || {x: 0, y: 0, width, height};
  const cx = Number(crop.x);
  const cy = Number(crop.y);
  const cw = Number(crop.width);
  const ch = Number(crop.height);
  if (![cx, cy, cw, ch].every(Number.isFinite) || cx < 0 || cy < 0 || cw <= 0 || ch <= 0 || cx + cw > width + 1e-6 || cy + ch > height + 1e-6) {
    return 'Choose a crop inside the display dimensions.';
  }
  const size = options.size ? {width: Number(options.size.width), height: Number(options.size.height)} : {width: cw, height: ch};
  if (![size.width, size.height].every(Number.isFinite) || size.width <= 0 || size.height <= 0) {
    return 'Choose positive frame dimensions.';
  }
  if (size.width * size.height > 2 * 89_478_485) {
    return 'The requested dimensions exceed the image safety limit.';
  }
  const timestamps = [];
  for (let i = 0; ; i++) {
    const t = start + i / fps;
    if (!(t < end - 1e-9)) break;
    const r = Math.round(t * 1e6) / 1e6;
    const stamp = r < end ? r : timestamps.length ? timestamps[timestamps.length - 1] + 1e-6 : r;
    if (!(stamp < end)) break;
    if (timestamps.length && stamp <= timestamps[timestamps.length - 1]) break;
    timestamps.push(stamp);
    if (timestamps.length > MAX_FRAMES_PER_READ) {
      return `This read asks for more than ${MAX_FRAMES_PER_READ} frames. Ask for a shorter range or a lower frame rate.`;
    }
  }
  if (!timestamps.length) return 'No frame falls inside this interval. Try a wider interval.';

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'astra-read-'));
  try {
    const vf = [
      `crop=${Math.round(cw)}:${Math.round(ch)}:${Math.round(cx)}:${Math.round(cy)}`,
      `scale=${Math.round(size.width)}:${Math.round(size.height)}`,
      `fps=${fps}`,
    ].join(',');
    const length = end - start;
    await ffmpegOk([
      '-y', '-ss', start.toFixed(6), '-i', source.path, '-t', length.toFixed(6), '-vf', vf,
      '-frames:v', String(timestamps.length), '-q:v', '4', '-an', path.join(tmpDir, 'f%06d.jpg'),
    ], 'astra frame read');
    const files = fs.readdirSync(tmpDir).filter((f) => f.endsWith('.jpg')).sort();
    if (!files.length) return 'No frame falls inside this interval. Try a wider interval.';
    const frames = [];
    for (let i = 0; i < files.length && i < timestamps.length; i++) {
      const buf = fs.readFileSync(path.join(tmpDir, files[i]));
      if (buf.length > MAX_JPEG_BYTES) return 'An image exceeds 50 MiB. Try smaller frames.';
      const url = `data:image/jpeg;base64,${buf.toString('base64')}`;
      remainingRef.remaining -= url.length;
      if (remainingRef.remaining < 0) return TOO_LARGE;
      frames.push({timestamp_seconds: timestamps[i], image_url: url});
    }
    return frames;
  } finally {
    fs.rmSync(tmpDir, {recursive: true, force: true});
  }
}

async function readAudio(source, start, end, remainingRef) {
  const length = end - start;
  const samples = Math.round(length * AUDIO_RATE);
  if (samples < 300) return 'Request at least 12.5 milliseconds of audio.';
  const urlSize = 'data:audio/wav;base64,'.length + 4 * Math.ceil((44 + 2 * samples) / 3);
  if (urlSize > Math.min(remainingRef.remaining, MAX_AUDIO_URL_BYTES)) return TOO_LARGE;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'astra-audio-'));
  try {
    const out = path.join(tmpDir, 'a.wav');
    const audioFile = source.audioPath || source.path;
    await ffmpegOk([
      '-y', '-ss', start.toFixed(6), '-i', audioFile, '-vn', '-af', 'apad', '-t', length.toFixed(6),
      '-ac', '1', '-ar', String(AUDIO_RATE), '-c:a', 'pcm_s16le', '-f', 'wav', out,
    ], 'astra audio read');
    const url = `data:audio/wav;base64,${fs.readFileSync(out).toString('base64')}`;
    remainingRef.remaining -= url.length;
    if (remainingRef.remaining < 0) return TOO_LARGE;
    return url;
  } finally {
    fs.rmSync(tmpDir, {recursive: true, force: true});
  }
}

/**
 * Decode one video_read_call for a local source ({path, audioPath?, meta:{duration_seconds,width,height,source_fps,has_audio}}).
 * Returns the output object with frames and/or audio, or a plain sentence saying what is wrong.
 */
export async function decodeRead(source, call, {remaining = MAX_INLINE_BYTES} = {}) {
  const duration = Number(source.meta.duration_seconds);
  const start = call.start_seconds;
  const end0 = call.end_seconds;
  if (typeof start !== 'number' || typeof end0 !== 'number' || !Number.isFinite(start) || !Number.isFinite(end0)) {
    return 'Specify a finite start and end time.';
  }
  const end = Math.min(end0, duration);
  if (!(0 <= start && start < end)) return 'Choose a nonempty interval inside the video.';
  const modes = call.modalities;
  if (
    !Array.isArray(modes) || !modes.length || modes.some((m) => m !== 'frames' && m !== 'audio') ||
    (modes.includes('frames') !== (call.frames != null))
  ) {
    return 'Invalid modalities or frame options.';
  }
  const remainingRef = {remaining};
  const output = {};
  try {
    if (call.frames != null) {
      const frames = await readFrames(source, start, end, call.frames, remainingRef);
      if (typeof frames === 'string') return frames;
      output.frames = frames;
    }
    if (modes.includes('audio') && source.meta.has_audio) {
      const audioRes = await readAudio(source, start, end, remainingRef);
      if (typeof audioRes === 'string' && !audioRes.startsWith('data:audio/wav;base64,')) return audioRes;
      output.audio = {start_seconds: start, audio_url: audioRes};
    }
    if (!Object.keys(output).length) return 'This video has no audio track.';
    return output;
  } catch {
    return 'The decoder could not read this interval.';
  }
}
