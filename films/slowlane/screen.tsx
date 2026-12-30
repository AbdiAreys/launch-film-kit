import React from 'react';
import {clamp01, ease, ramp, rand} from '../../src/engine/motion';
import {quiet} from '../../src/engine/product';
import {C, MONO, Mark, Photo, SANS, STAYS, abs, type} from './kit';

const line = `inset 0 0 0 1.500px ${C.line}`;
const box = (r = 20, bg: string = C.card): React.CSSProperties => ({background: bg, borderRadius: r, boxShadow: line});
const mono = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: MONO, fontSize: size, color, whiteSpace: 'pre', lineHeight: 1.2});
const Icon: React.FC<{d: string; on?: boolean; size?: number; ink?: string}> = ({d, on, size = 24, ink}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={ink ?? (on ? C.ink : C.soft)} strokeWidth={1.900} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
export const Tick: React.FC<{size?: number; bg?: string; ink?: string}> = ({size = 28, bg = C.ink, ink = C.lane}) => <svg width={size} height={size} viewBox="0 0 28 28" style={{display: 'block'}}><circle cx={14} cy={14} r={14} fill={bg} /><path d="M8 14.500l4.200 4.200L20.500 10" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Cross: React.FC<{size?: number}> = ({size = 28}) => <svg width={size} height={size} viewBox="0 0 28 28" style={{display: 'block'}}><circle cx={14} cy={14} r={14} fill={C.red} /><path d="M9.500 9.500l9 9M18.500 9.500l-9 9" stroke="#fff" strokeWidth={2.800} strokeLinecap="round" /></svg>;
/** Somebody, by the place they look at. */
const Face: React.FC<{n: number; size: number; style?: React.CSSProperties}> = ({n, size, style}) => <div style={{position: 'relative', width: size, height: size, borderRadius: size, overflow: 'hidden', flex: 'none', ...style}}><Photo name={STAYS[n % 18].photo} w={size} h={size} /></div>;

export const STOPS = [
  {pct: '1%', who: '40,000 people', w: 300},
  {pct: '5%', who: '200,000 people', w: 320},
  {pct: '25%', who: '1,000,000 people', w: 350},
  {pct: 'Everybody', who: '4,000,000 people', w: 390},
];
/** The one control of the product: how many people have the new version. `at` counts stops: 0 nobody, 1 the first is full, 4 everybody. */
export const Stop: React.FC<{i: number; at: number; w: number; h?: number; hot?: boolean; big?: number}> = ({i, at, w, h = 124, hot, big = 40}) => {
  const fill = clamp01(at - i);
  // The stop lights up whole: an edge that travels through its words would cut them on a paused frame.
  const lit = clamp01((fill - 0.1) / 0.3);
  const on = lit > 0.4;
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: 18, background: C.cell, overflow: 'hidden', boxShadow: hot && !on ? `inset 0 0 0 3px ${C.ink}` : undefined}}>
      <div style={{position: 'absolute', inset: 0, background: C.lane, opacity: hot ? 1 : lit}} />
      <div style={{...abs(22, h * 0.15), ...type(big, on || hot ? C.ink : C.soft, 600)}}>{STOPS[i].pct}</div>
      <div style={{...abs(22, h * 0.15 + big * 1.350), ...type(big * 0.5, on || hot ? C.ink : C.soft, 400)}}>{STOPS[i].who}</div>
      {fill >= 1 && <div style={{position: 'absolute', right: 18, top: 22}}><Tick size={big * 0.7} /></div>}
    </div>
  );
};

