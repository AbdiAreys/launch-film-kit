import React from 'react';
import {Icon, Paint, Pointer, tap, Txt, useSkin, wide} from '../../../src/engine/app/core';
import {cl, figure, go, keyed, land, part, settling, tint, travel} from '../../../src/engine/app/skin';
import {Found, usePictures} from '../../../src/engine/picture';
import {BIRDS, CALLS, drawSong, Latin, Mark, NAME, PLACE, pitch, Shot, SONG, type BirdId, type Call} from '../product';
import {SONG_NIGHT} from '../theme';
import {T} from '../timing';
import {SPAN} from './Wood';

const PLOT = {x: 108, y: 122, w: 1372, h: 760};
const S = T.hear.from;
/** The calls that get a name here, in the order they are heard, with the side their name stands on. */
const NAMED: readonly {id: BirdId; at: number; up: boolean; lift?: number}[] = [
  {id: 'thrush', at: 0, up: true},
  {id: 'cardinal', at: 1, up: false},
  {id: 'wren', at: 2, up: true},
  {id: 'robin', at: 3, up: false, lift: 40},
  {id: 'barredowl', at: 4, up: true},
];
const callOf = (id: BirdId) => CALLS.find((c) => c.name === id && c.from >= S && c.from < T.hear.to)!;
const OWL = callOf('barredowl');
/** What the camera sees of the sound: frames a to b, and between which heights. It goes from the plot into the owl's box. */
export const owlView = {a: OWL.from - 3, b: OWL.to + 3, low: OWL.low - 0.09, high: OWL.high + 0.075};

const clock = (f: number) => {
  const m = Math.round(keyed(f, [[0, 22 * 60 + 41], [40, 23 * 60 + 52], [150, 28 * 60 + 14]]));
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** The night as the product hears it: the sound goes by, every call is boxed and named, and the names collect in a list. */
export const Hear: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const pics = usePictures([SONG]);
  if (!pics) return null;
  const e = T.hear.events;
  const abs = S + f;
  const settle = land(f, 0, 16, 4);
  const box = {x: PLOT.x * settle, y: PLOT.y * settle, w: 1920 + (PLOT.w - 1920) * settle, h: 1080 + (PLOT.h - 1080) * settle};
  // after the press the night waits
  const heard = abs < S + e.press - 2 ? abs : S + e.press - 2 + 2 * land(abs, S + e.press - 2, S + e.press + 6, 2);
  const span = SPAN;
  const X = (t: number) => box.x + box.w - ((heard - t) * box.w) / span;
  const Y = (p: number) => box.y + box.h * (1 - p);
  // the way in: the box becomes the frame
  const d = part(f, e.press + 1, T.hear.to - S);
  const dive = d < 1 ? d ** 2.6 : 1;
  const B = {x: X(owlView.a), y: Y(owlView.high), w: X(owlView.b) - X(owlView.a), h: Y(owlView.low) - Y(owlView.high)};
  const log = (a: number, b: number) => a * (b / a) ** dive;
  const [sx, sy] = [log(1, 1920 / B.w), log(1, 1080 / B.h)];
  const off = (o: number, last: number, s: number) => (-o * last * (s - 1)) / (last - 1);
  const flat = {transform: `matrix(${sx},0,0,${sy},${off(B.x, 1920 / B.w, sx)},${off(B.y, 1080 / B.h, sy)})`, transformOrigin: '0 0'};
  const ui = settle * (1 - go(d, 0, 0.55, 1.5));
  const rows = NAMED.filter((n) => f >= e.name[n.at] + 5).reverse();
  const count = Math.round(keyed(f, [[0, 12], [36, 41], [92, 118], [150, 214]]));
  const p = travel(f, [[e.point, 1560, 1000], [e.press - 6, X(OWL.from + 26), Y(0.24)]]);
  const press = tap(f, e.press);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, ...flat}}>
        <Paint draw={(g) => drawSong(g, pics[0], SONG_NIGHT, heard - span, heard, box.x, box.y, box.w, box.h)} />
        <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0, opacity: ui}}>
          {[0.5, 1, 2, 4, 8].map((v) => <line key={v} x1={box.x} x2={box.x + box.w} y1={Y(pitch(v * 1000))} y2={Y(pitch(v * 1000))} stroke={tint(k.ink, 0.09)} strokeWidth="1" />)}
          {Array.from({length: 13}, (_, i) => {
            const t = Math.floor((heard - span) / 15 + i) * 15;
            const x = X(t);
            return x < box.x || x > box.x + box.w ? null : <line key={i} x1={x} x2={x} y1={box.y + box.h} y2={box.y + box.h + (t % 60 ? 6 : 13)} stroke={tint(k.ink, 0.4)} strokeWidth="1.4" />;
          })}
        </svg>
        {NAMED.map((n) => <Tag key={n.id} f={f} at={e.name[n.at]} call={callOf(n.id)} id={n.id} X={X} Y={Y} left={box.x} up={n.up} lift={n.lift} heard={heard} o={1 - go(d, 0.1, 0.6)} hot={n.id === 'barredowl' ? land(f, e.point + 24, e.press - 4) : 0} />)}
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: ui}}>
        <Frame f={f} count={count} />
        {[0.5, 1, 2, 4, 8].map((v) => <Txt key={v} x={92} y={Y(pitch(v * 1000)) + 6} s={17} kind="detail" a="r" c={k.dim}>{v === 0.5 ? '500' : `${v}k`}</Txt>)}
        <div style={{position: 'absolute', left: box.x + box.w - 1, top: box.y - 10, width: 2, height: box.h + 20, background: k.accent}} />
        <Txt x={box.x + box.w} y={box.y - 20} s={17} kind="detail" a="r" c={k.accent}>{`now  ${clock(f)}`}</Txt>
        <List f={f} rows={rows.map((n) => ({id: n.id, at: e.name[n.at] + 5}))} />
        <Night f={f} />
      </div>
      <Pointer x={p[0]} y={p[1]} down={press} o={part(f, e.point, e.point + 5) * (1 - part(f, e.press + 5, e.press + 10))} s={42} />
    </>
  );
};

