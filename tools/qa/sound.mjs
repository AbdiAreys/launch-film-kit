// Sound sheets for reviewers who cannot hear: band energies, detected hits with picture timing, slowed markers, and sheets
// that line the waveform and spectrum up with the picture at 800 pixels a second.
import path from 'node:path';
import {ensureDir, ffmpegOk, pool} from '../study/lib.mjs';
import {slateBoxes} from '../study/slate.mjs';
import {makeCode} from './frames.mjs';

export const SOUND_SHEET = {seconds: 2, width: 1600, wave: 200, spectrum: 440, head: 56};

const STEP = 0.01;
const FLOOR_DB = -80;
const NEAR_SILENCE_DB = -55;
const HIT_MIN_DB = -45;

const clean = (n) => Math.round(n * 1e6) / 1e6;
const round = (n, digits) => {
  const f = 10 ** digits;
  const v = Math.round(Number(n) * f) / f;
  return Object.is(v, -0) ? 0 : v;
};

// One second-order biquad section with the RBJ cookbook coefficients, Butterworth Q by default.
function biquad(samples, rate, type, freq, q = Math.SQRT1_2) {
  const out = new Float32Array(samples.length);
  if (!(rate > 0) || !(freq > 0)) return out;
  const f = Math.min(freq, rate * 0.499);
  const w0 = (2 * Math.PI * f) / rate;
  const cos = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  const low = type === 'low';
  const b0 = low ? (1 - cos) / 2 : (1 + cos) / 2;
  const b1 = low ? 1 - cos : -(1 + cos);
  const b2 = b0;
  const a0 = 1 + alpha;
  const a1 = -2 * cos;
  const a2 = 1 - alpha;
  const B0 = b0 / a0;
  const B1 = b1 / a0;
  const B2 = b2 / a0;
  const A1 = a1 / a0;
  const A2 = a2 / a0;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    const y = B0 * x + B1 * x1 + B2 * x2 - A1 * y1 - A2 * y2;
    out[i] = y;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
  }
  return out;
}

/** Split mono samples into three frequency bands: low under 150 Hz, mid 150 to 2500 Hz, high above 2500 Hz. */
export function bands(samples, rate) {
  const src = samples instanceof Float32Array ? samples : Float32Array.from(samples || []);
  const low = biquad(src, rate, 'low', 150);
  const high = biquad(src, rate, 'high', 2500);
  const mid = biquad(biquad(src, rate, 'high', 150), rate, 'low', 2500);
  return {low, mid, high};
}

function rmsDb(samples, start, end) {
  if (!(end > start)) return FLOOR_DB;
  let sum = 0;
  for (let i = start; i < end; i++) {
    const v = samples[i];
    sum += v * v;
  }
  const rms = Math.sqrt(sum / (end - start));
  if (!(rms > 0)) return FLOOR_DB;
  return Math.max(FLOOR_DB, 20 * Math.log10(rms));
}

function levelSeries(samples, rate) {
  const win = Math.max(1, Math.round(rate * STEP));
  const count = Math.ceil(samples.length / win);
  const out = new Float64Array(count);
  for (let i = 0; i < count; i++) out[i] = rmsDb(samples, i * win, Math.min(samples.length, (i + 1) * win));
  return out;
}

function priorMean(levels, i, span = 8) {
  const have = Math.min(span, i);
  let sum = (span - have) * FLOOR_DB;
  for (let j = i - have; j < i; j++) sum += levels[j];
  return sum / span;
}

function peakAfter(levels, i, span = 6) {
  let peak = FLOOR_DB;
  const end = Math.min(levels.length, i + span);
  for (let j = i; j < end; j++) if (levels[j] > peak) peak = levels[j];
  return peak;
}

function median(values) {
  const a = Array.from(values, Number).sort((x, y) => x - y);
  const mid = a.length >> 1;
  return a.length % 2 ? a[mid] : (a[mid - 1] + a[mid]) / 2;
}

function suddenFrames(motion) {
  const out = [];
  if (!motion || typeof motion.length !== 'number') return out;
  let last = -Infinity;
  for (let i = 1; i < motion.length; i++) {
    const m = Number(motion[i]);
    if (!(m >= 3)) continue;
    if (i - last <= 4) continue;
    const from = Math.max(0, i - 12);
    const prev = Array.from(motion.slice(from, i), Number).filter(Number.isFinite);
    if (!prev.length) continue;
    if (m + 1e-12 >= 2.2 * median(prev)) {
      out.push(i);
      last = i;
    }
  }
  return out;
}

