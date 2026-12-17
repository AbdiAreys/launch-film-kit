// Movement, rest and sound level of a finished film: motion energy per frame, audio RMS per 50 ms, frozen openings,
// long stills, weak endings, flat pacing, loudness limits and whether cuts have an audible onset. Pure functions.

/** Mean absolute difference of two equal-length byte frames (0..255). */
export const meanAbsDiff = (a, b) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return a.length ? sum / a.length : 0;
};

/** Motion energy per frame: 0 for the first frame, then mean absolute difference from the frame before. */
export const motionSeries = (frames) => {
  const out = new Float64Array(frames.length);
  for (let i = 1; i < frames.length; i++) out[i] = meanAbsDiff(frames[i - 1], frames[i]);
  return Array.from(out);
};

/** RMS amplitude per step (50 ms by default) of mono float audio samples. */
export const audioRms = (samples, sampleRate, stepMs = 50) => {
  const window = Math.max(1, Math.round((sampleRate * stepMs) / 1000));
  const out = [];
  for (let start = 0; start < samples.length; start += window) {
    const end = Math.min(samples.length, start + window);
    let sum = 0;
    for (let i = start; i < end; i++) sum += samples[i] * samples[i];
    out.push(Math.sqrt(sum / (end - start)));
  }
  return out;
};

/** Maximal stretches with no movement: [{from, to, duration, ending}]. `ending` means the stretch reaches the end. */
export const findStills = (diffs, fps, duration, stillMax = 0.5) => {
  const n = diffs.length;
  const total = Number.isFinite(duration) && duration > 0 ? duration : n / fps;
  const out = [];
  let start = null;
  for (let i = 1; i < n; i++) {
    const still = diffs[i] <= stillMax;
    if (still && start === null) start = i - 1;
    if (!still && start !== null) {
      out.push({from: start / fps, to: i / fps, duration: (i - start) / fps, ending: false});
      start = null;
    }
  }
  if (start !== null) {
    const to = Math.min(total, n / fps);
    out.push({from: start / fps, to, duration: to - start / fps, ending: true});
  }
  return out;
};

/** True when every value sits within 15% of their mean (all zero counts as flat). */
export const within15 = (values) => {
  if (!values.length) return true;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (Math.abs(mean) < 1e-9) return values.every((v) => Math.abs(v) < 1e-9);
  return values.every((v) => Math.abs(v - mean) <= 0.15 * mean + 1e-9);
};

const quarterStats = (diffs, fps, cuts, duration) => {
  const q = duration / 4;
  const list = [];
  for (let k = 0; k < 4; k++) {
    const from = k * q;
    const to = (k + 1) * q;
    const cutCount = cuts.filter((t) => t >= from - 1e-9 && t < to - 1e-9).length;
    const energies = [];
    for (let i = 1; i < diffs.length; i++) {
      const t = i / fps;
      if (t >= from - 1e-9 && t < to - 1e-9) energies.push(diffs[i]);
    }
    const motion = energies.length ? energies.reduce((a, b) => a + b, 0) / energies.length : 0;
    list.push({from, to, cuts: cutCount, cutRate: q > 0 ? cutCount / q : 0, motion});
  }
  return list;
};

/**
 * Picture energy findings: a frozen poster (first 0.5 s with no movement), the longest still stretch over 3 s that is
 * not the ending, an ending that holds under 1 s, and no pace contrast across the four quarters of the film.
 */
