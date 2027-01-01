// Where everything is on every frame, and where the four hands go. Nothing is drawn here.
import {flow, go, stairs, struck, type Box} from '../../src/engine/flow';
import {lerp} from '../../src/engine/motion';
import type {Hold, Way} from '../../src/engine/hands';
import {C, DARK, H, LINES, NAME, NIGHT, PICS, W, type Pic, type Who, type Wide} from './kit';
import {E} from './timing';

export const FULL: Required<Box> = {x: 0, y: 0, w: W, h: H, r: 0};
const mix = (a: Box, b: Box, k: number): Required<Box> => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), r: lerp(a.r ?? 0, b.r ?? 0, k)});

// ------------------------------------------------------------------------ the picker: one picture as large as the frame, and all six small under it
const THUMB = {w: 204, h: 140, gap: 16, y: 800};
export const thumb = (i: number): Required<Box> => ({x: 308 + i * (THUMB.w + THUMB.gap), y: THUMB.y, w: THUMB.w, h: THUMB.h, r: 26});
/** Where the point of a hand is when it presses on a small picture. */
const TIP = (i: number): [number, number] => [thumb(i).x + 74, thumb(i).y + 56];
/** Who wants what. Everybody stands on their own picture from the first press to the last, and presses it again and again. */
export const WANTS: Record<Who, Pic> = {ines: 'sea', kit: 'dune', bo: 'town', olu: 'terrace'};
type Press = {who: Who; at: number; said?: {line: (typeof LINES)[number]; put: [number, number]; size: number; ink: string}};
const S = E.storm;
export const PRESSES: Press[] = [
  // hers is over before the film begins: the first frame is a whole picture, with its line
  {who: 'ines', at: E.sea - 6, said: {line: 'This one.', put: [100, 60], size: 230, ink: DARK}},
  {who: 'bo', at: E.town, said: {line: 'No. This one.', put: [100, 40], size: 230, ink: C.white}},
  {who: 'olu', at: S[0], said: {line: 'Ooh, this one.', put: [100, 40], size: 230, ink: C.white}},
  {who: 'kit', at: S[1], said: {line: 'Or this?', put: [100, 40], size: 270, ink: NIGHT}},
  {who: 'ines', at: S[2], said: {line: 'This one!', put: [100, 60], size: 230, ink: DARK}},
  {who: 'bo', at: S[3], said: {line: 'No.', put: [100, 20], size: 340, ink: C.white}},
  {who: 'olu', at: S[4]}, {who: 'kit', at: S[5]}, {who: 'ines', at: S[6]}, {who: 'bo', at: S[7]}, {who: 'olu', at: S[8]}, {who: 'kit', at: S[9]},
];
/** The picture that is there when it stops. */
const LAST = PICS.indexOf(WANTS[PRESSES[PRESSES.length - 1].who]);
/** A press throws the picture out of its small one over the whole frame: most of the way in one frame. It goes a little over the edges, so that it has covered them on the second. */
const OVER: Required<Box> = {x: -40, y: -22.5, w: W + 80, h: H + 45, r: 0};
const QUICK = 1.8;
export const pressed = (f: number) => PRESSES.filter((p) => f > p.at).length - 1;
export const thrownOpen = (n: number, f: number) => mix(thumb(PICS.indexOf(WANTS[PRESSES[n].who])), OVER, struck(f, PRESSES[n].at, QUICK));
/** The white ring round the small picture that is chosen. It is there on the next frame, so that it never stands between two of them. */
export const ringAt = (f: number) => stairs(f, PRESSES.map((p) => [p.at, PICS.indexOf(WANTS[p.who])] as const), 7);

