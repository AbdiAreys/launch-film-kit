// Every frame number in the film. 120 BPM: a beat is 15 frames, a bar 60. 10 bars, 20 seconds.
// One change is followed from the pencil to the stands. The conductor cuts eight bars; they fold out of the first violins' part;
// they fold out of everybody's; the parts sort themselves into a score; the score leaves for the stage; and every page turns at once.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 10);
const {at} = G;

const carry = (what: string) => ({how: 'carry' as const, what});
const shots = {
  // very close, on the pencil: it is already half way through the bars that go
  cut: {from: at(1), to: at(2, 2), events: {strike: 0, line: 12, land: 22, sorry: 28, leave: 60, pull: 72}},
  // the eight bars fold away in one part, and the other parts are pushed down to make room for what that means
  one: {from: at(2, 2), to: at(4), events: {fold: 8, shut: 30, gap: 31, line: 34, leave: 79, close: 84}, join: carry('the camera is pulling back from the pencil line to the part it is on')},
  // the same pencil line runs through every other part, nearest first, and each one folds
  all: {from: at(4), to: at(5), events: {spread: 6, done: 57}, join: carry('the gap closes and the pencil line goes on into the parts under it')},
  // the parts are in the order somebody opened them; they slide into the order of a score, and ours goes furthest
  score: {from: at(5), to: at(6, 1), events: {lift: 4, ride: 10, land: 60, bars: 60}, join: carry('the first violins are picked up out of the list, and the camera rides with them')},
  // each part leaves the score for the stands of the people who play it
  stage: {from: at(6, 1), to: at(8), events: {deal: 3, landed: 42, line: 50}, join: carry('the rows of the score are the sheets that fly to the stands')},
  // the calm picture ends: 29 pages, one turn, and the camera goes down to the first desk
  turn: {from: at(8), to: at(9), events: {page: 0, over: 16, dive: 22}, join: carry('the pages that lay still all turn on one beat')},
  // the page that was turned to is the last card: its last two bars are inked as they are heard, and the words are sung under them
  name: {from: at(9), to: at(11), events: {sing: [0, 15, 22, 30, 45, 52, 60]}, join: carry('the camera lands on the page it has been falling towards')},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};

type Events<K extends ShotId> = (typeof shots)[K]['events'];
type Film<E> = {[N in keyof E]: E[N] extends readonly number[] ? number[] : number};
/** The events of one shot as frames of the film: the whole film is one place, so everything in it reads the film's clock. */
const film = <K extends ShotId>(id: K) =>
  Object.fromEntries(Object.entries(shots[id].events as Record<string, number | number[]>).map(([n, v]) => [n, Array.isArray(v) ? v.map((x) => shots[id].from + x) : shots[id].from + v])) as unknown as Film<Events<K>>;
export const AT = {cut: film('cut'), one: film('one'), all: film('all'), score: film('score'), stage: film('stage'), turn: film('turn'), name: film('name')};
