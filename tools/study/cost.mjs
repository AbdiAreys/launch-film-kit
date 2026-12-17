// Call, token and cost estimates. Prices are USD per 1M tokens (input / output) and were current in December 2026.
export const PRICES = {
  hydrogen: {in: 1.5, out: 7.5, free: 'has a free tier with low limits'},
  neon: {in: 3, out: 15},
  carbon: {in: 4, out: 20},
  astra: {in: 8, cached: 0.4, out: 40, source: 'OpenAI API pricing page, checked 2026-12-16', date: '2026-12-16'},
};
export const TOKENS_PER_FRAME = 258;
export const TOKENS_PER_FRAME_LOW = 66;
export const TOKENS_PER_AUDIO_SECOND = 32;
export const ASTRA_TOKENS_PER_FRAME = 404; // four 768x432 frames are about 1,616 tokens
export const ASTRA_TOKENS_PER_AUDIO_SECOND = 20;
export const LONG_CONTEXT_TOKENS = 272000;

export function priceFor(model) {
  const m = String(model || '').toLowerCase().match(/(hydrogen|neon|carbon|astra)/);
  return m ? {name: m[1], ...PRICES[m[1]]} : null;
}

export function framesFor(seconds, fps) {
  return Math.ceil(seconds * fps);
}

/** Tokens a video clip costs as input at a given sampling rate, for gemini or astra. */
export function videoTokens(seconds, fps, resolution = 'medium', engine = 'gemini') {
  if (resolution && typeof resolution === 'object') {
    engine = resolution.engine ?? engine;
    resolution = resolution.resolution ?? 'medium';
  }
  if (engine && typeof engine === 'object') engine = engine.name || engine.engine || 'gemini';
  if (resolution === 'astra' || String(engine).toLowerCase().includes('astra')) {
    return framesFor(seconds, fps) * ASTRA_TOKENS_PER_FRAME + Math.ceil(seconds * ASTRA_TOKENS_PER_AUDIO_SECOND);
  }
  return framesFor(seconds, fps) * (resolution === 'low' ? TOKENS_PER_FRAME_LOW : TOKENS_PER_FRAME) + Math.ceil(seconds * TOKENS_PER_AUDIO_SECOND);
}

/**
 * Estimate a whole study. films: [{duration, clips?}]. Output tokens include thinking.
 * Returns {calls, inputTokens, outputTokens, usd (null if the model has no known price), steps:[{name, calls, input, output}]}.
 */
export function estimateStudy({films, model, fps = 24, clip = 8, resolution = 'medium', compare = true, engine}) {
  const steps = [];
  const add = (name, calls, input, output) => steps.push({name, calls, input: Math.round(input), output: Math.round(output)});
  const tokEngine = engine || (priceFor(model)?.name === 'astra' ? 'astra' : 'gemini');
  let clipCalls = 0;
  let clipIn = 0;
  let audioIn = 0;
  for (const f of films) {
    const n = f.clips ?? Math.max(1, Math.round(f.duration / clip));
    clipCalls += n;
    clipIn += videoTokens(f.duration, fps, resolution, tokEngine) + n * 1800;
    audioIn += f.duration * (tokEngine === 'astra' ? ASTRA_TOKENS_PER_AUDIO_SECOND : TOKENS_PER_AUDIO_SECOND) + 1500;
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
  return {calls, inputTokens, outputTokens, usd: p ? costOf(model, inputTokens, outputTokens) : null, steps};
}

/** Price a request or a total. cached is a subset of inputTokens; Astra long requests cost double in and 1.5x out. */
export function costOf(model, inputTokens, outputTokens, opts = {}) {
  const p = priceFor(model);
  if (!p) return null;
  if (p.name === 'astra') {
    const input = Number(inputTokens) || 0;
    const output = Number(outputTokens) || 0;
    const cached = Math.max(0, Math.min(Number(opts.cached) || 0, input));
    const uncached = input - cached;
    const long = opts.longContext ?? input > LONG_CONTEXT_TOKENS;
    const inRate = p.in * (long ? 2 : 1);
    const cachedRate = (p.cached ?? p.in) * (long ? 2 : 1);
    const outRate = p.out * (long ? 1.5 : 1);
    return (uncached * inRate + cached * cachedRate + output * outRate) / 1e6;
  }
  return ((Number(inputTokens) || 0) * p.in + (Number(outputTokens) || 0) * p.out) / 1e6;
}

export function fmtUsd(x) {
  return x == null ? 'unknown (no price for this model)' : `$${x.toFixed(2)}`;
}

export function fmtTokens(n) {
  return n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : `${Math.round(n / 1000)}k`;
}