// ------------------------------------------------------------------------ the row: six cards, and then as large as windows
const CARD = {w: 272, h: 350, gap: 22, y: 366};
const card = (i: number): Box => ({x: 89 + i * (CARD.w + CARD.gap), y: CARD.y, w: CARD.w, h: CARD.h, r: 30});
/** From near a picture is as large as a window. `seenAt` is which one stands in the middle. First the town and the terraces stand side by side and are read; then one pull, and the sea stands. */
const NEAR = {w: 640, h: 620, gap: 36, y: 350};
const SIDE = 2.5;
const seenAt = (f: number) => flow(f, [[0, SIDE], [E.look, 0]], 0.17);
const pulled = (f: number) => (SIDE - seenAt(f)) * (NEAR.w + NEAR.gap);
export const nearCard = (i: number, f: number): Box => ({x: (W - NEAR.w) / 2 + (i - seenAt(f)) * (NEAR.w + NEAR.gap), y: NEAR.y, w: NEAR.w, h: NEAR.h, r: 40});
/** A picture from the moment it stops: it falls back into its card, and grows when she goes near. */
export const inRow = (i: number, f: number) => mix(mix(i === LAST ? OVER : thumb(i), card(i), struck(f, E.let)), nearCard(i, f), go(f, E.near, 0.34));
/** Hers, after she has pressed it: the site. */
export const sea = (f: number) => mix(inRow(0, f), FULL, struck(f, E.pick, 0.9));
export const ON_TOP = LAST;

// ------------------------------------------------------------------------ the sentence. "decides." has one place in the whole film, and the name stands before it
export const LINE = {size: 176, y: 112};
export const lineAt = (m: Wide) => { const all = (m.said('Nobody') + m.said(' ') + m.said('decides.')) * LINE.size; const x = (W - all) / 2; return {x, verb: x + (m.said('Nobody') + m.said(' ')) * LINE.size}; };
/** `up`: how far it reaches over the line, so that the capitals stand in the middle of it. */
export const CHIP = {h: 196, pad: 44, up: 10};
export const chipAt = (m: Wide, name = 'Ines'): Required<Box> => { const w = m.said(name) * LINE.size + 2 * CHIP.pad; return {x: lineAt(m).verb - 34 - w, y: LINE.y - CHIP.up, w, h: CHIP.h, r: CHIP.h / 2}; };
export const TAG = {size: 42, h: 72, pad: 25};
export const BUTTON = {x: 770, y: 772, w: 380, h: 124, r: 62};
/** Where Ines waits when she is named: the corner of her tag, and the name begins its way there. */
const NAMED = [398, 837];
/** The word "Nobody", after somebody has taken it. */
export const thrown = (f: number): [number, number] => [flow(f, [[0, 0], [E.out, -330]], 0.34), flow(f, [[0, 0], [E.out + 1, -470]], 0.34)];
/** Ines's name: it leaves her tag, is carried to the sentence, and is as large as the other words when it gets there. */
export const chip = (f: number, m: Wide): Required<Box> => {
  const b = chipAt(m);
  const k = go(f, E.name, 0.34);
  const s = lerp(TAG.h / b.h, 1, k);
  return {x: lerp(NAMED[0], b.x, k), y: lerp(NAMED[1], b.y, go(f, E.name + 1.5, 0.34)), w: b.w * s, h: b.h * s, r: (b.h * s) / 2};
};

// ------------------------------------------------------------------------ what was decided, from under the sentence to the edge of the frame
export const STAGE = {x: 110, y: 344, w: 1700, h: 800, r: 44};
/** The last of them has the whole width. */
const WIDE: Required<Box> = {x: 0, y: STAGE.y, w: W, h: H - STAGE.y, r: 0};
/** The one who has the say presses from here. The hand does not leave its place, whoever it belongs to. */
export const SEAT: [number, number] = [1700, 856];
/** What is decided comes out of the point of the hand: 0 to 1, and more than two thirds of it in the first frame. Everything on it is whole on the way. */
export const grown = (f: number, at: number) => lerp(0.12, 1, struck(f + 1, at));
// the name at the end. The sea is inside its last letter
export const BIG = 540;
export const nameAt = (m: Wide) => ({x: (W - m.said(NAME) * BIG) / 2, y: 96});
/** The hole of the o, as shares of the size of the letters. */
const O = {x: 0.143, y: 0.44, w: 0.29, h: 0.324};
export const hole = (m: Wide): Required<Box> => ({x: nameAt(m).x + (m.said('Says') + O.x) * BIG, y: nameAt(m).y + O.y * BIG, w: O.w * BIG, h: O.h * BIG, r: (O.w * BIG) / 2});
/** How far the site has closed into the o. */
export const shut = (f: number) => struck(f, E.close, 0.5);
export const hers = (f: number, m: Wide): Required<Box> => {
  const s = grown(f, E.hers);
  const b = mix({x: SEAT[0] * (1 - s), y: SEAT[1] + (WIDE.y - SEAT[1]) * s, w: WIDE.w * s, h: WIDE.h * s}, hole(m), shut(f));
  return {...b, r: (Math.min(b.w, b.h) / 2) * shut(f)};
};

