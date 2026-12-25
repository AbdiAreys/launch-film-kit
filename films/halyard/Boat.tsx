// Tern from straight above, bow to the right in its own measure, with sails that open and a flag flown from the mast.
import React from 'react';
import {clamp01, lerp} from '../../src/engine/motion';
import type {Placing} from './boat-math';
import {INK, LOOK} from './product';

const HULL = 'M312 0C232 -66 80 -103 -92 -101C-200 -99 -272 -90 -308 -78L-308 78C-272 90 -200 99 -92 101C80 103 232 66 312 0Z';
const DECK = [34, -40, -120];
const POSTS = [[180, -52], [60, -89], [-70, -92], [-190, -89], [180, 52], [60, 89], [-70, 92], [-190, 89]];

/** A sail: its shadow on the water, the cloth, and the same short marks the water is made of along its panels. */
const Sail: React.FC<{d: string; id: string}> = ({d, id}) => (
  <g>
    <path d={d} transform="translate(30 40)" fill={INK.shade} opacity={0.22} />
    <path d={d} fill={INK.sail} />
    <clipPath id={id}><path d={d} /></clipPath>
    <g clipPath={`url(#${id})`} stroke="#B9B3A2" strokeWidth={2} strokeLinecap="round">
      {Array.from({length: 560}, (_, i) => {
        const x = -420 + (i % 35) * 24 + (Math.floor(i / 35) % 2) * 12;
        const y = -330 + Math.floor(i / 35) * 26;
        return <line key={i} x1={x} y1={y} x2={x + 8} y2={y - 8} />;
      })}
    </g>
    <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={3} />
  </g>
);

