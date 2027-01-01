// Ten years of papers in one row: what each of them is, where it lies, and how fast the row goes past. No drawing in here.
import {rand} from '../../src/engine/motion.ts';
import {ALL, LINE} from './lines.ts';
import {E} from './timing.ts';

// ------------------------------------------------------------------------ how fast it goes
/** [frame, pixels a frame]. A press sets it off, so it is quick at once. It gets quicker and quicker, brakes in four frames on the day the line was deleted, and goes on to the day it was written. */
const SPEED: readonly (readonly [number, number])[] = [
  [E.press, 0], [E.press + 1, 600], [E.rush, 460], [E.rush + 12, 640], [E.rush + 20, 1060], [E.rush + 24, 1100], [E.brake - 3, 640], [E.brake - 2, 250], [E.brake - 1, 90], [E.brake, 30], [E.brake + 3, 0],
  [E.on - 1, 0], [E.on + 1, 330], [E.on + 5, 820], [E.on + 8, 860], [E.letter - 4, 420], [E.letter - 2, 170], [E.letter, 60], [E.letter + 5, 0],
];
export const speedAt = (f: number) => {
  const i = SPEED.findIndex(([at]) => at > f);
  if (i <= 0) return 0;
  const [[a, p], [b, q]] = [SPEED[i - 1], SPEED[i]];
  return p + ((q - p) * (f - a)) / (b - a);
};
/** How far the row has been pulled, in pixels: the speed, added up. */
export const pulled = (f: number) => SPEED.slice(1).reduce((way, [b], i) => { const a = SPEED[i][0]; const to = Math.min(f, b); return to <= a ? way : way + ((SPEED[i][1] + speedAt(to === b ? b - 1e-6 : to)) / 2) * (to - a); }, 0);
const [D1, D2] = [pulled(E.brake + 3), pulled(E.letter + 5)];

// ------------------------------------------------------------------------ what the papers are
/** Written size of each kind, and how large it is drawn in the row. */
export const SIZE = {order: [360, 620], review: [540, 640], ticket: [620, 640], letter: [820, 1060]} as const;
const SCALE = {order: 1.2, review: 1.15, ticket: 1.16, letter: 0.7};
export type Kind = keyof typeof SIZE;
export type Mail = {from: string; where: string; lines: string[]; name: string};
export const MAIL: Mail[] = [
  {from: 'Tax office', where: 'Value added tax', name: 'Liv Sand', lines: ['We looked at your orders of the last year.', 'The tax on each of them is rounded up. Please', 'round it down, to the whole krone.', '', 'You have to do this for every order, also for', 'small ones. Keep all papers for ten years.']},
  {from: 'Post office', where: 'Bergen', name: 'Odd Lien', lines: ['From the first of next month our office in', 'Bergen is closed on Saturdays.', '', 'What arrives on a Saturday waits until Monday.', 'Please tell your customers one day more, or', 'they will stand in front of a closed door.']},
  {from: 'Fjeld Auditors', where: 'Yearly accounts', name: 'Kristin Fjeld', lines: ['For every order we need two things: its number,', 'and the code that the bank has sent for it.', '', 'Until now you only keep the first one. Please', 'write down both. We will ask for them in May,', 'and then every year.']},
  {from: 'Lund Printers', where: 'Malmö', name: 'Bo Lund', lines: ['Our machine takes 99 lines on one sheet.', 'What comes after that is cut off, and nobody', 'here sees it.', '', 'Please send long orders as two. The one of last', 'Friday had 104 chairs on it.']},
  {from: 'Nordic Air Cargo', where: 'Vadsø', name: 'Anne Berg', lines: ['The plane to Vadsø goes on Tuesdays.', '', 'What you send has to be here on Monday at four.', 'After that it waits for a week. Please say so', 'in the shop, before people pay.']},
  {from: 'Ingunn Dahl', where: 'Oslo', name: 'Ingunn Dahl', lines: ['I seem to have two accounts with you, one with', 'a large I and one with a small one.', '', 'My telephone is in the one that I cannot open.', 'Could you put them together? It is a lovely', 'telephone.']},
];
/** What went wrong, and the thing it went wrong with. */
export const TROUBLE: {photo: string; head: string; text: string}[] = [
  {photo: 'g09', head: '400 lamps', text: 'Somebody bought all of them.'}, {photo: 'g17', head: 'Paid twice', text: 'One order, open in two tabs.'}, {photo: 'g12', head: 'Sent to nobody', text: 'A real chair went to a test address.'},
  {photo: 'g07', head: 'A week late', text: 'The plane to Vadsø goes on Tuesdays.'}, {photo: 'g16', head: 'Two minutes late', text: 'The till in Tromsø has a slow clock.'}, {photo: 'g14', head: 'Three chairs', text: 'Nobody wants three of them.'},
  {photo: 'g02', head: 'Locked card', text: 'The fourth try locks it.'}, {photo: 'g10', head: 'Wrong plug', text: 'British lamps came back.'},
];
const ASKED = ['Why is this here?', 'Can this go?', 'Is this a mistake?', 'Do we need this?', 'What is this for?', 'Who wanted this?'];
const TITLES = ['Clean up checkout', 'Shorter receipts', 'Old browsers', 'Faster cart', 'Less code', 'New till', 'One login', 'Tidy the queue'];
export const PEOPLE = ['Mira Holt', 'Tomas Rey', 'Dana Cole', 'Siv Aas', 'Jonas Vik', 'Ola Nes'];
const GOODS = ['g05', 'g13', 'g03', 'g11', 'g06', 'g15', 'g08', 'g18', 'g09', 'g14', 'g02', 'g07', 'g10', 'g12', 'g17', 'g16'];