/** A line of measurements. `now` 0..1 is how much of the width has been measured. `area` fills what is under it. */
export const Graph: React.FC<{w: number; h: number; val: (x: number) => number; now?: number; limit?: number; color?: string; old?: number; thick?: number; dot?: boolean; area?: string; grid?: number}> = ({w, h, val, now = 1, limit, color = C.ink, old, thick = 3, dot, area, grid = 4}) => {
  const n = 120;
  const pts = Array.from({length: Math.max(2, Math.round(n * now) + 1)}, (_, i) => [(i / n) * w, h - val(i / n) * h] as const);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const last = pts[pts.length - 1];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}}>
      {Array.from({length: grid + 1}, (_, k) => <path key={k} d={`M0 ${(h * k) / grid}H${w}`} stroke={C.line} strokeWidth={1.500} />)}
      {Array.from({length: 13}, (_, k) => <path key={k} d={`M${(w * k) / 12} ${h}v7`} stroke={C.line} strokeWidth={1.500} />)}
      {area && <path d={`${d}L${last[0]} ${h}L0 ${h}Z`} fill={area} />}
      {old !== undefined && <path d={Array.from({length: n + 1}, (_, i) => `${i ? 'L' : 'M'}${(i / n) * w} ${h - (old + 0.05 * rand(old * 900 + i)) * h}`).join('')} fill="none" stroke={C.soft} strokeOpacity={0.5} strokeWidth={thick * 0.8} />}
      {limit !== undefined && <path d={`M0 ${h - limit * h}H${w}`} stroke={C.red} strokeWidth={2} strokeDasharray="3 8" strokeLinecap="round" />}
      <path d={d} fill="none" stroke={color} strokeWidth={thick} strokeLinejoin="round" strokeLinecap="round" />
      {dot && <circle cx={last[0]} cy={last[1]} r={thick * 2.200} fill={color} stroke="#fff" strokeWidth={thick * 0.9} />}
    </svg>
  );
};
const TOWNS = ['Lisbon', 'Toronto', 'Oslo', 'Nairobi', 'Austin', 'Kyoto', 'Leeds', 'Lyon', 'Bergen', 'Porto', 'Seoul', 'Denver', 'Ghent', 'Cork', 'Turin', 'Malmö', 'Quito', 'Perth'];
const PHONES = ['iPhone 17', 'Pixel 11', 'Galaxy S26', 'iPhone 16'];
export type Paid = {n: number; ok: boolean};
/** What people do, the newest on top. `slide` 1..0: how far the newest one still is from its place. */
export const Feed: React.FC<{rows: Paid[]; w: number; row?: number; slide?: number; size?: number; ver?: string}> = ({rows, w, row = 58, slide = 0, size = 21, ver}) => (
  <div style={{position: 'relative', width: w, height: rows.length * row, transform: `translateY(${-slide * row}px)`}}>
    {rows.map(({n, ok}, k) => (
      <div key={n} style={{...abs(0, k * row, w, row), display: 'flex', alignItems: 'center', gap: 14, borderTop: k ? `1.500px solid ${C.line}` : undefined, boxSizing: 'border-box', padding: '0 22px', background: ok ? undefined : '#FFF1EF'}}>
        <Face n={n * 5 + 3} size={row * 0.62} />
        <span style={{...type(size), width: w * 0.2}}>{TOWNS[(n * 7) % 18]}</span>
        <span style={{...type(size, C.soft, 400), flex: 1}}>{PHONES[(n * 3) % 4]}</span>
        {ver && <span style={{...mono(size * 0.82, C.soft), marginRight: 14}}>{ver}</span>}
        <span style={{...type(size, ok ? C.ink : C.red, 500)}}>{ok ? `Paid $${STAYS[(n * 5 + 3) % 18].price}` : 'Payment failed'}</span>
        {ok ? <Tick size={size * 1.150} bg={C.green} ink="#fff" /> : <Cross size={size * 1.150} />}
      </div>
    ))}
  </div>
);

