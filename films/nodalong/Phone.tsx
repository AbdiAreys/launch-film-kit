// The product. One screen, for one thumb: how long the baby has slept, how rough the walk is right now, the way ahead, and one switch in
// the thumb's half. Drawn 390 wide, like the phone it runs on, and in the same metres as everything else once it is on the bar.
import React from 'react';
import {clamp01, ease, lerp, ramp} from '../../src/engine/motion.ts';
import {bend, bendable, longOf, part} from '../../src/engine/stroke.ts';
import type {Point} from '../../src/engine/stretch.ts';
import {C, NAP, SAY} from './theme.ts';
import {at} from './timing.ts';
import {heading, pram, shaken, TURN, walked} from './walk.ts';

export const SCREEN = {w: 390, h: 822};
const d = (pts: readonly Point[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

// The map is the walk itself, 58 units to a metre, with the corner at 0, 0. So the way on the phone turns exactly as the street does.
const K = 58;
const CORNER = pram(at('choose', 'turn'));
const onMap = (f: number): Point => [(pram(f).x - CORNER.x) * K, (pram(f).y - CORNER.y) * K];
const START = onMap(0);
const QUIET: Point[] = [[0, START[1]], ...Array.from({length: 60}, (_, i) => onMap(at('choose', 'turn') + ((at('home', 'stop') - at('choose', 'turn')) * i) / 59)), onMap(at('home', 'stop')).map((v, k) => v + [Math.sin, (a: number) => -Math.cos(a)][k]((TURN * Math.PI) / 180) * 200) as Point];
const LONG = longOf(QUIET);
const [A, B] = [bendable([[0, START[1]], [0, START[1] - LONG]], 300), bendable(QUIET, 300)];
const PUCK = {x: 195, y: 520};

const Map: React.FC<{f: number; id: string}> = ({f, id}) => {
  const [x, y] = onMap(f);
  // the way bends over behind the thumb, the near end first
  const way = bend(A, B, (u) => ramp(f, at('choose', 'pull') + 2 + 7 * u, at('choose', 'over') + 2 + 7 * u, ease.inOut), 0);
  return (
    <g>
      <defs>
        <pattern id={`${id}s`} width="26" height="22" patternUnits="userSpaceOnUse">
          <rect width="26" height="22" fill={C.street} />
          <rect x="1.5" y="1.5" width="10.5" height="8" rx="2.5" fill="#6D7472" />
          <rect x="14.5" y="1.5" width="10" height="8" rx="2.5" fill="#5C6362" />
          <rect x="-5" y="12.5" width="10" height="8" rx="2.5" fill="#626A68" />
          <rect x="8" y="12.5" width="10.5" height="8" rx="2.5" fill="#6D7472" />
          <rect x="21" y="12.5" width="10" height="8" rx="2.5" fill="#626A68" />
        </pattern>
      </defs>
      <g transform={`translate(${PUCK.x} ${PUCK.y}) rotate(${(-heading(f)).toFixed(3)}) translate(${(-x).toFixed(2)} ${(-y).toFixed(2)})`} strokeLinejoin="round" fill="none">
        <path d={d(QUIET)} stroke={C.street} strokeWidth={74} strokeLinecap="square" />
        <rect x={-37} y={-900} width={74} height={1800} fill={`url(#${id}s)`} />
        <path d={d(part(way, walked(f) * K, walked(at('home', 'stop')) * K))} stroke={C.yellow} strokeWidth={17} />
      </g>
      {/* the pram, from above */}
      <g transform={`translate(${PUCK.x} ${PUCK.y})`}>
        <rect x={-19} y={-27} width={38} height={54} rx={13} fill={C.ink} />
        <rect x={-14} y={-22} width={28} height={44} rx={9} fill={C.chalk} />
        <path d="M-14 -4V-13a9 9 0 0 1 9 -9H5a9 9 0 0 1 9 9v9z" fill={C.ink} opacity={0.32} />
      </g>
    </g>
  );
};
/** The last three seconds of the walk, as the phone felt it. It is read from the same knocks that shake the bar. */
const Felt: React.FC<{f: number}> = ({f}) => {
  const pts = Array.from({length: 157}, (_, i): Point => {
    const t = f - (156 - i) * 0.55;
    return [i * 2.5, 210 + shaken(t).up * 8600];
  });
  return <path d={d(pts)} fill="none" stroke={C.chalk} strokeWidth={4} strokeLinejoin="round" />;
};

const SW = {x: 18, y: 640, w: 354, h: 158, r: 40};
const Way: React.FC<{x: number; words: readonly [string, string]; ink: string; soft: string; font: string}> = ({x, words, ink, soft, font}) => (
  <g fontFamily={font} fontWeight={500} textAnchor="middle">
    <text x={x} y={SW.y + 70} fontSize={46} fill={ink}>{words[0]}</text>
    <text x={x} y={SW.y + 119} fontSize={44} fill={soft}>{words[1]}</text>
  </g>
);
/** One switch, wide enough to hit without looking. The knob is pulled: its front edge goes with the thumb, its back edge follows. At the door it opens over both ways. */
const Switch: React.FC<{f: number; font: string; id: string}> = ({f, font, id}) => {
  const [pull, over, home] = [at('choose', 'pull'), at('choose', 'over'), at('home', 'home')];
  const half = SW.w / 2 - 10;
  const left = lerp(SW.x + SW.w / 2 + 1, SW.x + 9, ramp(f, pull, over - 2, ease.inOut));
  const right = lerp(SW.x + SW.w - 9, SW.x + 9 + half, ramp(f, pull + 4, over + 4, ease.inOut)) + half * ramp(f, home, home + 14, ease.inOut);
  const down = ramp(f, at('choose', 'thumb'), at('choose', 'thumb') + 4, ease.out) - ramp(f, over + 2, over + 9, ease.sway);
  const inset = 9 + 4 * down;
  const knob = {x: left + 4 * down, y: SW.y + inset, width: right - left - 8 * down, height: SW.h - 2 * inset, rx: 31};
  const said = ramp(f, home + 5, home + 14, ease.sway);
  const ways = (ink: string, soft: string) => (
    <g opacity={1 - ramp(f, home, home + 7, ease.sway)}>
      <Way x={SW.x + 9 + half / 2} words={SAY.quietWay} ink={ink} soft={soft} font={font} />
      <Way x={SW.x + SW.w - 9 - half / 2} words={SAY.quickWay} ink={ink} soft={soft} font={font} />
    </g>
  );
  return (
    <g>
      <defs><clipPath id={`${id}k`}><rect {...knob} /></clipPath></defs>
      <rect x={SW.x} y={SW.y} width={SW.w} height={SW.h} rx={SW.r} fill="#2B3031" />
      {ways(C.chalk, C.soft)}
      <rect {...knob} fill={C.yellow} />
      <g clipPath={`url(#${id}k)`}>
        {ways(C.ink, '#5B4A12')}
        <text x={195} y={SW.y + 100} fontSize={62} textAnchor="middle" fontFamily={font} fontWeight={500} fill={C.ink} opacity={said}>{SAY.done}</text>
      </g>
    </g>
  );
};

export const Phone: React.FC<{f: number; font: string}> = ({f, font}) => {
  const id = React.useId().replace(/\W/g, '');
  const nap = Math.floor(lerp(NAP[0], NAP[1] + 0.999, clamp01((f - at('choose', 'smooth')) / (at('home', 'stop') - at('choose', 'smooth')))));
  return (
    <svg width={SCREEN.w} height={SCREEN.h} viewBox={`0 0 ${SCREEN.w} ${SCREEN.h}`} style={{display: 'block', background: C.ink}}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={C.ink} />
          <stop offset="0.86" stopColor={C.ink} />
          <stop offset="1" stopColor={C.ink} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Map f={f} id={id} />
      <rect width={390} height={290} fill={`url(#${id}f)`} />
      <rect y={606} width={390} height={216} fill={C.ink} />
      <g fontFamily={font} fontWeight={500}>
        <text x={28} y={66} fontSize={44} fill={C.soft}>{SAY.asleep}</text>
        <text x={26} y={140} fontSize={70} fill={C.chalk}>{SAY.minutes(nap)}</text>
      </g>
      <Felt f={f} />
      <Switch f={f} font={font} id={id} />
    </svg>
  );
};