function nearestPicture(t, frames, fps) {
  let best = null;
  for (const frame of frames) {
    const p = {t: frame / fps, frame};
    const d = Math.abs(t - p.t);
    if (!best || d < best.d) best = {p, d};
  }
  if (!best) return null;
  const diff = Math.round((t - best.p.t) * fps) || 0;
  if (Math.abs(diff) > 8) return null;
  return {t: round(best.p.t, 3), frames: diff};
}

/** Find sound onsets in mono samples: [{t, rise, level, band, picture}], merged within 90 ms, timed against motion. */
export function findHits(samples, rate, {motion = [], fps = 30} = {}) {
  if (!samples || !samples.length || !(rate > 0)) return [];
  const levels = levelSeries(samples, rate);
  const candidates = [];
  for (let i = 0; i < levels.length; i++) {
    const level = levels[i];
    if (!(level > HIT_MIN_DB)) continue;
    const prev = i > 0 ? levels[i - 1] : FLOOR_DB;
    if (!(level > prev + 1e-9)) continue;
    const base = priorMean(levels, i, 8);
    const rise = level - base;
    if (rise >= 7 || prev <= NEAR_SILENCE_DB) candidates.push({i, rise});
  }
  if (!candidates.length) return [];

  const merged = [];
  for (const c of candidates) {
    const last = merged[merged.length - 1];
    if (last && c.i - last.i < 9) {
      if (c.rise > last.rise) merged[merged.length - 1] = c;
    } else {
      merged.push(c);
    }
  }

  const split = bands(samples, rate);
  const winLevels = {
    low: levelSeries(split.low, rate),
    mid: levelSeries(split.mid, rate),
    high: levelSeries(split.high, rate),
  };
  const pictures = suddenFrames(motion);
  const rateFps = fps > 0 ? fps : 30;
  return merged.map((c) => {
    const t = round(c.i * STEP, 3);
    let band = 'low';
    let bestRise = -Infinity;
    for (const name of ['low', 'mid', 'high']) {
      const series = winLevels[name];
      const rise = peakAfter(series, c.i, 6) - priorMean(series, c.i, 8);
      if (rise > bestRise) {
        bestRise = rise;
        band = name;
      }
    }
    return {
      t,
      rise: round(c.rise, 1),
      level: round(peakAfter(levels, c.i, 6), 1),
      band,
      picture: nearestPicture(t, pictures, rateFps),
    };
  });
}

/** Prompt lines for detected hits, giving time, rise, peak level, band and picture timing. */
export function hitsText(hits) {
  if (!Array.isArray(hits)) return [];
  return hits.map((h) => {
    const rise = Number(h.rise);
    const sign = rise >= 0 ? '+' : '';
    const band = String(h.band || '').padEnd(5);
    let tail = 'no picture change near it';
    if (h.picture) {
      const p = h.picture;
      const frames = Number(p.frames) || 0;
      const head = `picture ${Number(p.t).toFixed(3)} s, `;
      if (frames === 0) tail = `${head}together`;
      else if (frames > 0) tail = `${head}sound ${frames} frame${frames === 1 ? '' : 's'} late`;
      else {
        const n = Math.abs(frames);
        tail = `${head}sound ${n} frame${n === 1 ? '' : 's'} early`;
      }
    }
    return `  ${Number(h.t).toFixed(3)} s  ${sign}${rise.toFixed(1)} dB  ${Number(h.level).toFixed(1)} dBFS  ${band} ${tail}`;
  });
}

/** One line per second: RMS level, band energy shares and a 20-character bar from -60 to 0 dBFS. */
export function secondsTable(samples, rate) {
  const lines = ['  sec   level dBFS   band energy shares   level bar (-60 to 0 dBFS)'];
  if (!samples || !samples.length || !(rate > 0)) return lines;
  const split = bands(samples, rate);
  const seconds = Math.ceil(samples.length / rate);
  for (let s = 0; s < seconds; s++) {
    const start = Math.min(samples.length, Math.round(s * rate));
    const end = Math.min(samples.length, Math.round((s + 1) * rate));
    if (!(end > start)) break;
    const level = rmsDb(samples, start, end);
    let eLow = 0;
    let eMid = 0;
    let eHigh = 0;
    for (let i = start; i < end; i++) {
      const l = split.low[i];
      const m = split.mid[i];
      const h = split.high[i];
      eLow += l * l;
      eMid += m * m;
      eHigh += h * h;
    }
    const total = eLow + eMid + eHigh;
    const pct = [0, 0, 0];
    if (total > 0) {
      const raw = [(eLow / total) * 100, (eMid / total) * 100, (eHigh / total) * 100];
      for (let k = 0; k < 3; k++) pct[k] = Math.floor(raw[k]);
      let left = 100 - pct[0] - pct[1] - pct[2];
      const order = [0, 1, 2].sort((a, b) => raw[b] - pct[b] - (raw[a] - pct[a]) || a - b);
      for (let k = 0; k < left; k++) pct[order[k % 3]]++;
    }
    const frac = Math.max(0, Math.min(1, (level + 60) / 60));
    const filled = Math.round(frac * 20);
    const bar = '#'.repeat(filled) + '.'.repeat(20 - filled);
    lines.push(
      `  ${s} s   ${level.toFixed(1)} dBFS   low ${pct[0]}%  mid ${pct[1]}%  high ${pct[2]}%   ${bar}`,
    );
  }
  return lines;
}

