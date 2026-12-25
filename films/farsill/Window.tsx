import React from 'react';
import {ease, lerp, press, ramp} from '../../src/engine/motion';
import {Planted, Rolled} from '../../src/engine/Planted';
import {Overhead} from './Hurricane';
import {far, place, PLACES, type Place} from './places';
import {GLASS, MOON, type Pane, PANES, RIDGE, TRANSOM} from './room';
import {C, Clip, Photo, say} from './theme';
import {on, T} from './timing';

// The product. It has no screen: the panes of the window are places you can listen to. A pane is a hole through which you see a part of the
// place, so a press only has to let the rest of it in: the picture goes on behind the bars from where it was. The board between the sashes
// says where it is. Nothing is drawn that the painting does not already have.

const {window: win, storm, moon} = T;
const STORM = on(win, win.events.press);
const HOME = on(storm, storm.events.dive);
const LUNA = on(moon, moon.events.press);
/** Frames that a picture needs to be behind all the glass. */
const SPREAD = 24;

const box = (b: {x: number; y: number; w: number; h: number}): React.CSSProperties => ({position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h});

/** What is behind the glass once the Moon is on: the bay itself, on the same pixels as the ground outside, and the Earth coming up. */
const Outside: React.FC<{f: number}> = ({f}) => {
  const up = 860 + 720 * Math.exp(-Math.max(0, f - LUNA - 2) / 60);
  return (
    <>
      <div style={{position: 'absolute', left: 1900, top: 380, width: 1180, height: 2100, background: C.black}} />
      <Photo name="earth" w={821} h={821} style={{left: 2480 - 410, top: up - 410}} />
      <Photo name="moon" w={MOON.w} h={MOON.h} style={{left: MOON.x, top: MOON.y}} />
      <Photo name="ridge" w={RIDGE.w} h={RIDGE.h} style={{left: RIDGE.x, top: RIDGE.y}} />
    </>
  );
};

const Picture: React.FC<{p: Place; f: number}> = ({p, f}) => {
  const {x, y, w, h} = p.at;
  const through = p.id === 'storm' ? <Overhead f={f} /> : p.id === 'moon' ? <Outside f={f} /> : null;
  if (through) return <div style={{position: 'absolute', left: -x, top: -y}}>{through}</div>;
  return p.quiet ? null : <Clip name={`pane-${p.id}`} i={f / 3} w={w} h={h} />;
};

const Live: React.FC<{p: Place; f: number; i: number; playing: boolean}> = ({p, f, i, playing}) => {
  const {x, y, w, h} = p.at;
  const {wake: wakes} = win.events;
  const wake = on(win, wakes[i % wakes.length]) + (i >= wakes.length ? 4 : 0);
  const lit = p.quiet ? 0 : lerp(0.3, 1, ramp(f, wake, wake + 10, ease.out));
  const down = Math.max(p.id === 'storm' ? press(f, STORM) : 0, p.id === 'moon' ? press(f, LUNA) : 0);
  return (
    <>
      <div style={{...box(p.at), overflow: 'hidden', borderRadius: 3}}>
        <div style={{position: 'absolute', inset: 0, opacity: playing ? 1 : lit, transform: `scale(${1 + 0.05 * down})`, filter: down > 0 ? `brightness(${1 + 0.5 * down})` : undefined}}>
          <Picture p={p} f={f} />
        </div>
        {/* the foot of the pane is in the shade of its bar, and the name stands there */}
        {!p.quiet && <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.55, background: 'linear-gradient(rgba(4,5,12,0), rgba(4,5,12,.82))'}} />}
        {/* the light catches the edge of the pane that is playing */}
        {playing && <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 5px ${C.pale}`}} />}
      </div>
      <Planted f={f} text={p.name} style={say(36, p.quiet ? 'rgba(242,232,218,.45)' : C.pale)} x={x + 16} y={y + h - (p.quiet ? 18 : 46)} at={wake + 2} />
      {!p.quiet && <Planted f={f} text={far(p.km)} style={say(26, 'rgba(242,232,218,.72)')} x={x + 16} y={y + h - 17} at={wake + 5} />}
    </>
  );
};

/** One picture behind every bar, as far as it has come: it goes out from the pane that was pressed, with a soft front. `k` is 0 to 1. */
const Behind: React.FC<{from: Pane; k: number; children: React.ReactNode}> = ({from, k, children}) => {
  if (k <= 0) return null;
  const r = 1900 * k;
  const front = k < 1 ? `radial-gradient(circle at ${from.x + from.w / 2}px ${from.y + from.h / 2}px, #000 ${Math.max(0, r - 260)}px, transparent ${r}px)` : undefined;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 5600, height: 3600, clipPath: `path('${GLASS}')`, maskImage: front, WebkitMaskImage: front}}>{children}</div>;
};

/** What is playing, on the board: the place rolls over, and the distance runs up to the new one. */
const Board: React.FC<{f: number}> = ({f}) => {
  const late = f >= LUNA;
  const a = place(late ? 'storm' : 'sea');
  const b = place(late ? 'moon' : 'storm');
  const at = late ? LUNA : STORM;
  const k = ramp(f, at, at + 13, ease.inOut);
  const run = ramp(f, at, at + 24, ease.inOut);
  const text: React.CSSProperties = {position: 'absolute', top: TRANSOM.base - 47, whiteSpace: 'pre', fontFamily: say(1).family, fontWeight: 500, fontSize: 46, lineHeight: '60px', letterSpacing: '-.022em', color: C.pale};
  return (
    <>
      <div style={{...text, left: TRANSOM.left}}><Rolled k={k} from={a.live ?? ''} to={b.live ?? ''} /></div>
      <div style={{...text, left: TRANSOM.right - 400, width: 400, textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>{far(Math.exp(lerp(Math.log(a.km), Math.log(b.km), run)))}</div>
    </>
  );
};

export const Window: React.FC<{f: number}> = ({f}) => {
  const playing = f >= LUNA ? 'moon' : f >= STORM ? 'storm' : 'sea'; // on purpose: which pane has the light on its edge; the board shows the change
  const gale = ramp(f, STORM, STORM + SPREAD, ease.arrive) * (1 - ramp(f, HOME + 4, HOME + 28, ease.inOut));
  const space = ramp(f, LUNA, LUNA + SPREAD, ease.arrive);
  return (
    <>
      {space < 1 && PANES.map((p) => <div key={`${p.c}${p.r}`} style={{...box(p), background: C.glass, borderRadius: 3}} />)}
      {space < 1 && PLACES.map((p, i) => <Live key={p.id} p={p} f={f} i={i} playing={p.id === playing} />)}
      <Behind from={place('storm').at} k={gale}><Overhead f={f} /></Behind>
      <Behind from={place('moon').at} k={space}><Outside f={f} /></Behind>
      <Board f={f} />
    </>
  );
};
