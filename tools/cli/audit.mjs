// npm run audit -- <film id | video file> [--no-ocr] [--json]: measure a finished render the way a viewer on a phone
// meets it. It looks only at the video file: readability of the words on screen, flashes and glitch shots, frozen
// openings and long stills, a flat pace, loudness, clipping and whether cuts get an audible onset. One line per finding,
// worst first, with a number that matches the flags on out/audit/<name>/timeline.png.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT, capture, cli, die, loadTiming, rel, videoTarget, which} from './lib.mjs';
import {hasAudio, loudness, videoInfo} from './media.mjs';
import {decodeAudio, decodeGray, detectCuts, GRAY_H, GRAY_W} from '../audit/video.mjs';
import {audioRms, motionSeries, pictureEnergyFindings, soundFindings} from '../audit/energy.mjs';
import {cardRunFindings, detectFlashes, glitchFindings} from '../audit/flash.mjs';
import {invariantFindings, parseInvariant} from '../audit/invariant.mjs';
import {joinText, lookFindings, textFindings} from '../audit/text.mjs';

const {values: o, positionals} = cli(
  `
npm run audit -- <film id | video file> [--no-ocr] [--json] [--invariant x,y,w,h]

Measures a finished render the way a viewer on a phone meets it: text height, time on screen and contrast;
flashes and one-to-three frame glitch shots; runs of full-screen cards that flip the ground each beat; a frozen
opening, long stills and a short ending; a film whose pace never changes; loudness, true peak and whether cuts get
an audible onset.

A film id picks its newest render in out/<film>/. A video path audits any file.
--no-ocr skips the text checks. Without uv, the text checks and the timeline sheet are skipped.
--json prints the audit data instead of the readable list.
--invariant is the screen region that must hold across cuts, in fractions of the frame. A film id reads it from
films/<film>/direction/score.md when that file has one.
Half-formed words that are meant to be unreadable are declared in the film's timing.ts, with the reason: declared: [{from, to, why}].
They are listed as notes, marked "declared", and may cover at most 15% of the film.

Writes out/audit/<name>/audit.json and, with uv, out/audit/<name>/timeline.png.
Exit 1 on errors; warnings alone exit 0.
`,
  {'no-ocr': {type: 'boolean'}, json: {type: 'boolean'}, invariant: {type: 'string'}},
);

const fmtClock = (t) => {
  if (!Number.isFinite(t)) return '  -    ';
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
};
const round = (n, d = 3) => (Number.isFinite(n) ? Math.round(n * 10 ** d) / 10 ** d : n);
const lastLine = (r) => {
  const text = String(r?.err || r?.out || '')
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .pop();
  return text ? text.slice(0, 160) : '';
};

const {name, film, file} = videoTarget(positionals[0]);

let region = null;
if (o.invariant !== undefined) {
  region = parseInvariant(`- invariant: ${o.invariant}`);
  if (!region) die('--invariant needs x,y,w,h as fractions in 0..1 with x+w and y+h at most 1.');
} else if (film) {
  const scoreFile = path.join(ROOT, 'films', film, 'direction', 'score.md');
  if (fs.existsSync(scoreFile)) region = parseInvariant(fs.readFileSync(scoreFile, 'utf8'));
}

if (!which('ffmpeg') || !which('ffprobe')) die('ffmpeg and ffprobe are needed. Install ffmpeg, then run npm run doctor.');
const info = videoInfo(file);
if (!info || !info.width || !info.height) die(`ffprobe could not read ${rel(file)} as a video.`);
const fps = info.fps > 0 ? info.fps : 30;

