// What is on the air tonight. The distances are great circles from Copenhagen, where the painted room is; the Moon's is its mean one.
import {pane} from './room';

export type Place = {id: 'aurora' | 'moon' | 'sea' | 'storm' | 'city' | 'uyuni' | 'aral'; name: string; live?: string; km: number; at: ReturnType<typeof pane>; quiet?: boolean};
/** In the order in which they come on. The camera sees two rows of the window, so everything there is to choose is in those two. */
export const PLACES: readonly Place[] = [
  {id: 'sea', name: 'Sagres', live: 'Live from Sagres', km: 2631, at: pane(1, 2)},
  {id: 'aurora', name: 'Tromsø', km: 1585, at: pane(0, 1)},
  {id: 'storm', name: 'Hurricane', live: 'Live from a hurricane', km: 6909, at: pane(2, 2)},
  {id: 'moon', name: 'The Moon', live: 'Live from the Moon', km: 384400, at: pane(3, 2)},
  {id: 'city', name: 'Chicago', km: 6841, at: pane(3, 1)},
  {id: 'uyuni', name: 'Uyuni', km: 11237, at: pane(1, 1), quiet: true},
  {id: 'aral', name: 'Aral Sea', km: 3488, at: pane(0, 2), quiet: true},
];
export const place = (id: Place['id']) => PLACES.find((p) => p.id === id)!;
export const far = (km: number) => `${Math.round(km).toLocaleString('en-US')} km`;
