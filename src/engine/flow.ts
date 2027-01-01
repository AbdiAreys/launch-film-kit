/** Movement that hands its speed on.
 *
 * `ramp` goes from A to B between two frames and stands still on both sides. Ten of those in a row are ten starts and ten stops, and that reads as
 * stiff however good the easing is. Here a value has no start and no stop frame. It is told where to go, and when; it follows softly, and it can be
 * told something new while it is still on its way: the two add up, so its speed never jumps.
 *
 *   const y = flow(f, [[0, 900], [60, 400], [72, 120]]);
 *
 * The frame of a key is the frame where that move is FASTEST, which is where the ear wants the beat. It begins about five frames before it and is
 * nearly there eight frames after it.
 */

/** Frames from the start of a move to its fastest frame, for a quickness `w`. */
export const lead = (w: number) => 2 / w;
/** 0 to 1. No jerk where it begins (speed and force both start at nothing), no stop where it ends. */
const step = (t: number, w: number) => (t <= 0 ? 0 : 1 - Math.exp(-w * t) * (1 + w * t + (w * t) ** 2 / 2));

export type Key = readonly [at: number, to: number, w?: number];
/** Quickness: 0.34 is a large thing, 0.38 a normal one, 0.5 a small one that does not go far. Above 0.42 a long way looks jagged: at its fastest a thing goes 0.27 times `w` of its way in one frame. `late`: this many frames after its leader. */
export const flow = (f: number, keys: readonly Key[], w = 0.38, late = 0): number => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const q = keys[i][2] ?? w; v += (keys[i][1] - keys[i - 1][1]) * step(f - late - keys[i][0] + lead(q), q); }
  return v;
};
/** 0 to 1 around one frame. */
export const go = (f: number, at: number, w = 0.38, late = 0) => step(f - late - at + lead(w), w);

/** 0 to 1 after something caused it: a press, a landing, a beat. Two thirds of the way is over in the first frame and nine tenths in the second, and it creeps to its place. Nothing that is struck starts slowly. */
export const struck = (f: number, at: number, k = 1.15): number => (f <= at ? 0 : 1 - Math.exp(-k * (f - at)));
/** A way in steps, one on each beat or half beat, each of them struck: [frame, value], the first is where it stands before. Shorten the time between the steps and it builds up by itself. */
export const stairs = (f: number, keys: readonly (readonly [at: number, to: number])[], k = 1.15): number => keys.slice(1).reduce((v, [at, to], i) => v + (to - keys[i][1]) * struck(f, at, k), keys[0][1]);

export type Box = {x: number; y: number; w: number; h: number; r?: number};
/** One thing that becomes the next: a line of code, then a card, then a window. The side that goes first is quicker and the side behind it slower,
 *  so it reaches out and then draws itself in. It never overshoots. Put a picture into it with a cover fit: the box changes, the picture is never bent. */
export const flowBox = (f: number, keys: readonly (readonly [at: number, to: Box])[], w = 0.36, late = 0, reach = 1.35): Required<Box> => {
  const first = keys[0][1];
  const side = [first.x, first.x + first.w, first.y, first.y + first.h];
  let r = first.r ?? 0;
  for (let i = 1; i < keys.length; i++) {
    const [at, b] = keys[i];
    const a = keys[i - 1][1];
    const from = [a.x, a.x + a.w, a.y, a.y + a.h];
    const to = [b.x, b.x + b.w, b.y, b.y + b.h];
    // which way each pair of sides goes on the whole
    const dir = [to[0] + to[1] - from[0] - from[1], to[2] + to[3] - from[2] - from[3]];
    for (let s = 0; s < 4; s++) {
      const d = dir[s >> 1];
      const ahead = Math.abs(d) < 8 ? 0 : (s % 2 === 1) === d > 0 ? 1 : -1;
      const q = w * (ahead > 0 ? reach : ahead < 0 ? 1 / Math.sqrt(reach) : 1);
      side[s] += (to[s] - from[s]) * step(f - late - at + lead(w), q);
    }
    r += ((b.r ?? 0) - (a.r ?? 0)) * step(f - late - at + lead(w), w);
  }
  return {x: side[0], y: side[2], w: Math.max(0, side[1] - side[0]), h: Math.max(0, side[3] - side[2]), r};
};
/** How many frames the thing at (x, y) goes after the one at (ox, oy): a neighbour follows, it does not go at the same time. `speed` in px a frame. */
export const after = (x: number, y: number, ox: number, oy: number, speed = 170, most = 12) => Math.min(most, Math.hypot(x - ox, y - oy) / speed);
/** The place of a thing, for everything that moves. `left` and `top` are rounded to whole pixels when they are drawn, so a slow thing goes a pixel, waits
 *  and goes again, and that looks jagged. `translate` is not rounded. (The words are kept from it by the turn in src/Root.tsx.) */
export const abs = (x: number, y: number, width?: number, height?: number) => ({position: 'absolute', left: 0, top: 0, translate: `${x}px ${y}px`, width, height}) as const;
