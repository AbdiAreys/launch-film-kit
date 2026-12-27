import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, ease, grid, lerp, ramp} from '../../../src/engine/motion';
import {zoomed} from '../../../src/engine/shapes';
import {Dot, playSign, Sheet, Speak, useLetters, useWide} from '../kit';
import {C, MONO, SAY, Shot3D, side} from '../theme';
import {T} from '../timing';
import {FIRSTBALL, One} from './All';
import {PLACES} from './worlds';

// The dot has closed to a button. It rolls across the frame, the name stands up behind it, and it stops as the full stop with its
// play sign the right way up. blender/ball.py renders it; the path is written down here and there with the same four numbers. Pressed, it plays: all the
// places of the film go by behind the name, and the name stays. At the end it opens until it is the first frame again.

const E = T.name.events;
export const BALL = {r: FIRSTBALL[2], x0: FIRSTBALL[0], x1: 1688, y: FIRSTBALL[1]};
const X = 148;
const BASE = BALL.y + BALL.r;
const NAME = 'launch film kit';
const SIDE = side<{frames: {ball: [number, number, number]; turn: number}[]}>('ball')?.frames;
const ball = (f: number): readonly [number, number, number] => {
  if (SIDE) {
    const i = Math.max(0, Math.min(SIDE.length - 1.001, f));
    const [a, b] = [SIDE[Math.floor(i)].ball, SIDE[Math.floor(i) + 1].ball];
    return [lerp(a[0], b[0], i % 1), lerp(a[1], b[1], i % 1), BALL.r];
  }
  return [lerp(BALL.x0, BALL.x1, ramp(f, E.roll, E.stop, ease.inOut)), BALL.y, BALL.r];
};

const LINE = 'Your AI agent makes your launch film.';
const CLONE = 'git clone https://github.com/AbdiAreys/launch-film-kit';
const FREE = 'Free and open source.';

/** Pressed, the button plays the name: a pulse of weight runs from it back to the first letter. The last note does it once more, softly. */
const letters = [...NAME].map((c, i) => ({c, i})).filter((l) => l.c !== ' ');
const played = (f: number, i: number) => {
  const n = letters.length - 1 - letters.findIndex((l) => l.i === i);
  const pulse = (t: number, up: number, off: number) => ramp(f, t, t + up, ease.out) * (1 - ramp(f, t + up, t + up + off, ease.inOut));
  return 230 * pulse(E.stop - 2 + n * 0.9, 3, 9) + E.plays.reduce((v, t) => v + 240 * pulse(t - 1, 1, 4), 0) + 110 * pulse(E.last + 1 + n * 2.4, 5, 18);
};

export const Name: React.FC = () => {
  const f = useCurrentFrame();
  const hundred = useWide(NAME, {size: 100});
  const size = hundred ? ((BALL.x1 - BALL.r - 34 - X) / hundred) * 100 : 200;
  const xs = useLetters(NAME, {size});
  if (!hundred || !xs) return null;
  // the drawing and the render change places while the ball lies still
  const real = ramp(f, E.roll - 4, E.roll - 0.5, ease.linear);
  const now = ball(f);
  const typed = clamp01((f - E.clone) / 14) * CLONE.length;
  // which place it is playing: they change on whole frames
  const playing = grid(f) >= E.rest ? -1 : E.plays.filter((t) => grid(f) >= t).length - 1;
  const place = playing < 0 ? null : PLACES[playing];
  const again = (t: number): readonly [number, number, number] => {
    const k = ramp(t, E.again, T.name.to - T.name.from, ease.inOut);
    return [lerp(BALL.x1, 960, k), lerp(BALL.y, 540, k), zoomed(BALL.r, 1260, k)];
  };
  const flat = ramp(f, E.again - 4, E.again);
  return (
    <AbsoluteFill style={{background: place?.ground ?? C.paper}}>
      {place && <place.View t={f - E.plays[playing]} at={[now[0], now[1]]} />}
      <Sheet>
        {[...NAME].map((c, i) => {
          const mid = X + (xs[i] + xs[i + 1] + 0.03 * size) / 2;
          const k = f < E.roll ? 0 : ease.out(clamp01((now[0] - 60 - mid) / 190));
          return k <= 0 || c === ' ' ? null : (
            <text key={i} x={mid} y={BASE} textAnchor="middle" opacity={clamp01(k * 2)} style={{fontFamily: SAY, fontSize: size, fontWeight: lerp(300, 500, k) + played(f, i), fill: place?.ink ?? C.ink}}>
              {c}
            </text>
          );
        })}
        <Speak f={f} at={E.line} text={LINE} x={X + 6} y={BASE + 196} face={{size: 88}} />
        <g>
          {typed > 0 && (
            <text x={X + 8} y={BASE + 336} style={{fontFamily: MONO, fontSize: 46, fontWeight: 400, letterSpacing: '-0.01em', fill: C.ink, whiteSpace: 'pre'}}>
              {CLONE.slice(0, Math.floor(typed))}
            </text>
          )}
        </g>
        <Speak f={f} at={E.free} text={FREE} x={X + 7} y={BASE + 440} face={{size: 58}} rate={0.4} />
        {real < 1 && f < E.roll && (
          <g>
            <One f={T.all.to - T.all.from + f} shade={1 - real} />
          </g>
        )}
        {!SIDE && real > 0 && <g transform={`translate(${now[0]} ${now[1]})`}><circle r={BALL.r} fill={C.dot} /><path d={playSign(BALL.r * 0.56, 3, 0, (now[0] - BALL.x0) / BALL.r)} fill={C.white} /></g>}
      </Sheet>
      {SIDE && real > 0 && (
        <AbsoluteFill style={{opacity: real * (1 - ramp(f, E.again, E.again + 3))}}>
          <Shot3D name="ball" i={f} />
        </AbsoluteFill>
      )}
      {flat > 0 && (
        <Sheet style={{opacity: flat}}>
          <Dot f={f} at={again} lean={0}>
            <path d={playSign(again(f)[2] * lerp(0.56, 0.42, ramp(f, E.again, E.again + 10)), again(f)[2] * 0.05)} fill={C.white} />
          </Dot>
        </Sheet>
      )}
    </AbsoluteFill>
  );
};
