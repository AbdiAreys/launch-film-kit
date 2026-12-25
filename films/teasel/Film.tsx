import React from 'react';
import {AbsoluteFill, interpolateColors, useCurrentFrame} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {ease, lerp, ramp} from '../../src/engine/motion';
import {blade, comb, type Look, lookTo, nest, onCloth, onFrame, outside, ring, slab, type Turn, wake} from '../../src/engine/lean';
import {Nap, useBrushed} from '../../src/engine/Nap';
import {morph, outline} from '../../src/engine/shapes';
import {Shutter} from '../../src/engine/Shutter';
import type {Point} from '../../src/engine/stretch';
import {C, CLOTH, Mix, ODD, ONE_OUT, SAID, SIGNED} from './product';
import {BUTTON, SIZE, Slip} from './Slip';
import {E, LONG, TIMING} from './timing';

// One cloth, one clock, no cuts. `Cuts` is only here so that the film is timed like every other.

const HOME: Look = {x: 960, y: 540, zoom: 1};
const CLOSE: Look = {...ODD, zoom: 6};
/** Lying along the light, and across it: the cloth, and the words on it. Half a turn further is the same again, brushed the other way. */
const LIES = 4;
const SAYS = 66;
const HALF = 180;
/** Where the light stands in the morning: along the words and across the cloth, so what was bright is dark. No mark has moved. */
const MORNING = 72;
/** No hand combs every thread alike: long, shallow furrows, a few degrees deep. They are what the moving light runs over. */
const furrow = (x: number, y: number) => 8 * Math.sin(y / 21 + 1.5 * Math.sin(x / 290));

const lookAt = (f: number): Look => {
  const t = ramp(f, E.dive, E.dive + LONG.dive, ease.inOut) - ramp(f, E.close, E.close + LONG.pull, ease.inOut);
  return lookTo(HOME, CLOSE, t);
};

/** The pointer, on the frame: in from the lower right, in an arc, to the button. */
const button: Point = [960 - SIZE.w / 2 + BUTTON.x + 214, 540 - SIZE.h / 2 + BUTTON.y + 50];
const pointer = (f: number): Point => {
  const p = ramp(f, E.press - LONG.pointer - 3, E.press - 3, ease.arrive);
  const away = ramp(f, E.swap + LONG.swap, E.close - 4, ease.in);
  return [lerp(2060, button[0], p) + 700 * away, lerp(620, button[1], p) + 90 * Math.sin(Math.PI * p) + 260 * away];
};

