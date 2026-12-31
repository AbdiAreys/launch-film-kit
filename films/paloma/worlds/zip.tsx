import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../../src/engine/flow';
import {pathOf} from '../../../src/engine/letters';
import {Ask, C, CODE, H, Page, TONE, W, Weave, X, Y, centred, code, css, mix, over} from '../kit';
import {mark, path, put, SEVEN, type P} from '../shape';
import {E} from '../timing';
import {areaOf, Written} from './clash';

// Bars 5 and 6. What the two of them wrote is the two sides of a zip, and the strip you typed on is its pull.

export const PITCH = 74, TEETH = Math.ceil(W / PITCH) + 2;
/** The word that is cut along the seam. */
const BOTH = centred('both', 900, 952, 796);
export const slider = (f: number) => flow(f, [[0, 250], [E.pull, 498, 0.36], [E.pull2, 2700, 0.26]]);
/** How far each side has come away from the seam, `d` pixels in front of the slider. */
const gape = (d: number, wide: number) => (d <= 0 ? 0 : wide * (1 - Math.exp(-((d / 520) ** 1.5))));
/** How deep the word has gone back behind the seam. */
export const sunken = (f: number) => 1 - go(f, E.zip + 6, 0.32) + go(f, E.dusk - 2, 0.38);
/** What holds the teeth: a cord, a groove and two rows of stitches along an edge. */
export const Hem: React.FC<{up: boolean; rim: (off: number) => string; k?: number}> = ({up, rim, k = 1}) => {
  const T = up ? TONE.you : TONE.them;
  return (
    <g fill="none">
      <path d={`M${rim(74)}`} stroke={T[0]} strokeWidth={6 * k} strokeDasharray="30 18" /><path d={`M${rim(92)}`} stroke={T[0]} strokeWidth={6 * k} strokeDasharray="30 18" strokeDashoffset={24} />
      <path d={`M${rim(30)}`} stroke={C.ink} strokeOpacity={0.2} strokeWidth={30 * k} />
      <path d={`M${rim(17)}`} stroke={T[1]} strokeWidth={22 * k} /><path d={`M${rim(12)}`} stroke={T[0]} strokeWidth={7 * k} />
    </g>
  );
};
/** Where tooth `i` of a side stands on the closed seam. */
export const toothX = (i: number, up: boolean) => (i - 0.75 + (up ? 0 : 0.5)) * PITCH;
export const tooth = (x: number, y: number, up: boolean, turn = 0, k = 1) => put(mark(0, 0, 33 * k, 19 * k, 40), x, y + (up ? 1 : -1) * 11, 1, (up ? -90 : 90) + turn);

/** The two halves of the word. `sunk` 1 is all the way behind the seam. */
export const Halves: React.FC<{up: boolean; sunk: number; seam?: number; bend?: (p: P) => P; inks?: [string, string]; split?: number}> = ({up, sunk, seam = Y, bend = (p) => p, inks = [C.done, C.done], split = 0}) => {
  const s = up ? -1 : 1, id = `half-${up}`;
  const d = BOTH.map((l) => pathOf(l.pts, ([x, y]) => bend([x, (up ? Math.min(y, Y - 26) : Math.max(y, Y + 26)) - s * 400 * sunk + seam - Y])));
  // embroidered: thick white thread, laid across each letter, so it lies higher than the cloth and shines another way
  return <g filter={over('low')}><pattern id={`${id}-thread`} width={13} height={60} patternUnits="userSpaceOnUse" patternTransform="rotate(58)"><rect width={13} height={60} fill="none" /><rect width={4} height={60} fill={C.ink} opacity={0.17} /><rect x={4} width={3} height={60} fill="#fff" opacity={0.3} /></pattern>{[0, 1].map((k) => (split >= W && k ? null : <g key={k} clipPath={`url(#${id}-${k})`}><clipPath id={`${id}-${k}`}><rect x={k ? split : -100} y={-500} width={k ? W + 500 : (split || W) + 100} height={H + 1000} /></clipPath>{d.map((p, i) => <path key={i} d={p} fillRule="evenodd" fill={inks[k]} />)}{d.map((p, i) => <path key={`t${i}`} d={p} fillRule="evenodd" fill={`url(#${id}-thread)`} />)}</g>))}</g>;
};

