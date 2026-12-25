import React from 'react';
import {filmFonts} from '../../src/engine/fonts';
import {ease, ramp} from '../../src/engine/motion';
import fonts from './fonts.json';

const F = filmFonts('latchet', fonts);
export const VOICE = F.voice;
export const MACHINE = F.detail;

/** Clean colours that differ. Yellow is the case and nothing else; the bright copper is the chip being awake and nothing else. */
export const C = {
  case: '#FFC21A', caseLight: '#FFDB6B', caseDark: '#C98C00',
  floor: '#0E4F4A', paint: '#EEF1E8', safety: '#2F7F76', grate: '#0A3C38', wall: '#082C2A',
  belt: '#17191B', rib: '#25292C', steel: '#CBD3D0', steelDark: '#7F8B88', shade: 'rgba(0,12,12,0.38)',
  tag: '#141618', film: '#F1EEE4', copper: '#A9623A', awake: '#FF6A1F', gold: '#D9A45B',
  tile: '#F2F1EA', blue: '#1F55C4', sky: '#8DB6EE', ink: '#1A1405',
};
/** The lamps are up on the left, all over the film: every shadow falls this way, longer for what stands higher. */
export const fall = (high: number) => `translate(${high * 0.62} ${high * 0.8})`;

/** Words that come up out of an edge at `y` and then stand on it. They are in the drawing, under its camera, and as large as the place makes them. */
export const Rise: React.FC<{f: number; at: number; x: number; y: number; size: number; fill: string; weight?: number; family?: string; children: string}> = ({f, at, x, y, size, fill, weight = 500, family = VOICE, children}) => {
  const k = ramp(f, at, at + 14, ease.out);
  if (k <= 0) return null;
  const tall = size * 1.1;
  return (
    <svg x={x - size * 0.1} y={y - tall} width={size * 40} height={tall + size * 0.3 * ramp(k, 0.9, 1, ease.inOut)} overflow="hidden">
      <text x={size * 0.1} y={tall + (1 - k) * tall} fontFamily={family} fontSize={size} fontWeight={weight} letterSpacing={-0.015 * size} fill={fill}>{children}</text>
    </svg>
  );
};