const grayFrames = decodeGray(file, GRAY_W, GRAY_H);
if (!grayFrames || !grayFrames.length) die(`ffmpeg could not decode ${rel(file)} into frames.`);
const frameCount = grayFrames.length;
const duration = frameCount / fps;
const motion = motionSeries(grayFrames);
const cuts = detectCuts(file, duration);
const flash = detectFlashes(grayFrames, {fps, width: GRAY_W, height: GRAY_H});
const glitches = glitchFindings(motion, fps);
const cardRuns = cardRunFindings(grayFrames, cuts, fps);
const invariantResult = region ? invariantFindings(grayFrames, cuts, fps, region) : null;
const invariantPasses = Boolean(invariantResult && invariantResult.findings.length === 0);
const keptCardRuns = region && invariantPasses ? [] : cardRuns;
const energy = pictureEnergyFindings({diffs: motion, fps, cuts, duration});
const audioPresent = hasAudio(file);
const loud = audioPresent ? loudness(file) : null;
const pcm = audioPresent ? decodeAudio(file, 16000) : null;
const rms = pcm ? audioRms(pcm, 16000, 50) : [];
const sound = soundFindings({hasAudio: audioPresent, loudness: loud, rms, cuts, fps, rmsStep: 0.05});

const outDir = path.join(ROOT, 'out', 'audit', name);
fs.mkdirSync(outDir, {recursive: true});
const ocrFile = path.join(outDir, 'ocr.json');
const auditFile = path.join(outDir, 'audit.json');
const timelineFile = path.join(outDir, 'timeline.png');
const hasUv = Boolean(which('uv'));
const notes = [];
let ocrData = null;
let ocrRan = false;

if (!o['no-ocr']) {
  if (!hasUv) {
    notes.push('uv is not installed: text checks and the timeline sheet were skipped.');
  } else {
    const r = capture('uv', ['run', path.join(ROOT, 'tools', 'audit', 'ocr.py'), file, '--fps', '6', '--json', ocrFile], {cwd: ROOT});
    if (r.ok && fs.existsSync(ocrFile)) {
      try {
        ocrData = JSON.parse(fs.readFileSync(ocrFile, 'utf8'));
        ocrRan = true;
      } catch {
        notes.push('OCR output could not be read: text checks were skipped.');
      }
    } else {
      const tail = lastLine(r);
      notes.push(`OCR failed, so text checks were skipped${tail ? ` (${tail})` : ''}.`);
    }
  }
} else if (!hasUv) {
  notes.push('uv is not installed: the timeline sheet was skipped.');
}

const edges = [0, ...cuts.filter((t) => t > 0 && t < duration), duration];
const shots = edges.slice(1).map((to, i) => ({from: edges[i], to}));
let appearances = [];
let textFindingsList = [];
let declared = [];
if (film && fs.existsSync(path.join(ROOT, 'films', film, 'timing.ts'))) {
  const {TIMING, declaredProblems} = await loadTiming(film);
  const bad = declaredProblems(TIMING);
  // the frames of timing.ts only fit a render of the whole film
  const whole = Math.abs(duration - TIMING.grid.seconds) < 0.25;
  if (bad.length) textFindingsList = bad.map((p) => ({level: 'error', time: null, rule: 'declared', msg: `timing.ts: ${p}. Nothing counts as declared until this is fixed.`}));
  else if (whole) declared = (TIMING.declared ?? []).map((d) => ({from: d.from / 30, to: d.to / 30, why: d.why}));
  else if (TIMING.declared?.length) notes.push('This render is not the whole film, so what timing.ts declares was not used.');
}
if (ocrRan && ocrData?.frames?.length) {
  appearances = joinText(ocrData.frames, {duration});
  textFindingsList = [...textFindingsList, ...textFindings(appearances, {shots, declared}), ...lookFindings(ocrData.frames)];
}

const rank = {error: 0, warn: 1, info: 2};
const found = [...flash.findings, ...glitches, ...keptCardRuns, ...(invariantResult?.findings ?? []), ...energy.findings, ...sound.findings, ...textFindingsList];
const sorted = found
  .map((f, i) => ({f, i}))
  .sort((a, b) => rank[a.f.level] - rank[b.f.level] || (a.f.time ?? Infinity) - (b.f.time ?? Infinity) || a.i - b.i)
  .map(({f}) => f);
