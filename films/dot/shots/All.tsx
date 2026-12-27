import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {zoomed} from '../../../src/engine/shapes';
import {Dot, Sheet, Speak, useWide} from '../kit';
import {C, Photo, W} from '../theme';
import {T} from '../timing';
import {SUN} from './Days';

// The music is back and the day has come. The dot has not moved: it is the hub of an engine, the glass of a lens, the middle of a motor. The
// world changes round it on every half beat, then four at a time, then sixteen, and nothing slides: each photograph is swapped in its place. Then
// they close to their dots, and the dots run into one.
// Sixteen things somebody built, and no photograph is on the wall twice.

const E = T.all.events;
/** Every photograph has its round thing in the middle, 250 px large and orange (photos/crop.py). `turns`: how far out it turns, and how many
 * degrees a frame. */
type Pic = {name: string; turns?: readonly [number, number]};
const PICS: Pic[] = [
  {name: 'engine', turns: [650, 3.6]}, {name: 'lens', turns: [610, 1.5]}, {name: 'watch', turns: [250, -5]}, {name: 'fan', turns: [700, 9]}, {name: 'stator'}, {name: 'stop'}, {name: 'hatch', turns: [250, 7]}, {name: 'horn'},
  {name: 'vault', turns: [455, -4]}, {name: 'gauge'}, {name: 'ring', turns: [694, 1.2]}, {name: 'brake'}, {name: 'disk'}, {name: 'stair', turns: [560, 1.6]}, {name: 'rear'}, {name: 'tunnel'},
];
/** The first twelve: a half beat each, and from the fifth on twice as fast. Warm and cold by turns, but two or three light ones and then two or three
 * dark ones: light and dark by turns at this pace flashes more than three times a second, which can hurt somebody (npm run audit counts it). */
const FIRST = [0, 1, 2, 3, 13, 4, 5, 6, 12, 10, 11, 9];
const FOURS = [[14, 0, 4, 5], [14, 3, 4, 5], [14, 3, 4, 15], [14, 3, 10, 15], [1, 3, 10, 15], [1, 8, 10, 15], [1, 8, 10, 0], [1, 8, 5, 0]];
const BAND = 256;
const band = (f: number) => BAND * ramp(f, E.line - 4, E.line + 8, ease.inOut);
export const SAYS = 'Whatever you built.';

/** Tiles across and down at frame f, and the box of tile i. */
const across = (f: number) => (f < E.four ? 1 : f < E.sixteen ? 2 : 4);
const box = (i: number, f: number) => {
  const n = across(f);
  const [w, h] = [W / n, (1080 - band(f)) / n];
  const [c, r] = [i % n, Math.floor(i / n)];
  return {x: c * w, y: r * h + (n > 1 && r >= n / 2 ? band(f) : 0), w, h};
};
/** Which photograph a tile holds: one at a time changes, round the frame, and the neighbours are never the same. */
const pick = (i: number, f: number) => {
  if (f < E.four) return FIRST[E.flash.filter((t) => f >= t).length];
  if (f < E.sixteen) return FOURS[Math.floor((f - E.four) / 4)][i];
  // the four tiles of a slant hand their photographs round among themselves, one slant after the other
  const [c, r] = [i % 4, Math.floor(i / 4)];
  const slant = (c + r) % 4;
  const n = Math.max(0, Math.floor((Math.min(f, E.gather - 4) - E.sixteen - 4 - slant * 4) / 16) + 1);
  return ((slant * 4 + ((r + n) % 4)) * 7) % PICS.length;
};

/** Where a tile's dot is in the frame. */
const home = (i: number, f: number): readonly [number, number, number] => {
  const b = box(i, f);
  return [b.x + b.w / 2, b.y + b.h / 2, (SUN[2] * b.w) / W];
};
/** The button the sixteen end as. blender/ball.py starts from the same numbers. */
export const FIRSTBALL: readonly [number, number, number] = [236, 418, 88];
/** The dots after the photographs have closed swell until they are one, as large as the frame. */
const dotAt = (i: number, f: number): readonly [number, number, number] => {
  const [x, y, r] = home(i, Math.min(f, E.gather));
  return [x, y, lerp(r, 352, ramp(f, E.swell - 2, E.whole - 1, ease.in))];
};
/** That one closes to the button. The next shot goes on with it. */
export const oneAt = (f: number): readonly [number, number, number] => {
  const k = ramp(f, E.whole - 1, E.whole + 17, ease.travel);
  return [lerp(960, FIRSTBALL[0], k), lerp(540, FIRSTBALL[1], k), zoomed(1260, FIRSTBALL[2], k)];
};

