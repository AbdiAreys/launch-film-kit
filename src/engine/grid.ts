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

/** An old picture that is there for about half a second, on one word that means something else too (docs/pictures/flashes.md): film frames [from, to), the word as it stands on screen, and the
 * picture's name in public/<film>/photos/, or several in the order they are shown. Flash.tsx draws it. */
export type FlashTiming = {from: number; to: number; word: string; photo: string | readonly string[]};

export type Timing = {grid: Grid; shots: Record<string, ShotTiming>; declared?: readonly Declared[]; flashes?: readonly FlashTiming[]};

/** About half a second: 10 to 24 frames for the whole flash, 3 or more for each picture in it. All of a film's flashes together are an eighth of it at the most, with 3 seconds between two of them. */
export const FLASH = {least: 10, most: 24, each: 3, share: 1 / 8, apart: 3 * FPS};

/** What is wrong with a film's `flashes`, in words. */
export const flashProblems = (t: Timing): string[] => {
  const out: string[] = [];
  const list = [...(t.flashes ?? [])].sort((a, b) => a.from - b.from);
  let all = 0;
  list.forEach(({from, to, word, photo}, i) => {
    const name = `the flash on "${word}"`;
    const n = typeof photo === 'string' ? 1 : photo.length;
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to <= from || to > t.grid.total) return void out.push(`${name} is not a stretch of the film (0 to ${t.grid.total}, whole frames, the first before the last)`);
    if (!word?.trim() || !n) out.push(`${name} needs the word it is on and the picture it shows`);
    if (to - from < FLASH.least || to - from > FLASH.most) out.push(`${name} is ${to - from} frames long. A flash is about half a second: ${FLASH.least} to ${FLASH.most} frames`);
    if (n > 1 && (to - from) / n < FLASH.each) out.push(`${name} shows ${n} pictures in ${to - from} frames. Nobody sees one that is there for less than ${FLASH.each}`);
    if (i && from - list[i - 1].to < FLASH.apart) out.push(`${name} comes ${((from - list[i - 1].to) / FPS).toFixed(1)} s after the one before it. Leave ${FLASH.apart / FPS} s or more, or it is a slide show of old pictures`);
    all += to - from;
  });
  // a proof of ten seconds may have one of any length
  if (list.length > 1 && all / t.grid.total > FLASH.share) out.push(`the flashes are ${((100 * all) / t.grid.total).toFixed(0)}% of the film. An eighth is the most: the film is about the product`);
  return out;
};

/** The flash that film frame `f` is in. */
export const flashAt = (t: Timing, f: number): FlashTiming | undefined => t.flashes?.find((x) => f >= x.from && f < x.to);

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

/** The reason declared for film frames [from, to), when one declared stretch holds all of them. A flash is meant without being declared. */
export const declaredAt = (t: Timing, from: number, to = from + 1): string | undefined => {
  if (declaredProblems(t).length) return undefined;
  const flash = flashProblems(t).length ? undefined : t.flashes?.find((x) => x.from - 1 <= from && x.to + 1 >= to);
  return t.declared?.find((d) => d.from <= from && d.to >= to)?.why ?? (flash && `a flash on "${flash.word}"`);
};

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
 * overlap, every event falls inside its shot, and `declared` and `flashes` keep to their limits. */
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
  return [...out, ...declaredProblems(t), ...flashProblems(t)];
};