const numbered = sorted.map((f, i) => ({n: i + 1, level: f.level, time: Number.isFinite(f.time) ? round(f.time, 3) : null, rule: f.rule, msg: f.msg}));
const errors = numbered.filter((f) => f.level === 'error').length;
const warnings = numbered.filter((f) => f.level === 'warn').length;
const infos = numbered.filter((f) => f.level === 'info').length;

const result = {
  version: 1,
  name,
  file: file === ROOT || file.startsWith(ROOT + path.sep) ? rel(file) : file,
  duration: round(duration),
  video: {
    width: info.width,
    height: info.height,
    fps: round(fps),
    frames: frameCount,
    duration: round(duration),
    hasAudio: audioPresent,
  },
  cuts: cuts.map((t) => round(t)),
  motion: motion.map((v) => round(v)),
  rms: rms.map((v) => round(v, 4)),
  rmsStep: 0.05,
  loudness: loud ? {lufs: round(loud.lufs, 2), peak: round(loud.peak, 2)} : null,
  flash: {
    transitions: flash.transitions.length,
    flashes: flash.flashes.length,
    findings: flash.findings.map((f) => ({level: f.level, time: round(f.time), msg: f.msg})),
  },
  glitches: glitches.map((f) => ({level: f.level, time: round(f.time), msg: f.msg})),
  invariant: invariantResult
    ? {
        region,
        held: invariantResult.cuts.filter((c) => c.held).length,
        total: invariantResult.cuts.length,
        cuts: invariantResult.cuts,
      }
    : null,
  energy: {
    stills: energy.stills.map((s) => ({from: round(s.from), to: round(s.to), duration: round(s.duration), ending: s.ending})),
    ending: energy.ending ? {from: round(energy.ending.from), to: round(energy.ending.to), duration: round(energy.ending.duration)} : null,
    quarters: energy.quarters.map((q) => ({from: round(q.from), to: round(q.to), cuts: q.cuts, cutRate: round(q.cutRate), motion: round(q.motion)})),
    pace: energy.pace,
  },
  sound: {
    onset: sound.onset ? {cuts: sound.onset.cuts, withOnset: sound.onset.withOnset, share: round(sound.onset.share)} : null,
  },
  ocr: {ran: ocrRan, fps: 6, frames: ocrData?.frames ?? []},
  appearances,
  findings: numbered,
  summary: {errors, warnings, notes: infos},
  sheet: hasUv ? rel(timelineFile) : null,
  notes,
};

let sheetDrawn = false;
if (hasUv) {
  fs.writeFileSync(auditFile, JSON.stringify(result, null, 2) + '\n');
  const r = capture('uv', ['run', path.join(ROOT, 'tools', 'audit', 'timeline.py'), file, '--data', auditFile, '--out', timelineFile], {cwd: ROOT});
  if (r.ok && fs.existsSync(timelineFile)) {
    sheetDrawn = true;
    result.sheet = rel(timelineFile);
  } else {
    const tail = lastLine(r);
    notes.push(`The timeline sheet could not be drawn${tail ? ` (${tail})` : ''}.`);
    result.sheet = null;
  }
}
if (!sheetDrawn) result.sheet = null;
fs.writeFileSync(auditFile, JSON.stringify(result, null, 2) + '\n');

if (o.json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const labels = {error: 'ERROR', warn: 'warn ', info: 'info '};
  for (const f of numbered) console.log(`#${String(f.n).padStart(2, '0')}  ${labels[f.level] ?? 'info '}  ${fmtClock(f.time)}  ${f.msg}`);
  if (result.invariant) {
    const {region: r, held, total} = result.invariant;
    console.log(`Fixed region ${r.x},${r.y},${r.w},${r.h} held at ${held} of ${total} cuts.`);
  }
  const notePart = infos ? `, ${infos} note${infos === 1 ? '' : 's'}` : '';
  console.log(`${name}: ${errors ? 'FAIL' : 'pass'}, ${errors} error${errors === 1 ? '' : 's'}, ${warnings} warning${warnings === 1 ? '' : 's'}${notePart}`);
  if (sheetDrawn) console.log(`sheet: ${result.sheet}`);
  for (const n of result.notes) console.log(n);
}
process.exit(errors ? 1 : 0);
