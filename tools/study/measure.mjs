// Step 1: measure a film with no model involved. Facts, cuts, loudness, tempo, contact sheets and per-cut frame sheets.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ensureDir, ffmpeg, ffmpegOk, filterEscape, findFont, fmtTime, probe, readJson, run, writeJson} from './lib.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CUT_THRESHOLD = 0.3;
export const SHEET_SIDE_FRAMES = 4;

/** Hard cuts by scene detection: seconds, ascending. Blind spots: continuous zooms, match moves; strobe frames count as cuts. */
export async function detectCuts(file, thresh = CUT_THRESHOLD) {
  const r = await ffmpeg(['-i', file, '-an', '-vf', `select='gt(scene,${thresh})',showinfo`, '-f', 'null', '-']);
  if (r.code !== 0) throw new Error(`scene detection failed: ${r.stderr.trim().split('\n').slice(-2).join(' | ')}`);
  return parseShowinfoTimes(r.stderr);
}

export function parseShowinfoTimes(stderr) {
  const out = [];
  for (const m of stderr.matchAll(/pts_time:\s*([0-9.]+)/g)) out.push(Number(m[1]));
  return [...new Set(out)].sort((a, b) => a - b);
}

/** Integrated loudness (LUFS), loudness range (LU), true peak (dBFS) from ffmpeg's ebur128 summary. */
export async function measureLoudness(file) {
  const r = await ffmpeg(['-nostats', '-i', file, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  return parseEbur128(r.stderr);
}

export function parseEbur128(stderr) {
  const i = stderr.lastIndexOf('Summary:');
  const s = i >= 0 ? stderr.slice(i) : stderr;
  const num = (re) => {
    const m = s.match(re);
    return m ? Number(m[1]) : null;
  };
  return {
    integrated: num(/\bI:\s*(-?[0-9.]+)\s*LUFS/),
    range: num(/\bLRA:\s*([0-9.]+)\s*LU/),
    truePeak: num(/\bPeak:\s*(-?[0-9.]+)\s*dBFS/),
  };
}

/** Stretches of near-silence: [{start, end, duration}]. */
export async function detectSilences(file, noiseDb = -50, minLen = 0.25) {
  const r = await ffmpeg(['-nostats', '-i', file, '-vn', '-af', `silencedetect=noise=${noiseDb}dB:d=${minLen}`, '-f', 'null', '-']);
  return parseSilences(r.stderr);
}

export function parseSilences(stderr) {
  const out = [];
  let start = null;
  for (const m of stderr.matchAll(/silence_(start|end):\s*(-?[0-9.]+)/g)) {
    if (m[1] === 'start') start = Math.max(0, Number(m[2]));
    else if (start !== null) {
      out.push({start, end: Number(m[2]), duration: Number(m[2]) - start});
      start = null;
    }
  }
  return out;
}

/** Tempo, key and the beat grid from tools/sound/analyze.py (not edited here). Returns null with a reason when it cannot run. */
export async function analyzeMusic(file, jsonOut) {
  const script = path.join(REPO, 'tools', 'sound', 'analyze.py');
  if (!fs.existsSync(script)) return {unavailable: 'tools/sound/analyze.py is not in this checkout'};
  ensureDir(path.dirname(jsonOut));
  let r = await run('uv', ['run', script, file, '--json', jsonOut]);
  if (r.code !== 0 && /numpy/i.test(r.stderr)) r = await run('uv', ['run', '--with', 'numpy', script, file, '--json', jsonOut]);
  if (r.code !== 0 || !fs.existsSync(jsonOut)) {
    return {unavailable: `analyze.py failed: ${(r.stderr || r.stdout).trim().split('\n').slice(-1)[0] || 'no output'}`};
  }
  const j = readJson(jsonOut, {});
  return {
    bpm: j.bpm ?? (j.period ? 60 / j.period : null),
    period: j.period,
    phase: j.phase,
    firstDownbeat: j.first_downbeat,
    key: j.key ?? j.key_name ?? null,
  };
}

/** Share of cuts within tolMs of a beat and of a downbeat (4/4 assumed). */
export function cutsOnBeats(cuts, music, tolMs = 50) {
  if (!music || !music.period || !cuts.length) return null;
  const tol = tolMs / 1000;
  const dist = (t, per, ph) => {
    const d = (((t - ph) % per) + per) % per;
    return Math.min(d, per - d);
  };
  const db = music.firstDownbeat ?? music.phase;
  const onBeat = cuts.filter((t) => dist(t, music.period, music.phase) <= tol).length;
  const onDown = cuts.filter((t) => dist(t, music.period * 4, db) <= tol).length;
  return {tolMs, cuts: cuts.length, onBeat, onDownbeat: onDown, beatShare: onBeat / cuts.length, downbeatShare: onDown / cuts.length};
}

export function shotStats(cuts, duration) {
  const edges = [0, ...cuts.filter((t) => t > 0.001 && t < duration - 0.001), duration];
  const lens = edges.slice(1).map((t, i) => t - edges[i]);
  return {
    shots: lens.length,
    averageShotLength: lens.reduce((a, b) => a + b, 0) / lens.length,
    shortest: Math.min(...lens),
    longest: Math.max(...lens),
  };
}

export function sourceWarnings(info) {
  const w = [];
  if (info.height < 1080) w.push(`only ${info.width}x${info.height}: ask for a 1080p or better copy before trusting motion and type detail`);
  if (info.fps < 23.9) w.push(`only ${info.fps.toFixed(2)} fps: moves can only be timed to about ${Math.round(1000 / info.fps)} ms`);
  return w;
}

function drawLabel(fontfile, fps, size) {
  return (
    `drawtext=fontfile='${filterEscape(fontfile)}':text='f%{expr_int_format\\:round(t*${fps.toFixed(5)})\\:d\\:5}  %{pts\\:hms}'` +
    `:x=6:y=6:fontsize=${size}:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=4`
  );
}

/** Contact sheets: 2 frames a second, 10 columns, 8 rows, one sheet per 40 s, time burnt in. Returns file paths. */
export async function makeContactSheets(file, info, dir) {
  ensureDir(dir);
  const font = findFont();
  const per = 40;
  const files = [];
  const n = Math.max(1, Math.ceil(info.duration / per));
  for (let i = 0; i < n; i++) {
    const out = path.join(dir, `contact-${String(i + 1).padStart(2, '0')}.jpg`);
    if (!fs.existsSync(out)) {
      await ffmpegOk(
        ['-y', '-ss', String(i * per), '-copyts', '-i', file, '-an',
          '-vf', `fps=2,scale=320:-2,${drawLabel(font, info.fps, 13)},tile=10x8`, '-frames:v', '1', '-q:v', '3', out],
        'contact sheet',
      );
    }
    files.push(out);
  }
  return files;
}

/** One sheet per cut: SIDE frames before and SIDE from the cut on, every frame in order, frame number and time burnt into each cell; first frame of the new shot has a red border. */
export async function makeFrameSheet(file, info, cutTime, out, {side = SHEET_SIDE_FRAMES, width = 480} = {}) {
  if (fs.existsSync(out)) return out;
  const font = findFont();
  const fps = info.fps;
  const n = Math.round(cutTime * fps);
  const first = Math.max(0, n - side);
  const count = n - first + side;
  const start = Math.max(0, (first - 0.5) / fps);
  const cols = 4;
  const rows = Math.ceil(count / cols);
  ensureDir(path.dirname(out));
  const vf = [
    `trim=end_frame=${count}`,
    `scale=${width}:-2`,
    drawLabel(font, fps, 16),
    `drawbox=x=0:y=0:w=iw:h=ih:color=red@0.95:t=5:enable='between(t,${(cutTime - 0.4 / fps).toFixed(5)},${(cutTime + 0.4 / fps).toFixed(5)})'`,
    `tile=${cols}x${rows}`,
  ].join(',');
  await ffmpegOk(['-y', '-ss', start.toFixed(5), '-copyts', '-i', file, '-an', '-vf', vf, '-frames:v', '1', '-q:v', '3', out], 'frame sheet');
  return out;
}

/** A sheet of every `step`-th frame of a clip (for engines that cannot set fps), 6 columns, labelled with the clip time. */
export async function makeClipSheets(clipFile, clipInfo, dir, {step = 2, perSheet = 30, width = 320} = {}) {
  ensureDir(dir);
  const font = findFont();
  const fps = clipInfo.fps;
  const total = Math.ceil(clipInfo.duration * fps);
  const per = perSheet * step;
  const files = [];
  for (let i = 0; i * per < total; i++) {
    const out = path.join(dir, `frames-${String(i + 1).padStart(2, '0')}.jpg`);
    if (!fs.existsSync(out)) {
      const t0 = (i * per) / fps;
      const vf = `select='not(mod(n,${step}))',scale=${width}:-2,${drawLabel(font, fps, 13)},tile=6x5`;
      await ffmpegOk(['-y', '-ss', Math.max(0, t0 - 0.5 / fps).toFixed(5), '-copyts', '-i', clipFile, '-an', '-vf', vf, '-frames:v', '1', '-q:v', '3', out], 'clip sheet');
    }
    files.push(out);
  }
  return files;
}

/**
 * Step 1 for one film. Writes <dir>/measure.json and returns it. Sheets go to <dir>/contact and <dir>/frames.
 * opts.sheets=false skips the image files (dry runs).
 */
export async function measureFilm(file, dir, {sheets = true, say = () => {}} = {}) {
  ensureDir(dir);
  const cache = path.join(dir, 'measure.json');
  const old = readJson(cache);
  if (old && old.version === 2 && old.file === path.resolve(file) && old.sheetsDone === sheets) return old;
  const info = await probe(file);
  say(`  facts: ${info.width}x${info.height}, ${info.fps.toFixed(3)} fps, ${info.duration.toFixed(2)} s`);
  const warnings = sourceWarnings(info);
  const cuts = await detectCuts(file);
  const stats = shotStats(cuts, info.duration);
  say(`  cuts: ${cuts.length}, average shot length ${stats.averageShotLength.toFixed(2)} s`);
  let loudness = null;
  let silences = [];
  let music = null;
  if (info.hasAudio) {
    loudness = await measureLoudness(file);
    silences = await detectSilences(file);
    say(`  loudness: ${loudness.integrated} LUFS, LRA ${loudness.range}, true peak ${loudness.truePeak}`);
    music = await analyzeMusic(file, path.join(dir, 'music.json'));
    say(music.unavailable ? `  tempo: not measured (${music.unavailable})` : `  tempo: ${music.bpm?.toFixed(1)} BPM, key ${music.key ?? 'n/a'}`);
  } else {
    warnings.push('no audio track');
  }
  const onBeats = music && !music.unavailable ? cutsOnBeats(cuts, music) : null;
  const result = {
    version: 2,
    file: path.resolve(file),
    sheetsDone: sheets,
    info,
    warnings,
    cuts,
    stats,
    loudness,
    silences,
    music,
    cutsOnBeats: onBeats,
    contactSheets: [],
    frameSheets: [],
  };
  if (sheets) {
    say('  contact sheets and frame sheets (every frame around every cut)...');
    result.contactSheets = (await makeContactSheets(file, info, path.join(dir, 'contact'))).map((f) => path.relative(dir, f).split(path.sep).join('/'));
    for (const t of cuts) {
      const out = path.join(dir, 'frames', `cut-${fmtTime(t, 3).replace(':', 'm')}-f${Math.round(t * info.fps)}.jpg`);
      await makeFrameSheet(file, info, t, out);
      result.frameSheets.push({time: t, frame: Math.round(t * info.fps), file: path.relative(dir, out).split(path.sep).join('/')});
    }
  }
  writeJson(cache, result);
  return result;
}

export function describeMeasure(m) {
  const L = [];
  L.push(`${m.info.width}x${m.info.height}, ${m.info.fps.toFixed(3)} fps, ${m.info.duration.toFixed(2)} s`);
  L.push(`${m.stats.shots} shots by hard cuts (${m.cuts.length} cuts), average shot length ${m.stats.averageShotLength.toFixed(2)} s, shortest ${m.stats.shortest.toFixed(2)} s, longest ${m.stats.longest.toFixed(2)} s`);
  if (m.loudness) L.push(`loudness ${m.loudness.integrated} LUFS integrated, LRA ${m.loudness.range} LU, true peak ${m.loudness.truePeak} dBFS`);
  if (m.music && !m.music.unavailable) L.push(`tempo ${m.music.bpm.toFixed(1)} BPM (measured), key ${m.music.key ?? 'n/a'}`);
  if (m.cutsOnBeats) L.push(`${Math.round(m.cutsOnBeats.beatShare * 100)}% of cuts within ${m.cutsOnBeats.tolMs} ms of a beat, ${Math.round(m.cutsOnBeats.downbeatShare * 100)}% of a downbeat`);
  if (m.silences?.length) L.push(`${m.silences.length} stretches of near-silence, ${m.silences.reduce((a, s) => a + s.duration, 0).toFixed(1)} s in all`);
  return L;
}
