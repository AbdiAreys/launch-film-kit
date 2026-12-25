// One camera for the whole film. It rests at four places and travels between them; nothing here is a cut.
import {ease} from '../../src/engine/motion';
import {visits, type View} from '../../src/engine/place';
import {on, T} from './timing';

const WATER: View = {x: 1000, y: 3460, z: 0.62};
const ROOM: View = {x: 2092, y: 2130, z: 0.2825};
const WINDOW: View = {x: 2484, y: 970, z: 0.88};
const PLAIN: View = {x: 2092, y: 1060, z: 0.15};

const {sea, window: win, storm, moon, far} = T;
/** [from, to, view]: every stretch of travel, in film frames. */
const TRIPS = [
  [on(sea, sea.events.back), on(sea, sea.events.back) + 46, ROOM],
  [on(sea, sea.events.dive), on(sea, sea.events.dive) + 28, WINDOW],
  [on(win, win.events.back), on(win, win.events.back) + 34, ROOM],
  [on(storm, storm.events.dive), on(storm, storm.events.dive) + 26, WINDOW],
  [on(moon, moon.events.back), on(moon, moon.events.back) + 38, ROOM],
  [on(far, far.events.back), on(far, far.events.back) + 62, PLAIN, ease.inOut],
] as const;

export const cam = (f: number) => visits(f, WATER, TRIPS);
/** Where the shutter has to be open: the camera is travelling, or the floor is. */
export const FAST = TRIPS.map(([a, b]) => [a, b] as const);
