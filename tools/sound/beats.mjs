// Turns analyze.py's measurement of a track into film decisions: tempo against the 30 fps grid, the arrangement bar
// by bar, the two best windows to cut the film from, and a starting conform map. The CLI is tools/cli/beats.mjs.
//
// HOW THE ARRANGEMENT IS READ (all simple rules, applied to analyze.py's numbers)
//   drums      the mean of kick, snare and hats, each scaled to 0..1 across the track.
//   peak       the loudest bar by level.
//   intro      the leading bars whose level is at least 2 LU under the track's median bar level.
//   drop       the first bar after the intro whose level rises at least 3 LU over the bar before it, and whose low
//              end rises at least 2 LU, or whose level rises at least 5 LU. Every such rise counts as a drop candidate
//              when a window is chosen, so a window can start on a later quiet stretch too.
//   breakdown  between the drop and the peak, the longest run of two or more bars whose average level is at least
//              3 LU under the median of that span; if there is no such run, the single quietest bar in the span if it
//              is at least 3 LU under the median. A bar under the span median by less does not count.
//
// HOW A WINDOW IS SCORED
//   A window is a run of whole bars near --seconds (bar count within 15% of the target). It must start on a quiet bar
//   (level at least 2 LU under the track median; if no bar is that quiet, at or under the median), have a drop
//   (the rule above) between 5% and 25% through it, have a breakdown bar after that drop and before its last third
//   (at least 5 LU under the window's loudest bar), and end on a strong downbeat: the downbeat just after the last
//   bar (the next bar's kick, or the last bar's kick at the end of the track) is at least 1.25 times the track's
//   median kick, or the last bar is at or over the median level and that downbeat's kick is at least the median.
//   Windows meeting all four come first; ties are broken by how quiet the start is, how big the drop and breakdown
//   are, how strong the ending kick is, and how close the length is to --seconds.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

export const FPS = 30;

