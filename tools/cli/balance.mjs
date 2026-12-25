// Where the words stand on the frame, held against what the studied films do (docs/balance.md). `reads` is [{f, words}] in frame order, every ten
// frames, from src/engine/words.ts. Letters painted on a canvas are not seen here: look at those.
const [W, H] = [1920, 1080];
/** A capital under this is texture on a phone. */
export const READ = 0.03 * H;
const middle = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
const inside = ([x, y]) => x > W / 3 && x < (2 * W) / 3 && y > H / 3 && y < (2 * H) / 3;
const whole = (w) => w.box[0] > -6 && w.box[2] < W + 6 && w.box[1] > -6 && w.box[3] < H + 6;

/** The line somebody reads first: the largest one that is all there. */
export const main = (words) => words.filter(whole).reduce((a, b) => (!a || b.cap > a.cap ? b : a), null);

/** Stretches of readings for which `test` holds, `least` readings or longer: [first, last]. */
const runs = (reads, test, least) => {
  const out = [];
  let from = -1;
  for (let i = 0; i <= reads.length; i++) {
    const on = i < reads.length && test(reads[i]);
    if (on && from < 0) from = i;
    if (!on && from >= 0) {
      if (i - from >= least) out.push([reads[from], reads[i - 1]]);
      from = -1;
    }
  }
  return out;
};

/** The last thing a film says has to stand before the film stops: 1.2 s, the shortest a line that matters may have (docs/level.md). A number that
 * goes on counting where it was is not a new line. */
const STANDS = 36;
const endFindings = (reads) => {
  if (reads.length < 5) return [];
  const step = reads.at(-1).f - reads.at(-2).f;
  const end = reads.at(-1).f + step;
  let last = null;
  for (const w of reads.at(-1).words.filter((x) => x.cap >= 0.018 * H)) {
    let i = reads.length - 1;
    while (i > 0 && reads[i - 1].words.some((o) => o.text === w.text || middle(o.box).every((v, k) => Math.abs(v - middle(w.box)[k]) <= 16))) i--;
    if (i > 0 && (!last || reads[i].f > last.f)) last = {f: reads[i].f, text: w.text};
  }
  if (!last || end - last.f >= STANDS) return [];
  return [{level: 'warn', msg: `"${last.text}" is there at frame ${last.f} and the film stops ${((end - last.f) / 30).toFixed(1)} s later, too soon to read it. Bring the last line in as the name settles, or let the end stand longer (docs/level.md).`}];
};

export const balanceFindings = (reads) => {
  const out = [];
  const warn = (msg) => out.push({level: 'warn', msg});
  for (const [a, b] of runs(reads, (r) => r.words.length > 0 && Math.max(...r.words.map((w) => w.cap)) < READ, 3)) {
    warn(`Nothing on the frame is large enough to read on a phone (frames ${a.f} to ${b.f}): the largest capitals are ${Math.max(...a.words.map((w) => w.cap))} px, and what must be read has ${Math.round(READ)} or more. Crop to the part that acts and lay it out larger (docs/balance.md).`);
  }
  for (const [a, b] of runs(reads, (r) => r.words.filter((w) => w.cap < 0.02 * H).length >= 12, 4)) {
    warn(`${a.words.filter((w) => w.cap < 0.02 * H).length} lines of small print at once (frames ${a.f} to ${b.f}). Fine as texture; if one of them matters, it alone comes forward (docs/balance.md).`);
  }

  const lines = reads.map((r) => ({f: r.f, w: main(r.words)})).filter((x) => x.w && x.w.cap >= READ);
  const texts = new Set(lines.map((x) => x.w.text));
  const share = lines.filter((x) => inside(middle(x.w.box))).length / (lines.length || 1);
  if (texts.size >= 3 && share > 0.8) warn(`The words are in the middle of the frame ${Math.round(share * 100)}% of the time. In the best films it is half, and the middle belongs to the thing: stand the words beside it, on something (docs/balance.md).`);

  const edge = new Map();
  for (let i = 2; i < lines.length; i++) {
    const [a, , c] = [lines[i - 2], lines[i - 1], lines[i]];
    if (![a, lines[i - 1]].every((x) => x.w.text === c.w.text && x.w.box.every((v, k) => Math.abs(v - c.w.box[k]) <= 16))) continue;
    const air = Math.min(c.w.box[0], W - c.w.box[2]);
    if (air >= 0 && air < 0.025 * W && !edge.has(c.w.text)) edge.set(c.w.text, {f: a.f, air});
  }
  for (const [text, {f, air}] of edge) warn(`"${text}" stands ${Math.round(air)} px from the side of the frame (frame ${f}). Give it air, or let it run out of the frame on purpose (docs/balance.md).`);

  const jumps = [];
  for (let i = 1; i < lines.length; i++) {
    const [a, b] = [lines[i - 1], lines[i]];
    if (a.w.text === b.w.text || b.f - a.f > 20) continue;
    // the eye leaves the middle of the last line, and has to find the start of the next
    const [x, y] = middle(a.w.box);
    const far = Math.hypot(b.w.box[0] + Math.min(b.w.cap * 3, (b.w.box[2] - b.w.box[0]) / 2) - x, (b.w.box[1] + b.w.box[3]) / 2 - y) / W;
    if (far > 0.4) jumps.push({f: b.f, far, a: a.w.text, b: b.w.text});
  }
  for (const j of jumps.sort((p, q) => q.far - p.far).slice(0, 3)) warn(`The eye has to cross ${j.far.toFixed(2)} of the frame to get from "${j.a}" to "${j.b}" (frame ${j.f}). Start the next line near the last, or let something that moves lead there (docs/balance.md).`);
  out.push(...endFindings(reads));
  return out;
};

/** The same for the three boards of one direction: `read` is [{board, words}]. */
export const boardFindings = (id, read) => {
  const out = [];
  const lead = read.map((r) => ({...r, w: main(r.words)})).filter((r) => r.w);
  for (const {board, words, w} of lead) {
    if (w.cap < READ) out.push(`${id}-${board}: the largest capitals are ${w.cap} px. What must be read has ${Math.round(READ)} or more.`);
    const small = words.filter((x) => x.cap < 0.02 * H).length;
    if (small >= 12) out.push(`${id}-${board}: ${small} lines of small print. Take the one that matters out and lay it out larger.`);
    const air = Math.min(w.box[0], W - w.box[2]);
    if (air >= 0 && air < 0.025 * W) out.push(`${id}-${board}: "${w.text}" stands ${Math.round(air)} px from the side of the frame.`);
    // the move is caught on its way, so what is cut off or covered there may be right
    if (board !== 'move') for (const x of words.filter((y) => y.cap >= 0.02 * H)) for (const fault of x.faults) out.push(`${id}-${board}: "${x.text}" ${fault}.`);
  }
  if (lead.length === 3 && lead.every(({w}) => inside(middle(w.box)))) out.push(`${id}: the first line is in the middle of all three boards. The middle belongs to the thing: stand the words beside it, on something.`);
  return out;
};