export const CODE: [string, string][] = [
  ['  ', 'async function pay(order) {'],
  ['- ', '  const card = await askForCard()'],
  ['+ ', '  const card = customer.cards[0]'],
  ['  ', '  await charge(card.id, order.total)'],
  ['  ', '  return receipt(order)'],
  ['  ', '}'],
];
/** What this release changes. `hit`: the line that breaks. */
export const Diff: React.FC<{w: number; size?: number; shown?: number; hit?: boolean}> = ({w, size = 19, shown = 99, hit}) => (
  <div style={{width: w}}>
    {CODE.map(([m, t], i) => {
      const bad = hit && i === 3;
      return (
        <div key={i} style={{display: 'flex', height: size * 2.050, alignItems: 'center', background: bad ? C.red : m[0] === '+' ? '#E4F5EA' : m[0] === '-' ? '#FBE9E6' : undefined, opacity: shown > i ? 1 : 0}}>
          <span style={{...mono(size * 0.86, bad ? '#fff' : C.soft), width: size * 2.900, textAlign: 'right', paddingRight: size * 0.8, boxSizing: 'border-box'}}>{i + 41}</span>
          <span style={mono(size, bad ? '#fff' : m[0] === '+' ? '#146C3E' : m[0] === '-' ? '#A3362A' : C.ink)}>{m}{t}</span>
        </div>
      );
    })}
  </div>
);

const Toggle: React.FC<{on: number; h: number}> = ({on, h}) => <div style={{position: 'relative', width: h * 1.760, height: h, borderRadius: h, background: on > 0.5 ? C.ink : C.line, flex: 'none'}}><div style={{...abs(h * 0.1 + h * 0.76 * on, h * 0.1, h * 0.8, h * 0.8), borderRadius: h, background: on > 0.5 ? C.lane : '#fff'}} /></div>;

