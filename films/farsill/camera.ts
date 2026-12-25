// One camera for the whole film. It rests at seven places and travels between them; nothing here is a cut.
import {ease} from '../../src/engine/motion';
import {visits, type View} from '../../src/engine/place';
import {on, T} from './timing';

/** On the water, close. */
const WATER: View = {x: 1000, y: 3440, z: 0.62};
/** The three rooms are three pictures: half wall and half sea, low over the storm, and the whole wall with the dust at its foot. */
const SEASIDE: View = {x: 2092, y: 2130, z: 0.2825};
const STORMSIDE: View = {x: 2300, y: 2620, z: 0.32};
const MOONSIDE: View = {x: 2092, y: 2400, z: 0.2825};
/** At the window the names in the panes have capitals of 35 px. The frame cuts the panes above, and the second visit is nearer to the last pane. */
const CHOOSING: View = {x: 2420, y: 1150, z: 1.4};
const AGAIN: View = {x: 2540, y: 1160, z: 1.4};
const PLAIN: View = {x: 2300, y: 1240, z: 0.165};

const {sea, window: win, storm, moon, far} = T;
/** [from, to, view]: every stretch of travel, in film frames. */
const TRIPS = [
  [on(sea, sea.events.back), on(sea, sea.events.back) + 46, SEASIDE],
  [on(sea, sea.events.dive), on(sea, sea.events.dive) + 32, CHOOSING],
  [on(win, win.events.back), on(win, win.events.back) + 34, STORMSIDE],
  [on(storm, storm.events.dive), on(storm, storm.events.dive) + 30, AGAIN],
  [on(moon, moon.events.back), on(moon, moon.events.back) + 38, MOONSIDE],
  [on(far, far.events.back), on(far, far.events.back) + 62, PLAIN, ease.inOut],
] as const;

export const cam = (f: number) => visits(f, WATER, TRIPS);
/** Where the shutter has to be open: the camera is travelling, or the floor is. */
export const FAST = TRIPS.map(([a, b]) => [a, b] as const);
