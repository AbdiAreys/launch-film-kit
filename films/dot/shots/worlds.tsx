import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp01, lerp, rand} from '../../../src/engine/motion';
import {type P, Sheet} from '../kit';
import {C, H, Photo, W} from '../theme';
import {CELL, cell, CELLS, mix, OFF} from './Nod';
import {PALE} from './parts';
import {Trains} from './Rail';

// The film once more, a sixteenth for each place, behind its name. In each of them something is still going on: the sliders slide, the trains run, the
// switches ripple, the keys go down, the engine turns. Each place keeps clear of the line the name stands on.

type Place = {ink: string; ground: string; View: React.FC<{t: number; at: P}>};
/** Where the name is: nothing busy is drawn between these heights. */
const [TOP, FOOT] = [318, 540];
const clear = (y: number, half = 0) => y + half < TOP || y - half > FOOT;

const Sliders: Place['View'] = ({t}) => (
  <Sheet>
    {[84, 224, 640, 800, 960].map((y, i) => {
      const x = 960 + 700 * Math.sin(t / 2.6 + i * 1.9 + 0.8);
      return (
        <g key={y} strokeLinecap="round" strokeWidth={36}>
          <path d={`M150 ${y}H1770`} stroke={PALE} />
          <path d={`M150 ${y}H${x}`} stroke={C.white} />
          <circle cx={x} cy={y} r={56} fill={C.white} />
          <circle cx={x} cy={y} r={24} fill={C.cobalt} />
        </g>
      );
    })}
  </Sheet>
);

const Switches: Place['View'] = ({t, at}) => (
  <Sheet>
    {CELLS.map(({c, r}) => {
      const [x, y] = cell(c, r);
      if (!clear(y, 12)) return null;
      const far = Math.hypot(x - at[0], y - at[1]) / CELL;
      const on = clamp01(0.5 + 2.2 * Math.cos((far - t * 2.4) * 0.6));
      return (
        <g key={`${c}-${r}`}>
          <rect x={x - 20} y={y - 11.5} width={40} height={23} rx={11.5} fill={mix(OFF, C.wine, on)} />
          <circle cx={x + lerp(-9.5, 9.5, on)} cy={y} r={8.6} fill={mix('#F79DB8', C.pink, on)} />
        </g>
      );
    })}
  </Sheet>
);

const Keys: Place['View'] = ({t}) => (
  <Sheet>
    <rect width={W} height={H} fill={C.ink} />
    {Array.from({length: 12}, (_, i) => {
      const down = clamp01(1.2 - Math.abs(i - 1 - t * 2.6) / 1.8);
      return <rect key={i} x={(i * W) / 12 + 3} y={-20} width={W / 12 - 6} height={H - 14 + 34 - 90 * down} rx={12} fill={mix(C.yellow, C.white, down)} />;
    })}
  </Sheet>
);

const Wall: Place['View'] = ({t}) => (
  <Sheet>
    {Array.from({length: 60 * 34}, (_, i) => {
      const [x, y] = [16 + (i % 60) * 32, 12 + Math.floor(i / 60) * 32];
      if (!clear(y, 8)) return null;
      const v = rand(i * 1.7 + 3) < 0.62 ? 0.35 + 0.65 * rand(i + 91) : 0.1;
      const on = clamp01((t + 1) * 19 - Math.hypot(x - 1688, y - 418) / 32);
      const g = Math.round(lerp(44, 60 + 195 * v, on));
      return <circle key={i} cx={x} cy={y} r={3.4 + 9 * v * on} fill={`rgb(${g},${g},${g})`} />;
    })}
  </Sheet>
);

const Strings: Place['View'] = ({t}) => (
  <Sheet>
    {[C.white, '#21C36B', '#3D6BFF', '#FF7DB8', C.yellow, '#8C7BFF'].map((c, i) => (
      <path key={c} d={`M-40 ${584 + i * 92}Q960 ${584 + i * 92 + 230 * Math.exp(-t / 3) * Math.cos(t * 1.5 - i * 0.4)} 1960 ${584 + i * 92}`} fill="none" stroke={c} strokeWidth={i ? 46 : 24} />
    ))}
  </Sheet>
);

/** The two photographs come up from under the name, as large as a sunrise. */
const Rising: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{scale: '1.9', transformOrigin: '50% 0%'}}>{children}</AbsoluteFill>;

const Engine: Place['View'] = ({t}) => {
  const r = 650;
  return (
    <Rising>
      <Photo name="engine" w={W} h={H} />
      <div style={{position: 'absolute', left: W / 2 - r, top: H / 2 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', overflow: 'hidden', rotate: `${t * 5}deg`}}><Photo name="engine-disc" w={2 * r} h={2 * r} /></div>
    </Rising>
  );
};

/** The places in the order the film goes through them, and the ink the name has in each. */
export const PLACES: Place[] = [
  {ink: C.white, ground: C.cobalt, View: Sliders},
  {ink: C.white, ground: C.black, View: Strings},
  // the light ones stand together: light and dark by turns, four frames each, would flash more than three times in a second
  {ink: C.wine, ground: C.pink, View: Switches},
  {ink: C.ink, ground: C.yellow, View: Keys},
  {ink: C.white, ground: C.green, View: ({t}) => <Sheet><Trains f={150 + t} /></Sheet>},
  {ink: C.white, ground: C.black, View: () => <Rising><Photo name="sun" w={W} h={H} /></Rising>},
  {ink: C.white, ground: C.black, View: Wall},
  {ink: C.white, ground: C.black, View: Engine},
];
