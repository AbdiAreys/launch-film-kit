// The table from straight above, in its own units: 1 is a pixel when the camera is at rest, and 2.67 of them are a millimetre, so everything
// is as large beside the phone as it is at home.
import type {View} from '../../src/engine/place.ts';

export const PHONE = {x: 760, y: 560, w: 192, h: 392, round: 30, turn: -0.05};
/** the lid, where it waits. It fits the phone with a finger's breadth all round */
export const LID = {x: 385, y: 650, w: 246, h: 446, turn: 0.16};
export const BOOK = {spine: 1390, top: 215, w: 440, h: 640};
export const CUP = {x: 790, y: 92, r: 135};
export const PENCIL = {x: 1130, y: 948, long: 430, turn: 0.1};
export const SPECS = {x: 1590, y: 968, turn: -0.08};
export const LAMP = {x: 70, y: -60, r: 250};

/** the type on the page */
export const TYPE = {size: 24, line: 45, first: 300, inset: 42, rows: 12};
export const LEFT = BOOK.spine - BOOK.w + TYPE.inset;
export const RIGHT = BOOK.spine + TYPE.inset + 8;

export const SEE = {
  line: {x: 1080, y: 425, z: 2.35},
  table: {x: 960, y: 540, z: 1},
  /** the table pulls at the camera too */
  sunk: {x: 905, y: 545, z: 1.2},
  /** the lid, the page and the tea */
  page: {x: 985, y: 452, z: 1.6},
  name: {x: 1236, y: 548, z: 1.44},
} satisfies Record<string, View>;
