// Shared helpers for the study tools: process spawning (argument arrays only), probing, time formats, files.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/** Run a program with an argument array (never a shell string). Resolves {code, stdout, stderr}; never rejects on a non-zero exit. */
export function run(cmd, args, {cwd, input, maxBuffer = 64 * 1024 * 1024, timeoutMs = 0} = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {cwd, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe']});
    const out = [];
    const err = [];
    let timedOut = false;
    const timer = timeoutMs ? setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs) : null;
    let size = 0;
    child.stdout.on('data', (d) => {
      size += d.length;
      if (size <= maxBuffer) out.push(d);
    });
    child.stderr.on('data', (d) => {
      if (err.reduce((n, b) => n + b.length, 0) < maxBuffer) err.push(d);
    });
    child.on('error', (e) => reject(new Error(e.code === 'ENOENT' ? `${cmd} not found on PATH` : `${cmd}: ${e.message}`)));
    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      resolve({timedOut, code, stdout: Buffer.concat(out).toString('utf8'), stderr: Buffer.concat(err).toString('utf8')});
    });
    child.stdin.on('error', () => {});
    child.stdin.end(input ?? '');
  });
}

export async function ffmpeg(args) {
  const r = await run('ffmpeg', ['-hide_banner', '-nostdin', ...args]);
  return r;
}

export async function ffmpegOk(args, what) {
  const r = await ffmpeg(args);
  if (r.code !== 0) throw new Error(`ffmpeg failed (${what}): ${r.stderr.trim().split('\n').slice(-4).join(' | ')}`);
  return r;
}

export function parseRate(s) {
  if (!s) return 0;
  const [a, b] = String(s).split('/').map(Number);
  return b ? a / b : a || 0;
}

/** {width, height, fps, duration, hasAudio, videoCodec} for a media file. */
export async function probe(file) {
  const r = await run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]);
  if (r.code !== 0) throw new Error(`ffprobe could not read ${file}: ${r.stderr.trim().split('\n')[0]}`);
  const j = JSON.parse(r.stdout);
  const v = (j.streams || []).find((s) => s.codec_type === 'video' && s.disposition?.attached_pic !== 1);
  if (!v) throw new Error(`${file} has no video stream`);
  const fps = parseRate(v.avg_frame_rate) || parseRate(v.r_frame_rate);
  const duration = Number(j.format?.duration) || Number(v.duration) || 0;
  return {
    width: v.width,
    height: v.height,
    fps,
    duration,
    hasAudio: (j.streams || []).some((s) => s.codec_type === 'audio'),
    videoCodec: v.codec_name,
    bytes: Number(j.format?.size) || fs.statSync(file).size,
  };
}

/** Seconds -> "m:ss.mmm" (or "h:mm:ss.mmm" past an hour). */
export function fmtTime(sec, digits = 3) {
  const neg = sec < 0;
  let s = Math.abs(sec);
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  let sPart = s.toFixed(digits);
  if (Number(sPart) >= 60) {
    // rounding spilled into the next minute
    sPart = (0).toFixed(digits);
    return fmtTime(sec + (neg ? -1 : 1) * (60 - s), digits);
  }
  sPart = sPart.padStart(digits ? digits + 3 : 2, '0');
  const body = h ? `${h}:${String(m).padStart(2, '0')}:${sPart}` : `${m}:${sPart}`;
  return (neg ? '-' : '') + body;
}

/**
 * Parse one timestamp: "12.3", "12.3s", "0:12.3", "00:12.300", "1:02:03.5", "0:12:05" (frames are NOT assumed).
 * Returns seconds or null.
 */
export function parseTime(text) {
  if (typeof text === 'number') return Number.isFinite(text) ? text : null;
  if (typeof text !== 'string') return null;
  const t = text.trim().replace(/s$/i, '').replace(/,/g, '.');
  if (!t) return null;
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  const m = t.match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/);
  if (!m) return null;
  return (m[1] ? Number(m[1]) * 3600 : 0) + Number(m[2]) * 60 + Number(m[3]);
}

export function slug(s) {
  return String(s)
    .toLowerCase()
    .replace(/\.[a-z0-9]{2,4}$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'ref';
}

export function ensureDir(d) {
  fs.mkdirSync(d, {recursive: true});
  return d;
}

export function readJson(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

export function writeJson(file, data) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

export function writeText(file, text) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, text);
}

export function readText(file, fallback = null) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return fallback;
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Run async tasks with at most `limit` in flight; results keep input order. */
export async function pool(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({length: Math.max(1, Math.min(limit, items.length))}, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}

/** Find a font file for ffmpeg's drawtext (a missing font makes some ffmpeg builds crash). */
export function findFont() {
  const env = process.env.STUDY_FONT;
  const candidates = [
    env,
    'C:/Windows/Fonts/consola.ttf',
    'C:/Windows/Fonts/arial.ttf',
    '/System/Library/Fonts/Menlo.ttc',
    '/System/Library/Fonts/Supplemental/Courier New.ttf',
    '/Library/Fonts/Arial.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
    '/usr/share/fonts/dejavu/DejaVuSansMono.ttf',
    '/usr/share/fonts/TTF/DejaVuSansMono.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf',
    '/usr/share/fonts/liberation/LiberationMono-Regular.ttf',
  ].filter(Boolean);
  const hit = candidates.find((f) => fs.existsSync(f));
  if (!hit) {
    throw new Error('No font file found for burnt-in timecodes. Set STUDY_FONT to any .ttf path (for example a monospace font).');
  }
  return hit;
}

/** Escape a value for use inside a single-quoted ffmpeg filter option. */
export function filterEscape(s) {
  return String(s).replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}

export function mb(bytes) {
  return (bytes / 1048576).toFixed(1) + ' MB';
}

export function log(...a) {
  console.log(...a);
}
