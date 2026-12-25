import React from 'react';
import {ease, lerp, ramp} from '../../src/engine/motion';
import {LAST, poseOf} from './movement';
import {C} from './product';
import {TWEEZERS as T} from './timing';

// The one tool in the film. It lies on the bench from the first wide picture, 120 mm long, so that everybody knows how small a screw is, and it
// goes to work once, when the mat says that something is still out. Drawn from its tip, with the arms along +x.

const REST = {x: 1330, y: -560, turn: 88};
const WORK = 35;

const arm = (g: number, s: 1 | -1) =>
  `M0 ${s * g}L0 ${s * (g + 2.6)}C60 ${s * (g + 8)} 260 ${s * 46} 460 ${s * 46}C700 ${s * 46} 900 ${s * 30} 1150 ${s * 18}L1172 ${s * 9}L1172 ${s * 1}L1000 ${s * 9}C820 ${s * 20} 640 ${s * 25} 460 ${s * 24}C300 ${s * 23} 120 ${s * (g + 3)} 0 ${s * g}Z`;

export const Tweezers: React.FC<{f: number}> = ({f}) => {
  const screw = poseOf(LAST, Math.max(f, T.leave));
  const there = ramp(f, T.leave, T.there, ease.inOut);
  const back = ramp(f, T.clear, T.bench, ease.inOut);
  const at = there - back;
  // it draws straight back off the screw before it goes anywhere
  const off = 90 * (1 - ramp(f, T.there - 8, T.there, ease.out)) + 130 * ramp(f, T.open + 2, T.clear + 6, ease.inOut);
  const turn = lerp(REST.turn, WORK, at);
  const way = (WORK * Math.PI) / 180;
  const x = lerp(REST.x, screw.x + (off - 5) * Math.cos(way), at);
  const y = lerp(REST.y, screw.y + (off - 5) * Math.sin(way), at);
  const grip = lerp(24, 12.4, ramp(f, T.close - 4, T.close, ease.inOut) - ramp(f, T.open, T.open + 3, ease.out));
  const high = 0.25 + 0.75 * Math.sin(Math.PI * at) * (at < 1 ? 1 : 0);
  const both = `${arm(grip, 1)}${arm(grip, -1)}`;
  return (
    <svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id="sd-tool" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.steel[0]} />
          <stop offset="0.3" stopColor={C.steel[1]} />
          <stop offset="0.55" stopColor={C.steel[0]} />
          <stop offset="1" stopColor="#7C8791" />
        </linearGradient>
      </defs>
      <path d={both} fill="#07090D" opacity={0.36} transform={`translate(${x + 8 + 26 * high} ${y + 12 + 40 * high}) rotate(${turn})`} style={{filter: `blur(${(3 + 9 * high).toFixed(1)}px)`}} />
      <g transform={`translate(${x} ${y}) rotate(${turn})`}>
        <path d={both} fill="url(#sd-tool)" stroke={C.edge} strokeWidth={1.1} strokeLinejoin="round" />
        {/* where a thumb and a finger hold it */}
        {[1, -1].map((s) => Array.from({length: 15}, (_, i) => <path key={`${s}${i}`} d={`M${430 + i * 9} ${s * 28}L${430 + i * 9} ${s * 42}`} stroke="#6A747E" strokeWidth={2} />))}
        <path d="M1090 0L1172 0" stroke={C.edge} strokeWidth={2} />
      </g>
    </svg>
  );
};