const Frame: React.FC<{f: number; count: number}> = ({f, count}) => {
  const k = useSkin();
  const up = (1 - land(f, 2, 14)) * -30;
  return (
    <div style={{position: 'absolute', left: 0, top: up, width: 1920, height: 90}}>
      <Mark x={36} y={28} s={38} c={k.accent} />
      <Txt x={108} y={57} s={27}>{NAME}</Txt>
      <Icon n="chevron-right" s={20} c={k.dim} x={108 + wide(NAME, 27, k.voice) + 14} y={38} />
      <Txt x={108 + wide(NAME, 27, k.voice) + 46} y={57} s={27} c={k.soft}>{PLACE}</Txt>
      <Icon n="radio" s={24} c={k.dim} x={640} y={36} />
      <Txt x={676} y={56} s={21} c={k.soft}>Recorder 3, by the pond</Txt>
      <Icon n="thermometer" s={23} c={k.dim} x={952} y={36} />
      <Txt x={984} y={56} s={20} kind="detail" c={k.soft}>{`${(14.2 - f * 0.026).toFixed(1)}°`}</Txt>
      <Icon n="wind" s={23} c={k.dim} x={1088} y={36} />
      <Txt x={1122} y={56} s={20} kind="detail" c={k.soft}>3 km/h</Txt>
      <Icon n="battery" s={26} c={k.dim} x={1240} y={35} />
      <Txt x={1276} y={56} s={20} kind="detail" c={k.soft}>{`${Math.round(96 - f * 0.05)}%`}</Txt>
      <Txt x={1884} y={57} s={27} a="r" style={{fontVariantNumeric: 'tabular-nums'}}>{`${count} calls`}</Txt>
      <Txt x={1540} y={57} s={27}>Heard tonight</Txt>
    </div>
  );
};

const Tag: React.FC<{f: number; at: number; call: Call; id: BirdId; X: (t: number) => number; Y: (p: number) => number; left: number; up: boolean; lift?: number; heard: number; o: number; hot: number}> = ({f, at, call, id, X, Y, left, up, lift = 0, heard, o, hot}) => {
  const k = useSkin();
  if (heard < call.from) return null;
  const b = BIRDS[id];
  const pad = 9;
  const x = Math.max(left, X(call.from) - pad);
  const w = X(Math.min(call.to, heard)) + pad - x;
  if (w < 14) return null;
  const [y, h] = [Y(call.high) - pad, Y(call.low) - Y(call.high) + pad * 2];
  const known = f >= at;
  const sure = Math.round(b.sure * land(f, at - 8, at + 12));
  const c = k.accent;
  const ty = up ? y - 15 : y + h + 31 + lift;
  const name = known ? settling(b.name, f, at, 9, call.at) : settling('listening', f, at - 14, 5, 3);
  const size = 23;
  return (
    <div style={{opacity: o}}>
      <Found x={x} y={y} w={w} h={h} p={part(f + S - call.from, 0, 6)} c={c} arm={15} thick={2.2} fill={0.05 + 0.13 * hot} />
      <Txt x={x} y={ty} s={size} c={known ? k.ink : c}>{name}</Txt>
      {known && <Txt x={x + wide(b.name, size, k.voice) + 14} y={ty} s={19} kind="detail" c={c}>{`${sure}%`}</Txt>}
    </div>
  );
};

