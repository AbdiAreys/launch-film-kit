// The journey: one set of facts, and everything on screen is worked out from it. The times and places in the picture are the timetable's.
export const NAME = 'eel';
export const SAID = {evening: 'Fall asleep in Paris.', morning: 'Wake up in Vienna.', end: 'The night train, in one line.'};
export const DAY = 'Eel 294, Friday 12 June';
export const BERTH = 'Coach 3, berth 14';

const at = (clock: string) => {
  const [h, m] = clock.split(':').map(Number);
  return (h < 12 ? h + 24 : h) + m / 60;
};
export type Stop = {name: string; km: number; in: number; out: number; clock: string; note: string};
const stop = (name: string, km: number, arrives: string, leaves: string, note: string): Stop => ({name, km, in: at(arrives), out: at(leaves), clock: arrives, note});

export const STOPS: readonly Stop[] = [
  stop('Paris', 0, '19:40', '19:40', 'Board from 19:10'),
  stop('Strasbourg', 440, '22:31', '22:43', 'Lights out 22:45'),
  stop('Munich', 800, '03:05', '03:38', 'Sleep on'),
  stop('Salzburg', 950, '05:16', '05:24', 'First light'),
  stop('Vienna', 1260, '08:10', '08:10', 'Wake me at 07:40'),
];
export const WAKE = at('07:40');
export const clockOf = (hours: number) => {
  const m = Math.floor(hours * 60 + 1e-6);
  return [Math.floor(m / 60) % 24, m % 60].map((v) => String(v).padStart(2, '0')).join(':');
};
