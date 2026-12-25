// One picture and one camera. The case is in the hall, the tag is on the case, the chip is in the tag, and the hall is in the chip: the film falls through
// all of that once and comes out where it began. Read plan.ts first; it says where everything is.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {assets} from '../../src/engine/assets';
import {Cuts} from '../../src/engine/Cuts';
import {ease, ramp} from '../../src/engine/motion';
import {see, type View} from '../../src/engine/place';
import {Shutter} from '../../src/engine/Shutter';
import {Belt} from './belt';
import {Hall, Wiring} from './hall';
import {C as INK, Rise} from './look';
import {bags, BODY, camera, DIE, MEMORY} from './plan';
import {C, E, H, T, TIMING} from './timing';
import {ADDRESS, NAME, SAYS} from './words';

const {Mix} = assets('latchet');

/** Puts something drawn in units of its own into the frame: `at` is where its origin lies in the hall, `size` how large its unit is there. */
const placed = (v: View, at: {x: number; y: number}, size: number) => {
  const p = see(v, at.x, at.y);
  return `translate(${p.x} ${p.y}) scale(${v.z * size})`;
};
const HERE = {x: 0, y: 0};
/** The case around the chip, measured in the hall that is inside the chip. */
const OUTSIDE = {at: {x: -DIE.x / DIE.k, y: -DIE.y / DIE.k}, size: 1 / DIE.k};
const body = {x: (BODY.x - DIE.x) / DIE.k, y: (BODY.y - DIE.y) / DIE.k, width: BODY.w / DIE.k, height: BODY.h / DIE.k};

const OnCase: React.FC<{f: number}> = ({f}) => (
  <>
    <Rise f={f} at={E.name} x={-355} y={0} size={96} fill={INK.ink}>{NAME}</Rise>
    {f >= E.name && <path d={`M-346 13H${-346 + 480 * ramp(f, E.name, E.name + 14, ease.out)}`} stroke={INK.caseDark} strokeWidth={3} />}
    <Rise f={f} at={E.line} x={-350} y={50} size={27} fill={INK.ink}>{SAYS.end}</Rise>
    <Rise f={f} at={E.address} x={-350} y={86} size={21} fill="#6B4700">{ADDRESS}</Rise>
  </>
);

const World: React.FC = () => {
  const f = useCurrentFrame();
  const id = `latchet-${React.useId().replace(/\W/g, '')}`; // the shutter draws this several times over, each at its own moment
  const v = camera(f);
  const list = f >= T.seen ? bags(f) : [];
  const lit = (n: number) => ramp(f, C.word + 4 * n, C.word + 4 * n + 5, ease.out);
  const front = 5200 * ramp(f, H.turn, H.real, ease.sway);
  const inside = f >= C.land + 2; // nothing but the chip is left in the frame
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0, background: '#101214'}}>
      <defs>
        <clipPath id={`${id}-body`}><rect {...body} /></clipPath>
        <clipPath id={`${id}-front`}><circle cx={MEMORY.x + 400} cy={MEMORY.y + 160} r={front} /></clipPath>
      </defs>
      {!inside && <g transform={placed(v, OUTSIDE.at, OUTSIDE.size)}><Belt f={f} /></g>}
      {f >= T.seen && f < H.real && (
        <g transform={placed(v, HERE, 1)}>
          <g clipPath={inside ? undefined : `url(#${id}-body)`}>
            <Wiring f={f} lit={lit} list={list} />
            <Rise f={f} at={C.say} x={-2060} y={2150} size={216} fill="#F1EEE4">{SAYS.chip}</Rise>
          </g>
        </g>
      )}
      {f >= H.turn && (
        <g transform={placed(v, HERE, 1)}>
          <g clipPath={f < H.real ? `url(#${id}-front)` : undefined}>
            <Hall f={f} view={v} list={list} id={`${id}-tile`} words={<Rise f={f} at={H.say} x={780} y={2008} size={120} fill={INK.paint}>{SAYS.hall}</Rise>} onCase={f >= E.name ? <OnCase f={f} /> : null} />
          </g>
        </g>
      )}
    </svg>
  );
};

/** Every stretch where the camera or the first belt is fast. The rest is drawn once. */
const Filmed: React.FC = () => (
  <Shutter samples={16} when={[[0, T.land + 14], [T.dive, C.land], [C.down + 2, H.real - 2], [H.follow + 4, E.land - 3]]}><World /></Shutter>
);

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: '#101214'}}>
    <Cuts timing={TIMING} shots={{}} world={Filmed} />
    <Mix />
  </AbsoluteFill>
);

