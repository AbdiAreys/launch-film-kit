import React from 'react';
import {useCurrentFrame} from 'remotion';
import {grid, lerp, ramp} from '../../../src/engine/motion';
import {Shutter} from '../../../src/engine/Shutter';
import {Black, CARD, Caret, Card, Cobalt, DISC, Disc, Icon, Pointer, Print, Say, Strip, fade, glide, go, land, pressed} from '../kit';
import {ASK, C, THING, X, Y} from '../theme';
import {E, G} from '../timing';

// One moon through six nights by six people. The pictures swap in place and the disc never moves. Then somebody picks it: this is the product. Its film is dealt
// out as cards, and the moon comes out of the picture as the button that plays it.
const NIGHTS = ['night-hokusai', 'night-hiroshige', 'night-dow', 'night-daubigny', 'night-heade', 'night-denis'];
const BAR = 1320; // the control, wide enough for the ask
const KEYS = 14;
const [CW, CH] = CARD;
const LENGTH = `0:${Math.floor(G.seconds)}`; // of this film

export const Night: React.FC = () => (
  <Shutter when={[[E['night.drag'] - 7, E['night.click']]]} samples={16}>
    <Scene />
  </Shutter>
);

const Scene: React.FC = () => {
  const t = useCurrentFrame(); // the first shot: its frames are the film's
  return <Black>{t < E['night.let'] + 9 ? <Cropping t={t} /> : <Desk t={t} />}</Black>;
};

/** Where the pointer is: it comes in from above, drags a box round the moon, and goes to the button. */
const hand = (t: number): [number, number] => {
  const {'night.drag': drag, 'night.let': let_, 'night.click': click} = E;
  const [x0, y0] = [X - CW / 2, Y - CH / 2];
  if (t < drag) {
    const e = ramp(t, drag - 7, drag, land(3));
    return [lerp(450, x0, e), lerp(-90, y0, e)];
  }
  const g = ramp(t, drag, drag + 9, glide);
  const a = ramp(t, let_ + 3, let_ + 20, glide);
  const b = ramp(t, click - 15, click - 2, glide);
  return [lerp(lerp(x0 + CW * g, 1478, a), X + 23, b), lerp(lerp(y0 + CH * g, 840, a), Y + 26, b)];
};

const Cropping: React.FC<{t: number}> = ({t}) => {
  const {'night.drag': drag, 'night.let': let_} = E;
  const i = NIGHTS.reduce((n, _, k) => (grid(t) >= E[`night.print.${k}`] ? k : n), 0);
  const k = ramp(t, let_, let_ + 9, glide);
  return (
    <>
      <Print name={NIGHTS[i]} w={lerp(1920, CW, k)} h={lerp(1080, CH, k)} r={18 * k} />
      {t >= drag && <Frame g={ramp(t, drag, drag + 9, glide)} />}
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
      {[0, 1].flatMap((a) => [0, 1].map((b) => <div key={`${a}${b}`} style={{position: 'absolute', left: left + w * a - 8, top: top + h * b - 8, width: 16, height: 16, background: C.blue, boxShadow: `0 0 0 3px ${C.white}`}} />))}
      <div style={{position: 'absolute', left: left + w / 2 - 98, top: top + h + 18, width: 196, height: 46, borderRadius: 10, background: C.blue, opacity: tag}} />
      <Say x={left + w / 2} y={top + h + 52} size={31} color={C.white} from="center" opacity={tag}>{THING}</Say>
    </div>
  );
};

/** The film as cards, each with its time, dealt out behind the one that was picked. */
const FAN = [[-3, 'night-heade', '0:01'], [3, 'night-hokkei', '0:10'], [-2, 'night-hiroshige', '0:02'], [2, 'night-daubigny', '0:08'], [-1, 'night-dow', '0:04'], [1, 'night-hokusai', '0:07'], [0, 'night-denis', '0:05']] as const;
const Fan: React.FC<{t: number}> = ({t}) => {
  const [deal, click] = [E['night.let'] + 8, E['night.click']];
  const up = 126 * ramp(t, E['night.strip'], E['night.strip'] + 12, glide);
  const off = ramp(t, click + 1, click + 12, go(2));
  return (
    <>
      {FAN.map(([i, name, at]) => {
        const j = Math.abs(i);
        const q = i ? i * ramp(t, deal + 1.5 * j, deal + 14 + 2.2 * j, land(4)) : 0;
        const y = Y - up + Math.abs(q) ** 1.7 * 25 + off * 60 * j;
        return <Card key={name} name={name} x={X + q * 267 * (1 + 1.1 * off)} y={y} size={1 - 0.045 * Math.abs(q)} turn={q * 6.5 * (1 + 2.4 * off)} dim={0.07 * Math.abs(q)} label={at} labelled={i ? 1 : fade(t, deal, deal + 5)} />;
      })}
    </>
  );
};

