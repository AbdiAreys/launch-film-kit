import {ease, lerp, ramp} from './motion.ts';

// The look somebody approved, as values, and a product's screen as parts that can wear it. The exploration writes a `LOOK` beside each
// direction's boards; the one that is picked becomes the film's (docs/start.md). `Pieces` draws a screen made of parts (docs/software.md).

export type Look = {
  /** What things stand on, the one the film opens on first. */
  grounds: readonly string[];
  /** What a part of the product is made of in this film. */
  surface: string;
  ink: string;
  /** The second ink: what is read after the first. */
  soft: string;
  /** The one colour that is held back, and says one thing. */
  accent: string;
  /** Rules and edges: their colour, and how thick they are in px. */
  line: string;
  rule: number;
  /** The corner of a control, in px. 0 is square. */
  corner: number;
  /** The family of the voice, from filmFonts, its usual weight and its usual size in px. */
  voice: string;
  weight: number;
  size: number;
  /** The family for what only a machine reads (times, codes), when there is one. */
  detail?: string;
  /** Further inks by the job they have: the steps of a hill, the thread that is cut. */
  inks?: Readonly<Record<string, string>>;
};

const COLOURS = ['surface', 'ink', 'soft', 'accent', 'line'] as const;
const NUMBERS = ['rule', 'corner', 'size'] as const;
const between = (a: string, b: string, p: number) => (p <= 0 ? a : p >= 1 ? b : `color-mix(in oklab, ${b} ${+(p * 100).toFixed(2)}%, ${a})`);

/** A look on its way to another: 0 is `a`, 1 is `b`. The letters change family at the middle, so change them out of sight. */
export const wear = (a: Look, b: Look, p: number): Look => ({
  ...(p < 0.5 ? a : b),
  grounds: b.grounds.map((g, i) => between(a.grounds[Math.min(i, a.grounds.length - 1)], g, p)),
  ...Object.fromEntries(COLOURS.map((k) => [k, between(a[k], b[k], p)])),
  ...Object.fromEntries(NUMBERS.map((k) => [k, lerp(a[k], b[k], p)])),
});

export type Box = {x: number; y: number; w: number; h: number};
export type Part = {id: string; home: Box};
export type Placed = {id: string; box: Box; /** 0 at home in the product, 1 where the film wants it. */ p: number; /** 1 there, 0 gone. */ here: number};

const middle = (b: Box) => [b.x + b.w / 2, b.y + b.h / 2] as const;

/** Where every part is at frame `f`, on its way from its place in the product to its place in the film. `to` names the film's place for
 * the parts that come along; the others close where they are. `first` is the part that was touched: the others answer nearest first. */
export const arrange = (parts: readonly Part[], to: Readonly<Record<string, Box>>, f: number, at: number, {first, frames = 24, lag = 3}: {first?: string; frames?: number; lag?: number} = {}): Placed[] => {
  const from = parts.find((x) => x.id === first) ?? parts[0];
  if (!from) return [];
  const [cx, cy] = middle(from.home);
  const far = (x: Part) => Math.hypot(middle(x.home)[0] - cx, middle(x.home)[1] - cy);
  const order = [...parts].sort((a, b) => far(a) - far(b)).map((x) => x.id);
  return parts.map(({id, home}) => {
    const start = at + order.indexOf(id) * lag;
    const goal = to[id];
    if (!goal) {
      const gone = ramp(f, start, start + Math.round(frames * 0.6), ease.inOut);
      return {id, p: 0, here: 1 - gone, box: {...home, y: home.y + (home.h * gone) / 2, h: home.h * (1 - gone)}};
    }
    const p = ramp(f, start, start + frames, ease.inOut);
    return {id, p, here: 1, box: {x: lerp(home.x, goal.x, p), y: lerp(home.y, goal.y, p), w: lerp(home.w, goal.w, p), h: lerp(home.h, goal.h, p)}};
  });
};
