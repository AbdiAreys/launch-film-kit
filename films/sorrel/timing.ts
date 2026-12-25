// Sorrel's timing: the one place where every frame number lives.
// 120 BPM, 10 bars = 600 frames = 20.0 s at 30 fps (1 beat = 15 frames, 1 bar = 60 frames).
import {makeGrid, type Timing} from '../../src/engine/grid.ts';

export const G = makeGrid(120, 10);
const {at} = G;
const carry = (what: string) => ({how: 'carry' as const, what});

const shots = {
  // 1. Bars 1..2:4 (0..105, 0.0-3.5 s): 03:10 shop window; all 3 shelves light quickly, evenly spaced words stand on the top shelf's front edge in perspective, bay swings at 40 and flows straight into the app.
  window: {
    from: at(1),
    to: at(2, 3),
    events: {
      shelf: [0, 12, 24],
      say: 8,
      swing: 40,
      settle: 90,
    },
  },
  // 2. Bars 2:4..5:2 (105..255, 3.5-8.5 s): Camera flows straight into household week + Oven 2 (Milk Rolls) while pointer travels; press at 170; 2->6 steps 4 frames apart; swap to boule + batard; for whom & bike appear 8 frames apart; dive into boule at 210.
  week: {
    from: at(2, 3),
    to: at(5, 1),
    events: {
      focus: 0,
      press: 65,
      swap: 75,
      who: 87,
      bike: 95,
      dive: 105,
    },
    join: carry('the three lit wooden shelves of window.jpg have swung square into the three dark oven rows'),
  },
  // 3. Bars 5:2..6:3 (255..330, 8.5-11.0 s): Giant scored boule shifts right and up so "Four ovens. Eleven bikes." stands completely clear on the bare ochre table in perspective; dark door edge sweeps in lantern.jpg.
  boule: {
    from: at(5, 1),
    to: at(6, 2),
    events: {
      say: 12,
      ride: 47,
    },
    join: carry('Oven 2s scored boule photograph has filled the entire frame without a cut'),
  },
  // 4. Bars 6:3..7:3 (330..390, 11.0-13.0 s): Night doorstep (lantern.jpg, 60 frames); address arrives 10 frames after the door passes, dawn light starts 14 frames later and sweeps as soon as it reaches the lantern.
  lantern: {
    from: at(6, 2),
    to: at(7, 2),
    events: {
      say: 10,
      daybreak: 24,
    },
    join: carry('the timber doorway edge has swept straight from the crust into the 04:40 lantern doorstep'),
  },
  // 5. Bars 7:3..9:1 (390..480, 13.0-16.0 s): Sunlit morning doorway (crate.jpg full frame); "Before seven." stands on the pale wall clear of the handle; the camera travels down into the crate to the red lid of the nearest bottle, and the lid opens.
  morning: {
    from: at(7, 2),
    to: at(9),
    events: {
      dawn: 0,
      say: 10,
      dive: 28,
      lid: 76,
    },
    join: carry('the growing dawn light on the wooden boards reaches the lantern and sweeps straight into sunlit crate.jpg'),
  },
  // 6. Bars 9:1..11:1 (480..600, 16.0-20.0 s): The loaf is under the lid, and the opening grows until the bakehouse is the whole frame; three shelf lines, Sorrel, tagline, and sorrel.example stagger 11 frames apart (all settled 47 frames before the end) while the crust score draws slowly to frame 599.
  close: {
    from: at(9),
    to: at(11),
    events: {
      mark: 0,
      open: 5,
      shelf: [4, 15, 26],
      name: 37,
      line: 48,
      address: 59,
    },
    join: carry('the round lid of the milk bottle opens, and the loaf is inside it, in the same place and as wide'),
  },
} satisfies Timing['shots'];

export const T = shots;
export type ShotId = keyof typeof shots;
export const TIMING: Timing = {grid: G, shots};