const HEARD: Partial<Record<BirdId, string>> = {barredowl: '04:06', robin: '02:58', wren: '01:47', cardinal: '00:31', thrush: '23:52', screech: '22:40', whip: '22:38', nighthawk: '22:21', veery: '22:17'};
const List: React.FC<{f: number; rows: readonly {id: BirdId; at: number}[]}> = ({f, rows}) => {
  const k = useSkin();
  const H = 118;
  // what was already there when we came in
  const all = [...rows, {id: 'screech' as BirdId, at: -20}, {id: 'whip' as BirdId, at: -30}, {id: 'nighthawk' as BirdId, at: -40}, {id: 'veery' as BirdId, at: -50}, {id: 'phoebe' as BirdId, at: -50}];
  const push = rows.length ? 1 - land(f, rows[0].at, rows[0].at + 10, 3) : 0;
  return (
    <div style={{position: 'absolute', left: 1524 + 40 * (1 - land(f, 4, 18)), top: 122, width: 372, height: 880, overflow: 'hidden', maskImage: 'linear-gradient(#000 80%, transparent)'}}>
      {all.slice(0, 9).map((r, i) => {
        const b = BIRDS[r.id];
        const fresh = 1 - part(f, r.at + 6, r.at + 26);
        return (
          <div key={r.id} style={{position: 'absolute', left: 0, top: (i - push) * H, width: 372, height: H, opacity: i === 0 && rows.length ? land(f, r.at, r.at + 8) : 1}}>
            {rows.length > 0 && i === 0 && fresh > 0 && <div style={{position: 'absolute', left: 0, top: 4, width: 372, height: H - 10, borderRadius: 14, background: tint(k.accent, 0.16 * fresh)}} />}
            <div style={{position: 'absolute', left: 14, top: 14}}><Shot id={r.id} w={80} h={80} r={12} /></div>
            <Txt x={112} y={46} s={23} room={250}>{b.name}</Txt>
            <Latin x={112} y={72} s={19} c={k.soft}>{b.latin}</Latin>
            <Txt x={112} y={98} s={16} kind="detail" c={k.dim}>{`${HEARD[r.id] ?? '22:02'}   ${figure(Math.max(1, Math.round(b.times * cl(0.25 + (f - r.at) / 220))))} calls`}</Txt>
            <div style={{position: 'absolute', left: 14, right: 14, top: H - 3, height: 1.3, background: k.line}} />
          </div>
        );
      })}
    </div>
  );
};

/** The whole night at the foot of the screen, and how far in it we are. */
const Night: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const [x, y, w, h] = [PLOT.x, 940, PLOT.w, 62];
  const p = keyed(f, [[0, 0.11], [40, 0.24], [150, 0.77]]);
  return (
    <div style={{position: 'absolute', left: 0, top: (1 - land(f, 6, 18)) * 40, width: 1920, height: 1080}}>
      <Paint
        draw={(g) => {
          for (let i = 0; i < 228; i++) {
            const u = i / 228;
            const n = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
            const busy = 0.18 + 0.5 * Math.exp(-(((u - 0.2) / 0.09) ** 2)) + 0.32 * Math.exp(-(((u - 0.52) / 0.1) ** 2)) + 0.95 * Math.exp(-(((u - 0.97) / 0.12) ** 2));
            const v = h * busy * (0.35 + 0.65 * n);
            g.fillStyle = u <= p ? '#93c4b5' : tint(k.ink, 0.16);
            g.fillRect(x + u * w, y + h / 2 - v / 2, 3.4, v);
          }
        }}
      />
      <div style={{position: 'absolute', left: x + p * w, top: y - 6, width: 2.4, height: h + 12, background: k.accent}} />
      {['22:00', '00:00', '02:00', '04:00', '06:00'].map((t, i) => <Txt key={t} x={x + (w * i) / 4} y={y + h + 36} s={16} kind="detail" c={k.dim} a={i === 0 ? 'l' : i === 4 ? 'r' : 'c'}>{t}</Txt>)}
    </div>
  );
};
