// Plain bars and plain lines: straight edges that run across half the picture or more, with nothing but flat colour beside them. One is a horizon or a ground line. Many, all the time, are a layout made of rectangles.
import {capture} from '../cli/lib.mjs';

const W = 320;
const H = 180;
/** Frames a second to look at. */
const FPS = 3;
/** An edge is a jump of this much in one colour, across two rows. */
const JUMP = 24;
/** Paper, grain and photographs change from one point to the next by more than this. Flat colour does not. */
const FLAT = 5;

/** How many such lines a frame has, down and across. `rgb` is width x height x 3 bytes. */
export const linesIn = (rgb, w = W, h = H) => {
  const at = (x, y, c) => rgb[(y * w + x) * 3 + c];
  const far = (x1, y1, x2, y2) => Math.max(Math.abs(at(x1, y1, 0) - at(x2, y2, 0)), Math.abs(at(x1, y1, 1) - at(x2, y2, 1)), Math.abs(at(x1, y1, 2) - at(x2, y2, 2)));
  const across = (long, deep, get) => {
    let n = 0;
    let last = -9;
    for (let d = 4; d < deep - 6; d++) {
      if (d - last < 3) continue;
      let run = 0;
      let best = 0;
      for (let l = 0; l < long; l++) {
        run = get(l, d, l, d + 2) > JUMP ? run + 1 : 0;
        if (run > best) best = run;
      }
      if (best < long / 2) continue;
      const flat = (row) => {
        let k = 0;
        for (let l = 0; l < long - 1; l++) if (get(l, row, l + 1, row) < FLAT) k += 1;
        return k / (long - 1);
      };
      if (Math.max((flat(d - 2) + flat(d - 1)) / 2, (flat(d + 3) + flat(d + 4)) / 2) < 0.6) continue;
      n += 1;
      last = d;
    }
    return n;
  };
  return across(w, h, far) + across(h, w, (l1, d1, l2, d2) => far(d1, l1, d2, l2));
};

/** The whole film: {frames, any, many, at}. `many` is the share of frames with three lines or more, `at` the seconds where most of them are. null when it could not be read. */
export const stripes = (file) => {
  const r = capture('ffmpeg', ['-v', 'error', '-nostdin', '-i', file, '-an', '-sn', '-vf', `fps=${FPS},scale=${W}:${H}:flags=area`, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], {encoding: 'buffer'});
  const size = W * H * 3;
  if (!r.ok || !r.out || r.out.length < size) return null;
  const lines = Array.from({length: Math.floor(r.out.length / size)}, (_, i) => linesIn(r.out.subarray(i * size, (i + 1) * size)));
  const share = (least) => lines.filter((n) => n >= least).length / lines.length;
  const at = lines.map((n, i) => ({n, t: i / FPS})).filter((x) => x.n >= 3).sort((a, b) => b.n - a.n).slice(0, 6).map((x) => x.t).sort((a, b) => a - b);
  return {frames: lines.length, any: share(1), many: share(3), at};
};

/** Measured on films an owner had judged: 1% and 32% of the frames in the two they like, 71% and 74% in the first and last cut of the one they called "horrible work". */
export const MOST_STRIPES = 0.45;

/** '' when a film is not made of bars, or a sentence that says what to do. */
export const stripeWords = (s) => (!s || s.many <= MOST_STRIPES ? ''
  : `${Math.round(s.many * 100)}% of the frames have three or more plain bars or lines across them (${s.at.map((t) => `${t.toFixed(1)} s`).join(', ')}), and ${Math.round(MOST_STRIPES * 100)}% is the most. Rectangles with words on them are what comes out when nobody designed the frame. Do not recolour them: let one picture fill the frame, and put the words on the thing in it (docs/pictures/taste.md, step 4).`);