const World: React.FC = () => {
  const f = useCurrentFrame();
  const [said, one, signed] = [useBrushed(SAID), useBrushed(ONE_OUT), useBrushed(SIGNED)];
  const look = lookAt(f);
  const odd: Point = [ODD.x, ODD.y];

  // the payment that is out: a mark that stands up, opens into its slip, and lies down with the others
  const stand = ramp(f, E.stand, E.stand + LONG.stand, ease.arrive);
  const shut = ramp(f, E.close, E.close + LONG.close, ease.inOut);
  const laid = ramp(f, E.ring + 2, E.ring + 14, ease.inOut);
  const widest = ramp(f, E.open, E.open + LONG.open, ease.travel);
  const open = widest - shut;
  /** Half the width and height of what lies in the cloth, `p` of the way open, in pixels of the cloth. */
  const half = (p: number): Point => [lerp(1, SIZE.w / CLOSE.zoom / 2, p), SIZE.h / CLOSE.zoom / 2];

  const turns: Turn[] = [];
  if (f < E.back + LONG.back) {
    const p = ramp(f, E.comb - LONG.early, E.comb + LONG.comb - LONG.early, ease.sway);
    turns.push({by: comb(p, [0, 480], [1920, 600], {wide: 0.16, teeth: 46, bow: 0.12}), to: (x, y) => (said(x, y, 0) ? SAYS : LIES + furrow(x, y))});
  }
  if (f >= E.back) turns.push({by: comb(ramp(f, E.back, E.back + LONG.back, ease.sway), [1920, 480], [0, 600], {wide: 0.2, teeth: 46, bow: 0.12}), to: (x, y) => (one(x, y, 0) ? SAYS : LIES + HALF + furrow(x, y))});
  // where the slip has lain the pile is still pressed, and gets up again while the camera leaves
  const pressed = 1 - ramp(f, E.close + 8, E.close + LONG.pull - 4, ease.inOut);
  if (shut > 0 && pressed > 0) turns.push({by: (x, y, own) => pressed * Math.max(0, 1 - outside(x, y, odd, half(0.9)) / (4 + 14 * own)), to: LIES + HALF + 20});
  if (open > 0) turns.push(nest(odd, half(open), LIES + HALF));
  const from = E.press - LONG.pointer - 3;
  if (f > from) {
    // where the pointer has been on the cloth, up to this frame
    const steps = Math.ceil(Math.min(f, E.close - 4) - from);
    const been = Array.from({length: steps + 1}, (_, i) => Math.min(f, from + i)).map((g) => onCloth(lookAt(g), pointer(g)));
    turns.push(wake(been, 26));
  }
  if (f > E.ring) turns.push({by: ring(2100 * ramp(f, E.ring, E.ring + LONG.ring, ease.sway), odd, 220), to: (x, y) => (signed(x, y, 0) ? SAYS + HALF : LIES + 2 * HALF + furrow(x, y))});

  const [mx, my] = onFrame(look, odd);
  const scale = look.zoom / CLOSE.zoom;
  const lean = lerp(lerp(-40, -90, stand), LIES, laid);
  const mark = blade(mx, my, lean, lerp(lerp(11, SIZE.h / CLOSE.zoom, stand), 11, laid) * look.zoom, lerp(lerp(2.1, 12, stand), 2.1, laid) * look.zoom, 480);
  const sheet = slab(mx, my, SIZE.w * scale, SIZE.h * scale, 480, 18 * scale);
  // it is already as tall as its slip, so it only has to widen
  const shape = open > 0 ? morph(mark, sheet, () => open) : mark;
  const [px, py] = pointer(f);
  const dawn = comb(ramp(f, E.morning, E.morning + LONG.morning, ease.sway), [1920, 100], [0, 900], {wide: 0.4});
  const night = 5 * Math.sin(f / 26);
  const light = f < E.morning ? night : (x: number, y: number, own: number) => lerp(night, MORNING + night, dawn(x, y, own));
  // a little of the light gets down between the marks
  const ground = interpolateColors(ramp(f, E.morning + 6, E.morning + LONG.morning, ease.sway), [0, 1], [C.under, C.floor]);
  const cloth = {cloth: CLOTH, inks: [C.dark, C.cloth, C.bright], rest: (_: number, __: number, own: number) => 25 + 130 * own, turns, light, look};
  const hit = ramp(f, E.press - 3, E.press, ease.out) - ramp(f, E.press + 3, E.press + 10, ease.out);

  return (
    <AbsoluteFill style={{background: C.under}}>
      <Nap {...cloth} ground={ground} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {open > 0 && <path d={outline(shape)} transform={`translate(0 ${2 * look.zoom})`} fill={C.under} opacity={0.75} style={{filter: `blur(${2.6 * look.zoom}px)`}} />}
        <path d={outline(shape)} fill={C.out} fillOpacity={1 - ramp(f, E.ring + 6, E.ring + 14, ease.linear)} />
      </svg>
      {open > 0.02 && (
        <AbsoluteFill style={{clipPath: `path('${outline(shape)}')`}}>
          <div style={{position: 'absolute', left: mx, top: my, transformOrigin: '0 0', transform: `scale(${scale}) translate(${-SIZE.w / 2}px, ${-SIZE.h / 2}px)`}}>
            <Slip f={f} />
          </div>
        </AbsoluteFill>
      )}
      {open > 0 && (
        // the pile that stands against the slip comes over its edge
        <AbsoluteFill style={{filter: `drop-shadow(0 ${0.7 * look.zoom}px ${0.5 * look.zoom}px ${C.under}99)`}}>
          <Nap
            {...cloth}
            ground="transparent"
            skip={(i) => {
              const d = outside(CLOTH.x[i], CLOTH.y[i], odd, half(open));
              return d === 0 || d > 4.5;
            }}
          />
        </AbsoluteFill>
      )}
      {f > from && f < E.close - 4 && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <path d="M0 0L0 62L16 48L27 74L40 68L29 43L50 42Z" transform={`translate(${px} ${py}) scale(${1 - 0.1 * hit})`} fill={C.bone} stroke={C.under} strokeWidth={4} strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

const Shot: React.FC = () => (
  <Shutter samples={16} when={[[E.dive + 4, E.dive + LONG.dive - 3], [E.close + 4, E.close + LONG.pull - 3]]}>
    <World />
  </Shutter>
);

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.under}}>
    <Cuts timing={TIMING} shots={{}} world={Shot} />
    <Mix />
  </AbsoluteFill>
);
