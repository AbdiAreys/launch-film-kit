import {staticFile} from 'remotion';
import {skinOf} from '../../src/engine/app/skin';
import {assets} from '../../src/engine/assets';
import {type Quad, type Rect} from '../../src/engine/doors-math.ts';
import type {TypeStyle} from '../../src/engine/type';
import {LOOK} from './slate';

// Everything that belongs to Sorrel: its approved LOOK, copy constants, household data, oven schedule, and perspective quads.
export {LOOK};

export const NAME = 'Sorrel';
export const LINE = 'Baked overnight. Before seven.';
export const ADDRESS = 'sorrel.example';

export const DARK_SKIN = skinOf(LOOK);
export const LIGHT_SKIN = skinOf(LOOK, {
  on: 1,
  panel: '#E4DCCD',
  ink: '#0C0F15',
  soft: '#3B4250',
  dim: '#606878',
  accent: '#C66715',
  line: '#C8BFAF',
});

export const photo = (file: string) => staticFile(`sorrel/photos/${file}`);
export const say = (size: number = LOOK.size, o: Partial<TypeStyle> = {}): TypeStyle => ({
  family: LOOK.voice,
  size,
  weight: Math.min(500, LOOK.weight),
  tracking: -0.02,
  color: LOOK.ink,
  ...o,
});

export const {Mix} = assets('sorrel');

/** Open bay of window.jpg (x 0.25-0.68, y 0.02-0.97) mapped onto 1920x1080 cover framing. */
export const BAY: Quad = [[480, 10], [1306, 26], [1292, 1054], [486, 1068]];

/** Large perspective quad standing directly on the front wooden edge of the top shelf in window.jpg (~1.6x larger). */
export const SHELF_LINE_QUAD: Quad = [[468, 206], [1316, 224], [1312, 356], [468, 338]];

/** Perspective quad lying strictly on the bare ochre table at the bottom-left of floured.jpg (clear of the crust). */
export const TABLE_QUAD: Quad = [[52, 818], [568, 854], [560, 1044], [46, 1014]];

/** Perspective quad lying on the pale sunlit plaster wall above and right of the crate handle in crate.jpg. */
export const WALL_QUAD: Quad = [[920, 62], [1780, 158], [1780, 326], [920, 224]];

export type ShelfBand = {readonly y: number; readonly h: number; readonly order: number};
/** Three horizontal oven rows aligned to window.jpg's three wooden shelves (y 0.33, 0.62, 0.93). */
export const SHELVES: readonly ShelfBand[] = [
  {y: 0, h: 324, order: 1},
  {y: 324, h: 372, order: 0},
  {y: 696, h: 384, order: 2},
];

/** Exact screen box of Oven 2's loaf photograph when the full app is settled — the dive target out of the app. */
export const OVEN2_PHOTO_BOX: Rect = {x: 588, y: 324, w: 540, h: 372};

export type DayCell = {readonly d: string; readonly n: number; readonly thu?: boolean};
export const DAYS: readonly DayCell[] = [
  {d: 'M', n: 2},
  {d: 'T', n: 2},
  {d: 'W', n: 2},
  {d: 'T', n: 6, thu: true},
  {d: 'F', n: 1},
  {d: 'S', n: 3},
  {d: 'S', n: 3},
];

export type MemberRow = {readonly icon: string; readonly name: string; readonly note: string; readonly fixed: number};
export const HOUSEHOLD: readonly MemberRow[] = [
  {icon: 'home', name: 'Nadia & Sam', note: 'Home · Mon–Sun', fixed: 1},
  {icon: 'map-pin', name: 'Tariq', note: 'Moved out · Leeds', fixed: 0},
  {icon: 'users', name: 'Thursday supper', note: '+4 guests · 06:30', fixed: -1},
];

export type OvenRow = {
  readonly id: string;
  readonly time: string;
  readonly loaf: string;
  readonly quietLoaf: string;
  readonly who: string;
  readonly quietWho: string;
  readonly bike: string;
  readonly used: number;
  readonly cap: number;
  readonly pic: string;
  readonly alt: string;
};

export const OVENS: readonly OvenRow[] = [
  {
    id: 'Oven 1',
    time: '02:40 · 240 °C',
    loaf: 'Country Miche',
    quietLoaf: 'Country Miche',
    who: '42 Alder Rd · Mon–Wed',
    quietWho: '42 Alder Rd · Mon–Wed',
    bike: 'Bike 07 · 06:30 · 450 g',
    used: 18,
    cap: 22,
    pic: 'crumb.jpg',
    alt: 'crumb.jpg',
  },
  {
    id: 'Oven 2',
    time: '03:10 · 235 °C',
    loaf: 'Sesame Boule + Bâtard',
    quietLoaf: 'Milk Rolls',
    who: 'For 42 Alder Rd · 6 home',
    quietWho: 'For 42 Alder Rd · 2 home',
    bike: 'Bike 07 · 06:30 · 1,600 g',
    used: 18,
    cap: 22,
    pic: 'rack.jpg',
    alt: 'floured.jpg',
  },
  {
    id: 'Oven 3',
    time: '03:45 · 225 °C',
    loaf: 'Dark Seeded Rye',
    quietLoaf: 'Dark Seeded Rye',
    who: '42 Alder Rd · Fri (1 home)',
    quietWho: '42 Alder Rd · Fri (1 home)',
    bike: 'Bike 07 · 06:30 · 400 g',
    used: 14,
    cap: 22,
    pic: 'peel.jpg',
    alt: 'peel.jpg',
  },
];

/** Four discrete steps (2 -> 3 -> 4 -> 5 -> 6): every number on screen agrees at every frame (people, grams, loaves). */
export const GUEST_STEPS: readonly {readonly people: number; readonly grams: number; readonly load: number; readonly marks: number}[] = [
  {people: 2, grams: 450, load: 18, marks: 0},
  {people: 3, grams: 750, load: 19, marks: 1},
  {people: 4, grams: 1050, load: 20, marks: 2},
  {people: 5, grams: 1300, load: 21, marks: 3},
  {people: 6, grams: 1600, load: 22, marks: 4},
];
