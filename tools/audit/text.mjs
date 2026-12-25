// Text readability from OCR samples: join the same line across frames into one appearance, then check letter height,
// time on screen and contrast the way a viewer on a phone meets them. Pure functions only, so every rule can be tested
// on made-up samples.

const round = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d;

/** Lowercase words for OCR matching: punctuation and spaces do not make two samples different lines. */
export const compactText = (text) =>
  String(text ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Number of words a reader sees, ignoring punctuation-only tokens. */
export const wordCount = (text) =>
  String(text ?? '')
    .trim()
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Levenshtein distance over short strings (two rows, no dependencies). */
export const editDistance = (a, b) => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let [row, next] = [Array.from({length: b.length + 1}, (_, i) => i), new Array(b.length + 1)];
  for (let i = 1; i <= a.length; i++) {
    next[0] = i;
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    [row, next] = [next, row];
  }
  return row[b.length];
};

/** Similarity of two texts in 0..1: 1 for the same string. OCR differences of 0.8 or more are the same line. */
export const similarity = (a, b) => {
  const [x, y] = [compactText(a), compactText(b)];
  if (!x && !y) return 1;
  if (!x || !y) return 0;
  return 1 - editDistance(x, y) / Math.max(x.length, y.length);
};

export const median = (values) => {
  const xs = values.filter(Number.isFinite).slice().sort((a, b) => a - b);
  if (!xs.length) return null;
  const mid = Math.floor(xs.length / 2);
  return xs.length % 2 ? xs[mid] : (xs[mid - 1] + xs[mid]) / 2;
};

const sampleStep = (frames, fallback = 1 / 6) => {
  const times = [...new Set(frames.map((f) => f.time))].sort((a, b) => a - b);
  const gaps = times.slice(1).map((t, i) => t - times[i]).filter((d) => d > 1e-9);
  return median(gaps) ?? fallback;
};

const letterKey = (text) => compactText(text).replace(/\s+/g, '');

const longestCommonSubstring = (a, b) => {
  if (!a.length || !b.length) return 0;
  let best = 0;
  let prev = new Uint16Array(b.length + 1);
  let cur = new Uint16Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : 0;
      if (cur[j] > best) best = cur[j];
    }
    [prev, cur] = [cur, prev];
  }
  return best;
};

const nearSamePlace = (a, b) => {
  const hr = b.h / Math.max(a.h, 1e-6);
  if (hr < 0.35 || hr > 2.8) return false;
  const dy = Math.abs(b.y + b.h / 2 - (a.y + a.h / 2));
  if (dy > Math.max(0.48, 1.2 * Math.max(a.h, b.h))) return false;
  const dxCenter = Math.abs(b.x + b.w / 2 - (a.x + a.w / 2));
  return dxCenter <= Math.max(0.35, 0.8 * Math.max(a.w, b.w));
};

/** How well a current OCR box continues a track, or null when it is a different line. */
const matchScore = (prev, box) => {
  if (!nearSamePlace(prev, box)) return null;
  const [a, b] = [letterKey(prev.text), letterKey(box.text)];
  if (!a || !b) return null;
  if (a === b) return 5;
  const sim = similarity(a, b);
  if (sim >= 0.8) return 3 + sim;
  const [minLen, maxLen] = [Math.min(a.length, b.length), Math.max(a.length, b.length)];
  // typed text that grows one character at a time: one line whose clock starts when it is complete
  if ((b.startsWith(a) && b.length > a.length) || (a.startsWith(b) && a.length > b.length)) {
    return 2.8 + (0.4 * minLen) / maxLen;
  }
  // typed growth with the caret or a clipped edge adding or losing a character or two
  if (maxLen >= 3 && editDistance(a, b) <= Math.max(1, Math.floor(0.2 * maxLen))) return 2.2 + sim;
  const common = longestCommonSubstring(a, b);
  if (minLen >= 3 && common / minLen >= 0.7 && maxLen / minLen <= 6) return 1 + common / minLen;
  return null;
};

