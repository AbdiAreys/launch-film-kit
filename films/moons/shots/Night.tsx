import React from 'react';
import {useCurrentFrame} from 'remotion';
import {grid, lerp, pulse, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Black, CARD, Caret, Card, DISC, Disc, Flood, Hours, Icon, Pointer, Print, Ripple, Say, Strip, fade, glide, go, land, pressed, strike} from '../kit';
import {ASK, C, THING, X, Y} from '../theme';
import {FPS} from '../../../src/engine/grid';
import {E, G} from '../timing';

// One round thing in eight pictures by eight people. The pictures swap in place and the disc never moves. Then somebody picks it: this is the product. Its film is dealt
// out as cards, and the moon comes out of the picture as the button that plays it.
const NIGHTS = ['night-twilight', 'night-flowers', 'night-fireworks', 'night-orpheus', 'night-seta', 'night-hiroshige', 'night-dusk', 'night-lovers'];
const BAR = 1320; // the control, wide enough for the ask
const KEYS = 18;
const [CW, CH] = CARD;
const LENGTH = `0:${Math.floor(G.seconds)}`; // of this film

export const Night: React.FC = () => (
  <Shutter when={[[E['night.drag'] - 7, E['back.sky.0']]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = useCurrentFrame(); // the first shot: its frames are the film's
  return <Black>{t < E['night.card.0'] ? <Cropping t={t} /> : <Desk t={t} />}</Black>;
};

/** Where the pointer is: it comes in from above, drags a box round the moon, and goes to the button. */
const hand = (t: number): [number, number] => {
  const {'night.drag': drag, 'night.let': let_, 'night.card.0': deal, 'night.click': click} = E;
  const [x0, y0] = [X - CW / 2, Y - CH / 2];
  if (t < drag) {
    const e = ramp(t, drag - 7, drag, land(3));
    return [lerp(450, x0, e), lerp(-90, y0, e)];
  }
  const g = ramp(t, drag, let_, strike);
  const a = ramp(t, deal, deal + 16, glide);
  const b = ramp(t, click - 16, click - 1, glide);
  return [lerp(lerp(x0 + CW * g, 1478, a), X + 23, b), lerp(lerp(y0 + CH * g, 840, a), Y + 26, b)];
};

const Cropping: React.FC<{t: number}> = ({t}) => {
  const {'night.drag': drag, 'night.let': let_, 'night.crop': crop} = E;
  const i = NIGHTS.reduce((n, _, k) => (grid(t) >= E[`night.print.${k}`] ? k : n), 0);
  const k = ramp(t, let_, crop, strike);
  return (
    <>
      <Print name={NIGHTS[i]} w={lerp(1920, CW, k)} h={lerp(1080, CH, k)} r={18 * k} />
      {t >= drag && <Frame g={ramp(t, drag, let_, strike)} />}
      {t >= drag - 7 && <Pointer x={hand(t)[0]} y={hand(t)[1]} press={t >= drag && t < let_ ? 0.6 : 0} />}
    </>
  );
};

/** The box that is dragged round the moon, with what it is. */
const Frame: React.FC<{g: number; y?: number; opacity?: number}> = ({g, y = 0, opacity = 1}) => {
  const [w, h, left, top] = [Math.max(3, CW * g), Math.max(3, CH * g), X - CW / 2, Y - CH / 2 + y];
  const tag = fade(g, 0.3, 0.55);
  return (
    <div style={{opacity}}>
      <div style={{position: 'absolute', left, top, width: w, height: h, boxShadow: `0 0 0 3px ${C.white}`}} />
      {[0, 1].flatMap((a) => [0, 1].map((b) => <div key={`${a}${b}`} style={{position: 'absolute', left: left + w * a - 8, top: top + h * b - 8, width: 16, height: 16, background: C.wine, boxShadow: `0 0 0 3px ${C.white}`}} />))}
      <div style={{position: 'absolute', left: left + w / 2 - 98, top: top + h + 18, width: 196, height: 46, borderRadius: 10, background: C.wine, opacity: tag}} />
      <Say x={left + w / 2} y={top + h + 52} size={31} color={C.white} from="center" opacity={tag}>{THING}</Say>
    </div>
  );
};

/** The film as cards, dealt out behind the picture that was picked. Each one is a picture that is still to come, with the time it comes at. */
const FAN = [[-3, 'sky-cellarius', 'back.sky.1'], [3, 'moon', 'twice.split.0'], [-2, 'sky-peony', 'back.sky.3'], [2, 'heart', 'song.meet'], [-1, 'waltz', 'move.lock'], [1, 'score', 'song.dock'], [0, 'night-lovers', 'night.print.7']] as const;
const time = (frame: number) => `0:${String(Math.floor(frame / FPS)).padStart(2, '0')}`;
const Fan: React.FC<{t: number}> = ({t}) => {
  const [deal, strip, click] = [E['night.card.0'], E['night.strip'], E['night.click']];
  const up = 126 * ramp(t, strip - 1, strip + 11, land(4));
  const off = ramp(t, click, click + 11, go(2));
  const on = 0.9 + 0.024 * pulse((t - strip) / G.beat); // the hand goes on opening while the ask is typed, a little on every beat
  return (
    <>
      {FAN.map(([i, name, at]) => {
        const j = Math.abs(i);
        const q = i ? i * on * ramp(t, deal - 1 + j, deal + 11 + 2.2 * j, land(4)) : 0;
        const y = Y - up + Math.abs(q) ** 1.7 * 25 + off * 60 * j;
        return <Card key={name} name={name} x={X + q * 267 * (1 + 1.1 * off)} y={y} size={1 - 0.045 * Math.abs(q)} turn={q * 6.5 * (1 + 2.4 * off)} dim={0.07 * Math.abs(q)} label={time(E[at])} labelled={i ? 1 : fade(t, deal, deal + 5)} />;
      })}
    </>
  );
};

/** The control in front of the cards, up to the click and the flood after it, which has filled the frame when the bar begins. */
const Desk: React.FC<{t: number}> = ({t}) => {
  const {'night.strip': strip, 'night.click': click, 'night.card.0': deal, 'back.sky.0': full} = E;
  const flood = click + 1;
  const key = Array.from({length: KEYS}, (_, i) => E[`night.key.${i}`]);
  const r = t < flood ? lerp(111, 75, ramp(t, strip - 1, strip + 7, land(3))) * (1 - 0.1 * pressed(t, click)) : lerp(75, DISC, ramp(t, flood, full, glide));
  const open = ramp(t, strip - 1, strip + 10, land(4)) * (1 - ramp(t, click + 1, full, glide));
  const words = fade(open, 0.86, 0.96);
  const typed = Math.floor(fade(grid(t), key[0], key[KEYS - 1]) * ASK.length + 1e-6);
  return (
    <>
      <Flood r={402 * ramp(t, deal - 1, deal + 13, land(3))} />
      <Hours turn={-90 + 45 * pulse((t - deal) / G.beat)} opacity={fade(t, deal + 2, deal + 8) * (1 - fade(t, click + 1, click + 5))} />
      <Fan t={t} />
      {t >= flood && <Flood r={lerp(72, 1148, ramp(t, flood, full, go(1.7)))} />}
      {t < deal + 5 && <Frame g={1} opacity={1 - fade(t, deal, deal + 4)} />}
      <Ripple t={t} at={click} r={75} />
      {open > 0.004 && (
        <Strip w={lerp(2 * r, BAR, open)} h={lerp(2 * r, 201, Math.min(1, 1.6 * open))} shade={open}>
          <Say x={X - BAR / 2 + 57} y={Y + 16} size={48} opacity={words}>{ASK.slice(0, typed)}{t < key[KEYS - 1] + 4 && <Caret h={54} />}</Say>
          <Say x={X + BAR / 2 - 57} y={Y + 16} size={48} from="right" opacity={words * fade(t, key[KEYS - 1] - 2, key[KEYS - 1] + 2)}>cut 1<span style={{color: C.quiet, marginLeft: 24}}>{LENGTH}</span></Say>
        </Strip>
      )}
      <Disc r={r} opacity={fade(t, deal + 1, deal + 6)} />
      <Icon r={t < flood ? r : 75} opacity={t < flood ? fade(t, strip + 6, strip + 11) : 1 - fade(t, flood, flood + 4)} />
      {t < click + 3 && <Pointer x={hand(t)[0]} y={hand(t)[1]} press={pressed(t, click)} />}
    </>
  );
};
