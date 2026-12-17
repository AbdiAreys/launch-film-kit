// Pure window resolving for npm run motion: times, frame ranges, shot names, event names and cut windows become
// inclusive frame ranges at the working rate. No files are opened here, so the rules can be tested on their own.

export const FILM_FPS = 30;
// Half a second either side of --at. An event is the moment something lands or happens, so the window leans before it:
// 8 frames of approach and 3 frames after (12 frames in all), enough for the hit and a little settle without grabbing the
// next move in a fast sequence.
export const AT_HALF_SECONDS = 0.5;
export const EVENT_BEFORE_FILM_FRAMES = 8;
export const EVENT_AFTER_FILM_FRAMES = 3;
export const CUT_BEFORE = 4;
export const CUT_AFTER = 8;

/** A number without needless zeros, for filenames and labels. */
export const formatNumber = (n) => {
  if (!Number.isFinite(n)) return String(n);
  return Number(n.toFixed(3)).toString();
};

/** Seconds from "12.5", "12.5s", "0:12.5" or "1:02:03.5". */
export const parseClock = (text, what = 'time') => {
  const raw = String(text ?? '').trim().replace(/s$/i, '');
  const bad = () => new Error(`Could not read ${what} "${text}". Use seconds like 12.5 or minutes like 0:12.5.`);
  if (!raw) throw bad();
  const parts = raw.split(':');
  if (parts.length > 3) throw bad();
  const nums = parts.map((p, i) => {
    const n = Number(p);
    if (!p.trim() || !Number.isFinite(n) || n < 0) throw bad();
    if (i > 0 && n >= 60) throw bad();
    return n;
  });
  const seconds = nums.reduce((a, n) => a * 60 + n, 0);
  if (!Number.isFinite(seconds) || seconds < 0) throw bad();
  return seconds;
};

/** Inclusive source frame range from "120-180", "120:180" or "120..180". */
export const parseFramesRange = (text) => {
  const m = String(text ?? '').trim().match(/^(\d+)\s*(?:-|:|\.\.)\s*(\d+)$/);
  if (!m) throw new Error(`Could not read frame range "${text}". Use two frame numbers like 120-180.`);
  const start = Number(m[1]);
  const end = Number(m[2]);
  if (start > end) throw new Error(`Frame range "${text}" ends before it starts.`);
  return {start, end};
};

/** A label that is safe in a filename on every system but still readable. */
export const slugLabel = (label) =>
  String(label)
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '') || 'window';

export const sheetFilename = (index, label) => `${String(index).padStart(2, '0')}-${slugLabel(label)}.jpg`;

const finishWindow = (label, rawStart, rawEnd, totalFrames, extra = {}) => {
  if (!(totalFrames > 0)) throw new Error('The video has no frames.');
  const s = Math.round(rawStart);
  const e = Math.round(rawEnd);
  if (e < 0 || s > totalFrames - 1) {
    throw new Error(`The window "${label}" is outside the video (frames 0 to ${totalFrames - 1}).`);
  }
  const startFrame = Math.max(0, Math.min(totalFrames - 1, s));
  const endFrame = Math.max(0, Math.min(totalFrames - 1, e));
  if (endFrame < startFrame) throw new Error(`The window "${label}" is empty.`);
  return {label, kind: 'time', startFrame, endFrame, ...extra};
};

/**
 * One window spec to {label, startFrame, endFrame} at ctx.fps.
 * ctx: {fps, totalFrames, filmFps, timing, events}. Spec is one of {at}, {from, to}, {frames}, {shot} or {event}.
 */
export const resolveWindow = (spec, ctx) => {
  const {fps, totalFrames, filmFps = FILM_FPS, timing, events} = ctx;
  if (!(fps > 0)) throw new Error('The frame rate must be a number above 0.');
  if (spec.frames !== undefined) {
    const {start, end} = parseFramesRange(spec.frames);
    return finishWindow(`f${start}-${end}`, start, end, totalFrames, {kind: 'frames'});
  }
  if (spec.shot !== undefined) {
    if (!timing?.shots) throw new Error('--shot needs a film timing file. Give a film id instead of a video, or use --from and --to.');
    const shot = timing.shots[spec.shot];
    if (!shot) throw new Error(`There is no shot "${spec.shot}". The shots are: ${Object.keys(timing.shots).join(', ')}.`);
    const label = String(spec.shot);
    return finishWindow(label, (shot.from / filmFps) * fps, (shot.to / filmFps) * fps - 1, totalFrames, {kind: 'shot', shot: label});
  }
  if (spec.event !== undefined) {
    if (!events) throw new Error('--event needs a film timing file. Give a film id instead of a video, or use --from and --to.');
    if (!(spec.event in events)) {
      throw new Error(`There is no event "${spec.event}". Open the film's timing.ts to see the event names, or use --from and --to.`);
    }
    const frame = events[spec.event];
    const a = (frame - EVENT_BEFORE_FILM_FRAMES) / filmFps;
    const b = (frame + EVENT_AFTER_FILM_FRAMES) / filmFps;
    const label = String(spec.event);
    return finishWindow(label, a * fps, b * fps, totalFrames, {kind: 'event', event: label, eventFrame: frame});
  }
  if (spec.at !== undefined) {
    const t = parseClock(spec.at, '--at');
    const label = `at-${formatNumber(t)}s`;
    return finishWindow(label, (t - AT_HALF_SECONDS) * fps, (t + AT_HALF_SECONDS) * fps - 1, totalFrames, {kind: 'at'});
  }
  if (spec.from !== undefined || spec.to !== undefined) {
    if (spec.from === undefined || spec.to === undefined) throw new Error('Say both --from and --to, in seconds.');
    const a = parseClock(spec.from, '--from');
    const b = parseClock(spec.to, '--to');
    if (b <= a) throw new Error('--to must be later than --from.');
    const label = `from-${formatNumber(a)}-to-${formatNumber(b)}`;
    const start = Math.round(a * fps);
    const end = Math.max(start, Math.round(b * fps) - 1);
    return finishWindow(label, start, end, totalFrames, {kind: 'range'});
  }
  throw new Error('No window was given.');
};

/** Windows around hard cuts: 4 frames before the cut to 8 after, clamped to the video and unique by cut frame. */
export const cutWindows = (cutTimes, fps, totalFrames, before = CUT_BEFORE, after = CUT_AFTER) => {
  const out = [];
  const seen = new Set();
  for (const t of cutTimes) {
    const frame = Math.round(t * fps);
    if (frame < 0 || frame >= totalFrames || seen.has(frame)) continue;
    seen.add(frame);
    out.push({
      label: `cut-f${frame}`,
      kind: 'cut',
      cutFrame: frame,
      startFrame: Math.max(0, frame - before),
      endFrame: Math.min(totalFrames - 1, frame + after),
    });
  }
  return out.sort((a, b) => a.startFrame - b.startFrame);
};

/** Evenly spaced indices through [0, count), or every index when count is smaller than asked. */
export const evenIndices = (count, wanted) => {
  if (count <= wanted) return Array.from({length: count}, (_, i) => i);
  const out = [];
  for (let i = 0; i < wanted; i++) {
    const idx = Math.round((i * (count - 1)) / (wanted - 1));
    if (out.at(-1) !== idx) out.push(idx);
  }
  return out;
};
