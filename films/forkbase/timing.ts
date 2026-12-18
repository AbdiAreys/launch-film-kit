// Forkbase's timing: the one place where a frame number is written down. The shots animate from it, the mix places every
// sound on it (npm run sound), and the checks read it (npm run check). 120 BPM: a beat is 15 frames, a bar 60, 16 bars.
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 16);
const {at} = G;

/** The typed lines, shared by the picture and the key events. */
export const WRONG_CMD = '> DELETE FROM invoices WHERE paid = false;';
export const FORK_CMD = '$ fork create fix-billing --from prod';
export const BREAK_CMD1 = '$ psql fix-billing -c "DELETE FROM invoices WHERE paid = false;"';
export const BREAK_CMD2 = '$ fork reset fix-billing';
export const BREAK_CMD3 = '$ psql fix-billing -f fix.sql';

/** One frame for each character, with deterministic uneven steps (1 or 2 frames): the listed characters are followed
 * by a slow step. */
const typed = (text: string, start: number, twos: number[]): number[] => {
  const out: number[] = [];
  let f = start;
  [...text].forEach((_, i) => {
    out.push(f);
    if (i < text.length - 1) f += twos.includes(i) ? 2 : 1;
  });
  return out;
};

const FORK_KEYS = typed(FORK_CMD, 4, [2, 5, 7, 10, 12, 15, 17, 20, 22, 25, 27, 30, 33]);
const BREAK_KEYS1 = typed(BREAK_CMD1, 0, [7, 23, 44]);
const BREAK_KEYS2 = typed(BREAK_CMD2, 77, [5]);
const BREAK_KEYS3 = typed(BREAK_CMD3, 108, [8, 19]);
export const BREAK_KEYS = {cmd1: BREAK_KEYS1, cmd2: BREAK_KEYS2, cmd3: BREAK_KEYS3};
export const FORK_KEYS_LIST = FORK_KEYS;

const shots = {
  // 1. A production delete, then the orange flash: wrong terminal.
  wrong: {from: at(1), to: at(3), events: {enter: 6, out: [9, 14], flash: 45, word: [45, 54]}},
  // 2. A branch made in under a second, and nothing copied. The beat opens up after the flash.
  fork: {from: at(3), to: at(5), events: {keys: FORK_KEYS, enter: 60, out: [75, 90, 105]}, join: {how: 'zoom', at: [0.5, 0.657], to: [0.3, 0.35], amount: 0.6}},
  // 3. The Blender shot: 14 ink plates, a second orange pointer, two orange delta plates, two tethers.
  plates: {from: at(5), to: at(8), events: {detach: 30, delta: [75, 105], tether: 120}, join: {how: 'zoom', at: [0.269, 0.278], to: [0.5, 0.5], amount: 0.6}},
  // 4. Break the branch, reset it, run the fix: fail, reset, pass.
  break: {from: at(8), to: at(11), events: {keys: [...BREAK_KEYS1, ...BREAK_KEYS2, ...BREAK_KEYS3], enter: [68, 103, 140], deleted: 70, fail: 75, reset: 105, pass: 150}, join: {how: 'carry', what: 'the branch fix-billing: the label on the orange pointer in the render becomes the outlined fix-billing tag on the terminal'}},
  // 5. The branch diagram: prod draws, the branch leaves, two orange commits, the merge, the label.
  merge: {from: at(11), to: at(14), events: {draw: 0, branch: 30, commit: [45, 60], merge: 90, label: 105}, join: {how: 'zoom', at: [0.0911, 0.5102], to: [0.2, 0.52], amount: 0.8}},
  // 6. The name and the line.
  end: {from: at(14), to: at(G.bars + 1), events: {word: 0, line: 36}, join: {how: 'zoom', at: [0.71875, 0.59259], to: [0.5, 0.5], amount: 0.6}},
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
