// The one invented case the three directions share, and the mark. Everything on screen that is said twice comes from here.
import {curved} from '../../../../src/engine/stroke';
import type {Point} from '../../../../src/engine/stretch';

export const RACE = {day: 'Saturday', date: 'Saturday 13 June', be: '09:30', start: '11:00', back: '15:00', boat: 'Tern', size: '24 ft', harbour: 'Wrayford', berth: 'Pontoon C, berth 14', wind: 'SW 14, gusts 19', bring: 'gloves, a warm layer, lunch'};
export const SAY = {short: 'Two short.', full: 'Full boat.', thursday: 'Thursday, 19:10', site: 'halyard.example', price: 'Free for crew. £6 a month for a boat.', name: 'halyard'};

export type Sailor = {who: string; mark: string; job: string; races: string; away: string; /** hours free on Saturday, from and to */ free: readonly (readonly [number, number])[]; pick?: boolean};
export const SAILORS: readonly Sailor[] = [
  {who: 'Maya Okafor', mark: 'MO', job: 'Trim', races: '41 races', away: '6 min', free: [[8, 18]], pick: true},
  {who: 'Jonas Brekke', mark: 'JB', job: 'Bow', races: '17 races', away: '12 min', free: [[8, 17]], pick: true},
  {who: 'Nadia Hart', mark: 'NH', job: 'Helm, trim', races: '88 races', away: '9 min', free: [[13, 18]]},
  {who: 'Sam Lidgett', mark: 'SL', job: 'Bow', races: 'first season', away: '3 min', free: [[8, 11.5]]},
  {who: 'Elin Moss', mark: 'EM', job: 'Trim, bow', races: '29 races', away: '15 min', free: [[14, 18]]},
  {who: 'Ruben Cole', mark: 'RC', job: 'Bow', races: '5 races', away: '25 min', free: [[16.5, 18]]},
];
export const [MAYA, JONAS] = SAILORS;

/** Saturday's wind hour by hour: hour, knots, gusts. The same numbers in all three directions. */
export const WIND: readonly (readonly [number, number, number])[] = [[9, 11, 15], [10, 12, 17], [11, 14, 19], [12, 14, 19], [13, 15, 21], [14, 16, 22], [15, 13, 18]];

/** The mark: a figure of eight tied in one line, the stopper knot in the end of a halyard. It comes in level along the bottom going right,
 * goes once round the eight and leaves the way it came. `a` is half its width and `b` half its height. */
export const eight = (cx: number, cy: number, a: number, b: number, n = 160): Point[] =>
  Array.from({length: n + 1}, (_, i) => {
    const t = Math.PI / 2 - (i / n) * Math.PI * 2;
    return [cx + a * Math.sin(2 * t), cy + b * Math.sin(t)];
  });
/** The same as a small mark with two short ends. */
export const knotMark = (x: number, y: number, s: number): Point[] => [...curved([[x - 1.5 * s, y + s * 0.98], [x - s * 0.7, y + s], [x, y + s]], 12), ...eight(x, y, 0.55 * s, s).slice(1), ...curved([[x, y + s], [x + s * 0.7, y + s * 1.02], [x + 1.5 * s, y + s * 1.1]], 12).slice(1)];
