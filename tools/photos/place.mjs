// One shape at one place and one size through every picture of a film. This is the arithmetic; place.py does the cutting.

export const FRAME = {w: 1920, h: 1080};

/** Where the frame lies in a picture, when the picture's own shape has to land on `at`.
 * `size` is the picture in pixels. `shape` is [cx, cy, r] as shares of it: the centre across, the centre down, and the radius as a share of the width. `at` is [x, y, r] in the frame.
 * Returns {box: [left, top, right, bottom]} in the picture's pixels, or {problem} in plain words when the picture ends before the frame does. */
export const layOf = (size, [cx, cy, r], [x, y, R]) => {
  const px = [cx * size.w, cy * size.h];
  const scale = R / (r * size.w); // frame pixels for one pixel of the picture
  const box = [px[0] - x / scale, px[1] - y / scale, px[0] + (FRAME.w - x) / scale, px[1] + (FRAME.h - y) / scale];
  // half a pixel of the frame is nobody's business
  const over = {left: -box[0], top: -box[1], right: box[2] - size.w, bottom: box[3] - size.h};
  const out = Object.entries(over).filter(([, v]) => v * scale > 0.5);
  if (!out.length) return {box: box.map((v, i) => Math.min(Math.max(v, 0), i % 2 ? size.h : size.w)), scale};
  // the smallest radius in the frame at which the picture reaches every edge
  const need = Math.max(x / px[0], (FRAME.w - x) / (size.w - px[0]), y / px[1], (FRAME.h - y) / (size.h - px[1])) * r * size.w;
  const where = out.map(([side, v]) => `${side} ${Math.round(v * scale)} px`).join(', ');
  return {problem: `The picture ends before the frame does (missing: ${where}). The shape has to be ${Math.ceil(need)} px or more in radius here (--at ${x},${y},${Math.ceil(need)}, for every picture of the film), or take a picture with more room round it.`, need: Math.ceil(need)};
};
