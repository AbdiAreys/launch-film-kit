// One result stands at the centre of the frame while its facts arrive from both sides along lines that light up. It needs the skin, the facts and the frame; the Art is optional.

import React from 'react';
import {Icon, Meter, Panel, Spinner, Tick, Txt, Waiting, at, fits, useSkin, wide} from './core';
import {go, land, part, tint} from './skin';
import {rand} from '../motion';

export type Fact = {
  icon: string;
  label: string;
  value: string;
  extra?: string;
  /** Where the fact came from, shown at the top right of its card. */
  from?: string;
  /** Width of the waiting bar; 200 when left out. */
  width?: number;
};

export type FanProps = {
  f: number;
  from: number;
  /** Frames between two facts done; 6.5 when left out. */
  every?: number;
  name: string;
  under: string;
  Art?: React.FC<{w: number; h: number; f: number}>;
  left: readonly Fact[];
  right: readonly Fact[];
  busy?: string;
  ready?: string;
  /** The frame the whole shot starts to leave. */
  out?: number;
};

/** The frame when the fact at `i` on `side` is done. Left is 0 and right is 1. */
export const factAt = (from: number, every: number, side: number, i: number) => from + 37 + every * (i * 2 + side);

/** The frame when every fact on both sides is done. `left` and `right` may be the lists or their counts. */
export const fanDone = (from: number, every: number, left: number | readonly Fact[], right: number | readonly Fact[]) => {
  const l = typeof left === 'number' ? left : left.length;
  const r = typeof right === 'number' ? right : right.length;
  let last = from;
  for (let i = 0; i < l; i++) last = Math.max(last, factAt(from, every, 0, i));
  for (let i = 0; i < r; i++) last = Math.max(last, factAt(from, every, 1, i));
  return last;
};