// ------------------------------------------------------------------------ the four of them
/** They are large, because they are the actors. */
export const SIZE = 2;
/** Everybody else stands on the picture they want, and goes with it. */
const ON = [186, 215];
const stand = (i: number): Hold => ({from: E.near + 12, to: E.pick - 1, at: (f) => { const b = nearCard(i, f); return [b.x + ON[0], b.y + ON[1]]; }});
const by = (i: number, as: Way[3] = {}): Way[] => [[E.near - 1, nearCard(i, 0).x + ON[0], NEAR.y + ON[1], {w: 0.26, ...as}], [E.look + 12, Math.min(2080, nearCard(i, E.pick).x + ON[0]), NEAR.y + ON[1]]];
/** She takes hold of the row, pulls, and lets go of it while it runs. */
const GRAB = [560, 830];
const times = (who: Who) => PRESSES.filter((p) => p.who === who).map((p) => p.at);
export const WAYS: Record<Who, (m: Wide) => {ways: Way[]; holds: Hold[]; taps: number[]}> = {
  // she is there first, and she does not go near the button
  ines: () => ({
    ways: [[0, ...TIP(0)], [E.let + 6, NAMED[0] - 68, NAMED[1] - 92, {w: 0.3, bow: 0}],
      [E.near + 4, GRAB[0], GRAB[1], {w: 0.34, bow: 0}], [E.look - 7, 1410, GRAB[1], {w: 0.3, bow: 0}], [E.pick - 14, 985, 735, {w: 0.26}],
      [E.come + 6, 690, 800, {w: 0.3}]],
    holds: [{from: E.look - 12, to: E.look + 1, at: (f) => [GRAB[0] + pulled(f), GRAB[1]]}],
    taps: [...times('ines'), E.look - 12, E.pick],
  }),
  // slow, straight, and sure. He is the one who gives it away
  bo: (m) => { const c = chipAt(m); return {
    ways: [[0, 1400, 560], [E.town - 14, ...TIP(2), {w: 0.25}], [E.let + 1, 1290, 868, {w: 0.38}],
      [E.lean[1], 1206, 850], [E.back[1], 1310, 880],
      [E.grab - 12, lineAt(m).x + 250, LINE.y + 130], [E.out + 1, lineAt(m).x - 80, LINE.y - 340, {w: 0.34}],
      // the word goes out at the top with him, and he comes back with a name
      [E.take - 10, NAMED[0] + 102, NAMED[1] + 52, {w: 0.3}], [E.name, c.x + c.w * 0.62, c.y + c.h * 0.76, {w: 0.34}], ...by(2), [E.come, ...SEAT, {w: 0.34}]],
    holds: [{from: E.grab, to: E.out + 3, at: (f) => { const [x, y] = thrown(f); return [lineAt(m).x + 250 + x, LINE.y + 130 + y]; }},
      {from: E.take, to: E.name + 9, at: (f) => { const b = chip(f, m); return [b.x + b.w * 0.62, b.y + b.h * 0.76]; }}, stand(2)],
    taps: [...times('bo'), E.grab, E.take],
  }; },
  // never straight. Olu looks at everything
  olu: () => ({
    ways: [[0, 2060, 240], [S[0] - 20, ...TIP(3), {bow: 0.16}], [E.let, 1650, 820, {w: 0.38, bow: 0}],
      [E.lean[2], 1540, 796], [E.back[2], 1650, 824], ...by(3, {bow: -0.1}), [E.come + 3, 1480, 450, {bow: 0}]],
    holds: [stand(3)],
    taps: times('olu'),
  }),
  // would rather not: it looks in from below, and does it after all. It makes room when Bo comes for the name
  kit: () => ({
    ways: [[0, 640, 1240], [E.town - 10, 650, 905], [S[1] - 9, ...TIP(1)], [E.let + 6, 560, 868],
      [E.lean[0], 668, 846, {w: 0.28}], [E.back[0], 560, 880, {w: 0.26}], [E.out, 780, 907, {w: 0.28}], [E.near - 14, -300, 905, {bow: 0}], ...by(1, {bow: 0}), [E.come, 1180, 800]],
    holds: [stand(1)],
    taps: times('kit'),
  }),
};