export const pictureEnergyFindings = ({diffs, fps, cuts = [], duration, stillMax = 0.5}) => {
  const total = Number.isFinite(duration) && duration > 0 ? duration : diffs.length / fps;
  const stills = findStills(diffs, fps, total, stillMax);
  const findings = [];

  const upto = Math.min(diffs.length - 1, Math.round(0.5 * fps));
  const opening = diffs.slice(1, upto + 1);
  if (opening.length && opening.every((d) => d <= stillMax)) {
    findings.push({level: 'warn', time: 0, rule: 'frozen-poster', msg: 'Frozen poster: nothing moves in the first 0.5 s.'});
  }

  let longest = null;
  for (const s of stills) if (!s.ending && (!longest || s.duration > longest.duration)) longest = s;
  if (longest && longest.duration > 3 + 1e-9) {
    findings.push({
      level: 'warn',
      time: longest.from,
      rule: 'still-stretch',
      msg: `Still for ${longest.duration.toFixed(1)} s with no movement at all (over the 3 s limit) and it is not the ending.`,
    });
  }

  const ending = stills.find((s) => s.ending) ?? null;
  const hold = ending ? ending.duration : 0;
  if (hold < 1 - 1e-9) {
    findings.push({
      level: 'warn',
      time: ending ? ending.from : Math.max(0, total - 0.5),
      rule: 'ending-hold',
      msg: `The ending holds for ${hold.toFixed(2)} s; give the last card at least 1 s.`,
    });
  }

  const quarters = quarterStats(diffs, fps, cuts, total);
  const uniformCuts = within15(quarters.map((q) => q.cutRate));
  const uniformMotion = within15(quarters.map((q) => q.motion));
  const pace = {uniformCuts, uniformMotion, noContrast: uniformCuts && uniformMotion};
  if (pace.noContrast) {
    findings.push({level: 'warn', time: null, rule: 'pace', msg: 'No contrast: nothing speeds up or rests.'});
  }
  return {findings, stills, ending, quarters, pace};
};

/** Loudness and peak findings. Quiet and clipped enough to fail are errors; outside the target band is a warning. */
export const loudnessFindings = ({hasAudio, loudness}) => {
  if (!hasAudio) return [{level: 'error', time: null, rule: 'no-audio', msg: 'No audio track: the film is silent.'}];
  const out = [];
  if (!loudness || !Number.isFinite(loudness.lufs)) {
    out.push({level: 'warn', time: null, rule: 'loudness', msg: 'Could not measure the integrated loudness.'});
  } else if (loudness.lufs < -22 - 1e-9) {
    out.push({level: 'error', time: null, rule: 'loudness', msg: `Integrated loudness is ${loudness.lufs.toFixed(1)} LUFS, under -22 LUFS.`});
  } else if (loudness.lufs < -17 - 1e-9 || loudness.lufs > -11 + 1e-9) {
    out.push({level: 'warn', time: null, rule: 'loudness', msg: `Integrated loudness is ${loudness.lufs.toFixed(1)} LUFS, outside -17 to -11 LUFS.`});
  }
  if (Number.isFinite(loudness?.peak)) {
    const peak = loudness.peak;
    if (peak > 0 + 1e-9) out.push({level: 'error', time: null, rule: 'true-peak', msg: `True peak is ${peak.toFixed(1)} dBTP, over 0 dBTP.`});
    else if (peak > -0.5 + 1e-9) out.push({level: 'warn', time: null, rule: 'true-peak', msg: `True peak is ${peak.toFixed(1)} dBTP, over -0.5 dBTP.`});
  }
  return out;
};

/** Share of cuts with an audible RMS rise (at least double and above -40 dBFS) within a couple of frames. */
export const onsetShare = (cuts, rms, {step = 0.05, fps = 30, toleranceFrames = 2} = {}) => {
  const onsets = [];
  for (let i = 1; i < rms.length; i++) {
    if (rms[i] >= 0.01 && rms[i] >= rms[i - 1] * 2 - 1e-12) onsets.push({start: i * step, end: (i + 1) * step, time: i * step});
  }
  const tol = toleranceFrames / fps;
  let withOnset = 0;
  for (const t of cuts) {
    if (onsets.some((o) => o.start <= t + tol + 1e-9 && o.end >= t - tol - 1e-9)) withOnset++;
  }
  return {cuts: cuts.length, withOnset, share: cuts.length ? withOnset / cuts.length : null, onsets: onsets.map((o) => o.time)};
};

/** Every sound finding, with the onset share as a report-only line. */
export const soundFindings = ({hasAudio, loudness, rms = [], cuts = [], fps = 30, rmsStep = 0.05}) => {
  const findings = loudnessFindings({hasAudio, loudness});
  if (!hasAudio) return {findings, onset: null};
  const onset = rms.length && cuts.length ? onsetShare(cuts, rms, {step: rmsStep, fps}) : null;
  if (onset && onset.share !== null) {
    findings.push({
      level: 'info',
      time: null,
      rule: 'sound-onsets',
      msg: `Audible onset within 2 frames of ${onset.withOnset} of ${onset.cuts} cuts (${Math.round(onset.share * 100)}%).`,
    });
  }
  return {findings, onset};
};
