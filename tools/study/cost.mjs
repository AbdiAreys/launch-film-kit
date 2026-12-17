// Call, token and cost estimates. Prices are USD per 1M tokens (input / output) and were current in December 2026.
export const PRICES = {
  hydrogen: {in: 1.5, out: 7.5, free: 'has a free tier with low limits'},
  neon: {in: 3, out: 15},
  carbon: {in: 4, out: 20},
};
export const TOKENS_PER_FRAME = 258;
export const TOKENS_PER_FRAME_LOW = 66;
export const TOKENS_PER_AUDIO_SECOND = 32;

export function priceFor(model) {
  const m = String(model || '').toLowerCase().match(/(hydrogen|neon|carbon)/);
  return m ? {name: m[1], ...PRICES[m[1]]} : null;
}

export function framesFor(seconds, fps) {
  return Math.ceil(seconds * fps);
}

/** Tokens a video clip costs as input at a given sampling rate. */
export function videoTokens(seconds, fps, resolution = 'medium') {
  return framesFor(seconds, fps) * (resolution === 'low' ? TOKENS_PER_FRAME_LOW : TOKENS_PER_FRAME) + Math.ceil(seconds * TOKENS_PER_AUDIO_SECOND);
}

/**
 * Estimate a whole study. films: [{duration, clips?}]. Output tokens include thinking.
 * Returns {calls, inputTokens, outputTokens, usd (null if the model has no known price), steps:[{name, calls, input, output}]}.
 */
export function estimateStudy({films, model, fps = 24, clip = 8, resolution = 'medium', compare = true}) {
  const steps = [];
  const add = (name, calls, input, output) => steps.push({name, calls, input: Math.round(input), output: Math.round(output)});
  let clipCalls = 0;
  let clipIn = 0;
  let audioIn = 0;
  for (const f of films) {
    const n = f.clips ?? Math.max(1, Math.round(f.duration / clip));
    clipCalls += n;
    clipIn += videoTokens(f.duration, fps, resolution) + n * 1800;
    audioIn += f.duration * TOKENS_PER_AUDIO_SECOND + 1500;
  }
  add('clip logs (video at fps, with audio)', clipCalls, clipIn, clipCalls * 6500);
  add('sound pass (full audio)', films.length, audioIn, films.length * 4500);
  add('film pass (text)', films.length, films.reduce((n, f) => n + (f.clips ?? Math.max(1, Math.round(f.duration / clip))) * 1500 + 3000, 0), films.length * 5000);
  if (compare) {
    const c = films.length >= 2 ? 3 : 2;
    add('comparison (text)', c, c * (films.length * 7000 + 3000), c * 8000);
  }
  const calls = steps.reduce((n, s) => n + s.calls, 0);
  const inputTokens = steps.reduce((n, s) => n + s.input, 0);
  const outputTokens = steps.reduce((n, s) => n + s.output, 0);
  const p = priceFor(model);
  return {calls, inputTokens, outputTokens, usd: p ? (inputTokens * p.in + outputTokens * p.out) / 1e6 : null, steps};
}

export function costOf(model, inputTokens, outputTokens) {
  const p = priceFor(model);
  return p ? (inputTokens * p.in + outputTokens * p.out) / 1e6 : null;
}

export function fmtUsd(x) {
  return x == null ? 'unknown (no price for this model)' : `$${x.toFixed(2)}`;
}

export function fmtTokens(n) {
  return n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : `${Math.round(n / 1000)}k`;
}
