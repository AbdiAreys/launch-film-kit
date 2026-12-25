// Nodalong, a made-up app: fourteen seconds behind a pram. 120 BPM, a beat is 15 frames, seven bars. The picture, the streets themselves
// (walk.ts lays them out so that the pram reaches each one on the frame written here) and sound/score.mjs all read this file.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 7);

const shots = {
  // 1. Cobbles. The wheels knock eight times a second and everything on the bar knocks with them. The words are painted on the street, and we walk over them.
  quick: {from: 0, to: 90, events: {kneel: 58}},
  // 2. Down to the phone, still walking. One thumb pulls the switch across, the way on the map bends over to the left, and the pram turns after it. The front wheels leave the cobbles on `smooth`.
  choose: {from: 90, to: 195, events: {read: 4, thumb: 40, pull: 45, over: 57, turn: 63, smooth: 88, turned: 104}, join: {how: 'carry', what: 'the walk: the same street goes on under a camera that is coming down'}},
  // 3. Asphalt, grass, the shade of trees. Nothing knocks. The second line is painted here.
  quiet: {from: 195, to: 300, events: {rise: 0, risen: 42, words: 52}, join: {how: 'carry', what: 'the turn: the smooth path has already swung in from the left'}},
  // 4. The slabs in front of the door, and the mat. The pram stops beside it, and the eye goes on down to the phone until its answer can be read, on `near`. Then only the wind, the coffee and a sleeper move.
  home: {from: 300, to: 420, events: {slabs: 0, brake: 15, stop: 45, home: 60, near: 66}, join: {how: 'carry', what: 'the walk: it slows down and stops'}},
} satisfies Timing['shots'];

export const T = shots;
export const TIMING: Timing = {grid: G, shots};

/** The frame of the film on which an event happens. */
export const at = <S extends keyof typeof shots>(shot: S, event: keyof (typeof shots)[S]['events']): number => shots[shot].from + ((shots[shot].events as Record<string, number>)[event as string] as number);