export type Paper = {id: string; kind: Kind; w: number; h: number; s: number; /** how far its middle lies to the left of the middle of the frame, in px, before anybody pulls */ lat: number; /** when it was written, in years */ at: number; date: string;
  photo?: string; head?: string; text?: string; code?: string; asks?: string; says?: string; who?: [string, string]; mail?: Mail};
/** What comes after what. The colour of the photographs is in every second one. */
const TURNS: Kind[] = ['order', 'ticket', 'order', 'review', 'order', 'letter', 'order', 'ticket', 'order', 'review', 'order', 'ticket', 'order', 'order', 'review', 'ticket', 'order', 'letter'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (t: number) => { const m = (t - Math.floor(t)) * 12; return `${1 + Math.floor((m % 1) * 28)} ${MONTHS[Math.floor(m)]} ${Math.floor(t)}`; };
/** The two days at which something is read: the row stops, or ends, there. */
const [NOW, GONE, BORN] = [2026.95, 2021.2, 2019.855];
/** The year in the middle of the frame, for a way in pixels. The papers are dated by it, and the strip shows it: the two cannot disagree. */
export const yearAt = (way: number) => (way < D1 ? NOW + ((GONE - NOW) * way) / D1 : GONE + ((BORN - GONE) * (way - D1)) / (D2 - D1));
export const [GAP, START] = [44, 984];
/** Papers from `a` to `b` (both are the middle of a paper, or for the first stretch the edge of the row). Their gaps are made so that the last one ends exactly where the next stop begins. */
const fill = (a: number, b: number, count: {order: number; ticket: number; letter: number; turn: number}, used: Set<string>): Paper[] => {
  const kinds: Kind[] = [];
  let room = b - a;
  for (;;) { const k = TURNS[count.turn % TURNS.length]; const w = SIZE[k][0] * SCALE[k] + GAP; if (room < w * 0.55) break; room -= w; kinds.push(k); count.turn++; }
  const gap = GAP + room / kinds.length;
  let x = a;
  return kinds.map((kind, n) => {
    const [w, h] = SIZE[kind];
    const s = SCALE[kind];
    const lat = x + (w * s) / 2;
    x += w * s + gap;
    const at = yearAt(lat);
    const p: Paper = {id: `${kind}-${count.turn}-${n}`, kind, w, h, s, lat, at, date: day(at)};
    if (kind === 'order') p.photo = GOODS[count.order++ % GOODS.length];
    if (kind === 'ticket') Object.assign(p, TROUBLE[count.ticket++ % TROUBLE.length]);
    if (kind === 'letter') p.mail = MAIL[count.letter++ % MAIL.length];
    if (kind === 'review') {
      const all = ALL.filter(([year, l]) => year <= Math.floor(at) && l.length <= 27 && l !== LINE && !l.startsWith('return true') && !used.has(l));
      const [, l, why] = all[Math.floor(rand(at * 7.3) * all.length)];
      used.add(l);
      const i = used.size;
      Object.assign(p, {code: l, says: why, asks: ASKED[i % ASKED.length], head: TITLES[i % TITLES.length], who: [PEOPLE[i % PEOPLE.length], PEOPLE[(i * 3 + 1) % PEOPLE.length]]});
    }
    return p;
  });
};
/** The newest first. Two of them are where the row stops: the ticket of the day it was deleted, and the letter. */
export const PAPERS: Paper[] = (() => {
  const count = {order: 0, ticket: 0, letter: 0, turn: 12};
  const used = new Set<string>();
  const half = (k: Kind) => (SIZE[k][0] * SCALE[k]) / 2;
  const stop = (id: string, kind: Kind, lat: number): Paper => ({id, kind, w: SIZE[kind][0], h: SIZE[kind][1], s: SCALE[kind], lat, at: yearAt(lat), date: ''});
  const before = fill(START, D1 - half('ticket') - GAP, count, used);
  count.turn = 0; // an order lies on both sides of the ticket of that day, and of the letter one thing that is not a letter
  const after = fill(D1 + half('ticket') + GAP, D2 - half('letter') - GAP, count, used);
  // what lies beyond the letter looks into the frame while the row brakes
  return [...before, stop('gone', 'ticket', D1), ...after, stop('born', 'letter', D2), ...fill(D2 + half('letter') + GAP, D2 + half('letter') + GAP + 1500, count, used)];
})();
