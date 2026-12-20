// The fixed invariant: a screen region whose picture holds across cuts, measured on 160x90 grey frames.
// A film may flip its ground at every cut when a declared region keeps the mark or the product's output through it.

const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Pixels of a fractional region of a frame, at least 2x2, row-major. */
export const crop = (frame, region, width = 160, height = 90) => {
  const x0 = clamp(Math.round(region.x * width), 0, width - 2);
  const y0 = clamp(Math.round(region.y * height), 0, height - 2);
  const x1 = clamp(Math.round((region.x + region.w) * width), x0 + 2, width);
  const y1 = clamp(Math.round((region.y + region.h) * height), y0 + 2, height);
  const out = new Float64Array((x1 - x0) * (y1 - y0));
  let k = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) out[k++] = frame[y * width + x];
  }
  return out;
};

const stats = (a) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i];
  const mean = a.length ? sum / a.length : 0;
  let sq = 0;
  for (let i = 0; i < a.length; i++) sq += (a[i] - mean) ** 2;
  return {mean, std: a.length ? Math.sqrt(sq / a.length) : 0};
};

/** Normalised cross-correlation in -1..1; 0 when either side is flat (standard deviation under 4). */
export const ncc = (a, b) => {
  if (!a.length || a.length !== b.length) return 0;
  const sa = stats(a);
  const sb = stats(b);
  if (sa.std < 4 || sb.std < 4) return 0;
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += (a[i] - sa.mean) * (b[i] - sb.mean);
  const denom = Math.sqrt(a.length * a.length * sa.std * sa.std * sb.std * sb.std);
  if (!denom) return 0;
  return clamp(dot / denom, -1, 1);
};

/** Whether the region holds across the cut at time t: compare 2 frames before and 2 frames after (clamped). */
export const holdsAt = (frames, t, fps, region, hold = 0.5) => {
  if (!frames.length) return {held: false, score: 0, flat: true};
  const at = Math.round(t * fps);
  const before = crop(frames[clamp(at - 2, 0, frames.length - 1)], region);
  const after = crop(frames[clamp(at + 2, 0, frames.length - 1)], region);
  const flat = stats(before).std < 4 || stats(after).std < 4;
  const score = Math.abs(ncc(before, after));
  return {held: !flat && score >= hold, score, flat};
};

const clock = (t) => {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
};

/**
 * Checks every cut for the fixed region. No cuts gives no findings. When fewer than `share` of the cuts hold, one
 * error names the broken cuts; otherwise there are no findings and only the per-cut list.
 */
export const invariantFindings = (frames, cuts, fps, region, {hold = 0.5, share = 0.8} = {}) => {
  const list = cuts.map((t) => {
    const r = holdsAt(frames, t, fps, region, hold);
    return {time: round(t), score: round(r.score), held: r.held, flat: r.flat};
  });
  if (!cuts.length) return {findings: [], cuts: list.map(({time, score, held}) => ({time, score, held}))};
  const held = list.filter((c) => c.held).length;
  const n = list.length;
  const findings = [];
  if (held / n < share - 1e-9) {
    const broken = list.filter((c) => !c.held).map((c) => c.time);
    const shown = broken.slice(0, 6).map(clock).join(', ');
    const pct = Math.round((held / n) * 100);
    const need = Number((share * 100).toFixed(2));
    findings.push({
      level: 'error',
      time: round(broken[0] ?? 0),
      rule: 'invariant',
      msg: `The fixed region held at ${held} of ${n} cuts (${pct}%); it must hold at ${need}% or more. Broken at: ${shown}. Keep the mark or the product's output in that region through the cut, or change score.md.`,
    });
  }
  return {findings, cuts: list.map(({time, score, held}) => ({time, score, held}))};
};

/** Reads a `- invariant: x, y, w, h` line from score.md; four fractions in 0..1 fitting inside the frame. */
export const parseInvariant = (text) => {
  const m = String(text ?? '').match(/^[ \t]*-[ \t]*invariant[ \t]*:[ \t]*(.+?)[ \t]*$/im);
  if (!m) return null;
  const parts = m[1].split(',').map((v) => v.trim());
  if (parts.length !== 4 || parts.some((v) => v === '')) return null;
  const nums = parts.map(Number);
  if (nums.some((v) => !Number.isFinite(v) || v < 0 || v > 1)) return null;
  const [x, y, w, h] = nums;
  if (x + w > 1 + 1e-9 || y + h > 1 + 1e-9) return null;
  return {x, y, w, h};
};
