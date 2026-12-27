// The beat grid: pure maths, no React and no Remotion, so the picture, the sound tools and the checks all import the
// same numbers (Node runs this file as it is; that is why imports here end in .ts).

export const FPS = 30;

export type Grid = {
  bpm: number;
  bars: number;
  /** frames in one beat, and in one 4/4 bar */
  beat: number;
  bar: number;
  /** frames in the film */
  total: number;
  seconds: number;
  /** film frame of bar `b` (1-based) plus `beats` beats: every cut sits on one of these */
  at: (b: number, beats?: number) => number;
};

/** A film's grid. The beat must be a whole number of frames at 30 fps: 90 BPM = 20, 100 = 18, 112.5 = 16, 120 = 15, 1800 / 14 (128.57) = 14, 150 = 12. */
export const makeGrid = (bpm: number, bars: number): Grid => {
  const frames = (FPS * 60) / bpm;
  const beat = Math.round(frames);
  if (Math.abs(frames - beat) > 1e-6) {
    throw new Error(`${bpm} BPM gives a beat of ${frames.toFixed(2)} frames at ${FPS} fps. Pick one with a whole beat: 90, 100, 112.5, 120, 1800 / 14 or 150.`);
  }
  const bar = beat * 4;
  return {bpm, bars, beat, bar, total: bar * bars, seconds: (bar * bars) / FPS, at: (b, beats = 0) => (b - 1) * bar + beats * beat};
};

/** One shot: film frames [from, to), and the frames (counted from the shot's own start) where something happens that
 * the ear should notice. The shot's component animates from these same numbers, so sound cannot drift from picture. */
export type ShotTiming = {from: number; to: number; events: Record<string, number | readonly number[]>; join?: Join};

/** How the cut INTO a shot joins it to the one before. Something always crosses the cut: a screen position, a shape, a word, the
 * camera's speed. A cut that carries nothing reads as a jump, and films here have none. Cuts.tsx plays these; `carry` says the shots do it themselves (a word held over the cut, the same mark).
 *   zoom   the hidden-cut zoom: the shot before pushes into point `at` (fractions of the frame), ease-in; this one starts
 *          `amount` short and settles there, around `to` (default `at`)
 *   pull   the same, backwards: the shot before pulls away, this one starts large and settles
 *   whip   the shot before whips out towards `dir`, cut mid-blur, this one finishes the whip and is sharp by frame 4
 * And four that keep both shots on screen for the first frames after the cut (Handoff.tsx):
 *   seam   the old picture parts at `at` and slides away to both sides; the new one is already in the gap
 *   bands  it leaves in strips, each on its own start: rows sideways, or columns with axis 'y'
 *   front  the new picture spreads cell by cell from a point, with a thin edge of `ink` ahead of it
 *   pixels it loses its detail, the cut hides on the coarsest grid, the new one finds its detail again */
export type Join =
  | {how: 'zoom' | 'pull'; at?: readonly [number, number]; to?: readonly [number, number]; amount?: number; frames?: number}
  | {how: 'whip'; dir?: 'left' | 'right' | 'up' | 'down'; frames?: number}
  | {how: 'carry'; what: string}
  | {how: 'seam'; axis?: 'x' | 'y'; at?: number; bend?: number; frames?: number}
  | {how: 'bands'; axis?: 'x' | 'y'; cuts?: readonly number[]; order?: readonly number[]; lag?: number; dir?: 1 | -1; frames?: number}
  | {how: 'front'; from?: readonly [number, number]; cell?: number; jitter?: number; rim?: number; ink?: string; frames?: number}
  | {how: 'pixels'; at?: readonly [number, number]; cell?: number; peak?: number; frames?: number};

/** The cuts that carry nothing across: every shot after the first needs a `join`. */
export const bareCuts = (t: Timing): string[] =>
  Object.entries(t.shots)
    .sort((a, b) => a[1].from - b[1].from)
    .slice(1)
    .filter(([, s]) => !s.join)
    .map(([id]) => id);

/** Film frames [from, to) where something is meant to look wrong to a measurement, and why: a word that grows out of one letter reads
 * as a cut to `npm run smooth` and as an unreadable line to `npm run audit`. Both still print it, with "declared: <why>". */
export type Declared = {from: number; to: number; why: string};

export type Timing = {grid: Grid; shots: Record<string, ShotTiming>; declared?: readonly Declared[]};

/** The share of a film that `declared` may cover. More than this and it hides the film instead of explaining a moment. */
export const DECLARED_MAX = 0.15;

/** What is wrong with a film's `declared` list, in words. While there is anything, no measurement uses the list. */
export const declaredProblems = (t: Timing): string[] => {
  const out: string[] = [];
  const covered = new Set<number>();
  for (const {from, to, why} of t.declared ?? []) {
    const name = `the declared frames ${from} to ${to}`;
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to <= from || to > t.grid.total) {
      out.push(`${name} are not a stretch of the film (0 to ${t.grid.total}, whole frames, the first before the last)`);
      continue;
    }
    if (!why?.trim()) out.push(`${name} have no reason: say in "why" what moves there and why it is meant`);
    for (let f = from; f < to; f++) covered.add(f);
  }
  const share = covered.size / t.grid.total;
  if (share > DECLARED_MAX) out.push(`declared covers ${(share * 100).toFixed(1)}% of the film; the most is ${DECLARED_MAX * 100}%. Keep the moments that need it and fix the rest`);
  return out;
};

/** The reason declared for film frames [from, to), when one declared stretch holds all of them. */
export const declaredAt = (t: Timing, from: number, to = from + 1): string | undefined =>
  declaredProblems(t).length ? undefined : t.declared?.find((d) => d.from <= from && d.to >= to)?.why;

/** Every event as a film frame: `ask.keys` with three entries becomes `ask.keys.0`, `ask.keys.1`, `ask.keys.2`. */
export const filmEvents = (t: Timing): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const [id, s] of Object.entries(t.shots)) {
    for (const [name, v] of Object.entries(s.events)) {
      if (typeof v === 'number') out[`${id}.${name}`] = s.from + v;
      else v.forEach((x, i) => (out[`${id}.${name}.${i}`] = s.from + x));
    }
  }
  return out;
};

/** Problems with a film's timing, in words. Empty means every cut is on a beat, the shots tile the film with no gap or
 * overlap, every event falls inside its shot, and `declared` keeps to its limits. */
export const timingProblems = (t: Timing): string[] => {
  const out: string[] = [];
  const list = Object.entries(t.shots).sort((a, b) => a[1].from - b[1].from);
  let end = 0;
  for (const [id, s] of list) {
    if (s.from !== end) out.push(`${id} starts at frame ${s.from}, but the shot before it ends at ${end}`);
    if (s.from % t.grid.beat) out.push(`${id} starts off the beat (frame ${s.from}, a beat is ${t.grid.beat})`);
    if (s.to <= s.from) out.push(`${id} has no length`);
    for (const [name, v] of Object.entries(s.events)) {
      for (const x of typeof v === 'number' ? [v] : v) {
        if (x < 0 || s.from + x >= s.to) out.push(`${id}.${name} is at ${x}, outside the shot (0 to ${s.to - s.from - 1})`);
      }
    }
    end = s.to;
  }
  if (end !== t.grid.total) out.push(`the shots end at frame ${end}, the film at ${t.grid.total}`);
  return [...out, ...declaredProblems(t)];
};