/** The length of the film as a ring of light round the control, with a dot going round it. */
const Hours: React.FC<{t: number}> = ({t}) => {
  const a = -118 + (t - 50) * 3.1;
  return (
    <svg width={1080} height={1080} viewBox="-540 -540 1080 1080" style={{position: 'absolute', left: X - 540, top: 0, opacity: fade(t, 50, 56) * (1 - fade(t, E['night.click'] + 1, E['night.click'] + 5))}}>
      <circle r={477} fill="none" stroke="#5F86FF" strokeOpacity={0.55} strokeWidth={2} />
      {Array.from({length: 60}, (_, i) => <circle key={i} cx={498} r={i % 5 ? 1.7 : 2.9} fill={C.white} opacity={i % 5 ? 0.4 : 0.8} transform={`rotate(${i * 6})`} />)}
      <circle cx={477} r={12} fill={C.orange} transform={`rotate(${a})`} />
    </svg>
  );
};

/** The control in front of the cards, up to the click and the flood after it. The next shot begins with it. */
export const Desk: React.FC<{t: number}> = ({t}) => {
  const {'night.strip': strip, 'night.click': click, 'back.flood': flood} = E;
  const deal = E['night.let'] + 8;
  const key = Array.from({length: KEYS}, (_, i) => E[`night.key.${i}`]);
  const w = t - click;
  const r = t < flood ? lerp(111, 75, ramp(t, strip, strip + 8, glide)) * (1 - 0.1 * pressed(t, click)) : lerp(75, DISC, ramp(t, flood, flood + 9, glide));
  const open = ramp(t, strip, strip + 11, land(4)) * (1 - ramp(t, click + 1, click + 8, glide));
  const words = fade(open, 0.86, 0.96);
  const typed = Math.floor(fade(grid(t), key[0], key[KEYS - 1]) * ASK.length + 1e-6);
  return (
    <>
      <Cobalt r={402 * ramp(t, deal + 3, deal + 16, land(3))} />
      <Hours t={t} />
      <Fan t={t} />
      {t >= flood && <Cobalt r={lerp(72, 1148, ramp(t, flood, flood + 9, go(1.7)))} />}
      {t < deal + 5 && <Frame g={1} opacity={1 - fade(t, deal, deal + 4)} />}
      {w > 0 && w < 9 && <div style={{position: 'absolute', left: X - 75 - 24 * w, top: Y - 75 - 24 * w, width: 150 + 48 * w, height: 150 + 48 * w, borderRadius: '50%', boxShadow: `inset 0 0 0 4px ${C.white}`, opacity: 0.55 * (1 - w / 9)}} />}
      {open > 0.004 && (
        <Strip w={lerp(2 * r, BAR, open)} h={lerp(2 * r, 201, Math.min(1, 1.6 * open))} shade={open}>
          <Say x={X - BAR / 2 + 57} y={Y + 16} size={48} opacity={words}>{ASK.slice(0, typed)}{t < key[KEYS - 1] + 4 && <Caret h={54} />}</Say>
          <Say x={X + BAR / 2 - 57} y={Y + 16} size={48} from="right" opacity={words * fade(t, key[KEYS - 1] - 2, key[KEYS - 1] + 2)}>cut 1<span style={{color: C.quiet, marginLeft: 24}}>{LENGTH}</span></Say>
        </Strip>
      )}
      <Disc r={r} opacity={fade(t, deal + 1, deal + 6)} />
      <Icon r={t < flood ? r : 75} opacity={t < flood ? fade(t, 58, 63) : 1 - fade(t, flood, flood + 4)} />
      {t < click + 3 && <Pointer x={hand(t)[0]} y={hand(t)[1]} press={pressed(t, click)} />}
    </>
  );
};
