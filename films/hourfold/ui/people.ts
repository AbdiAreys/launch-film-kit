// Six people and the hours between them, on a Thursday in January. Offsets are hours from Toronto, where the film's
// meeting is planned. Awake is 7:00 to 23:00, their own time. With these six there is exactly one hour that works.

export type Person = {city: string; off: number; /** puts the clocks forward in March */ dst?: true};

export const PEOPLE: readonly Person[] = [
  {city: 'Vancouver', off: -3, dst: true},
  {city: 'Toronto', off: 0, dst: true},
  {city: 'London', off: 5},
  {city: 'Lagos', off: 6},
  {city: 'Mumbai', off: 10.5},
  {city: 'Hanoi', off: 12},
];

export const WAKE = 7;
export const SLEEP = 23;

const day = (h: number) => ((h % 24) + 24) % 24;
export const awake = (local: number) => day(local) >= WAKE && day(local) < SLEEP;
export const clock = (local: number) => `${Math.floor(day(local))}:${day(local) % 1 ? '30' : '00'}`;
/** How many of the six are awake when it is `hour` in Toronto. */
export const count = (hour: number) => PEOPLE.filter((p) => awake(hour + p.off)).length;