const cardTop = (n: number, i: number) => (n === 5 ? 84 : 369 - 71 * (n - 1)) + 142 * i;
const portY = (n: number, i: number) => 427 + (i - (n - 1) / 2) * 34;
const bez = (t: number, a: number, b: number, c: number, d: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

const Wire: React.FC<{f: number; from: number; every: number; side: 0 | 1; i: number; n: number; outP: number}> = ({f, from, every, side, i, n, outP}) => {
  const k = useSkin();
  const x1 = side === 0 ? 600 : 1320;
  const x2 = side === 0 ? 760 : 1160;
  const y1 = cardTop(n, i) + 58;
  const y2 = portY(n, i);
  const mx = (x1 + x2) / 2;
  const d = `M ${x1} ${y1} C ${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  const done = factAt(from, every, side, i);
  const start = from + 10 + i * 2.6 + (side ? 1.3 : 0);
  const drawn = land(f, start, start + 7, 2);
  const filled = land(f, done, done + 5, 2);
  const off = rand(side * 37 + i * 11 + 5) * 38;
  const phase = ((((f + off) % 38) + 38) % 38) / 38;
  const wx = bez(phase, x1, mx, mx, x2);
  const wy = bez(phase, y1, y1, y2, y2);
  const softO = f < done ? land(f, start + 4, start + 9, 2) : 1 - go(f, done, done + 5);
  const track = part(f, done, done + 7);
  const ax = bez(track, x1, mx, mx, x2);
  const ay = bez(track, y1, y1, y2, y2);
  const accO = f < done ? 0 : land(f, done, done + 2, 2) * (1 - go(f, done + 7, done + 12));
  return (
    <g opacity={1 - outP}>
      <path d={d} fill="none" stroke={tint(k.ink, 0.26)} strokeWidth={1.7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawn} />
      {softO > 0 && <circle cx={wx} cy={wy} r={1.6} fill={k.soft} opacity={softO} />}
      {f >= done && filled > 0 && <path d={d} fill="none" stroke={k.accent} strokeWidth={2.3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - filled} />}
      {accO > 0 && <circle cx={ax} cy={ay} r={3} fill={k.accent} opacity={accO} />}
    </g>
  );
};

const Card: React.FC<{f: number; from: number; every: number; fact: Fact; side: 0 | 1; i: number; n: number; outP: number}> = ({f, from, every, fact, side, i, n, outP}) => {
  const k = useSkin();
  const root = side === 0 ? 60 : 1320;
  const top = cardTop(n, i);
  const start = from + 11.6 + i * 2.4 + (side ? 1.3 : 0);
  const done = factAt(from, every, side, i);
  const p = land(f, start, start + 9, 4);
  const o = p * (1 - outP);
  if (o <= 0) return null;
  const x = root + (side === 0 ? 40 : -40) * (1 - p) + (side === 0 ? -40 : 40) * outP;
  const edge = f < done ? k.line : `color-mix(in oklab, ${k.accent} ${(land(f, done, done + 4, 2) * (95 - 59 * land(f, done + 4, done + 18, 2))).toFixed(1)}%, ${k.line})`;
  const flash = f < done ? 0 : Math.min(land(f, done, done + 3, 2), 1 - part(f, done + 3, done + 18));
  const valO = part(f, done, done + 3);
  const waitO = 1 - go(f, done, done + 5);
  const tick = part(f, done, done + 7);
  const barW = fact.width ?? 200;

  const label = fact.label.toUpperCase();
  const source = (fact.from ?? '').toUpperCase();
  const srcSize = source ? fits(source, 280, 16, k.detail, 400, 0.045) : 16;
  const srcW = source ? wide(source, srcSize, k.detail, 400, 0.045) : 0;
  const labelRoom = source ? 416 - srcW - 12 : 416;

  const voiceW = k.weight ?? 500;
  const gap = fact.extra ? 8 : 0;
  const extraSize = fact.extra ? fits(fact.extra, 160, 18, k.voice, voiceW, -0.012) : 18;
  const extraW = fact.extra ? wide(fact.extra, extraSize, k.voice, voiceW, -0.012) : 0;
  const valueRoom = 377 - (fact.extra ? extraW + gap : 0);
  const valueSize = fits(fact.value, valueRoom, 27, k.voice, voiceW, -0.012);
  const valueW = wide(fact.value, valueSize, k.voice, voiceW, -0.012);
  const extraX = 99 + valueW + gap;
  const extraRoom = Math.max(1, 369 - valueW);

  return (
    <Panel x={x} y={top} w={540} h={116} r={k.corner} bg={k.panel} o={o} edge={edge}>
      {flash > 0 && <div style={at(91, 52, {width: 385, height: 42, borderRadius: k.corner * 0.5, background: tint(k.accent, 0.27), opacity: flash})} />}
      <Panel x={21} y={28} w={59} h={59} r={13} bg={k.raised} edge={k.line}>
        <Icon n={fact.icon} s={31} x={14} y={14} />
      </Panel>
      <Txt x={99} y={39} s={16} kind="detail" c={k.dim} track={0.045} room={labelRoom}>{label}</Txt>
      {source && <Txt x={515} y={39} s={16} kind="detail" c={k.dim} track={0.045} a="r" room={280}>{source}</Txt>}
      {waitO > 0 && (
        <>
          <Waiting x={99} y={66} w={barW} h={14} f={f} o={waitO} />
          <div style={at(0, 0, {opacity: waitO})}>
            <Spinner x={489} y={59} s={26} f={f} />
          </div>
        </>
      )}
      <Txt x={99} y={81} s={27} room={valueRoom} o={valO}>{fact.value}</Txt>
      {fact.extra && <Txt x={extraX} y={81} s={extraSize} c={k.dim} room={extraRoom} o={valO}>{fact.extra}</Txt>}
      <Tick x={488} y={58} s={27} p={tick} />
    </Panel>
  );
};

export const Fan: React.FC<FanProps> = ({f, from, every = 6.5, name, under, Art, left, right, busy, ready, out}) => {
  const k = useSkin();
  const outP = out === undefined ? 0 : go(f, out, out + 8);
  const rise = land(f, from, from + 12, 4);
  const doneAt = [...left.map((_, i) => factAt(from, every, 0, i)), ...right.map((_, i) => factAt(from, every, 1, i))];
  const total = doneAt.length;
  const done = doneAt.filter((t) => f >= t).length;
  const meterP = total ? doneAt.reduce((s, t) => s + land(f, t, t + 7, 2), 0) / total : 0;
  const count = `${done} / ${total}`;
  const leftRoom = Math.max(60, 352 - wide(count, 14, k.detail, 400) - 12);

  return (
    <div style={at(0, 0, {width: 1920, height: 1080})}>
      <svg width={1920} height={1080} style={at(0, 0, {overflow: 'visible'})}>
        {left.map((_, i) => <Wire key={`l${i}`} f={f} from={from} every={every} side={0} i={i} n={left.length} outP={outP} />)}
        {right.map((_, i) => <Wire key={`r${i}`} f={f} from={from} every={every} side={1} i={i} n={right.length} outP={outP} />)}
      </svg>

      <Panel
        x={760}
        y={262 + (1 - rise) * 40}
        w={400}
        h={330}
        r={k.corner}
        bg={k.panel}
        o={rise * (1 - outP)}
        edge={tint(k.accent, 0.62)}
        style={{overflow: 'hidden', boxShadow: `inset 0 0 0 1.7px ${tint(k.accent, 0.62)}`}}
      >
        {Art && (
          <>
            <div style={at(0, 0, {width: 400, height: 176})}>
              <Art w={400} h={176} f={f} />
            </div>
            <div style={at(0, 176 * 0.72, {width: 400, height: 176 * 0.28, background: `linear-gradient(to bottom, transparent, ${k.panel})`})} />
          </>
        )}
        <Txt x={24} y={212} s={32} room={352}>{name}</Txt>
        <Txt x={24} y={241} s={17} c={k.soft} room={352}>{under}</Txt>
        <Meter x={24} y={262} w={352} h={5} p={meterP} />
        <Txt x={24} y={298} s={14} kind="detail" c={k.dim} room={leftRoom}>{done === total ? ready : busy}</Txt>
        <Txt x={376} y={298} s={14} kind="detail" c={k.dim} a="r">{count}</Txt>
      </Panel>

      {left.map((fact, i) => <Card key={`l${i}`} f={f} from={from} every={every} fact={fact} side={0} i={i} n={left.length} outP={outP} />)}
      {right.map((fact, i) => <Card key={`r${i}`} f={f} from={from} every={every} fact={fact} side={1} i={i} n={right.length} outP={outP} />)}
    </div>
  );
};