/** Split a duration into sheet pieces of `seconds`; a trailing rest under 0.1 s gets no sheet. */
export function soundPlan({duration, seconds = 2}) {
  const total = Number(duration);
  const piece = Number(seconds);
  if (!(total > 0) || !(piece > 0)) return [];
  const plan = [];
  for (let k = 0; ; k++) {
    const from = clean(k * piece);
    if (from >= total - 1e-9) break;
    const whole = clean(from + piece);
    const index = plan.length + 1;
    const file = `s-${String(index).padStart(2, '0')}.jpg`;
    if (whole <= total + 1e-9) {
      plan.push({index, file, from, to: clean(Math.min(whole, total))});
    } else {
      if (clean(total - from) >= 0.1 - 1e-9) plan.push({index, file, from, to: clean(total)});
      break;
    }
  }
  return plan;
}

/** Write one aligned picture + waveform + spectrum JPEG per sound piece, pad the last with silence and black. */
export async function soundSheets(file, dir, {duration, rand = Math.random}) {
  ensureDir(dir);
  const plan = soundPlan({duration, seconds: SOUND_SHEET.seconds});
  if (!plan.length) return [];
  const {width, wave, spectrum, head, seconds} = SOUND_SHEET;
  const every = 0.25;
  const pics = Math.round(seconds / every);
  const picW = width / pics;
  const picH = Math.round((picW * 9) / 16 / 2) * 2;
  const totalH = head + picH + wave + spectrum;
  const coded = plan.map((entry) => ({...entry, code: makeCode(3, rand)}));

  await pool(coded, 3, async (entry) => {
    const length = Math.max(0, Math.min(seconds, entry.to - entry.from));
    const boxes = slateBoxes(entry.code, width, head);
    const graph = [
      `[0:v]fps=${1 / every},scale=${picW}:${picH}:force_original_aspect_ratio=decrease,pad=${picW}:${picH}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,tpad=stop_mode=add:stop_duration=${seconds}:color=black,tile=${pics}x1:color=black[pics]`,
      `[0:a]atrim=duration=${seconds},asetpts=PTS-STARTPTS,apad=whole_dur=${seconds},asplit=2[a1][a2]`,
      `[a1]showwavespic=s=${width}x${wave}:split_channels=0:colors=white:draw=full[wave]`,
      // start and stop fold the picture over with a log scale, so the top is cut by the sample rate instead
      `[a2]aresample=32000,showspectrumpic=s=${width}x${spectrum}:legend=0:fscale=log:scale=log:drange=90[spec]`,
      `[pics][wave][spec]vstack=inputs=3,pad=${width}:${totalH}:0:${head}:black,${boxes},format=yuvj420p[v]`,
    ].join(';');
    await ffmpegOk(
      ['-y', '-ss', String(entry.from), '-t', String(length), '-i', file, '-filter_complex', graph, '-map', '[v]', '-frames:v', '1', '-q:v', '2', path.join(dir, entry.file)],
      'sound sheets',
    );
  });
  return coded;
}

/** Write the soundtrack slowed by `speed` with the same pitch as a 160 kbps mp3 with no metadata. */
export async function slowSound(file, out, {speed = 0.5} = {}) {
  ensureDir(path.dirname(out));
  await ffmpegOk(
    [
      '-y', '-i', file, '-vn', '-map', '0:a:0',
      '-af', `atempo=${Number(speed)}`,
      '-c:a', 'libmp3lame', '-b:a', '160k',
      '-map_metadata', '-1', '-fflags', '+bitexact', '-id3v2_version', '0', '-write_id3v1', '0',
      out,
    ],
    'slow sound',
  );
  return out;
}