/** The button as a drawing: as it closes it gets the light and the shadow of the rendered ball it turns into (blender/ball.py), the same way
 * round and as strong, so that nothing changes when the ball takes over. */
export const One: React.FC<{f: number; shade?: number}> = ({f, shade = 1}) => {
  const [x, y, r] = oneAt(f);
  const k = ramp(f, E.whole + 3, E.whole + 18, ease.inOut);
  const pane = [[-0.38, -0.71], [-0.31, -0.74], [0.01, -0.77], [-0.07, -0.59], [-0.38, -0.53]];
  return (
    <g>
      <defs>
        <radialGradient id="one-lit" cx="0.5" cy="0.44" r="0.56">
          <stop offset="0" stopColor="#FF5525" />
          <stop offset="0.6" stopColor="#F9552B" />
          <stop offset="1" stopColor="#F07058" />
        </radialGradient>
        <radialGradient id="one-shade">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#000" stopOpacity="0.42" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={x + r * 0.42} cy={y + r * 1.35} rx={r * 1.55} ry={r * 1.75} fill="url(#one-shade)" opacity={k * shade} />
      <circle cx={x} cy={y} r={r} fill={C.dot} />
      <g opacity={k}>
        <circle cx={x} cy={y} r={r} fill="url(#one-lit)" />
        <path d={`M${pane.map(([a, b]) => `${x + a * r} ${y + b * r}`).join('L')}Z`} fill="#fff" opacity={0.72} />
      </g>
    </g>
  );
};

export const All: React.FC = () => {
  const f = useCurrentFrame();
  const wide = useWide(SAYS, {size: 172});
  if (!wide) return null;
  const n = across(f);
  if (f >= E.whole - 1) return <AbsoluteFill style={{background: C.paper}}><Sheet><One f={f} /></Sheet></AbsoluteFill>;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {Array.from({length: n * n}, (_, i) => {
        const b = box(i, f);
        const [, , dr] = home(i, f);
        const {name, turns} = PICS[pick(i, f)];
        // every photograph closes round its own dot
        const t0 = E.gather - 3 + ((i % 4) + Math.floor(i / 4)) * 0.5;
        const close = ramp(f, t0, t0 + 7, ease.inOut);
        const flat = ramp(f, t0 + 4, t0 + 7, ease.linear);
        const reach = Math.hypot(b.w, b.h) / 2 + 2;
        const s = b.w / W;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden', visibility: flat >= 1 ? 'hidden' : undefined, clipPath: close > 0 ? `circle(${lerp(reach, dr, close)}px)` : undefined}}>
              <Photo name={name} w={b.w} h={b.h} />
              {turns && Array.from({length: n < 4 ? 4 : 1}, (_, k) => {
                // half a frame of blur: four turns on top of each other, each as strong as the rest together
                const d = 2 * turns[0] * s;
                return (
                  <div key={k} style={{position: 'absolute', left: (b.w - d) / 2, top: (b.h - d) / 2, width: d, height: d, borderRadius: '50%', overflow: 'hidden', opacity: 1 / (k + 1), rotate: `${turns[1] * (f + i * 7 - k / 8)}deg`}}>
                    <Photo name={`${name}-disc`} w={d} h={d} />
                  </div>
                );
              })}
            </div>
            {flat > 0 && <Sheet style={{opacity: flat}}><Dot f={f} at={(t) => dotAt(i, t)} lean={0.7} /></Sheet>}
          </React.Fragment>
        );
      })}
      <Sheet>
        <defs><clipPath id="band"><rect y={540 - band(f) / 2} width={W} height={band(f)} /></clipPath></defs>
        <g clipPath="url(#band)">
        <Speak f={f} at={E.line + 1} out={E.gather - 2} text={SAYS} x={960 - wide / 2} y={540 + 56} face={{size: 172}} rate={0.5} />
        </g>
      </Sheet>
    </AbsoluteFill>
  );
};
