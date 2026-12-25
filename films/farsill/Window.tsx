import React from 'react';
import {clamp01, ease, lerp, press, ramp} from '../../src/engine/motion';
import {Planted, Rolled} from '../../src/engine/Planted';
import {far, place, PLACES, type Place} from './places';
import {GLASS, MOON, type Pane, PANES, RIDGE, TRANSOM} from './room';
import {C, Clip, Photo, say} from './theme';
import {on, T} from './timing';

// The product. It has no screen: the window has twenty-four panes, and each is a place you can listen to. What you press takes the whole
// window, pane by pane, and the board between the sashes says where it is. Nothing is drawn that the painting does not already have.

const {window: win, storm, moon} = T;
const STORM = on(win, win.events.press);
const HOME = on(storm, storm.events.dive);
const LUNA = on(moon, moon.events.press);

const box = (b: {x: number; y: number; w: number; h: number}): React.CSSProperties => ({position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h});
const away = (a: Pane, b: Pane) => Math.hypot(a.c - b.c, a.r - b.r);

/** The glass that a picture has reached, `f` frames after its pane was pressed: nearest first, each pane opening from its middle. */
const reached = (from: Pane, f: number, back = Infinity) =>
  PANES.map((p) => {
    const d = away(p, from);
    const k = ramp(f, 2.4 * d, 2.4 * d + 9, ease.arrive) * (1 - (back < 1e5 ? ramp(f, back + 2 * (5 - d), back + 2 * (5 - d) + 8, ease.inOut) : 0));
    if (k <= 0) return '';
    const [w, h] = [(p.w / 2) * k, (p.h / 2) * k];
    const [x, y] = [p.x + p.w / 2, p.y + p.h / 2];
    return `M${x - w} ${y - h}H${x + w}V${y + h}H${x - w}Z`;
  }).join('');

const Picture: React.FC<{p: Place; f: number}> = ({p, f}) => {
  const {w, h} = p.at;
  if (p.id === 'storm') return <Photo name="far-storm" w={w} h={h} fx={0.46} fy={0.56} zoom={1.3} />;
  if (p.id === 'moon') return <Photo name="ridge" w={w} h={h} style={{background: C.black}} />;
  return p.quiet ? null : <Clip name={`pane-${p.id}`} i={f / 3} w={w} h={h} />;
};

const Live: React.FC<{p: Place; f: number; i: number; playing: boolean}> = ({p, f, i, playing}) => {
  const {x, y, w, h} = p.at;
  const wake = on(win, win.events.wake[i % 4]) + (i > 3 ? 3 : 0);
  const lit = p.quiet ? 0 : lerp(0.4, 1, ramp(f, wake, wake + 10, ease.out));
  const down = Math.max(p.id === 'storm' ? press(f, STORM) : 0, p.id === 'moon' ? press(f, LUNA) : 0);
  const ink = p.quiet ? 'rgba(242,232,218,.5)' : C.pale;
  return (
    <>
      <div style={{...box(p.at), overflow: 'hidden', borderRadius: 3}}>
        <div style={{position: 'absolute', inset: 0, opacity: playing ? 1 : lit, transform: `scale(${1 + 0.07 * down})`, filter: down > 0 ? `brightness(${1 + 0.5 * down})` : undefined}}>
          <Picture p={p} f={f} />
        </div>
        {/* the foot of the pane is in the shade of its bar, and the name stands there */}
        {!p.quiet && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.55, background: 'linear-gradient(rgba(4,5,12,0), rgba(4,5,12,.82))'}} />}
        {/* the light catches the edge of the pane that is playing */}
        {playing && <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 5px ${C.pale}`}} />}
      </div>
      <Planted f={f} text={p.name} style={say(38, ink)} x={x + 16} y={y + h - 52} at={wake + 2} />
      <Planted f={f} text={far(p.km)} style={say(31, p.quiet ? ink : 'rgba(242,232,218,.78)')} x={x + 16} y={y + h - 16} at={wake + 5} />
    </>
  );
};

/** What is playing, on the board: the place rolls over, and the distance runs up to the new one. */
const Board: React.FC<{f: number}> = ({f}) => {
  const late = f >= LUNA;
  const a = place(late ? 'storm' : 'sea');
  const b = place(late ? 'moon' : 'storm');
  const at = late ? LUNA : STORM;
  const k = ramp(f, at, at + 13, ease.inOut);
  const run = ramp(f, at, at + 24, ease.inOut);
  const text: React.CSSProperties = {position: 'absolute', top: TRANSOM.base - 47, whiteSpace: 'pre', fontFamily: say(1).family, fontWeight: 500, fontSize: 46, lineHeight: '60px', letterSpacing: '-.012em', color: C.pale};
  return (
    <>
      <div style={{...text, left: TRANSOM.left}}><Rolled k={k} from={a.live ?? ''} to={b.live ?? ''} /></div>
      <div style={{...text, left: TRANSOM.right - 700, width: 700, textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>{far(Math.exp(lerp(Math.log(a.km), Math.log(b.km), run)))}</div>
    </>
  );
};

/** What is behind the glass once the Moon is on: the bay itself, on the same pixels as the ground outside, and the Earth coming up. */
const Outside: React.FC<{f: number}> = ({f}) => {
  const up = lerp(1640, 880, ramp(f, LUNA + 4, on(T.far, 0) + 20, ease.sway));
  return (
    <>
      <div style={{...box(GLASS), background: C.black}} />
      <Photo name="earth" w={821} h={821} style={{left: 2480 - 410, top: up - 410}} />
      <Photo name="moon" w={MOON.w} h={MOON.h} style={{left: MOON.x, top: MOON.y}} />
      <Photo name="ridge" w={RIDGE.w} h={RIDGE.h} style={{left: RIDGE.x, top: RIDGE.y}} />
    </>
  );
};

export const Window: React.FC<{f: number}> = ({f}) => {
  const playing = f >= LUNA ? 'moon' : f >= STORM ? 'storm' : 'sea'; // on purpose: which pane has the light on its edge; the board shows the change
  const whole: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 5600, height: 3600};
  const open = f >= LUNA + 40;
  return (
    <>
      {!open && PANES.map((p) => <div key={`${p.c}${p.r}`} style={{...box(p), background: C.glass, borderRadius: 3}} />)}
      {!open && PLACES.map((p, i) => <Live key={p.id} p={p} f={f} i={i} playing={p.id === playing} />)}
      {f >= STORM && f < HOME + 30 && (
        <div style={{...whole, clipPath: `path('${reached(place('storm').at, f - STORM, HOME - STORM) || 'M0 0Z'}')`}}>
          <Photo name="far-storm" w={GLASS.w} h={GLASS.h + 160} fx={0.46} style={{left: GLASS.x, top: GLASS.y - 150 + 150 * clamp01((f - STORM) / 180)}} />
        </div>
      )}
      {f >= LUNA && <div style={{...whole, clipPath: `path('${reached(place('moon').at, f - LUNA) || 'M0 0Z'}')`}}><Outside f={f} /></div>}
      <Board f={f} />
    </>
  );
};