const tokens = (text) => compactText(text).split(' ').filter(Boolean);
const containsWords = (big, small) => {
  const [B, A] = [tokens(big), tokens(small)];
  if (!A.length || A.length >= B.length) return false;
  for (let i = 0; i + A.length <= B.length; i++) {
    let ok = true;
    for (let j = 0; j < A.length; j++) if (B[i + j] !== A[j]) ok = false;
    if (ok) return true;
  }
  return false;
};

// a word flying into its sentence is one transient box; the sentence that holds the same words on screen is its appearance
const dropFragments = (apps) => {
  const over = (a, b) => {
    const [a0, b0] = [a._seenFrom ?? a.from, b._seenFrom ?? b.from];
    return Math.min(a.to, b.to) > Math.max(a0, b0) + 1e-6;
  };
  return apps.filter((a) => !apps.some((b) => b !== a && b.words > a.words && over(a, b) && containsWords(b.text, a.text)));
};

/** How long, in seconds, a line stood in one place at one size: the longest run of neighbouring samples whose boxes agree. The room is for
 * a reader's jitter from one sample to the next. A line that is stretched, slid or shaken has no such run, however long it is on screen. */
export const restOf = (obs, step) => {
  let [best, run] = [1, 1];
  for (let i = 1; i < obs.length; i++) {
    const [a, b] = [obs[i - 1].box, obs[i].box];
    const placed = Math.abs(a.x + a.w / 2 - b.x - b.w / 2) < 0.006 && Math.abs(a.y + a.h / 2 - b.y - b.h / 2) < 0.006;
    const sized = Math.abs(a.w - b.w) < 0.08 * b.w && Math.abs(a.h - b.h) < 0.12 * b.h;
    run = placed && sized && obs[i].time - obs[i - 1].time < step * 1.5 && similarity(a.text, b.text) >= 0.8 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best * step;
};

const finishTrack = (track, step, duration) => {
  const obs = track.obs;
  const lengths = obs.map((o) => compactText(o.box.text).length);
  const maxLen = Math.max(...lengths);
  const complete = obs.filter((o, i) => lengths[i] === maxLen);
  const counts = new Map();
  for (const o of complete) counts.set(o.box.text, (counts.get(o.box.text) ?? 0) + 1);
  let text = complete[0].box.text;
  let best = 0;
  for (const [t, n] of counts) {
    if (n > best || (n === best && t.length > text.length)) [text, best] = [t, n];
  }
  const from = complete[0].time;
  let to = track.lastTime + step;
  if (Number.isFinite(duration)) to = Math.min(duration, to);
  const contrasts = complete.map((o) => o.box.contrast).filter(Number.isFinite);
  return {
    text,
    from: round(from),
    to: round(to),
    height: round(median(complete.map((o) => o.box.h)) ?? 0),
    contrast: contrasts.length ? round(median(contrasts), 2) : null,
    words: wordCount(text),
    rest: round(Math.min(restOf(complete, step), to - from)),
    _seenFrom: obs[0].time,
  };
};

/**
 * Join OCR frames into appearances {text, from, to, height, contrast, words, rest}. Frames are [{time, items: [{text, x, y,
 * w, h, contrast}]}] with boxes as fractions of the frame. `to` is the end of the last sample that showed the text.
 * Typed text that grows is one appearance, timed from the sample where the complete string first appeared.
 */
export const joinText = (frames, {step, duration} = {}) => {
  const sorted = (frames ?? []).filter((f) => Number.isFinite(f?.time)).slice().sort((a, b) => a.time - b.time);
  const dt = step ?? sampleStep(sorted);
  const done = [];
  let active = [];
  for (const frame of sorted) {
    const t = frame.time;
    const boxes = (frame.items ?? []).filter((b) => b && String(b.text ?? '').trim() && b.h > 0);
    const alive = [];
    for (const tr of active) {
      if (t - tr.lastTime <= dt * 2.05 + 1e-6) alive.push(tr);
      else done.push(finishTrack(tr, dt, duration));
    }
    active = alive;
    const pairs = [];
    for (let bi = 0; bi < boxes.length; bi++) {
      for (let ti = 0; ti < active.length; ti++) {
        const score = matchScore(active[ti].last, boxes[bi]);
        if (score !== null) pairs.push([score, bi, ti]);
      }
    }
    pairs.sort((a, b) => b[0] - a[0]);
    const usedBox = new Set();
    const usedTrack = new Set();
    for (const [, bi, ti] of pairs) {
      if (usedBox.has(bi) || usedTrack.has(ti)) continue;
      usedBox.add(bi);
      usedTrack.add(ti);
      const tr = active[ti];
      const box = boxes[bi];
      tr.obs.push({time: t, box});
      tr.last = box;
      tr.lastTime = t;
    }
    for (let bi = 0; bi < boxes.length; bi++) {
      if (usedBox.has(bi)) continue;
      const box = boxes[bi];
      active.push({obs: [{time: t, box}], last: box, lastTime: t});
    }
  }
  for (const tr of active) done.push(finishTrack(tr, dt, duration));
  const ordered = done.sort((a, b) => a.from - b.from || a.text.localeCompare(b.text));
  return dropFragments(ordered).map(({_seenFrom, ...app}) => app);
};

export const overlaps = (a, b) => Math.min(a.to, b.to) > Math.max(a.from, b.from) + 1e-6;

/** True while no strictly larger text is present. A 5% difference in box height is noise, not a larger headline. */
export const isLargestAtSomeMoment = (app, apps) => {
  if (app.to - app.from <= 1e-6) return true;
  const cover = apps
    .filter((b) => b !== app && b.height > app.height * 1.05 && overlaps(app, b))
    .map((b) => [Math.max(app.from, b.from), Math.min(app.to, b.to)])
    .sort((x, y) => x[0] - y[0]);
  let cursor = app.from;
  for (const [s, e] of cover) {
    if (s > cursor + 1e-6) return true;
    cursor = Math.max(cursor, e);
    if (cursor >= app.to - 1e-6) return false;
  }
  return cursor < app.to - 1e-6;
};

const shotAt = (shots, time) => {
  if (!shots?.length) return null;
  return shots.find((s) => time < s.to - 1e-6 && time >= s.from - 1e-6) ?? shots[shots.length - 1];
};

/**
 * Text findings. Rules:
 * - error when the largest text of a shot is under 1.6% of the frame height;
 * - warn when text of 3 or more words is under 2.2% and no larger text shares the screen; smaller print beside
 *   larger text is counted in one report line;
 * - warn when the largest text of a moment is complete on screen for under 70% of 0.3 s + 0.25 s a word (one word
 *   held 0.25 s is enough); a line that lives inside a stretch the film declares ([{from, to, why}] in seconds) is a
 *   note that carries the reason;
 * - warn when a sentence (4 words or more, over 7% of the height) is on screen and never stands still for that long; three of
 *   them is an error, because then the words are what the film animates;
 * - warn on contrast under 3:1 for text over 4% height, under 4.5:1 otherwise.
 */
export const textFindings = (appearances, {shots = [], declared = []} = {}) => {
  const apps = appearances ?? [];
  const out = [];
  const base = {height: 0.022, error: 0.016, large: 0.04, minContrast: 4.5, largeContrast: 3, timeFactor: 0.7};

  // one error per shot whose largest text is too small, whatever its word count
  const errored = new Set();
  const byShot = new Map();
  for (const app of apps) {
    const shot = shotAt(shots, app.from);
    const key = shot ? `${shot.from}-${shot.to}` : 'all';
    if (!byShot.has(key)) byShot.set(key, []);
    byShot.get(key).push(app);
  }
  for (const list of byShot.values()) {
    let largest = list[0];
    for (const app of list) if (app.height > largest.height) largest = app;
    if (largest.height < base.error - 1e-9) {
      errored.add(largest);
      out.push({
        level: 'error',
        time: largest.from,
        rule: 'text-height-error',
        msg: `Largest text in this shot is ${(largest.height * 100).toFixed(1)}% of the frame height ("${largest.text}"); it needs at least ${(base.error * 100).toFixed(1)}% to read on a phone.`,
      });
    }
  }

  let smallPrint = 0;
  for (const app of apps) {
    const largest = isLargestAtSomeMoment(app, apps);
    if (!largest) {
      if (app.height < base.height - 1e-9 && !errored.has(app)) smallPrint++;
    } else if (!errored.has(app) && app.height < base.height - 1e-9 && app.words >= 3) {
      out.push({
        level: 'warn',
        time: app.from,
        rule: 'text-height-warn',
        msg: `Text "${app.text}" is ${(app.height * 100).toFixed(1)}% of the frame height (${app.words} words) with nothing larger on screen; make it at least ${(base.height * 100).toFixed(1)}% for a phone.`,
      });
    }
  }
  if (smallPrint > 0) {
    out.push({
      level: 'info',
      time: null,
      rule: 'text-small-print',
      msg: `Small print: ${smallPrint} appearance${smallPrint === 1 ? '' : 's'} under ${(base.height * 100).toFixed(1)}% sat beside larger text and ${smallPrint === 1 ? 'was' : 'were'} counted only.`,
    });
  }

  for (const app of apps) {
    if (!isLargestAtSomeMoment(app, apps)) continue;
    const required = 0.3 + 0.25 * app.words;
    const needed = base.timeFactor * required;
    const held = Math.max(0, app.to - app.from);
    const oneWordShort = app.words === 1 && held >= 0.25 - 1e-9;
    if (held < needed - 1e-9 && !oneWordShort) {
      // `to` runs one sample (1/6 s) past the last time the line was seen
      const why = declared.find((d) => d.from <= app.from + 1e-3 && d.to >= app.to - 1 / 6 - 1e-3)?.why;
      out.push({
        level: why ? 'info' : 'warn',
        time: app.from,
        rule: 'text-time',
        msg: `Text "${app.text}" (${app.words} word${app.words === 1 ? '' : 's'}) is complete on screen for ${held.toFixed(2)} s; it needs ${needed.toFixed(2)} s to read (70% of ${required.toFixed(2)} s).${why ? ` declared: ${why}` : ''}`,
      });
    }
  }

  const restless = [];
  for (const app of apps) {
    if (app.words < 4 || app.height < 0.07 || app.rest === undefined) continue;
    const needed = base.timeFactor * (0.3 + 0.25 * app.words);
    if (app.rest >= needed - 1e-9) continue;
    if (declared.some((d) => d.from <= app.from + 1e-3 && d.to >= app.to - 1 / 6 - 1e-3)) continue;
    // a sentence that is being bent reads differently in every sample: it is still one sentence
    if (restless.some((r) => Math.abs(r.from - app.from) < 2 && similarity(r.text, app.text) >= 0.5)) continue;
    restless.push(app);
    if (app.to - app.from < needed - 1e-9) continue; // too short is said above
    out.push({
      level: 'info', // a third of the studied films have one: look at it, do not count it
      time: app.from,
      rule: 'text-rest',
      msg: `Text "${app.text}" stands still for ${app.rest.toFixed(2)} s; it needs ${needed.toFixed(2)} s to read. Let it arrive once and stand; move the thing beside it.`,
    });
  }
  const seconds = Math.max(0, ...apps.map((a) => a.to), ...(shots ?? []).map((s) => s.to));
  const rate = seconds ? (restless.length * 60) / seconds : 0;
  if (restless.length >= 3 && rate > RESTLESS.warn) {
    out.push({
      level: rate > RESTLESS.error ? 'error' : 'warn',
      time: restless[0].from,
      rule: 'words-never-rest',
      msg: `${restless.length} sentences never stand still long enough to read, ${Math.round(rate)} a minute; nine of ten studied films have ${RESTLESS.warn} or fewer (${restless.slice(0, 3).map((a) => `"${a.text}"`).join(', ')}). Words arrive once and stand; the things move.`,
    });
  }

  for (const app of apps) {
    // small print beside larger text is counted in one line above, not warned for contrast either
    if (!isLargestAtSomeMoment(app, apps)) continue;
    if (!Number.isFinite(app.contrast)) continue;
    const large = app.height > base.large + 1e-9;
    const min = large ? base.largeContrast : base.minContrast;
    if (app.contrast < min - 1e-9) {
      out.push({
        level: 'warn',
        time: app.from,
        rule: 'text-contrast',
        msg: `Text "${app.text}" has contrast ${app.contrast.toFixed(1)}:1; at ${(app.height * 100).toFixed(1)}% height it needs ${min}:1.`,
      });
    }
  }
  return out;
};

/** What nine of ten studied films stay under. */
export const LOOK_MAX = {bold: 0.4, boxes: 0.02};

/** From the thinnest to the thickest large letters of a film: nine of ten studied films reach this, the middle one 0.08. Under it every line has the same voice. */
export const LOOK_MIN = {range: 0.03};

/** Large sentences a minute that never stand still long enough to read: nine of ten of the 82 studied films stay under the first, 19 of 20 under the second. */
export const RESTLESS = {warn: 7.5, error: 12};

/** Letters this thick are bold: regular is near 0.12 of a letter's height, medium 0.15, bold 0.2. */
export const BOLD = 0.19;

const at = (lines, share) => lines.map((b) => b.stroke).sort((a, b) => a - b)[Math.floor(share * lines.length)];

/**
 * How a film's largest letters and flat boxes compare with the studied films (docs/craft-look.md#measured has the numbers). For each
 * sample, the tallest line with four letters or more; for each sample, the pale rectangles with nothing in them.
 * {stroke: middle thickness, range: thickness at nine tenths less that at one tenth, bold: share of the samples that is bold, boxes: share of the film with a pale box}.
 */
export const lookOf = (frames) => {
  const lines = (frames ?? []).map((f) => (f.items ?? []).filter((b) => b.stroke && b.h > 0.04 && compactText(b.text).replace(/[^\p{L}]/gu, '').length >= 4).sort((a, b) => b.h - a.h)[0]).filter(Boolean);
  const boxed = (frames ?? []).filter((f) => (f.panels ?? []).filter((q) => q.l > 0.9 && q.flat > 0.97).reduce((s, q) => s + q.a, 0) > 0.03);
  return {
    stroke: lines.length > 5 ? round(median(lines.map((b) => b.stroke))) : null,
    range: lines.length > 20 ? round(at(lines, 0.9) - at(lines, 0.1)) : null,
    bold: lines.length > 5 ? round(lines.filter((b) => b.stroke > BOLD).length / lines.length) : null,
    boxes: frames?.length ? round(boxed.length / frames.length) : null,
    boxedAt: boxed[0]?.time ?? null,
  };
};

export const lookFindings = (frames, max = LOOK_MAX) => {
  const {bold, boxes, boxedAt, range} = lookOf(frames);
  const pc = (v) => `${Math.round(v * 100)}%`;
  const out = [];
  if (bold > max.bold) out.push({level: 'warn', time: null, rule: 'type-bold', msg: `The largest words are bold ${pc(bold)} of the time; in nine of ten studied films it is under ${pc(max.bold)}. Use regular or medium, and make the line larger where it matters.`});
  if (range !== null && range < LOOK_MIN.range) out.push({level: 'info', time: null, rule: 'type-flat', msg: `Fine when the pictures carry the film. If words do: every large line has letters of the same thickness (${range} between the thinnest and the thickest; nine of ten studied films reach ${LOOK_MIN.range}). Give the word that carries the line another weight, or the thing that is not the film's own voice its own letters: <Runs>, and the skill set-film-type.`});
  if (boxes > max.boxes) out.push({level: 'warn', time: boxedAt, rule: 'plain-box', msg: `A pale box with nothing in it is on screen ${pc(boxes)} of the time; in nine of ten studied films it is under ${pc(max.boxes)}. Put the real part of the product there, the thing itself drawn, or bare ground.`});
  return out;
};
