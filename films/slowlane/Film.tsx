import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Shutter} from '../../src/engine/Shutter';
import {go} from '../../src/engine/flow';
import {clamp01, ease, lerp, press, ramp, rand} from '../../src/engine/motion';
import {Cursor, Say, quiet} from '../../src/engine/product';
import {C, H, Mark, Mix, PH, PW, Phone, Photo, STAYS, W, abs, type, type Stay} from './kit';
import {CAR, CARH, LANE, Paint, Road, cars, drive, speed} from './road';
import {Diff, Feed, Graph, Main, Screen, Ship, Stop, Tick, WH, WW} from './screen';
import {DOTS} from './dots';
import {E, SWAP} from './timing';

type P = [number, number];
const glide = (f: number, a: number, b: number, from: P, to: P) => { const p = ramp(f, a, b, ease.arrive); return {x: lerp(from[0], to[0], p), y: lerp(from[1], to[1], p)}; };
const SIDES = [-4, -3, 3, 4]; // the lanes at the edges of the frame; the words have the middle
const LEAD: Stay = {...STAYS[15], photo: 'b16'}; // the one person this film follows
const FADED = `${C.ink}5C`;

// ---------------------------------------------------------------- one app
const SHOW: [string, number][] = [['w17', 16], ['w10', 9], ['w14', 13], ['w03', 2], ['w18', 17], ['w09', 8], ['w07', 6], ['w16', 15]];
/** The app four million people have, so near that a photograph is the whole frame. */
const App: React.FC<{f: number}> = ({f}) => {
  const [photo, n] = SHOW[Math.min(7, Math.floor(f / SWAP))];
  const s = STAYS[n];
  const off = 1 - clamp01((f - E.road + 5) / 3);
  const on: React.CSSProperties = {opacity: off};
  return (
    <AbsoluteFill>
      <Photo name={photo} w={W} h={H} />
      <div style={{...abs(0, 0, W, H), background: 'rgba(0,0,0,.24)', ...on}} />
      <div style={{...abs(72, 60), display: 'flex', alignItems: 'center', gap: 22, ...on}}>
        <svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={32} fill="#fff" /><path d="M37 21L26 32l11 11" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span style={type(34, '#fff')}>12 to 14 March, 2 guests</span>
      </div>
      <div style={{...abs(W - 72 - 64, 60, 64, 64), borderRadius: 32, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', ...on}}><svg width={36} height={36} viewBox="0 0 24 24"><path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.200-8.500 11.200-8.500 11.200z" fill={n % 3 ? 'none' : C.red} stroke={n % 3 ? C.ink : C.red} strokeWidth={2.200} /></svg></div>
      <div style={{...abs(72, 868), ...on}}><div style={type(64, '#fff', 600)}>{s.name}</div><div style={{...type(34, '#fff', 400), marginTop: 12}}>{s.place}<span style={{marginLeft: 28, fontWeight: 500}}><svg width={30} height={30} viewBox="0 0 24 24" style={{display: 'inline-block', verticalAlign: -3, marginRight: 8}}><path d="M12 1.800l3.100 6.700 7.300.9-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400 1.600 9.400l7.300-.9z" fill="#fff" /></svg>{s.rate}</span></div></div>
      <div style={{...abs(W - 72 - 400, 890, 400, 116), borderRadius: 58, background: '#fff', ...type(44, C.ink, 600), display: 'flex', alignItems: 'center', justifyContent: 'center', ...on}}>Reserve ${s.price}</div>
      <div style={{...abs(W / 2 - 110, 1010), display: 'flex', gap: 12, ...on}}>{SHOW.map((_, i) => <span key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#fff', opacity: SHOW[i][1] === n ? 1 : 0.45}} />)}</div>
      <div style={{...abs(0, 470, W), ...type(116, '#fff', 500), textAlign: 'center', ...on}}>4,000,000 people <Say f={f} at={E.use}>use your app</Say></div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- is one phone of many
const halt = (l: number, f: number) => drive(f, speed(l), [[E.bug, E.jam + 6, 0]]);
const jammed = (f: number) => ramp(f, E.bug, E.jam + 10, ease.inOut);
const lead = cars(-3, halt(-3, E.road + 4), 0, H).reduce((a, b) => (Math.abs(b.y + CARH / 2 - 540) < Math.abs(a.y + CARH / 2 - 540) ? b : a));
const NEAR = 1920 / 376 / (CAR / PW); // where its photograph is as wide as the frame
const Many: React.FC<{f: number}> = ({f}) => {
  const z = Math.exp(Math.log(NEAR) * (1 - ramp(f, E.road - 2, E.road + 13, ease.travel)));
  const me = cars(-3, halt(-3, f), 0, H, jammed(f)).find((c) => c.i === lead.i);
  const F: P = [lead.x, (me?.y ?? 0) + 216.7 * (CAR / PW)]; // the middle of the photograph that filled the frame
  const q = (z - 1) / (NEAR - 1);
  const [px, py] = [F[0] + q * (W / 2 - F[0]), F[1] + q * (H / 2 - F[1])];
  const c = glide(f, E.ship + 12, E.press - 3, [1500, 1150], [1190, 858]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', transform: `translate(${px - F[0] * z}px, ${py - F[1] * z}px) scale(${z})`, transformOrigin: '0 0', width: W, height: H}}>
        <Road f={f} lanes={SIDES} dist={(l) => halt(l, f)} jam={jammed(f)} see={(k) => (f >= E.bug + (k.d - 700) / 60 ? 'bad' : 'old')} own={(k) => (k.lane === -3 && k.i === lead.i ? LEAD : null)} wait={(k) => (f > E.all - 8 + 12 * rand(k.i + k.lane * 3) && k.i % 2 ? Math.round(f) : 0)} />
        {f < E.jam && <div style={abs(420, 180)}><Ship f={f} from={-99} press={press(f, E.press, 3)} done={f >= E.press + 2} /></div>}
      </div>
      {f >= E.ship + 12 && f < E.jam && <Cursor x={c.x} y={c.y} s={1.100} />}
      {f >= E.jam && <div style={{...abs(0, 386, W), textAlign: 'center', ...type(150, C.say, 500), lineHeight: 1.02}}>
        <div style={{color: f >= E.all ? C.dim : C.say}}>One bug.</div>
        <div><Say f={f} at={E.all}>Everyone has it.</Say></div>
      </div>}
    </AbsoluteFill>
  );
};

/** All of them, red. Then one lane is opened, and it is as wide as the frame. */
const ALL = Array.from({length: 25}, (_, i) => i - 12);
const Wide: React.FC<{f: number}> = ({f}) => {
  const z = lerp(1, 0.4, ramp(f, E.wide, E.wide + 13, ease.arrive));
  const open = ramp(f, E.mark - 3, E.mark + 9, ease.snap);
  const w = lerp(LANE * z, W + 40, open);
  const push = (w - LANE * z) / 2;
  const rise = ramp(f, E.lane, E.lane + 7, ease.out);
  const half = (side: number) => (
    <div style={{position: 'absolute', width: W, height: H, transform: `translateX(${side * push}px) scale(${z})`}}>
      <Road f={f} lanes={ALL.filter((l) => (side ? Math.sign(l) === side : l === 0))} dist={(l) => halt(l, 200)} jam={1} top={540 - 540 / z} bottom={540 + 540 / z} see={(k) => (f >= E.wide + k.d / 300 ? 'bad' : 'old')} wait={(k) => (rand(k.i * 3 + k.lane * 7) < 0.4 ? Math.round(f) + k.i : 0)} lines={false} />
    </div>
  );
  return (
    <AbsoluteFill>
      {open < 1 && <>{half(-1)}{half(1)}{rise < 1 && half(0)}</>}
      {f >= E.lane && <div style={{...abs(960 - w / 2, H * (1 - rise), w, H), overflow: 'hidden'}}><Yellow f={f} w={w} /></div>}
    </AbsoluteFill>
  );
};

/** The lane itself, its edges and its broken line. The name is painted on it, so the line stops for the name, and when the road drives on the name goes with it. */
const ran = (f: number) => drive(f, 30, [[E.mark, E.mark + 34, 5]]);
const AWAY = 1160;
const on = (f: number) => AWAY * go(f, E.window, 0.5);
const Yellow: React.FC<{f: number; w: number}> = ({f, w}) => {
  const k = clamp01((w - 96) / 1500);
  const q = w / (W + 40);
  const mid = 540 - on(f);
  const room = 215 * q;
  const line = (x: number, wide: number, long: number, top = 0, bottom = H) => bottom > top && <Paint x={x} dist={ran(f) + on(f)} ink={C.ink} w={wide} long={long} top={top} bottom={bottom} />;
  return (
    <div style={{position: 'absolute', width: w, height: H, background: C.lane}}>
      {line(w / 2, lerp(8, 34, k), 120, 0, mid - room)}{line(w / 2, lerp(8, 34, k), 120, Math.max(0, mid + room), H)}
      {k > 0 && <>{line(70, 16, 120)}{line(w - 70, 16, 120)}</>}
      <div style={{position: 'absolute', left: w / 2, top: mid - 7 * q, transform: `translate(-50%, -50%) scale(${q})`, ...type(270, C.ink, 600), letterSpacing: '-0.055em'}}>Slowlane</div>
    </div>
  );
};

// ---------------------------------------------------------------- the product
const Product: React.FC<{f: number}> = ({f}) => {
  if (f >= E.near - 5) return <Near f={f} />;
  // whole first, then so near that the release is as wide as the frame
  const p = ramp(f, E.lean - 4, E.lean + 10, ease.travel);
  const z = lerp(1, 1.36, p);
  const [x, y] = [lerp(W / 2 - (WW * z) / 2, 26 - 290 * z, p), lerp(H / 2 - (WH * z) / 2, 34 - 40 * z, p) + AWAY - on(f)];
  const spot = (u: number, v: number): P => [x + (290 + u) * z, y + (40 + v) * z];
  const one = spot(236, 200);
  const go = spot(1390 - 96, 52);
  const c = f < E.pick + 4 ? glide(f, E.lean - 6, E.pick - 3, [1240, 1130], one) : glide(f, E.pick + 4, E.start - 2, one, go);
  return (
    <AbsoluteFill style={{background: C.lane}}>
      <div style={{...abs(-20, 0, W + 40, H), overflow: 'hidden'}}><Yellow f={f} w={W + 40} /></div>
      <div style={{position: 'absolute', left: x, top: y, transform: `scale(${z})`, transformOrigin: '0 0'}}><Screen f={f} at={0} hot={f >= E.pick ? 0 : undefined} press={press(f, E.start, 3)} on={f >= E.start + 4} /></div>
      {f >= E.lean - 6 && <Cursor x={c.x} y={c.y} s={1.050 - 0.07 * (press(f, E.pick) + press(f, E.start))} />}
    </AbsoluteFill>
  );
};
const EDGE = 780;
/** The window, from its left edge on. `n` 0..1: from as wide as the frame to its place beside the words. `out` px: how far the road has taken it away. */
const Pane: React.FC<{f: number; n: number; out?: number}> = ({f, n, out = 0}) => {
  const left = EDGE * n + out;
  const s = lerp(1.36, 1.7, n);
  const [ox, oy] = [lerp(26, 56, n), lerp(34, -(114 * 1.7) + 26, n)];
  const c = f < E.rule - 8 ? [ox + 1294 * s, oy + 52 * s] : (({x, y}) => [x - EDGE, y])(glide(f, E.rule - 6, E.auto - 2, [1240, 1140], [EDGE + 56 + 62 * s, oy + 306 * s]));
  return (
    <div style={{...abs(left, 0, W, H), background: C.card}}>
      <div style={{position: 'absolute', left: ox, top: oy, transform: `scale(${s})`, transformOrigin: '0 0'}}><Main f={f} at={ramp(f, E.fill, E.fill + 13, ease.inOut)} hot={0} on rule={ramp(f, E.auto, E.auto + 6, ease.inOut)} /></div>
      <Cursor x={c[0]} y={c[1]} s={lerp(1.05, 1.2, n) - 0.08 * press(f, E.auto)} />
    </div>
  );
};
/** The words on the lane. The first line comes in with the window, and they all leave with the road. */
const Rule: React.FC<{f: number; n?: number}> = ({f, n = 1}) => (
  <div style={{...abs(72 - EDGE * (1 - n), 330), ...type(100, C.ink, 500), lineHeight: 1.08, letterSpacing: '-0.04em'}}>
    <div style={{color: f >= E.rule ? FADED : C.ink}}>Start with 1%.</div>
    <div style={{marginTop: 28}}><Say f={f} at={E.rule}>It rolls back</Say></div>
    <div><Say f={f} at={E.rule + 9}>by itself.</Say></div>
  </div>
);
const Near: React.FC<{f: number}> = ({f}) => {
  const n = go(f, E.near, 0.45);
  return <AbsoluteFill style={{background: C.lane}}><Pane f={f} n={n} /><Rule f={f} n={n} /></AbsoluteFill>;
};

// ---------------------------------------------------------------- one lane is slow
const slowly = (f: number) => drive(f, 2.2, [[E.watch - 6, E.watch + 6, 0.8]]);
const Slow: React.FC<{f: number}> = ({f}) => {
  // the yellow that the words stood on is the lane; then it is the place where we watch one of them
  const a = go(f, E.slow + 1, 0.52);
  const ride = go(f, E.slow - 3, 0.5); // the road drives on: the words go up, and the phones come behind them
  const b = go(f, E.watch, 0.5);
  const AWAY = 1450; // the road on the right and what we watch are one piece, so nothing covers anything on the way
  const said = 1 - clamp01((f - E.watch + 5) / 2);
  const step = (h: number) => h * (1 + 40 / CARH);
  const x = lerp(lerp(EDGE / 2, 960, a), 290, b);
  const w = lerp(lerp(EDGE, LANE, a), 580, b);
  const h = lerp(CARH, 950, b);
  const dist = slowly(f);
  const head = lerp(540 - CARH / 2 - (Math.min(f, E.watch) - E.slow) * 1.5 + 1300 * (1 - ride), 65, b);
  const word: React.CSSProperties = {...type(66, C.say, 500), position: 'absolute', top: 502};
  return (
    <AbsoluteFill>
      {b < 0.995 && [-840, -AWAY].map((to, i) => (
        <div key={i} style={{position: 'absolute', width: W, height: H, transform: `translateX(${to * b}px)`}}>
          <Road f={f} lanes={SIDES.filter((l) => (l > 0) === (i === 1))} dist={(l) => drive(f, speed(l) + 5)} see={() => 'old'} />
          {i ? <div style={{...word, left: 1108, opacity: said}}><Say f={f} at={E.some + 9}>get it first</Say></div> : <div style={{...word, right: W - 812, opacity: said}}><Say f={f} at={E.some + 2}>40,000 people</Say></div>}
        </div>
      ))}
      {b > 0 && <div style={{position: 'absolute', width: W, height: H, transform: `translateX(${AWAY * (1 - b)}px)`}}><Watch f={f} /></div>}
      <div style={{...abs(x - w / 2, 0, w, H), background: C.lane, overflow: 'hidden'}}>
        {[0, 1].map((i) => { const edge = lerp(lerp(-20, 10, a), 26, b); return <Paint key={i} x={i ? w - edge : edge} dist={dist * 3} ink={C.ink} w={lerp(6, 12, b)} long={lerp(64, 120, b)} />; })}
      </div>
      {ride < 0.99 && <div style={{position: 'absolute', transform: `translateY(${-1300 * ride}px)`}}><Rule f={f} /></div>}
      {a < 0.995 && <Pane f={f} n={1} out={1180 * a} />}
      <div style={{...abs(0, 0, W, H), overflow: 'hidden'}}>
        {b < 0.99 && [-1, 1, 2].map((k) => <Phone key={k} stay={STAYS[(k + 9) % 18]} see="new" h={h} style={{left: x - (h * PW) / PH / 2, top: head + k * step(h)}} />)}
        <Phone stay={LEAD} {...one(f)} h={h} style={{left: x - (h * PW) / PH / 2, top: head}} />
      </div>
    </AbsoluteFill>
  );
};
/** What the one person sees. */
const one = (f: number) => {
  if (f < E.fail) return {see: 'new' as const, tap: press(f, E.fail - 6), wait: f > E.fail - 4 ? Math.round(f) : 0};
  if (f < E.back) return {see: 'bad' as const, tap: press(f, E.fail + 14), wait: f > E.fail + 16 ? Math.round(f) : 0};
  const on = ramp(f, E.back + 18, E.back + 30, ease.inOut);
  return {see: 'old' as const, stay: on < 1 ? LEAD : STAYS[9], then: STAYS[9], next: on < 1 ? on : 0};
};

const box = (r = 26): React.CSSProperties => ({background: C.card, borderRadius: r, boxShadow: `inset 0 0 0 1.500px ${C.line}`, overflow: 'hidden'});
const Watch: React.FC<{f: number}> = ({f}) => {
  const T = 132; // frames in the width of the graph
  const from = E.watch - 26;
  const val = (x: number) => { const g = x * T + from; const up = ease.inOut(clamp01((g - E.fail) / 11)); const dn = ease.inOut(clamp01((g - E.back) / 8)); return quiet(300, 0.06, 0.035)(x) + 0.84 * up * (1 - dn) + 0.04 * (up > 0 && dn < 1 ? rand(Math.round(g)) - 0.5 : 0); };
  const now = clamp01((f - from) / T);
  const v = val(now);
  const pct = v > 0.12 ? ((v / 0.93) * 9.400).toFixed(1) : f % 24 < 12 ? '0.02' : '0.03';
  const bad = v > 0.2;
  const back = f >= E.back;
  const every = 5;
  const n = Math.floor(f / every);
  const slide = 1 - ramp(f % every, 0, 4, ease.out);
  const rows = Array.from({length: 9}, (_, k) => { const when = (n - k) * every; return {n: 700 + n - k, ok: !(when >= E.fail - 2 && when < E.back + 3 && (n - k) % 5 !== 0)}; });
  const seen = Math.min(400, Math.round(400 * clamp01((f - E.fail) / (E.back - E.fail))));
  return (
    <AbsoluteFill>
      <div style={{...abs(620, 40, 1260, 500), ...box()}}>
        <div style={{...abs(40, 32), ...type(28, C.soft, 400)}}>Errors</div>
        <div style={{...abs(36, 62), ...type(150, bad ? C.red : C.ink, 600), fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.05em'}}>{pct}%</div>
        <div style={{...abs(560, 32, 660), display: 'flex', justifyContent: 'flex-end', gap: 14}}>
          {[['checkout v48', back ? 'Off' : 'On for 1%'], ['Payments that failed', seen.toString()]].map(([a, b]) => <div key={a} style={{borderRadius: 16, background: C.cell, padding: '14px 20px'}}><div style={type(20, C.soft, 400)}>{a}</div><div style={{...type(34, a[0] === 'P' && seen && !back ? C.red : C.ink, 600), marginTop: 4, fontVariantNumeric: 'tabular-nums'}}>{b}</div></div>)}
        </div>
        {back && <div style={{...abs(1220 - 484, 146, 484, 78), borderRadius: 39, background: C.lane, ...type(32, C.ink, 600), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `scale(${lerp(0.94, 1, ramp(f, E.back, E.back + 7, ease.out))})`}}>
          <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.800} strokeLinecap="round" strokeLinejoin="round"><path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></svg>Rolled back in 1 second</div>}
        <div style={abs(40, 254)}><Graph w={1180} h={206} val={val} now={now} limit={0.16} color={bad ? C.red : C.ink} thick={5} dot area={bad ? 'rgba(238,53,36,.10)' : undefined} /></div>
        <div style={{...abs(40, 254 + 206 * 0.84 - 34, 1180), ...type(21, C.red, 500), textAlign: 'right'}}>Limit 0.5%</div>
      </div>
      <div style={{...abs(620, 560, 650, 480), ...box()}}>
        <div style={{...abs(28, 20), ...type(24, C.soft, 400)}}>The first 40,000</div>
        <div style={{...abs(28, 20, 594), ...type(24, C.soft, 500), textAlign: 'right'}}>Live</div>
        <div style={{...abs(0, 66, 650, 414), overflow: 'hidden', borderTop: `1.500px solid ${C.line}`}}><Feed rows={rows} w={650} row={69} size={25} slide={slide} /></div>
      </div>
      <div style={{...abs(1290, 560, 590, 480), ...box()}}>
        <div style={{...abs(28, 20), ...type(24, C.soft, 400)}}>pay.ts</div>
        <div style={{...abs(28, 20, 534), ...type(24, back ? C.ink : C.soft, 500), textAlign: 'right'}}>{back ? 'Off' : 'v48'}</div>
        <div style={{...abs(0, 66), borderTop: `1.500px solid ${C.line}`, paddingTop: 10, opacity: back ? 0.35 : 1}}><Diff w={590} size={20.500} hit={f >= E.fail + 4 && !back} /></div>
        <div style={{...abs(20, 356, 550, 104), borderRadius: 18, background: back ? C.lane : f >= E.fail + 4 ? '#FDE7E4' : C.cell, padding: '18px 22px', boxSizing: 'border-box'}}>
          <div style={type(25, back ? C.ink : f >= E.fail + 4 ? C.red : C.ink, 600)}>{back ? 'Everyone has v47 again' : f >= E.fail + 4 ? 'This customer has no saved card' : 'No errors in this change'}</div>
          <div style={{...type(21, back ? C.ink : f >= E.fail + 4 ? C.red : C.soft, 400), marginTop: 7}}>{back ? 'Mira has the line that broke' : f >= E.fail + 4 ? 'Line 44, 1 of 10 payments' : 'Watching every payment'}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- what it cost: one dot is 400 people, and there are 10,000 dots
const PITCH = 10.5; // a whole number of pixels at 720p and at 4K, so the grid is even
const DOT = 8.4;
const GAP = (PITCH - DOT) / 2;
const hue = (c: number, r: number) => `#${DOTS.slice((r * 100 + c) * 6, (r * 100 + c) * 6 + 6)}`;
const EDGES = 15;
const X0 = W - EDGES - 100 * PITCH;
const LEFT = 840; // where the picture's half of the frame begins
const LIT = {c: 78, r: 14}; // in the evening sky
const at = (c: number, r: number): P => [X0 + (c + 0.5) * PITCH, EDGES + (r + 0.5) * PITCH];
/** In which order the dots get the new version: out from the first one, with a ragged edge. */
const ORDER = Array.from({length: 10000}, (_, i) => ({c: i % 100, r: Math.floor(i / 100)})).map((d) => ({...d, k: Math.hypot(d.c - LIT.c, d.r - LIT.r) * (0.86 + 0.28 * rand(d.c * 13.1 + d.r * 7.7))})).sort((a, b) => a.k - b.k);
/** The mark, made of dots, in the middle of them. */
const DM = {c: 40, r: 28, w: 20, h: 43};
const inked = (c: number, r: number) => {
  const [u, v] = [((c - DM.c + 0.5) / DM.w) * 88, ((r - DM.r + 0.5) / DM.h) * 190];
  if (u < 0 || u > 88 || v < 0 || v > 190) return false;
  const [du, dv] = [Math.max(17 - u, u - 71, 0), Math.max(17 - v, v - 173, 0)];
  return Math.hypot(du, dv) <= 17 && !(Math.abs(u - 44) < 6 && ((v > 34 && v < 80) || (v > 110 && v < 156)));
};
const PEOPLE = Array.from({length: 400}, (_, i) => ({c: i % 25, r: Math.floor(i / 25), n: ((i % 25) * 7 + Math.floor(i / 25) * 11) % 18}));

const ONE = Math.log(950 / ((DOT / 16) * 0.93)); // so near that the one phone is 950 tall, as it was
const Cost: React.FC<{f: number}> = ({f}) => {
  // the lane with the one phone opens to the right, the phone gets smaller, and the others who had it are round it
  const n = go(f, E.few, 0.42);
  const [L, R] = [LEFT * n, lerp(580, W, n)];
  const far = f < E.far ? lerp(Math.log(400), Math.log(150), clamp01((f - E.few) / (E.far - E.few))) : lerp(Math.log(150), 0, ramp(f, E.far, E.far + 18, ease.travel));
  const s = Math.exp(lerp(ONE, far, n));
  const F = at(LIT.c, LIT.r);
  const q = (Math.exp(far) - 1) / 399;
  const [px, py] = [lerp(290, F[0] + q * (W - 540 - F[0]), n), lerp(540 - (DOT * s) / 32, F[1] + q * (540 - F[1]), n)];
  const put = `translate(${px - F[0] * s} ${py - F[1] * s}) scale(${s})`;
  const S = DOT * s;
  const [cw, ch] = [S / 25, S / 16];
  const ph = Math.min(ch * 0.93, (cw * 0.9 * PH) / PW);
  const pw = (ph * PW) / PH;
  const sq = (c: number, r: number, d: number) => { const [x, y] = at(c, r); return `M${(x - d / 2).toFixed(2)} ${(y - d / 2).toFixed(2)}h${d}v${d}h${-d}z`; };
  const track = [E.s1, E.s5, E.s25, E.s100].reduce((a, w) => a + ramp(f, w - 6, w + 2, ease.inOut), 0);
  const steps = [0, 100, 500, 2500, 10000];
  const count = Math.round(lerp(steps[Math.floor(track)], steps[Math.min(4, Math.floor(track) + 1)], track % 1));
  const full = ramp(f, E.s100 + 1, E.end - 3, ease.inOut);
  const d = lerp(DOT, PITCH + 0.2, full);
  const near = clamp01((S - 60) / 120);
  const people = 0.7 * clamp01(Math.log(S / 60) / Math.log(12)); // every dot is 400 phones, until it is too small to see them
  const fixed = f >= E.again;
  return (
    <AbsoluteFill>
      <div style={{...abs(L, 0, R - L, H), overflow: 'hidden', background: C.road}}>
        {s <= 9 && <div style={{position: 'absolute', left: px - (F[0] - X0) * s - L, top: py - (F[1] - EDGES) * s, width: 100 * PITCH * s, height: 100 * PITCH * s}}>
          <Img src={staticFile('slowlane/photos/dots.png')} style={{position: 'absolute', width: '100%', height: '100%', imageRendering: 'pixelated'}} />
          <div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(to right, ${C.road} 0 ${GAP * s}px, transparent ${GAP * s}px ${(PITCH - GAP) * s}px, ${C.road} ${(PITCH - GAP) * s}px), linear-gradient(to bottom, ${C.road} 0 ${GAP * s}px, transparent ${GAP * s}px ${(PITCH - GAP) * s}px, ${C.road} ${(PITCH - GAP) * s}px)`, backgroundSize: `${PITCH * s}px ${PITCH * s}px`}} />
        </div>}
        <svg width={W} height={H} style={{position: 'absolute', left: -L, top: 0}}>
          <g transform={put}>
            {s > 9 && Array.from({length: 361}, (_, i) => [LIT.c + (i % 19) - 9, LIT.r + Math.floor(i / 19) - 9]).filter(([c, r]) => {
              if (c === LIT.c && r === LIT.r) return false;
              const [x, y] = [px + (at(c, r)[0] - F[0]) * s, py + (at(c, r)[1] - F[1]) * s];
              return x > L - S && x < R + S && y > -S && y < H + S;
            }).map(([c, r]) => <g key={`${c}:${r}`} transform={`translate(${at(c, r)[0] - DOT / 2} ${at(c, r)[1] - DOT / 2})`}>
              {people > 0 && <image href={staticFile('slowlane/photos/sheet.jpg')} width={DOT} height={DOT} />}
              <rect width={DOT} height={DOT} fill={hue(c, r)} opacity={1 - people} />
            </g>)}
            {(near < 1 || count > 1) && [false, true].map((ink) => <path key={String(ink)} d={ORDER.slice(0, Math.max(1, count)).filter(({c, r}) => inked(c, r) === ink).map(({c, r}) => sq(c, r, count > 1 ? d : DOT)).join('')} fill={ink ? C.ink : C.lane} />)}
          </g>
        </svg>
        {near > 0 && <div style={{position: 'absolute', left: px - S / 2 - L, top: py - S / 2, width: S, height: S, opacity: near, background: C.lane}}>
          {PEOPLE.map(({c, r, n: who}, i) => {
            const [x, y] = [c * cw + (cw - pw) / 2, r * ch + (ch - ph) / 2];
            const [X, Y] = [px - S / 2 + x, py - S / 2 + y];
            if (X > R || X < L - pw || Y > H || Y < -ph) return null;
            const me = c === 12 && r === 8;
            const ok = me || f >= E.heal + Math.hypot(c - 12.5, (r - 8) * 1.5) * 0.9;
            return <Phone key={i} stay={STAYS[me ? 9 : who]} see={ok ? 'old' : 'bad'} h={ph} style={{left: x, top: y}} />;
          })}
        </div>}
        {n < 0.9 && [26, R - L - 26].map((x, i) => <Paint key={i} x={x + (i ? 1 : -1) * 60 * n} dist={slowly(f) * 3} ink={C.ink} w={12} long={120} />)}
        {f >= E.far + 14 && f < E.s1 - 6 && <svg width={W} height={H} style={{position: 'absolute', left: -L, top: 0}}><circle cx={px} cy={py} r={34} fill={C.road} /><rect x={px - S / 2} y={py - S / 2} width={S} height={S} fill={C.lane} stroke={C.ink} strokeWidth={2.500} /><path d={`M${LEFT - 20} ${py}H${px - 34}`} stroke={C.road} strokeWidth={14} /><circle cx={px} cy={py} r={34} fill="none" stroke={C.say} strokeWidth={5} /><path d={`M${LEFT} ${py}H${px - 34}`} stroke={C.say} strokeWidth={5} /></svg>}
      </div>
      {n < 0.995 && <div style={{position: 'absolute', width: W, height: H, transform: `translateX(${R - 580}px)`}}><Watch f={f} /></div>}
      <div style={{position: 'absolute', width: W, height: H, transform: `translateX(${-(X0 + 20) * opens(f) - LEFT * (1 - n)}px)`}}>
      <div style={{...abs(72, 100), ...type(88, C.say, 500), lineHeight: 1.1, letterSpacing: '-0.04em'}}>
        <div style={{color: f >= E.not ? C.dim : C.say}}>400 people saw it.</div>
        <div><Say f={f} at={E.not}>Not 4,000,000.</Say></div>
      </div>
      <div style={{...abs(60, 356, 720, 672), ...box(34)}}>
        <div style={{...abs(32, 28), ...type(36, C.ink, 600)}}>{fixed ? 'checkout v49' : 'checkout v48'}</div>
        <div style={{...abs(32, 28, 656), ...type(28, C.ink, 500), display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12}}>{fixed ? (track > 3.900 ? 'Everybody has it' : track > 0.5 ? 'No errors' : 'Fixed') : 'Rolled back'}{fixed && <Tick size={30} bg={C.green} ink="#fff" />}</div>
        {[0, 1, 2, 3].map((i) => <div key={i} style={abs(32, 96 + i * 138)}><Stop i={i} at={fixed ? track : 0} w={656} h={128} big={46} /></div>)}
      </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the name
/** The field of dots opens until it is the whole frame. The mark stands in it all the time, goes aside, and the name is there as a whole word. */
const opens = (f: number) => go(f, E.end, 0.55);
const End: React.FC<{f: number}> = ({f}) => {
  const o = opens(f);
  const p = go(f, E.name, 0.5);
  const size = 190;
  const h = lerp(DM.h * PITCH, 226, o);
  const mw = (h * 88) / 190;
  const word = (592 * size) / 160;
  const cx = lerp(lerp(X0 + (DM.c + DM.w / 2) * PITCH, 960, o), 960 - (46 + word) / 2, p);
  const cy = lerp(EDGES + (DM.r + DM.h / 2) * PITCH, 480, o);
  const [l, t] = [X0 * (1 - o), EDGES * (1 - o)];
  const [r, u] = [(W - X0 - 100 * PITCH) * (1 - o), (H - EDGES - 100 * PITCH) * (1 - o)];
  return (
    <AbsoluteFill style={{background: C.lane, clipPath: o < 0.995 ? `inset(${t}px ${r}px ${u}px ${l}px)` : undefined}}>
      <div style={{position: 'absolute', width: W, height: H, transform: `translateY(${(H + 60) * (1 - go(f, E.end + 5, 0.42))}px)`}}><Road f={f} lanes={SIDES} dist={(lane) => drive(f, speed(lane) * 2, [[E.name, E.line, speed(lane) * 0.7]])} see={() => 'new'} ink={C.ink} /></div>
      <div style={{...type(size, C.ink, 600), position: 'absolute', left: cx + mw / 2 + 46, top: 366, letterSpacing: '-0.045em', opacity: clamp01((f - E.name - 3) / 2)}}>Slowlane</div>
      <Mark h={h} ground={C.ink} dash={C.lane} run={8 * ramp(f, E.name - 2, E.name + 80, ease.out)} style={{position: 'absolute', left: cx - mw / 2, top: cy - h / 2}} />
      <div style={{...abs(0, 678, W), ...type(76, C.ink, 500), textAlign: 'center'}}><Say f={f} at={E.line}>One percent first.</Say></div>
    </AbsoluteFill>
  );
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  if (f < E.road - 2) return <App f={f} />;
  if (f < E.wide) return <><Many f={f} />{f < E.road - 1 && null}</>;
  if (f < E.window - 8) return <Wide f={f} />;
  if (f < E.slow - 8) return <Product f={f} />;
  if (f < E.few - 5) return <Slow f={f} />;
  return <>{opens(f) < 0.995 && <Cost f={f} />}{f >= E.end - 3 && <End f={f} />}</>;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.road}}>
    <Shutter samples={20} open={0.35} when={[[E.road - 1, E.road + 7], [E.mark - 3, E.mark + 4], [E.window - 2, E.window + 3], [E.lean - 1, E.lean + 7], [E.near - 3, E.near + 4], [E.slow - 5, E.slow + 5], [E.watch - 3, E.watch + 5], [E.few - 3, E.few + 4]]}><AbsoluteFill style={{background: C.road}}><Scene /></AbsoluteFill></Shutter>
    <Mix />
  </AbsoluteFill>
);