export const Boat: React.FC<{at: Placing; sails: number}> = ({at, sails}) => {
  const open = clamp01(sails);
  // the boom swings out to port as the mainsail fills, and the jib with it
  const a = (lerp(180, 214, open) * Math.PI) / 180;
  const end: [number, number] = [94 + Math.cos(a) * 310, Math.sin(a) * 310];
  const belly = 120 * open;
  const main = `M94 0Q${(94 + end[0]) / 2 + 20} ${end[1] / 2 - belly} ${end[0]} ${end[1]}Z`;
  const jib = `M300 0Q${lerp(230, 190, open)} ${-150 * open} ${lerp(130, 40, open)} ${-120 * open}Q${190} ${-30 * open} 300 0Z`;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${at.head}) scale(${at.s})`}>
      {/* its shadow is its own shape, made soft by laying it down a few times, each a little wider and fainter */}
      {[0.97, 1, 1.035, 1.075, 1.12].map((k) => <path key={k} d={HULL} transform={`translate(22 30) scale(${k} ${1 + (k - 1) * 2.2})`} fill={INK.shade} opacity={0.17} />)}
      <path d={HULL} fill={INK.hull} />
      <path d={HULL} transform="scale(0.94 0.88)" fill="#1C333F" />
      <clipPath id="deck"><path d={HULL} transform="scale(0.94 0.88)" /></clipPath>
      <g clipPath="url(#deck)" stroke="#2C4855" strokeWidth={1.6}>
        {Array.from({length: 19}, (_, i) => <line key={i} x1={-320} y1={-90 + i * 10} x2={320} y2={-90 + i * 10} />)}
      </g>
      <path d="M-286 -54H-70Q-52 -54 -52 -36V36Q-52 54 -70 54H-286Z" fill="#0E2029" stroke={INK.hull} strokeWidth={4} />
      {[-40, 22].map((y) => (
        <g key={y}>
          <rect x={-276} y={y} width={206} height={18} rx={4} fill={INK.deck} />
          {[0, 1, 2].map((i) => <line key={i} x1={-270} y1={y + 4.5 + i * 4.5} x2={-76} y2={y + 4.5 + i * 4.5} stroke="#8F7E60" strokeWidth={1} />)}
        </g>
      ))}
      <path d="M-306 -4L-206 -3Q-196 0 -206 3L-306 4Z" fill={INK.deck} />
      <path d="M-44 -52C10 -62 70 -52 112 -30Q128 0 112 30C70 52 10 62 -44 52Z" fill="#DCD5C4" />
      <rect x={-32} y={-20} width={44} height={40} rx={5} fill="#24404D" stroke="#9C9584" strokeWidth={2} />
      <rect x={42} y={-15} width={30} height={30} rx={15} fill="#24404D" stroke="#9C9584" strokeWidth={2} />
      <g stroke="#C6D4D6" strokeWidth={1.5} fill="none" opacity={0.75}>
        <path d="M92 0L60 -92M92 0L60 92M92 0L310 0M92 0L-306 0" />
        <path d="M-90 -72C-40 -88 90 -82 196 -16M-90 72C-30 92 80 78 120 46" stroke={INK.deck} strokeWidth={3} />
      </g>
      {[-78, 78].map((y) => (
        <g key={y} transform={`translate(-92 ${y})`}>
          <circle r={13} fill="#B7C2C4" />
          <circle r={7} fill="#5E7076" />
          {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={0} y1={0} x2={11 * Math.cos(i * 1.047)} y2={11 * Math.sin(i * 1.047)} stroke="#41545B" strokeWidth={1.4} />)}
        </g>
      ))}
      <path d="M304 0C232 -60 80 -94 -92 -92C-200 -90 -266 -82 -298 -72M304 0C232 60 80 94 -92 92C-200 90 -266 82 -298 72" fill="none" stroke="#DDE6E6" strokeWidth={1.6} />
      {POSTS.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={3.4} fill="#F2F4F1" />)}
      {open < 0.08 ? (
        <g>
          {/* furled: the mainsail flaked along the boom with its ties, the jib bagged on the foredeck */}
          <path d="M94 -7C40 -26 -10 -8 -52 -22C-92 -6 -128 -24 -168 -10L-192 -3L-192 4L-168 12C-128 22 -92 6 -52 21C-10 8 40 25 94 7Z" fill={INK.sail} />
          <path d="M80 -6C40 4 10 -12 -30 0S-110 -12 -150 3M70 9C30 0 -10 16 -60 6" fill="none" stroke="#BDB7A8" strokeWidth={2} />
          {DECK.map((x) => <line key={x} x1={x} y1={-19} x2={x - 6} y2={19} stroke={LOOK.line} strokeWidth={5} />)}
          <path d="M136 -20C170 -34 232 -16 280 -3L282 4C236 17 178 32 142 22Q128 0 136 -20Z" fill="#D9D4C6" opacity={0.92} />
        </g>
      ) : (
        <g>
          <Sail d={jib} id="jib" />
          <Sail d={main} id="main" />
          <line x1={94} y1={0} x2={end[0]} y2={end[1]} stroke="#8C9A9E" strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
      <circle cx={94} cy={0} r={11} fill="#8C9A9E" stroke="#E4E9E8" strokeWidth={3} />
    </g>
  );
};

// ---- the flag: V flies, and at the second yes its cross lies down into the red stripe of C

const RED = '#D9232E';
const BLUE = '#14489E';
const WHITE = '#F3EFE4';
const [FW, FH] = [250, 170];

/** Flown from a line that rises from the mast: seen at a low angle, clear of the water. `up` is how far it has been
 * hauled, `p` goes from V (0) to C (1). */
export const Flag: React.FC<{mast: readonly [number, number]; up: number; p: number; f: number}> = ({mast, up, p, f}) => {
  const [mx, my] = mast;
  const hx = mx;
  const hy = my - lerp(60, 250, up);
  /** a point of the cloth: u from the hoist, v from the top */
  const at = (u: number, v: number) => [hx + u * FW * lerp(0.35, 1, up), hy + v * FH + Math.sin(u * 7.5 - f / 3.2) * 15 * u - u * 26] as const;
  const line = (pts: readonly (readonly [number, number])[]) =>
    `M${pts.flatMap(([u, v], i) => {
      const [u1, v1] = pts[(i + 1) % pts.length];
      return Array.from({length: 10}, (_, k) => at(lerp(u, u1, k / 10), lerp(v, v1, k / 10)).join(' '));
    }).join('L')}Z`;
  const band = (v0: number, v1: number) => line([[0, v0], [1, v0], [1, v1], [0, v1]]);
  const whole = band(0, 1);
  const half = lerp(0.12, 0.1, p);
  const arms = [[lerp(0, 0.5, p), lerp(1, 0.5, p)], [lerp(1, 0.5, p), lerp(0, 0.5, p)]];
  return (
    <g>
      <path d={`M${mx} ${my}L${hx} ${hy - 14}`} stroke="#E4E9E8" strokeWidth={4} />
      <clipPath id="flag"><path d={whole} /></clipPath>
      <path d={whole} fill={WHITE} />
      <g clipPath="url(#flag)">
        {p > 0.01 && [[0, 0.2], [0.8, 1]].map(([a, b]) => <path key={a} d={band(lerp(a ? 1 : 0, a, p), lerp(a ? 1 : 0, b, p))} fill={BLUE} />)}
        {arms.map(([a, b], i) => <path key={i} d={line([[0, a - half], [1, b - half], [1, b + half], [0, a + half]])} fill={RED} />)}
        <g stroke={INK.shade} strokeWidth={2.4} strokeLinecap="round" opacity={0.3}>
          {Array.from({length: 130}, (_, i) => {
            const [x, y] = at((i % 13) / 13 + 0.03, Math.floor(i / 13) / 10 + 0.05);
            return <line key={i} x1={x - 4} y1={y + 4} x2={x + 4} y2={y - 4} />;
          })}
        </g>
        {Array.from({length: 24}, (_, i) => {
          const s = Math.cos((i / 24) * 7.5 - f / 3.2);
          return <path key={i} d={line([[i / 24, 0], [(i + 1) / 24, 0], [(i + 1) / 24, 1], [i / 24, 1]])} fill={s > 0 ? '#FFFFFF' : '#000814'} opacity={Math.abs(s) * (s > 0 ? 0.14 : 0.34) * (i / 24)} />;
        })}
      </g>
      <path d={whole} fill="none" stroke={WHITE} strokeWidth={2} />
      {[0, 1].map((v) => <circle key={v} cx={at(0, v)[0]} cy={at(0, v)[1]} r={6} fill="none" stroke="#E4E9E8" strokeWidth={3} />)}
    </g>
  );
};