const Half: React.FC<{f: number; up: boolean}> = ({f, up}) => {
  const s = up ? -1 : 1, x0 = slider(f);
  const wide = flow(f, [[0, 0], [E.zip + 3, 285, 0.34]]);
  const edge = (x: number) => Y + s * gape(x - x0, wide);
  const xs = Array.from({length: 73}, (_, i) => -60 + (i * (W + 120)) / 72);
  const rim = (off: number) => xs.map((x) => `${x.toFixed(1)} ${(edge(x) + s * off).toFixed(1)}`).join('L');
  const far = up ? -90 : H + 90;
  const id = up ? 'up' : 'low';
  return (
    <Page>
      <clipPath id={`tape-${id}`}><path d={`M-60 ${far}L${rim(0)}L${W + 60} ${far}Z`} /></clipPath>
      <clipPath id={`grown-${id}`}><path d={path(areaOf(f, up ? 'you' : 'them'))} /></clipPath>
      <g filter={over('high')}><g clipPath={f < E.zip + 12 ? `url(#grown-${id})` : undefined}><path d={`M-60 ${far}L${rim(0)}L${W + 60} ${far}Z`} fill={up ? C.you : C.them} /></g></g>
      <g clipPath={f < E.zip + 12 ? `url(#grown-${id})` : undefined}>
      <g clipPath={`url(#tape-${id})`}>
        <Weave id={`weave-${id}`} d={`M-60 ${far}L${rim(0)}L${W + 60} ${far}Z`} run={up ? 1 : -1} dark={0.13 * go(f, E.zip + 3, 0.36)} />
        <Halves up={up} sunk={sunken(f)} bend={([x, y]) => [x, y + s * gape(x - x0, wide)]} inks={[C.done, up ? '#7A2100' : '#003F8C']} split={x0 + 72} />
      </g>
      <Hem up={up} rim={rim} k={go(f, E.zip + 3, 0.36)} />
      </g>
    </Page>
  );
};

