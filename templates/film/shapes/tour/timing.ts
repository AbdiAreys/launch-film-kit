// __NAME__'s timing: the one place where a frame number is written down. The shots animate from it, the mix places every sound on it
// (npm run sound), and the checks read it (npm run check). A beat is a whole number of frames at 30 fps, and every cut sits on one.
//
// One place all the way, and the product is in it: the windows of a house come on, and the lit wall turns to face us and is the app; the search
// thins out until one house is left, and we go in through its picture; the room becomes the picture on its page; a press opens the night over it; the
// last night of the stay opens the morning; and one window of that house is the mark.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(__BPM__, __BARS__);
const {at, beat: b} = G;
const carry = (what: string) => ({how: 'carry' as const, what});
/** `n` moments on the beat, from beat `a` of a shot to beat `z`. */
const spread = (n: number, a: number, z: number) => Array.from({length: n}, (_, i) => b * Math.round(a + ((z - a) * i) / Math.max(1, n - 1)));

const shots = {
  place: {from: at(__PLACE__), to: at(__FIND__), events: {lit: spread(4, 0, __N_PLACE__ * 4 - 4), turn: (__N_PLACE__ * 4 - 3) * b}},
  find: {from: at(__FIND__), to: at(__INSIDE__), events: {hold: b, narrow: spread(3, 2, __N_FIND__ * 3 - 2), tick: (__N_FIND__ * 4 - 3) * b, press: (__N_FIND__ * 4 - 1) * b}, join: carry('the lit wall of the house, which is the screen now')},
  inside: {from: at(__INSIDE__), to: at(__PAGE__), events: {in: 0, seen: Array.from({length: Math.min(4, __N_INSIDE__ * 4 - 2)}, (_, i) => (i + 1) * b)}, join: carry('the picture on the card that was pressed: we go in through it')},
  page: {from: at(__PAGE__), to: at(__NIGHTS__), events: {set: 0, next: (__N_PAGE__ * 2 - 1) * b, press: (__N_PAGE__ * 4 - 1) * b}, join: carry('the room, which steps back and is the picture on its own page')},
  nights: {from: at(__NIGHTS__), to: at(__MORNING__), events: {take: b, night: [2, 3, 4].map((i) => i * b), open: (__N_NIGHTS__ * 4 - 2) * b}, join: carry('the tab that was pressed, which opens into the night itself')},
  morning: {from: at(__MORNING__), to: at(__CLOSE__), events: {phone: 0, row: spread(3, 0, __N_MORNING__ * 3 - 1)}, join: carry('the last night of the stay, which has opened into its morning')},
  close: {from: at(__CLOSE__), to: at(__END__), events: {turn: 0, mark: 2 * b, name: 3 * b, line: 4 * b, address: 5 * b}, join: carry('the house: one window of it turns to face us and is the mark')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