const round = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n;
const median = (list) => {
  const a = [...list].sort((x, y) => x - y);
  if (!a.length) return 0;
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

/** Frames in one beat at the film's frame rate. A beat at 100 BPM is 18 frames at 30 fps. */
export const beatFrames = (bpm, fps = FPS) => (fps * 60) / bpm;

/** Tempos between 60 and 180 BPM that makeGrid accepts: the beat is a whole number of frames at `fps` (60, 72, 75,
 * 90, 100, 112.5, 120, 150, 180 at 30 fps). */
export const gridTempos = (fps = FPS, lo = 60, hi = 180) => {
  const total = fps * 60;
  const out = [];
  for (let k = Math.ceil(total / hi); k <= Math.floor(total / lo); k++) {
    const bpm = total / k;
    if (Number.isInteger(beatFrames(bpm, fps)) && Math.abs(Number(bpm.toFixed(1)) - bpm) < 1e-9) out.push({bpm, frames: k});
  }
  return out;
};

/** Whole-frame tempos nearest to `bpm`, one each side first, then closest. `stretch` is conform.py's percentage. */
export const nearestTempos = (bpm, fps = FPS, n = 2) => {
  const all = gridTempos(fps).map((g) => ({...g, stretch: (g.bpm / bpm - 1) * 100}));
  const below = all.filter((g) => g.bpm <= bpm).sort((a, b) => b.bpm - a.bpm);
  const above = all.filter((g) => g.bpm > bpm).sort((a, b) => a.bpm - b.bpm);
  const picked = [];
  if (below[0]) picked.push(below[0]);
  if (above[0]) picked.push(above[0]);
  for (const g of all.sort((a, b) => Math.abs(a.bpm - bpm) - Math.abs(b.bpm - bpm) || a.bpm - b.bpm)) {
    if (picked.length >= n) break;
    if (!picked.includes(g)) picked.push(g);
  }
  return picked.slice(0, n).sort((a, b) => Math.abs(a.bpm - bpm) - Math.abs(b.bpm - bpm) || a.bpm - b.bpm);
};

/** Plain words for the tempo and its fit to the film grid. Returns the recommended grid tempo as well. */
export const tempoReport = (bpm, analysis = {}, fps = FPS) => {
  const frames = beatFrames(bpm, fps);
  const near = nearestTempos(bpm, fps, 2);
  const best = near[0];
  const nearestWhole = Math.round(frames);
  const off = Math.abs(frames - nearestWhole);
  const steady = [
    analysis.scatter_ms != null ? `beats scatter ${analysis.scatter_ms} ms` : null,
    analysis.scatter_ms != null && analysis.scatter_ms <= 15 ? 'tight (under 15 ms)' : analysis.scatter_ms != null ? 'loose or swung (over 15 ms)' : null,
  ].filter(Boolean);
  const halves = analysis.halves_bpm?.length === 2 ? analysis.halves_bpm : null;
  const drift = halves ? Math.abs(halves[0] - halves[1]) / bpm * 100 : 0;
  const lines = [];
  lines.push(`steadiness ${steady.join(', ') || 'not measured'}${halves ? `; halves ${halves[0]} and ${halves[1]} BPM (${drift < 0.5 ? 'steady' : 'the tempo drifts'})` : ''}`);
  lines.push(`tempo     ${round(bpm, 3)} BPM, a beat is ${round(frames, 3)} frames at ${fps} fps`);
  const gridBpm = best.bpm;
  if (off <= 0.01) {
    const exact = Math.abs(frames - nearestWhole) < 1e-6;
    lines.push(`          ${exact ? `is ${nearestWhole} frames exactly` : `rounds to ${nearestWhole} frames`} at ${fps} fps: a whole number. Nearest grid ${fmtBpm(gridBpm)} BPM is ${signed(best.stretch)}% away (${Math.abs(best.stretch) <= 1 ? 'inside' : 'over'} conform.py's 1% limit).`);
  } else {
    const list = near.map((g) => `${fmtBpm(g.bpm)} BPM (${g.frames} frames, stretch ${signed(g.stretch)}%)`).join(', ');
    const ok = near.filter((g) => Math.abs(g.stretch) <= 1);
    lines.push(`          not a whole number. Nearest whole-frame tempos: ${list}.`);
    if (ok.length) {
      const g = ok[0];
      lines.push(`          ${fmtBpm(g.bpm)} BPM is ${signed(g.stretch)}% away, inside conform.py's 1% limit: use ${fmtBpm(g.bpm)} BPM as the film's grid.`);
    } else {
      lines.push(`          All are over 1%, and conform.py refuses more than 1%: choose another grid, do not stretch.`);
    }
  }
  // If a tempo closer than 0.01 frames is not whole, still prefer the nearest whole-frame grid for makeGrid.
  const grid = gridBpm;
  return {lines, gridBpm: grid, whole: off <= 0.01, stretch: best.stretch, near, steady: (analysis.scatter_ms ?? 0) <= 15 && drift < 0.5};
};

const signed = (v) => `${v >= 0 ? '+' : ''}${round(v, 2).toFixed(2)}`;
export const fmtBpm = (v) => {
  const s = String(round(v, 3));
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
};

const scaled = (bars, key) => {
  const vals = bars.map((b) => Number(b[key] ?? 0));
  const lo = Math.min(...vals);
  const span = Math.max(...vals) - lo || 1;
  return vals.map((v) => (v - lo) / span);
};

/** Bars with the derived drum activity, the median values the rules use, and the likely intro, drop, breakdown, peak. */
export const arrangement = (bars) => {
  if (!bars?.length) return {rows: [], labels: [], markers: {}, medians: {}};
  const rows = bars.map((b) => ({...b}));
  const kick = scaled(rows, 'kick'), snare = scaled(rows, 'snare'), hats = scaled(rows, 'hats');
  rows.forEach((r, i) => {
    r._drums = (kick[i] + snare[i] + hats[i]) / 3;
  });
  const levels = rows.map((r) => r.level);
  const medLevel = median(levels);
  const medKick = median(rows.map((r) => r.kick ?? 0));
  const peakIdx = levels.indexOf(Math.max(...levels));
  const labels = rows.map(() => []);
  let introEnd = 0;
  while (introEnd < rows.length - 1 && rows[introEnd].level <= medLevel - 2) introEnd++;
  for (let i = 0; i < introEnd; i++) labels[i].push('intro');
  const isDrop = (i) =>
    i > 0 &&
    rows[i].level - rows[i - 1].level >= 3 &&
    (rows[i].low - rows[i - 1].low >= 2 || rows[i].level - rows[i - 1].level >= 5);
  let dropIdx = -1;
  for (let i = introEnd; i < rows.length; i++) {
    if (isDrop(i)) {
      dropIdx = i;
      break;
    }
  }
  if (dropIdx < 0) {
    // No clear rise after the intro: the first bar within 4 LU of the peak is the musical start.
    dropIdx = rows.findIndex((r) => r.level >= rows[peakIdx].level - 4);
  }
  if (dropIdx >= 0) labels[dropIdx].push('drop');
  let breakdown = null;
  const a = dropIdx + 1, b = peakIdx - 1;
  if (dropIdx >= 0 && b >= a) {
    const span = rows.slice(a, b + 1);
    const spanMed = median(span.map((r) => r.level));
    let bestRun = null;
    for (let i = a; i <= b; ) {
      if (rows[i].level <= spanMed - 3) {
        let j = i;
        while (j + 1 <= b && rows[j + 1].level <= spanMed - 3) j++;
        const run = {from: i, to: j, mean: rows.slice(i, j + 1).reduce((s, r) => s + r.level, 0) / (j - i + 1)};
        if (j > i && (!bestRun || run.to - run.from > bestRun.to - bestRun.from || (run.to - run.from === bestRun.to - bestRun.from && run.mean < bestRun.mean))) bestRun = run;
        i = j + 1;
      } else i++;
    }
    if (!bestRun) {
      const quietIdx = a + span.reduce((m, r, i) => (r.level < span[m].level ? i : m), 0);
      if (rows[quietIdx].level <= spanMed - 3) bestRun = {from: quietIdx, to: quietIdx, mean: rows[quietIdx].level};
    }
    if (bestRun) {
      breakdown = [bestRun.from, bestRun.to];
      for (let i = bestRun.from; i <= bestRun.to; i++) labels[i].push('breakdown');
    }
  }
  labels[peakIdx].push('peak');
  return {
    rows, labels, isDrop,
    markers: {intro: introEnd ? [0, introEnd - 1] : null, drop: dropIdx >= 0 ? dropIdx : null, breakdown, peak: peakIdx},
    medians: {level: medLevel, kick: medKick},
  };
};

/** The arrangement as a compact text chart: loudness, low end and drum activity as bars, with markers. */
export const arrangementChart = (bars) => {
  const info = arrangement(bars);
  const {rows, labels, markers} = info;
  const min = (key) => Math.min(...rows.map((r) => r[key]));
  const max = (key) => Math.max(...rows.map((r) => r[key]));
  const loLv = min('level'), hiLv = max('level'), loLow = min('low'), hiLow = max('low');
  const barOf = (v, lo, hi, width) => {
    const n = hi > lo ? Math.round(((v - lo) / (hi - lo)) * width) : 0;
    return '#'.repeat(Math.max(0, Math.min(width, n))).padEnd(width, '.');
  };
  const width = Math.max(4, String(rows.at(-1).bar).length);
  const lines = [
    `${'bar'.padStart(width)}  ${'start'.padStart(8)}  ${'level'.padStart(6)}  ${'low'.padStart(6)}  ${'drums'.padStart(5)}  ${'loudness'.padEnd(18)} ${'low end'.padEnd(14)} ${'drums'.padEnd(12)}`,
  ];
  rows.forEach((r, i) => {
    const tags = labels[i].join(' ');
    lines.push(
      `${String(r.bar).padStart(width)}  ${r.start.toFixed(3).padStart(8)}  ${r.level.toFixed(1).padStart(6)}  ${r.low.toFixed(1).padStart(6)}  ${r._drums.toFixed(2).padStart(5)}  ` +
        `${barOf(r.level, loLv, hiLv, 18)} ${barOf(r.low, loLow, hiLow, 14)} ${barOf(r._drums, 0, 1, 12)}  ${tags}`,
    );
  });
  const m = markers;
  const range = (r) => (r ? (r[0] === r[1] ? `bar ${rows[r[0]].bar}` : `bars ${rows[r[0]].bar}-${rows[r[1]].bar}`) : 'none');
  lines.push(`likely    intro ${range(m.intro)}, drop ${range(m.drop === null ? null : [m.drop, m.drop])}, breakdown ${range(m.breakdown)}, peak ${range(m.peak === null ? null : [m.peak, m.peak])}`);
  return {lines, arrangement: info, medians: info.medians};
};

const windowReasons = (rows, s, e, info) => {
  const {medians, isDrop, markers} = info;
  const n = e - s + 1;
  const startLevel = rows[s].level;
  const quiet = startLevel <= medians.level - 2 || (medians.level && startLevel <= medians.level && !rows.some((r) => r.level <= medians.level - 2));
  const drops = [];
  for (let i = s + 1; i <= e; i++) {
    const pos = (i - s) / n;
    if (isDrop(i) && pos >= 0.05 && pos <= 0.25) drops.push({i, pos, rise: rows[i].level - rows[i - 1].level});
  }
  const drop = drops.sort((a, b) => b.rise - a.rise)[0] ?? null;
  const maxLevel = Math.max(...rows.slice(s, e + 1).map((r) => r.level));
  let breakdown = null;
  if (drop) {
    for (let i = drop.i + 1; i <= e; i++) {
      const pos = (i - s) / n;
      if (pos >= 2 / 3) break;
      if (rows[i].level <= maxLevel - 5) {
        const marked = markers.breakdown && i >= markers.breakdown[0] && i <= markers.breakdown[1];
        if (!breakdown || rows[i].level < breakdown.level || (marked && !breakdown.marked)) {
          breakdown = {i, pos, level: rows[i].level, marked};
        }
      }
    }
  }
  const boundaryIdx = e + 1 < rows.length ? e + 1 : e;
  const boundary = rows[boundaryIdx];
  const endingKick = boundary.kick ?? 0;
  const ending = endingKick >= medians.kick * 1.25 || (rows[e].level >= medians.level && endingKick >= medians.kick);
  return {quiet, drop, breakdown, ending, boundary, boundaryIdx, startLevel, maxLevel, n};
};

/** The two best windows of whole bars near `seconds`, with the reason for each and what it misses if anything. */
export const suggestWindows = (bars, seconds = 45, analysis = {}) => {
  if (!bars?.length) return [];
  const info = arrangement(bars);
  const rows = info.rows;
  const barLen = analysis.bar || (rows.length > 1 ? median(rows.slice(1).map((r, i) => r.start - rows[i].start)) : 2.4);
  const target = Math.max(1, seconds / barLen);
  const minBars = Math.max(4, Math.round(target * 0.85));
  const maxBars = Math.max(minBars, Math.round(target * 1.15));
  const quietFallback = !rows.some((r) => r.level <= info.medians.level - 2);
  const candidates = [];
  for (let s = 0; s < rows.length; s++) {
    if (!(rows[s].level <= info.medians.level - 2) && !(quietFallback && rows[s].level <= info.medians.level)) continue;
    for (let n = minBars; n <= maxBars; n++) {
      const e = s + n - 1;
      if (e >= rows.length) break;
      const w = windowReasons(rows, s, e, info);
      if (!w.quiet) continue;
      const met = [w.drop, w.breakdown, w.ending].filter(Boolean).length + 1;
      const dur = n * barLen;
      const score =
        met * 100 +
        Math.min(10, info.medians.level - w.startLevel) +
        (w.drop ? Math.min(10, w.drop.rise) : 0) +
        (w.breakdown ? Math.min(10, w.maxLevel - w.breakdown.level) : 0) +
        Math.min(8, (w.boundary.kick ?? 0) / (info.medians.kick || 1) * 4) -
        Math.abs(dur - seconds) / seconds * 20;
      const reasons = [];
      if (w.drop) reasons.push(`drop at bar ${rows[w.drop.i].bar} (${Math.round(w.drop.pos * 100)}% in): +${round(w.drop.rise, 1)} LU`);
      else reasons.push('no drop between 5% and 25% in');
      if (w.breakdown) reasons.push(`breakdown at bar ${rows[w.breakdown.i].bar} (${Math.round(w.breakdown.pos * 100)}% in, before the last third): ${round(w.breakdown.level, 1)} LU, ${round(w.maxLevel - w.breakdown.level, 1)} LU under the loudest bar`);
      else reasons.push('no breakdown before the last third');
      if (w.ending) reasons.push(`ends on a strong downbeat: bar ${rows[w.boundaryIdx].bar} kick ${round(w.boundary.kick ?? 0, 2)} against a median of ${round(info.medians.kick, 2)}`);
      else reasons.push(`the ending downbeat (bar ${rows[w.boundaryIdx].bar}) is weak: kick ${round(w.boundary.kick ?? 0, 2)} against a median of ${round(info.medians.kick, 2)}`);
      reasons.unshift(`starts on a quiet bar ${rows[s].bar} (${round(w.startLevel, 1)} LU, ${round(info.medians.level - w.startLevel, 1)} LU under the median)`);
      const missing = [];
      if (!w.drop) missing.push('drop');
      if (!w.breakdown) missing.push('breakdown');
      if (!w.ending) missing.push('strong ending');
      candidates.push({
        from: rows[s].bar, to: rows[e].bar, start: round(rows[s].start, 3), end: round(rows[s].start + dur, 3), duration: round(dur, 2),
        score: round(score, 2), met, missing, reasons, quiet: true, drop: w.drop, breakdown: w.breakdown, ending: w.ending,
      });
    }
  }
  candidates.sort((a, b) => b.met - a.met || b.score - a.score || a.from - b.from || a.to - b.to);
  if (!candidates.length) return [];
  const best = candidates[0];
  const second = candidates.find((c) => c.from !== best.from) ?? candidates[1];
  return second ? [best, second] : [best];
};

/** Format one suggested window for plain output. */
export const formatWindow = (w, index) => {
  const lines = [`  ${index + 1}. bars ${w.from}-${w.to}, ${w.start.toFixed(3)} s to ${w.end.toFixed(3)} s (${w.duration} s, met ${w.met} of 4${w.missing.length ? `, missing ${w.missing.join(', ')}` : ''})`];
  for (const r of w.reasons) lines.push(`     ${r}`);
  return lines.join('\n');
};

/** A starting conform.json map for the window. Film bars past the window's end are left silent. */
export const buildConform = (analysis, window, filmBars) => {
  const have = window.to - window.from + 1;
  const bars = filmBars ?? have;
  const take = Math.min(have, bars);
  const map = [[`1-${take}`, window.from]];
  if (take < bars) map.push([`${take + 1}-${bars}`, null]);
  return {
    about: 'Starting map from npm run beats: film bars are the suggested track window. Edit the track bar numbers after listening.',
    first_downbeat: round(analysis.first_downbeat ?? 0, 4),
    map,
    tail: 0.12,
  };
};

/** Writes conform.json when the film has none, otherwise conform.suggested.json. Never overwrites either. */
export const writeConform = (soundDir, cfg) => {
  mkdirSync(soundDir, {recursive: true});
  const direct = join(soundDir, 'conform.json');
  let file = direct;
  let ok = true;
  try {
    writeFileSync(file, JSON.stringify(cfg, null, 1) + '\n', {encoding: 'utf8', flag: 'wx'});
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    ok = false;
  }
  if (ok) return {file, existed: false};
  const suggested = join(soundDir, 'conform.suggested.json');
  try {
    writeFileSync(suggested, JSON.stringify(cfg, null, 1) + '\n', {encoding: 'utf8', flag: 'wx'});
    return {file: suggested, existed: true};
  } catch (e) {
    if (e.code === 'EEXIST') return {file: suggested, existed: true, skipped: true};
    throw e;
  }
};

/** The timing.ts line for the chosen whole-frame grid. */
export const makeGridLine = (bpm, bars) => `export const G = makeGrid(${fmtBpm(bpm)}, ${bars});`;

/** Reads the JSON analyze.py wrote. Kept tiny so the CLI and tests share it. */
export const readAnalysis = (file) => JSON.parse(readFileSync(file, 'utf8'));