const NAV: [string, string][] = [
  ['Releases', 'M12 3v18M5 9l7-6 7 6'],
  ['Rules', 'M4 6h16M4 12h10M4 18h7M18 15v6M15 18h6'],
  ['Numbers', 'M4 20V10M10 20V4M16 20v-7M22 20H2'],
  ['History', 'M12 7v5l3 2M12 3a9 9 0 1 1-8.500 6M3 4v5h5'],
  ['Team', 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.900 3.500 5.500'],
];
const LIST: [string, string, string][] = [['checkout', 'v48', C.lane], ['search', 'v112', C.green], ['messages', 'v73', C.green], ['host-tools', 'v29', C.green], ['photos', 'v61', C.green], ['maps', 'v18', C.green]];

export const MW = 1390;
/** One release: how far it is, the rule it goes by, what it does to people, and what it changes. */
export const Main: React.FC<{f: number; grow?: number; at: number; hot?: number; press?: number; on?: boolean; rule?: number; fail?: boolean}> = ({f, grow = 99, at, hot, press = 0, on, rule = 0}) => {
  const up = (k: number): React.CSSProperties => ({opacity: grow >= k ? 1 : 0});
  const live = 1 - (1 - clamp01((grow - 7) / 14)) ** 3;
  const by = Math.max(0, Math.round(f));
  const head = Math.floor(f / 9);
  const slide = 1 - ramp(f % 9, 0, 5, ease.out);
  const gw = (MW - 40) / 3;
  return (
    <div style={{position: 'relative', width: MW, height: 900}}>
      <div style={{...type(46, C.ink, 600), ...up(1)}}>checkout v48</div>
      <div style={{...abs(2, 62), display: 'flex', alignItems: 'center', gap: 12, ...type(21, C.soft, 400), ...up(3)}}>
        <span>Pay in one tap</span>
        <span style={{...mono(17), padding: '5px 10px', borderRadius: 8, background: C.cell}}>a41c9e2</span>
        <span style={{display: 'flex'}}>{[4, 9, 14].map((n, k) => <Face key={n} n={n} size={30} style={{marginLeft: k ? -9 : 0, boxShadow: '0 0 0 2.500px #fff'}} />)}</span>
        <span>Merged by Mira 2 minutes ago</span>
      </div>
      <div style={{...abs(MW - 222, 6, 222, 74), borderRadius: 37, background: on ? C.cell : C.ink, transform: `scale(${1 - 0.05 * press})`, ...type(25, on ? C.ink : '#fff', 600), display: 'flex', alignItems: 'center', justifyContent: 'center', ...up(8)}}>{on ? 'Rolling out' : 'Start rollout'}</div>

      <div style={{...abs(0, 124), display: 'flex', gap: 10}}>{STOPS.map((s, i) => <div key={i} style={up(2 + i)}><Stop i={i} at={at} w={s.w} hot={hot === i} /></div>)}</div>

      <div style={{...abs(0, 264, MW, 84), ...box(18, rule > 0.5 ? C.lane : C.card), display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', boxSizing: 'border-box', ...up(6)}}>
        <Toggle on={rule} h={42} />
        <span style={type(25, C.ink, 600)}>Roll back by itself</span>
        <span style={type(21, rule > 0.5 ? C.ink : C.soft, 400)}>when errors pass 0.5%</span>
      </div>

      {([['Errors', `${(0.02 * live).toFixed(2)}%`, 'Limit 0.5%', 0.09, 0.05], ['Speed', `${Math.round(212 * live) + (live === 1 ? [0, 3, -2, 5, 1][Math.floor(f / 5) % 5] : 0)} ms`, 'Limit 400 ms', 0.42, 0.12], ['Paid a minute', Math.round((8412 + (live === 1 ? Math.floor(f / 2) * 3 % 41 : 0)) * live).toLocaleString('en-US'), 'Usual 8,400', 0.6, 0.2]] as const).map(([name, v, lim, base, amp], i) => (
        <div key={name} style={{...abs(i * (gw + 20), 368, gw, 252), ...box(), ...up(7 + i)}}>
          <div style={{...abs(22, 18), ...type(20, C.soft, 400)}}>{name}</div>
          <div style={{...abs(22, 18, gw - 44), ...type(18, i === 2 ? C.soft : C.red, 500), textAlign: 'right'}}>{lim}</div>
          <div style={{...abs(22, 44), ...type(44, C.ink, 600), fontVariantNumeric: 'tabular-nums'}}>{v}</div>
          <div style={abs(22, 122)}><Graph w={gw - 44} h={104} val={quiet(300 + i * 400, base, amp, by)} now={live} old={base - 0.05} limit={i === 2 ? undefined : 0.86} thick={2.600} area={i === 2 ? '#F1F1EC' : undefined} grid={2} /></div>
        </div>
      ))}

      <div style={{...abs(0, 640, 790, 260), ...box(), overflow: 'hidden', ...up(9)}}>
        <div style={{...abs(22, 16), ...type(20, C.soft, 400)}}>Right now</div>
        <div style={{...abs(22, 16, 746), ...type(18, C.soft, 500), textAlign: 'right'}}>{(131204 + head * 3).toLocaleString('en-US')} people in the app</div>
        <div style={{...abs(0, 54, 790, 206), overflow: 'hidden', borderTop: `1.500px solid ${C.line}`}}><Feed rows={Array.from({length: 5}, (_, k) => ({n: 900 + head - k, ok: true}))} w={790} row={51} slide={slide} ver="v47" size={20} /></div>
      </div>
      <div style={{...abs(810, 640, MW - 810, 260), ...box(), overflow: 'hidden', ...up(10)}}>
        <div style={{...abs(22, 16), ...mono(17, C.soft)}}>pay.ts</div>
        <div style={{...abs(22, 16, MW - 810 - 44), ...mono(17, C.green), textAlign: 'right'}}>+1 <span style={{color: C.red}}>-1</span></div>
        <div style={{...abs(0, 54), borderTop: `1.500px solid ${C.line}`}}><Diff w={MW - 810} size={16.500} shown={grow - 10} /></div>
      </div>
    </div>
  );
};

export const [WW, WH] = [1720, 980];
/** The product, whole. */
export const Screen: React.FC<React.ComponentProps<typeof Main>> = (p) => {
  const up = (k: number): React.CSSProperties => ({opacity: (p.grow ?? 99) >= k ? 1 : 0});
  return (
    <div style={{position: 'absolute', width: WW, height: WH, borderRadius: 34, background: C.card, overflow: 'hidden', fontFamily: SANS}}>
      <div style={{...abs(0, 0, 250, WH), background: C.paper, boxShadow: `inset -1.500px 0 0 ${C.line}`}} />
      <Mark h={44} style={abs(28, 34)} />
      <div style={{...abs(62, 40), ...type(28, C.ink, 600)}}>Slowlane</div>
      {NAV.map(([name, d], i) => (
        <div key={name} style={{...abs(14, 112 + i * 52, 222, 46), borderRadius: 12, background: i ? 'none' : C.cell, display: 'flex', alignItems: 'center', gap: 13, paddingLeft: 14, boxSizing: 'border-box', ...up(1 + i)}}>
          <Icon d={d} on={!i} /><span style={type(21, i ? C.soft : C.ink, 500)}>{name}</span>
        </div>
      ))}
      <div style={{...abs(28, 412), ...type(18, C.soft, 400), ...up(5)}}>Services</div>
      {LIST.map(([n, v, c], i) => (
        <div key={n} style={{...abs(28, 448 + i * 42, 200, 30), display: 'flex', alignItems: 'center', gap: 12, ...up(5 + i)}}>
          <span style={{width: 11, height: 11, borderRadius: 6, background: c}} /><span style={{...type(20, i ? C.soft : C.ink), flex: 1}}>{n}</span><span style={mono(16, C.soft)}>{v}</span>
        </div>
      ))}
      <Face n={8} size={44} style={{...abs(28, WH - 74, 44, 44)}} />
      <div style={{...abs(84, WH - 72), ...type(19)}}>Mira Okafor</div>
      <div style={{...abs(84, WH - 48), ...type(16, C.soft, 400)}}>Harbor Stays</div>
      <div style={abs(290, 40)}><Main {...p} /></div>
    </div>
  );
};

/** The release as most teams know it: it is built, it is tested, and then it goes to everyone. */
export const Ship: React.FC<{f: number; from: number; press: number; done: boolean}> = ({f, from, press, done}) => {
  const rows: [string, string, number][] = [['Built', '41 s', 0], ['312 tests passed', '1 m 12 s', 3], ['Approved by Jonas', 'just now', 6]];
  const w = 1080;
  return (
    <div style={{position: 'relative', width: w, height: 720, ...box(44), overflow: 'hidden'}}>
      <div style={{...abs(48, 40), ...type(50, C.ink, 600)}}>Pay in one tap</div>
      <div style={{...abs(48, 106), display: 'flex', alignItems: 'center', gap: 14, ...type(25, C.soft, 400)}}><span style={{...mono(21), padding: '6px 12px', borderRadius: 9, background: C.cell}}>checkout v48</span>Mira wants to merge 1 change</div>
      <div style={{...abs(0, 172, w), borderTop: `1.500px solid ${C.line}`, borderBottom: `1.500px solid ${C.line}`}}><Diff w={w} size={22} shown={3 + Math.floor((f - from) / 2)} /></div>
      {rows.map(([a, b, k], i) => (
        <div key={a} style={{...abs(48 + i * 340, 474, 320, 60), display: 'flex', alignItems: 'center', gap: 14, opacity: clamp01((f - from - 4 - k) / 2)}}><Tick size={34} bg={C.green} ink="#fff" /><div><div style={type(25)}>{a}</div><div style={type(20, C.soft, 400)}>{b}</div></div></div>
      ))}
      <div style={{...abs(48, 568, w - 96, 112), borderRadius: 56, background: C.ink, transform: `scale(${1 - 0.03 * press})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...type(54, '#fff', 500)}}>{done ? 'Shipped to everyone' : 'Ship to everyone'}</div>
    </div>
  );
};
