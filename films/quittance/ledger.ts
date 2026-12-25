import {rand} from '../../src/engine/motion.ts';

// What the made-up product knows: 84 of the month's payments, and the seven invoices on the screen. Thickness is money everywhere in this film.

export const NAME = 'Quittance';
export const LINE = 'Every payment meets its invoice.';
export const ADDRESS = 'quittance.example';
export const TOTAL = 612;

export const COUNT = 84;
/** The payment nobody can place. The whole film follows it. */
export const LOST = 47;

/** `threads` is how many payments paid it; the amount goes with it. */
export const ROWS = [
  {no: '2207', who: 'Harrow Lane Bakery', amount: '38,400.00', threads: 16},
  {no: '2208', who: 'Tidewell Dental', amount: '21,150.00', threads: 9},
  {no: '2209', who: 'Bracken Joinery', amount: '31,020.00', threads: 13},
  {no: '2210', who: 'Pell Street Print', amount: '2,140.00', threads: 1},
  {no: '2211', who: 'Quarry Road Vets', amount: '50,260.00', threads: 21},
  {no: '2212', who: 'Mossgate Nursery', amount: '14,480.00', threads: 6},
  {no: '2213', who: 'Ferrier & Daughters', amount: '43,100.00', threads: 18},
] as const;
export const LOST_ROW = 3;

const seats = ROWS.flatMap((r, row) => (row === LOST_ROW ? [] : Array.from({length: r.threads}, (_, place) => ({row, place}))));
const mixed = seats.map((s, i) => ({s, k: rand(i * 3.7 + 11)})).sort((a, b) => a.k - b.k).map(({s}) => s);
/** The row of each payment, and its place in the bundle. */
export const seat = (i: number) => mixed[i > LOST ? i - 1 : i] ?? {row: LOST_ROW, place: 0};

const PAYERS = ['HARROW LN BAKERY', 'TIDEWELL DENTAL LLP', 'BRACKEN JOINERY', '', 'QUARRY RD VETS', 'MOSSGATE NURSERY', 'FERRIER AND DAUGHTERS'];
/** How much each payment is, as the thickness of its thread in pixels. */
export const carries = (i: number) => (i === LOST ? 5 : 0.9 + 4.6 * rand(i * 1.9 + 4) ** 3);
export const record = (i: number) =>
  i === LOST ? 'PELL ST PRINTERS   2,140.00   NO REFERENCE   ' : `${PAYERS[seat(i).row]}   ${(carries(i) * 1312 + rand(i) * 90).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/, ',')}   REF ${2207 + seat(i).row}   ${String(1 + Math.floor(rand(i + 40) * 28)).padStart(2, '0')} MAR   `;