/** A tooth: a block on the tape, and its point is the mark. The fold runs down the middle of it. `block` 0 leaves the mark alone. */
export const Tooth: React.FC<{x: number; y: number; up: boolean; turn?: number; k?: number; block?: number}> = ({x, y, up, turn = 0, k = 1, block = 1}) => {
  const T = up ? TONE.you : TONE.them, pale = up ? '#FFB083' : '#9BDCFF';
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k} ${up ? k : -k})`}>
      {block > 0.02 && <><path d={`M-24 ${-38 * block}H0V30L-24 8Z`} fill={T[0]} /><path d={`M0 ${-38 * block}H24V8L0 30Z`} fill={T[1]} /><path d={`M-24 ${-38 * block}H24V${-38 * block + 8}H-24Z`} fill={pale} opacity={block} /></>}
      <path d="M-24 -10V8L0 30V12Z" fill={pale} /><path d="M24 -10V8L0 30V12Z" fill={T[0]} />
    </g>
  );
};

const Teeth: React.FC<{f: number}> = ({f}) => {
  const x0 = slider(f), wide = flow(f, [[0, 0], [E.zip + 3, 285, 0.34]]);
  return (
    <Page>
      {[false, true].map((up) => (
        <g key={String(up)} filter={over('low')}>
          {Array.from({length: TEETH}, (_, i) => {
            const s = up ? -1 : 1, x = toothX(i, up), k = go(f, E.zip - 1, 0.42, Math.abs(x - 330) / 170);
            if (k < 0.01) return null;
            const edge = (v: number) => Y + s * gape(v - x0, wide);
            const turn = (Math.atan2(edge(x + 4) - edge(x - 4), 8) * 180) / Math.PI;
            return <Tooth key={i} x={x} y={edge(x)} up={up} turn={turn} k={k} />;
          })}
        </g>
      ))}
    </Page>
  );
};

/** What is inside while it is open: the other conflicts, strip behind strip, yours and Jonah's, and the deeper the darker. Nearly all of them wait for the same two people. */
const WAITING: readonly (readonly [string, 0 | 1, number, number, number])[] = [
  // what it says, whose it is, how deep it lies (0 is near), x, y from the seam
  ['retries: 5', 0, 2, 150, -196], ['retries: 3', 1, 2, 640, 188], ['import { round } from "./money"', 0, 2, 1010, -212], ['import { floor } from "./money"', 1, 2, 1120, 216],
  ['<<<<<<< you', 0, 1, 330, -128], ['>>>>>>> jonah', 1, 1, 300, 122], ['if (cart.empty) return null', 1, 1, 820, -118], ['if (!cart.items.length) return', 0, 1, 700, 134], ['0041_add_refunds.sql', 0, 1, 1480, 118],
  ['label: "Pay now"', 0, 0, 560, -52], ['label: "Buy"', 1, 0, 980, 50], ['round(total, 2)', 1, 0, 1130, -54], ['Math.round(total)', 0, 0, 1330, 56],
];
const Inside: React.FC<{x: number}> = ({x}) => (
  <Page>
    <rect width={W} height={H} fill="#0A0314" />
    {[2, 1, 0].map((deep) => (
      <g key={deep} filter={over(deep ? 'mid' : 'high')}>
        {WAITING.filter((q) => q[2] === deep).map(([t, whose, , dx, dy]) => {
          // the near ones are dragged along with the slider, the deep ones hardly move
          const em = [46, 38, 30][deep], w = t.length * em * 0.6 + 96, h = em * 1.72, l = 90 + dx + (x - 498) * [0.26, 0.14, 0.06][deep], T = whose ? TONE.them : TONE.you, d = [0.4, 0.6, 0.77][deep];
          return (
            <g key={t} transform={`translate(${l} ${Y + dy}) rotate(${((dx * 7 + dy) % 9) - 4})`}>
              <path d={`M0 0L${h * 0.42} ${-h / 2}H${w - h * 0.42}L${w} 0Z`} fill={mix(T[0], '#12061F', d)} /><path d={`M0 0L${h * 0.42} ${h / 2}H${w - h * 0.42}L${w} 0Z`} fill={mix(T[1], '#12061F', d)} />
              <text x={48} y={em * 0.34} style={{fontFamily: CODE, fontWeight: 500, fontSize: em}} fill={mix(whose ? '#BFE6FF' : '#FFD3B8', '#12061F', 0.6 * d)}>{t}</text>
            </g>
          );
        })}
      </g>
    ))}
    <linearGradient id="deep" x1={x} x2={x + 1500} y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#0A0314" stopOpacity={0} /><stop offset="0.35" stopColor="#0A0314" stopOpacity={0} /><stop offset="1" stopColor="#0A0314" stopOpacity={0.6} /></linearGradient>
    <rect width={W} height={H} fill="url(#deep)" />
  </Page>
);

/** The slider: one piece of metal with hard facets, like the teeth. Its upper edge has the orange in it that it looks at and its lower edge the blue, and the strip you typed on hangs in its eye. */
const EYE = 186;
const Slider: React.FC<{x: number}> = ({x}) => (
  <Page>
    <g transform={`translate(${x} ${Y})`}>
      <g filter={over('far')}><path d="M-150 -58L-116 -94L108 -142L150 -102V102L108 142L-116 94L-150 58Z" fill="#7E6BA6" /></g>
      <path d="M-116 -94L108 -142L100 -122L-108 -78Z" fill="#FFE3D0" /><path d="M-108 -78L100 -122L94 -96L-100 -56Z" fill="#FF8D4D" />
      <path d="M-116 94L108 142L100 122L-108 78Z" fill="#00397F" /><path d="M-108 78L100 122L94 96L-100 56Z" fill="#0B84DE" />
      <path d="M-150 -58L-116 -94L-100 -56V0H-150Z" fill="#FFFFFF" /><path d="M-150 58L-116 94L-100 56V0H-150Z" fill="#A997C9" />
      <path d="M150 -102L108 -142L94 -96V0H150Z" fill="#6A568A" /><path d="M150 102L108 142L94 96V0H150Z" fill="#35215C" />
      <path d="M-100 -56L94 -96V0H-100Z" fill="#D3C5E8" /><path d="M-100 56L94 96V0H-100Z" fill="#83709F" />
      <path d="M-38 -69L18 -80L-12 0H-68Z" fill="#F6F1FD" /><path d="M36 -84L52 -87L20 0H4Z" fill="#F6F1FD" /><path d="M-68 0H-12L-36 69L-86 59Z" fill="#9A88B6" />
      {/* the bridge, and the eye at the end of it */}
      <g filter={over('mid')}><path d="M-104 0L-82 -30H112L134 0Z" fill="#FFFFFF" /><path d="M-104 0L-82 30H112L134 0Z" fill="#8F7BB5" /></g>
      <path d="M-104 0L-82 -30L-70 0L-82 30Z" fill="#CDBCE6" /><path d="M-82 -30H112L104 -20H-76Z" fill="#FFC09A" /><path d="M-82 30H112L104 20H-76Z" fill="#2E8FD8" />
      <g filter={over('low')}><Eye half={-1} /><Eye half={1} /></g>
    </g>
  </Page>
);
/** A ring of six flat sides, lit from above. Its upper half goes over the strip and down through the hole in it, its lower half lies behind. */
const Eye: React.FC<{half: -1 | 1}> = ({half}) => (
  <g transform={`translate(${EYE} 0) scale(1 ${half})`}>
    <path d={`M-54 0L-29 -44H29L54 0H36L20 -27H-20L-36 0Z`} fill={half < 0 ? '#6A568A' : '#D9CDEB'} /><path d="M-29 -44H29L20 -27H-20Z" fill={half < 0 ? '#4A3570' : '#FFFFFF'} />
  </g>
);

/** The finished line. White comes into the film with it, and each of them can see what is still theirs. */
const PARTS: readonly (readonly [string, string])[] = [['total = (price ', C.ink], ['- coupon', '#E24A00'], [') ', C.ink], ['* vat', '#0070D0']];
export const RESULT = PARTS.map(([t]) => t).join('');
const LABEL = {y: 934, w: 1560, h: 172, em: 76};
/** A label of cloth, sewn on under the seam: it is rolled out, then seven stitches of yours and seven of Jonah's hold it, and where a stitch pulls the cloth gives. It rolls up again to the middle, and there the next strip opens. */
export const Label: React.FC<{f: number; y?: number}> = ({f, y = Y}) => {
  const out = go(f, E.result + 1, 0.28), back = go(f, E.dusk - 3, 0.34);
  if (out < 0.004 || back > 0.99) return null;
  const {w, h, em} = LABEL;
  const l = (w / 2) * back, r = w * out - (w / 2) * back;
  const edge = Array.from({length: 113}, (_, i) => (i * w) / 112), pull = (x: number) => 7 * (0.5 + 0.5 * Math.cos((2 * Math.PI * (x - w / 14)) / (w / 7))) ** 3;
  const cloth = `M${edge.map((x) => `${x.toFixed(1)} ${pull(x).toFixed(1)}`).join('L')}L${[...edge].reverse().map((x) => `${x.toFixed(1)} ${(h - pull(x)).toFixed(1)}`).join('L')}Z`;
  const roll = (x: number, k: number, key: string) => k > 0.01 && <path key={key} d={`M${x - 26 * k} -4H${x + 26 * k}V${h + 4}H${x - 26 * k}Z`} fill="url(#rolled)" />;
  return (
    <AbsoluteFill style={{filter: css('low')}}>
      <div style={{position: 'absolute', left: X - w / 2, top: LABEL.y + y - Y - h / 2, width: w, height: h}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, clipPath: `inset(-4px ${w - r}px -4px ${l}px)`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, clipPath: `path("${cloth}")`, background: '#FBF8FF'}}>
            <div style={{...code(em), position: 'absolute', left: 0, width: w, textAlign: 'center', top: h / 2 - em * 0.54, WebkitTextStroke: '3.5px currentColor'}}>{PARTS.map(([t, c]) => <span key={t} style={{color: c}}>{t}</span>)}</div>
            <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
              <pattern id="satin" width={24} height={6} patternUnits="userSpaceOnUse"><rect width={24} height={2} fill={C.ink} opacity={0.07} /><rect y={2} width={24} height={2} fill="#fff" opacity={0.34} /></pattern>
              <rect width={w} height={h} fill="url(#satin)" />
              {/* the folds that run from every stitch */}
              {Array.from({length: SEVEN}, (_, i) => { const x = ((i + 0.5) * w) / SEVEN, k = go(f, E.result + 9, 0.5, 1.5 * i); return <g key={i} opacity={k} fill={C.ink}>{[-1, 1].map((d) => <g key={d} transform={`translate(${x} ${d < 0 ? 26 : h - 26}) scale(1 ${-d})`} fillOpacity={0.075}><path d="M-6 0L-86 20L-62 26Z" /><path d="M-4 4L-40 40L-26 44Z" /><path d="M4 4L30 42L44 36Z" /><path d="M6 0L70 26L92 16Z" /></g>)}</g>; })}
            </svg>
          </div>
        </div>
        <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <linearGradient id="rolled" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#B9A8D4" /><stop offset="0.35" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#E3D8F1" /><stop offset="1" stopColor="#8F7BB5" /></linearGradient>
          {Array.from({length: SEVEN}, (_, i) => {
            const x = ((i + 0.5) * w) / SEVEN, k = go(f, E.result + 9, 0.5, 1.5 * i);
            return x < l + 20 || x > r - 20 || k < 0.01 ? null : [-1, 1].map((d) => (
              <g key={`${i}${d}`} transform={`translate(${x} ${d < 0 ? 24 : h - 24}) scale(${k} ${-d * k})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M-30 -46L0 0L30 -46" stroke={C.ink} strokeOpacity={0.3} strokeWidth={15} transform={`translate(3 ${-5 * d})`} /><path d="M-30 -46L0 0L30 -46" stroke={d < 0 ? TONE.you[1] : TONE.them[1]} strokeWidth={14} /><path d="M-32 -47L-2 -1L28 -47" stroke={d < 0 ? TONE.you[0] : TONE.them[0]} strokeWidth={6} />
              </g>
            ));
          })}
          {roll(r, 1 - out, 'out')}{back > 0.01 && [roll(l, 1 - 0.3 * back, 'l'), roll(r, 1 - 0.3 * back, 'r')]}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const Zip: React.FC<{f: number}> = ({f}) => {
  const x = slider(f), body = go(f, E.zip + 1, 0.38);
  return (
    <AbsoluteFill>
      {f > E.zip - 1 && f < E.whole + 6 && <Inside x={x} />}
      <Half f={f} up={false} />
      <Half f={f} up />
      {f < E.zip + 14 && <><Written f={f} side="you" /><Written f={f} side="them" /></>}
      <Teeth f={f} />
      {x < W + 300 && <AbsoluteFill style={{transform: `scale(${body})`, transformOrigin: `${x}px ${Y}px`}}><Slider x={x} /></AbsoluteFill>}
      <Label f={f} />
    </AbsoluteFill>
  );
};

/** The strip you type on, which goes and hangs itself on the slider. */
export const Pull: React.FC<{f: number}> = ({f}) => {
  const k = go(f, E.zip - 1, 0.34), x = slider(f);
  const v = slider(f - 2) - slider(f - 3);
  const [px, py] = [(x + 624 - 960) * k, (Y - 948) * k];
  if (x > W + 200) return null;
  return (
    <>
    <AbsoluteFill style={{transform: `translate(${px}px, ${py}px) rotate(${(5 * Math.sin(Math.PI * k) - 0.05 * v * k).toFixed(3)}deg)`, transformOrigin: `${960 - 470}px 948px`}}>
      <Ask f={f} at={E.asks} text="keep both" from={E.asks + 9} to={E.typed + 4} sent={E.sent} left={[44, 43]} settled={E.pull + 3} />
    </AbsoluteFill>
      {k > 0.9 && <Page><g transform={`translate(${x} ${Y})`}><circle cx={EYE + 45} r={13} fill={C.ink} /><Eye half={1} /></g></Page>}
    </>
  );
};
