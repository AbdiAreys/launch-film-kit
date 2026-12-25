// A page of findings: a fixed head with tabs and a stack of data sections that scrolls down to the next one in thirty frames.
// It needs a skin, fonts already loaded, and every word and number from its props; each section body draws itself from its own start frame.

import React from 'react';
import { Count, Icon, Panel, Tick, Txt, at, fits, useSkin, wide } from './core';
import { cl, figure, land, tint } from './skin';

/** One section: its height in the scrolling stack, the frame its body starts drawing, and the body itself. */
export type PageSection = { h: number; at: number; Body: React.FC<{ f: number; w: number }> };
/** A whole page: the window, its head, its tabs and the sections the camera goes down. */
export type PageProps = {
  f: number;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  under: string;
  Lead?: React.FC<{ s: number }>;
  badge?: string;
  tabs: readonly string[];
  sections: readonly PageSection[];
  stops: readonly (readonly [number, number])[];
};
/** A section heading: a small label, the large title and a right-aligned note. */
export type HeadingProps = { f: number; w: number; label: string; title: string; note: string };
/** One fact tile in a grid. */
export type GridItem = { icon: string; label: string; value: string; extra?: string; from?: string };
export type GridProps = { f: number; w: number; items: readonly GridItem[] };
/** One labelled horizontal bar. */
export type BarItem = { label: string; value: number; note?: string; bad?: boolean };
export type BarsProps = { f: number; w: number; title: string; items: readonly BarItem[]; h?: number };
/** A donut with its share counted in the middle. */
export type RingProps = { f: number; w: number; title: string; share: number; line: string; under: string; h?: number };
/** An area chart with four grid lines and an optional marked point. */
export type LineProps = { f: number; w: number; title: string; values: readonly number[]; labels: readonly string[]; unit?: string; mark?: number; h?: number };
/** One upright column. */
export type ColumnItem = { label: string; value: number };
export type ColumnsProps = { f: number; w: number; title: string; items: readonly ColumnItem[]; hot?: number; h?: number };
/** One quote row. */
export type Quote = { text: string; who: string; score?: number; tag: string; bad?: boolean };
export type QuotesProps = { f: number; w: number; items: readonly Quote[]; h?: number };
/** A heat map of cells that arrive as a wave from the top left; `hot` holds the flat cell indices in full accent. */
export type SpreadProps = { f: number; w: number; title: string; rows: number; cols: number; values: readonly number[]; hot?: readonly number[]; h?: number };
/** One moment on a vertical timeline. */
export type TimelineItem = { at: string; text: string; who?: string; state?: 'done' | 'now' | 'next' };
export type TimelineProps = { f: number; w: number; title: string; items: readonly TimelineItem[]; h?: number };
/** One figure in a stats panel. */
export type StatItem = { label: string; value: number; before?: string; after?: string; decimals?: number; trend?: number; values?: readonly number[] };
export type StatsProps = { f: number; w: number; items: readonly StatItem[]; h?: number };

const PAD = 36;
const HEAD = 188;
const SCROLL_TOP = 24;
const SCROLL_SHAPE: readonly number[] = [0, 0, 0.001, 0.002, 0.004, 0.009, 0.017, 0.028, 0.041, 0.06, 0.083, 0.112, 0.148, 0.195, 0.252, 0.322, 0.407, 0.5, 0.593, 0.678, 0.748, 0.805, 0.851, 0.888, 0.917, 0.94, 0.959, 0.972, 0.985, 0.994, 1];

const scrollShape = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 30) return 1;
  const i = Math.floor(t);
  const u = t - i;
  const a = SCROLL_SHAPE[Math.max(0, Math.min(30, i))] ?? 0;
  const b = SCROLL_SHAPE[Math.max(0, Math.min(30, i + 1))] ?? 1;
  return a + (b - a) * u;
};

const num = (v: number) => figure(v, Number.isInteger(v) ? 0 : 1);
const fixed = (v: number, d: number) => {
  const s = figure(v, d);
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
};
const decimalsOf = (step: number) => {
  for (let d = 0; d <= 6; d++) if (Math.abs(step * 10 ** d - Math.round(step * 10 ** d)) < 1e-6) return d;
  return 6;
};
const NICE_M = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50];
const niceScale = (max: number) => {
  if (!(max > 0)) return { step: 1, steps: 3, decimals: 0 };
  const v = max;
  let mag = 10 ** Math.floor(Math.log10(v));
  while (mag * 10 <= v) mag *= 10;
  while (mag > v) mag /= 10;
  for (const m of NICE_M) {
    const step = m * mag;
    const steps = Math.ceil(v / step - 1e-9);
    if (steps >= 3 && steps <= 4) return { step, steps, decimals: decimalsOf(step) };
  }
  const step = 2.5 * mag;
  return { step, steps: 4, decimals: decimalsOf(step) };
};

const come = (f: number, i: number, frames = 10) => land(f, i * 5, i * 5 + frames, 3);
const grow = (f: number, i: number) => land(f, i * 5, i * 5 + 18, 3);

const Title: React.FC<{ w: number; text: string }> = ({ w, text }) => {
  const k = useSkin();
  return <Txt x={27} y={41} s={15} kind="detail" c={k.dim} room={w - 54}>{text}</Txt>;
};

export const Heading: React.FC<HeadingProps> = ({ f, w, label, title, note }) => {
  const k = useSkin();
  const a = land(f, 0, 10, 3);
  const b = land(f, 5, 17, 3);
  const c = land(f, 10, 20, 3);
  const weight = k.weight ?? 500;
  const nw = note ? Math.min(w * 0.42, wide(note, 21, k.voice, weight, -0.012)) : 0;
  return (
    <div style={{ position: 'relative', width: w, height: 100 }}>
      <Txt x={0} y={19} s={15} kind="detail" c={k.accent} track={0.1} o={a} room={w} style={{ transform: `translateY(${(1 - a) * 8}px)` }}>{label}</Txt>
      <Txt x={0} y={78} s={50} kind="title" c={k.ink} o={b} room={Math.max(80, w - nw - (note ? 28 : 0))} style={{ transform: `translateY(${(1 - b) * 12}px)` }}>{title}</Txt>
      {note ? <Txt x={w} y={78} s={21} c={k.soft} a="r" o={c} room={w * 0.42}>{note}</Txt> : null}
    </div>
  );
};

export const Grid: React.FC<GridProps> = ({ f, w, items }) => {
  const k = useSkin();
  const gap = 16;
  const colW = (w - gap) / 2;
  const rows = Math.ceil(items.length / 2);
  const H = rows * 100 + Math.max(0, rows - 1) * gap;
  const weight = k.weight ?? 500;
  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      {items.map((it, i) => {
        const p = come(f, i * 0.4);
        const x = (i % 2) * (colW + gap);
        const y = Math.floor(i / 2) * (100 + gap);
        const fromW = it.from ? Math.min(colW * 0.36, wide(it.from, 15, k.detail, 400, 0)) : 0;
        const extraW = it.extra ? wide(it.extra, 15, k.detail, 400, 0) : 0;
        const avail = Math.max(20, colW - 136 - (extraW ? extraW + 10 : 0));
        const vs = fits(it.value, avail, 27, k.voice, weight, -0.012);
        const vw = wide(it.value, vs, k.voice, weight, -0.012);
        return (
          <Panel key={i} x={x} y={y + (1 - p) * 10} w={colW} h={100} o={p}>
            <div style={at(20, 28, { width: 44, height: 44, borderRadius: k.corner * 0.65, background: k.raised, boxShadow: `inset 0 0 0 1.4px ${k.line}`, display: 'grid', placeItems: 'center' })}>
              <Icon n={it.icon} s={24} c={k.accent} />
            </div>
            <Txt x={80} y={39} s={15} kind="detail" c={k.dim} room={Math.max(30, colW - 116 - (fromW ? fromW + 12 : 0))}>{it.label}</Txt>
            {it.from ? <Txt x={colW - 24} y={39} s={15} kind="detail" c={k.dim} a="r" room={Math.max(20, fromW + 1)}>{it.from}</Txt> : null}
            <Txt x={80} y={78} s={vs} w={weight} c={k.ink}>{it.value}</Txt>
            {it.extra ? <Txt x={80 + vw + 9} y={78} s={15} kind="detail" c={k.dim} room={extraW + 1}>{it.extra}</Txt> : null}
            <Tick x={colW - 46} y={56} s={22} p={land(f, i * 5 + 1, i * 5 + 9, 3)} />
          </Panel>
        );
      })}
    </div>
  );
};

export const Bars: React.FC<BarsProps> = ({ f, w, title, items, h }) => {
  const k = useSkin();
  const top = 66;
  const bottom = 2;
  const H = h ?? 68 + items.length * 58;
  const n = items.length;
  const slot = n ? Math.max(1, (H - top - bottom) / n) : 0;
  const inner = w - 54;
  const maxV = Math.max(items.reduce((m, it) => Math.max(m, it.value), 0), 1e-6);
  const weight = k.weight ?? 500;
  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      <Panel x={0} y={0} w={w} h={H} />
      <Title w={w} text={title} />
      {items.map((it, i) => {
        const rowO = land(f, i * 5, i * 5 + 8, 3);
        const fill = grow(f, i);
        const oy = Math.max(0, (slot - 42) / 2);
        const vText = num(it.value);
        const vw = wide(vText, 17, k.detail, 500, 0);
        const noteW = it.note ? wide(it.note, 15, k.detail, 400, 0) : 0;
        const roomForLabel = Math.max(40, inner - vw - 16 - (noteW ? noteW + 12 : 0));
        const ls = fits(it.label, roomForLabel, 24, k.voice, weight, -0.012);
        const lw = wide(it.label, ls, k.voice, weight, -0.012);
        return (
          <div key={i} style={at(0, top + i * slot, { width: w, height: slot, opacity: rowO, transform: `translateY(${(1 - rowO) * 6}px)` })}>
            <Txt x={27} y={oy + 17} s={ls} w={weight} c={k.ink}>{it.label}</Txt>
            {it.note ? <Txt x={27 + lw + 10} y={oy + 17} s={15} kind="detail" c={k.dim} room={noteW + 1}>{it.note}</Txt> : null}
            <Txt x={w - 27} y={oy + 17} s={17} kind="detail" w={500} c={it.bad ? k.warn : k.ink} a="r" room={vw + 1}>{vText}</Txt>
            <div style={at(27, oy + 27, { width: inner, height: 14, borderRadius: 14, background: tint(k.ink, 0.09) })} />
            <div style={at(27, oy + 27, { width: inner * cl(it.value / maxV, 0, 1) * fill, height: 14, borderRadius: 14, background: it.bad ? k.warn : k.accent })} />
          </div>
        );
      })}
    </div>
  );
};

export const Ring: React.FC<RingProps> = ({ f, w, title, share, line, under, h }) => {
  const k = useSkin();
  const H = h ?? 288;
  const areaTop = 54;
  const areaBottom = H - 14;
  const areaH = Math.max(100, areaBottom - areaTop);
  const D = Math.max(64, areaH - 86);
  const stroke = Math.max(9, D * (14 / 134));
  const r = (D - stroke) / 2;
  const C = 2 * Math.PI * r;
  const p = land(f, 0, 12, 3);
  const s = cl(share, 0, 1);
  const contentH = D + 67;
  const groupTop = areaTop + (areaH - contentH) / 2;
  const cx = w / 2;
  const cy = groupTop + D / 2;
  const ps = Math.min(D * 0.7, Math.max(22, D * (38 / 134)));
  const lineY = groupTop + D + 34;
  const underY = lineY + 28;
  const l1 = land(f, 4, 14, 3);
  const l2 = land(f, 9, 19, 3);
  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      <Panel x={0} y={0} w={w} h={H} />
      <Title w={w} text={title} />
      <svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={at(cx - D / 2, groupTop)}>
        <circle cx={D / 2} cy={D / 2} r={r} fill="none" stroke={tint(k.ink, 0.1)} strokeWidth={stroke} />
        <circle cx={D / 2} cy={D / 2} r={r} fill="none" stroke={k.accent} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${C} ${C}`} strokeDashoffset={C * (1 - s * p)} transform={`rotate(-90 ${D / 2} ${D / 2})`} />
      </svg>
      <Count x={cx} y={cy + ps * 0.37} s={ps} v={s * 100 * p} after="%" kind="title" a="c" c={k.ink} />
      <Txt x={cx} y={lineY} s={24} c={k.ink} a="c" o={l1} room={w - 54}>{line}</Txt>
      <Txt x={cx} y={underY} s={17} c={k.soft} a="c" o={l2} room={w - 54}>{under}</Txt>
    </div>
  );
};

export const Line: React.FC<LineProps> = ({ f, w, title, values, labels, unit, mark, h }) => {
  const k = useSkin();
  const uid = React.useId().replace(/:/g, '');
  const H = h ?? 304;
  const x0 = 84;
  const right = 32;
  const plotW = Math.max(10, w - x0 - right);
  const top = 76;
  const bottom = H - 48;
  const plotH = Math.max(20, bottom - top);
  const n = values.length;
  const maxV = values.reduce((m, v) => Math.max(m, v), 0);
  const { step, steps, decimals } = niceScale(maxV);
  const topVal = step * steps;
  const levels = steps === 3 ? [0, 1, 2, 3].map((j) => j * step) : [1, 2, 3, 4].map((j) => j * step);
  const p = land(f, 0, 12, 3);
  const axisO = land(f, 0, 10, 3);
  const span = Math.max(1, n - 1);
  const px = (i: number) => (n <= 1 ? x0 + plotW / 2 : x0 + (i / span) * plotW);
  const py = (v: number) => bottom - (cl(v, 0, topVal) / topVal) * plotH;

  let d = '';
  let area = '';
  if (n > 0) {
    const pts = values.map((v, i) => [px(i), py(v)] as const);
    d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(n - 1, i + 2)];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2[0]} ${p2[1]}`;
    }
    area = `${d} L ${pts[n - 1][0]} ${bottom} L ${pts[0][0]} ${bottom} Z`;
  }

  let dotX = x0 + plotW * p;
  let dotY = bottom;
  if (n === 1) {
    dotX = px(0);
    dotY = py(values[0]);
  } else if (n > 1) {
    const u = p * (n - 1);
    const i = Math.min(n - 2, Math.floor(u));
    const t = u - i;
    const y0 = values[Math.max(0, i - 1)];
    const y1 = values[i];
    const y2 = values[i + 1];
    const y3 = values[Math.min(n - 1, i + 2)];
    const c1 = y1 + (y2 - y0) / 6;
    const c2 = y2 - (y3 - y1) / 6;
    const yv = (1 - t) ** 3 * y1 + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t * t * c2 + t ** 3 * y2;
    dotX = x0 + p * plotW;
    dotY = py(yv);
  }

  const mk = mark !== undefined && n > 0 ? cl(Math.round(mark), 0, n - 1) : -1;
  const markP = mk >= 0 ? land(f, 4 + 8 * (mk / span), 12 + 8 * (mk / span), 3) : 0;
  const markVal = mk >= 0 ? (values[mk] ?? 0) : 0;
  const markText = mk >= 0 ? `${num(markVal)}${unit ?? ''}` : '';
  const mkX = mk >= 0 ? px(mk) : 0;
  const mkY = mk >= 0 ? py(markVal) : 0;
  const boxW = wide(markText, 15, k.detail, 500, 0) + 20;
  const boxH = 26;
  const bx = cl(mkX - boxW / 2, 27, Math.max(27, w - 27 - boxW));
  let by = mkY - boxH - 14;
  if (by < 58) by = mkY + 14;
  const labN = labels.length;
  const labelX = (i: number) => (labN <= 1 ? x0 + plotW / 2 : x0 + (i / (labN - 1)) * plotW);
  const labSlot = labN > 1 ? plotW / (labN - 1) : plotW;
  const dotO = land(f, 0, 6, 3);
  const labelY = H - 22;

  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      <Panel x={0} y={0} w={w} h={H} />
      <Title w={w} text={title} />
      <svg width={w} height={H} style={at(0, 0)}>
        <defs>
          <linearGradient id={`lf-${uid}`} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={k.accent} stopOpacity={0.28} />
            <stop offset="1" stopColor={k.accent} stopOpacity={0} />
          </linearGradient>
          <clipPath id={`lc-${uid}`}>
            <rect x={x0} y={top - 12} width={plotW * p} height={plotH + 24} />
          </clipPath>
        </defs>
        {levels.map((lv, j) => {
          const y = py(lv);
          return <line key={j} x1={x0} y1={y} x2={x0 + plotW} y2={y} stroke={tint(k.ink, 0.1)} strokeWidth={1.2} opacity={axisO} />;
        })}
        {n > 0 && <path d={area} fill={`url(#lf-${uid})`} clipPath={`url(#lc-${uid})`} />}
        {n > 0 && <path d={d} fill="none" stroke={k.accent} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" clipPath={`url(#lc-${uid})`} />}
        {mk >= 0 && (
          <>
            <line x1={mkX} y1={mkY} x2={mkX} y2={bottom} stroke={tint(k.accent, 0.32)} strokeWidth={1.2} strokeDasharray="3 4" opacity={markP} />
            <circle cx={mkX} cy={mkY} r={4} fill={k.accent} stroke={k.panel} strokeWidth={1.8} opacity={markP} />
          </>
        )}
        {n > 0 && <circle cx={dotX} cy={dotY} r={10} fill={tint(k.accent, 0.18)} opacity={dotO} />}
        {n > 0 && <circle cx={dotX} cy={dotY} r={5} fill={k.accent} stroke={k.panel} strokeWidth={2} opacity={dotO} />}
      </svg>
      {levels.map((lv, j) => (
        <Txt key={j} x={x0 - 12} y={py(lv) + 5} s={15} kind="detail" c={k.dim} a="r" o={axisO} room={x0 - 16}>{`${fixed(lv, decimals)}${unit ?? ''}`}</Txt>
      ))}
      {labels.map((lab, i) => (lab ? <Txt key={i} x={labelX(i)} y={labelY} s={15} kind="detail" c={k.dim} a="c" o={axisO} room={Math.max(18, labSlot - 6)}>{lab}</Txt> : null))}
      {mk >= 0 && (
        <div style={at(bx, by, { width: boxW, height: boxH, opacity: markP, transform: `translateY(${(1 - markP) * 6}px)`, borderRadius: Math.min(8, k.corner * 0.45), background: k.raised, boxShadow: `inset 0 0 0 1.2px ${k.line}` })}>
          <Txt x={boxW / 2} y={18} s={15} kind="detail" w={500} c={k.ink} a="c" room={boxW - 10}>{markText}</Txt>
        </div>
      )}
    </div>
  );
};

export const Columns: React.FC<ColumnsProps> = ({ f, w, title, items, hot, h }) => {
  const k = useSkin();
  const H = h ?? 304;
  const inner = w - 54;
  const top = 82;
  const base = H - 54;
  const plotH = Math.max(20, base - top);
  const n = items.length;
  const slot = n ? inner / n : inner;
  const barW = Math.min(64, slot * 0.56);
  const rr = Math.min(k.corner * 0.45, barW / 2);
  const maxV = Math.max(items.reduce((m, it) => Math.max(m, it.value), 0), 1e-6);
  const labelY = H - 26;
  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      <Panel x={0} y={0} w={w} h={H} />
      <Title w={w} text={title} />
      <div style={at(27, base, { width: inner, height: 1.2, background: k.line })} />
      {items.map((it, i) => {
        const isHot = i === hot;
        const p = grow(f, i);
        const textO = land(f, i * 5, i * 5 + 8, 3);
        const cx = 27 + (i + 0.5) * slot;
        const hgt = (cl(it.value / maxV, 0, 1) * plotH) * p;
        return (
          <React.Fragment key={i}>
            <div style={at(cx - barW / 2, base - hgt, { width: barW, height: hgt, borderRadius: `${rr}px ${rr}px 0 0`, background: isHot ? k.accent : tint(k.ink, 0.22) })} />
            <Txt x={cx} y={Math.max(58, base - hgt - 9)} s={15} kind="detail" w={500} c={isHot ? k.accent : k.ink} a="c" o={textO} room={Math.max(20, slot - 6)}>{num(it.value)}</Txt>
            <Txt x={cx} y={labelY} s={15} kind="detail" c={k.dim} a="c" o={textO} room={Math.max(20, slot - 6)}>{it.label}</Txt>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const Quotes: React.FC<QuotesProps> = ({ f, w, items, h }) => {
  const k = useSkin();
  const H = h ?? items.length * 112;
  const n = items.length;
  const slot = n ? H / n : 0;
  const starS = 15;
  const starGap = 3;
  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      <Panel x={0} y={0} w={w} h={H} />
      {items.map((it, i) => {
        const p = come(f, i);
        const hasScore = it.score !== undefined;
        const score = cl(it.score ?? 0, 0, 5);
        const tagC = it.bad ? k.warn : k.accent;
        const tagW = wide(it.tag, 15, k.detail, 500, 0) + 24;
        const textRoom = Math.max(40, w - 54 - tagW - 16);
        const oy = (slot - 112) / 2;
        return (
          <div key={i} style={at(0, i * slot, { width: w, height: slot, opacity: p, transform: `translateY(${(1 - p) * 10}px)` })}>
            {hasScore && [0, 1, 2, 3, 4].map((j) => {
              const fill = cl(score - j, 0, 1);
              return (
                <div key={j} style={at(27 + j * (starS + starGap), oy + 30 - starS + 3, { width: starS, height: starS })}>
                  <Icon n="star" s={starS} sw={1.6} c={tint(k.ink, 0.16)} />
                  {fill > 0 && (
                    <div style={at(0, 0, { width: starS * fill, height: starS, overflow: 'hidden' })}>
                      <Icon n="star" s={starS} sw={1.6} c={k.warn} style={{ fill: k.warn }} />
                    </div>
                  )}
                </div>
              );
            })}
            <Txt x={27} y={oy + 62} s={23} c={k.ink} room={textRoom}>{it.text}</Txt>
            <Txt x={27} y={oy + 90} s={18} c={k.soft} room={textRoom}>{it.who}</Txt>
            <div style={at(w - 27 - tagW, oy + 16, { width: tagW, height: 28, borderRadius: Math.min(10, k.corner * 0.55), background: tint(tagC, 0.06), boxShadow: `inset 0 0 0 1.4px ${tint(tagC, 0.7)}` })} />
            <Txt x={w - 27 - tagW / 2} y={oy + 35} s={15} kind="detail" w={500} c={tagC} a="c" room={tagW - 10}>{it.tag}</Txt>
            {i < n - 1 && <div style={at(27, Math.max(0, slot - 1.2), { width: w - 54, height: 1.2, background: k.line })} />}
          </div>
        );
      })}
    </div>
  );
};

export const Spread: React.FC<SpreadProps> = ({ f, w, title, rows, cols, values, hot, h }) => {
  const k = useSkin();
  const rn = Math.max(1, Math.floor(rows));
  const cn = Math.max(1, Math.floor(cols));
  const top = 68;
  const pad = 27;
  const gap = 6;
  const inner = Math.max(10, w - pad * 2);
  const cellW = Math.max(2, (inner - gap * (cn - 1)) / cn);
  const H = h ?? top + rn * 28 + Math.max(0, rn - 1) * gap + 24;
  const availH = Math.max(4, H - top - 24 - Math.max(0, rn - 1) * gap);
  const cellH = Math.max(4, availH / rn);
  const rawMax = values.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const scale = rawMax > 1 ? rawMax : 1;
  const hs = new Set(hot ?? []);
  const corner = Math.min(k.corner * 0.55, cellW * 0.3, cellH * 0.3);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rn; r++) {
    for (let c = 0; c < cn; c++) {
      const idx = r * cn + c;
      const v = cl(Math.abs(values[idx] ?? 0) / scale, 0, 1);
      const isHot = hs.has(idx);
      const pc = +(v * 100).toFixed(2);
      const bg = isHot ? k.accent : `color-mix(in oklab, ${tint(k.accent, 0.75)} ${pc}%, ${tint(k.ink, 0.05)})`;
      const delay = (r + c) * 0.9;
      const p = land(f, delay, delay + 10, 3);
      cells.push(
        <div key={idx} style={at(pad + c * (cellW + gap), top + r * (cellH + gap), { width: cellW, height: cellH, borderRadius: corner, background: bg, opacity: p, transform: `scale(${0.86 + 0.14 * p})` })} />
      );
    }
  }
  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      <Panel x={0} y={0} w={w} h={H} />
      <Title w={w} text={title} />
      {cells}
    </div>
  );
};

export const Timeline: React.FC<TimelineProps> = ({ f, w, title, items, h }) => {
  const k = useSkin();
  const top = 70;
  const bottom = 22;
  const H = h ?? top + items.length * 72 + bottom;
  const n = items.length;
  const slot = n ? Math.max(1, (H - top - bottom) / n) : 0;
  const timeX = 116;
  const tx = 140;
  const textX = 168;
  const textRoom = Math.max(40, w - textX - 27);
  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      <Panel x={0} y={0} w={w} h={H} />
      <Title w={w} text={title} />
      {items.map((it, i) => {
        const p = come(f, i);
        const st = it.state ?? 'next';
        const cy = top + i * slot + slot / 2;
        const halos = st === 'now' ? [0, 0.5].map((off, j) => {
          const t = ((Math.max(0, f) / 60) + off) % 1;
          const r = 9 + 19 * t;
          const a = (1 - t) * (1 - t);
          return (
            <div key={j} style={at(tx - r, cy - r, { width: r * 2, height: r * 2, borderRadius: '50%', background: tint(k.accent, 0.08 * a), boxShadow: `inset 0 0 0 1.5px ${tint(k.accent, 0.42 * a)}` })} />
          );
        }) : null;
        const dot = st === 'done'
          ? <div style={at(tx - 7, cy - 7, { width: 14, height: 14, borderRadius: '50%', background: k.accent })} />
          : st === 'now'
            ? <div style={at(tx - 8, cy - 8, { width: 16, height: 16, borderRadius: '50%', background: k.panel, boxShadow: `inset 0 0 0 2.6px ${k.accent}` })} />
            : <div style={at(tx - 7, cy - 7, { width: 14, height: 14, borderRadius: '50%', background: k.panel, boxShadow: `inset 0 0 0 1.7px ${tint(k.ink, 0.28)}` })} />;
        return (
          <div key={i} style={at(0, 0, { width: w, height: H, opacity: p, transform: `translateY(${(1 - p) * 8}px)` })}>
            {i < n - 1 && <div style={at(tx - 0.9, cy, { width: 1.8, height: slot, background: tint(k.ink, 0.14), transform: `scaleY(${p})`, transformOrigin: 'top' })} />}
            {halos}
            {dot}
            <Txt x={timeX} y={cy + 5} s={15} kind="detail" c={st === 'now' ? k.accent : k.dim} a="r" room={timeX - 27}>{it.at}</Txt>
            <Txt x={textX} y={it.who ? cy - 2 : cy + 8} s={24} c={k.ink} room={textRoom}>{it.text}</Txt>
            {it.who ? <Txt x={textX} y={cy + 22} s={18} c={k.soft} room={textRoom}>{it.who}</Txt> : null}
          </div>
        );
      })}
    </div>
  );
};

export const Stats: React.FC<StatsProps> = ({ f, w, items, h }) => {
  const k = useSkin();
  const n = items.length;
  const hasSpark = items.some((it) => it.values && it.values.length > 1);
  const H = h ?? (hasSpark ? 216 : 176);
  const contentH = hasSpark ? 164 : 124;
  const blockTop = (H - contentH) / 2;
  const colW = n ? w / n : w;
  const pad = 28;
  const innerW = Math.max(20, colW - pad * 2);
  const titleFamily = k.title ?? k.voice;
  const titleWeight = k.titleWeight ?? 500;
  const sparkTop = blockTop + 126;
  return (
    <div style={{ position: 'relative', width: w, height: H }}>
      <Panel x={0} y={0} w={w} h={H} />
      {items.map((_, i) => (i > 0 ? <div key={i} style={at(i * colW - 0.7, 28, { width: 1.4, height: Math.max(0, H - 56), background: k.line })} /> : null))}
      {items.map((it, i) => {
        const itemO = land(f, i * 5, i * 5 + 10, 3);
        const count = land(f, i * 5, i * 5 + 16, 3);
        const dec = it.decimals ?? 0;
        const full = `${it.before ?? ''}${figure(it.value, dec)}${it.after ?? ''}`;
        const vs = fits(full, innerW, 68, titleFamily, titleWeight, -0.03);
        const vals = it.values ?? [];
        let spark: React.ReactNode = null;
        if (vals.length > 1) {
          const lo = vals.reduce((m, v) => Math.min(m, v), Infinity);
          const hi = vals.reduce((m, v) => Math.max(m, v), -Infinity);
          const spanV = hi - lo || 1;
          const y0 = sparkTop + 4;
          const y1 = sparkTop + 30;
          const pts = vals.map((v, j) => [pad + (j / (vals.length - 1)) * innerW, y1 - ((v - lo) / spanV) * (y1 - y0)] as const);
          const path = pts.map((pt, j) => `${j ? 'L' : 'M'} ${pt[0]} ${pt[1]}`).join(' ');
          const last = pts[pts.length - 1];
          const sp = land(f, i * 5 + 4, i * 5 + 16, 3);
          spark = (
            <svg width={colW} height={H} style={at(0, 0)}>
              <path d={path} fill="none" stroke={k.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sp} />
              <circle cx={last[0]} cy={last[1]} r={3} fill={k.accent} opacity={sp} />
            </svg>
          );
        }
        const up = (it.trend ?? 0) >= 0;
        const tCol = up ? k.good : k.warn;
        const tO = land(f, i * 5 + 2, i * 5 + 12, 3);
        return (
          <div key={i} style={at(i * colW, 0, { width: colW, height: H, opacity: itemO, transform: `translateY(${(1 - itemO) * 8}px)` })}>
            <Txt x={pad} y={blockTop + 15} s={15} kind="detail" c={k.dim} room={innerW}>{it.label}</Txt>
            <Count x={pad} y={blockTop + 84} s={vs} v={it.value * count} decimals={dec} before={it.before} after={it.after} kind="title" c={k.ink} />
            {it.trend !== undefined && (
              <>
                <Icon n={up ? 'trending-up' : 'trending-down'} s={17} sw={2} c={tCol} x={pad} y={blockTop + 98} style={{ opacity: tO }} />
                <Txt x={pad + 24} y={blockTop + 114} s={16} kind="detail" w={500} c={tCol} o={tO} room={Math.max(20, innerW - 24)}>{`${it.trend > 0 ? '+' : ''}${figure(it.trend, Number.isInteger(it.trend) ? 0 : 1)}%`}</Txt>
              </>
            )}
            {spark}
          </div>
        );
      })}
    </div>
  );
};

export const Page: React.FC<PageProps> = ({ f, x, y, w, h, title, under, Lead, badge, tabs, sections, stops }) => {
  const k = useSkin();
  const tops: number[] = [0];
  for (let i = 0; i < sections.length; i++) tops.push((tops[i] ?? 0) + (sections[i]?.h ?? 0));
  const maxSec = Math.max(0, sections.length - 1);
  let scroll = 0;
  let idx = 0;
  let prev = 0;
  for (const [frame, atSec] of stops) {
    const target = cl(Math.round(atSec), 0, maxSec);
    const e = scrollShape(f - frame);
    scroll += ((tops[target] ?? 0) - (tops[prev] ?? 0)) * e;
    idx += (target - prev) * e;
    prev = target;
  }

  const weight = k.weight ?? 500;
  const tabW = tabs.map((t) => wide(t, 26, k.voice, weight, -0.012));
  const sumTabs = tabW.reduce((a, b) => a + b, 0);
  const tabGap = tabs.length > 1 ? Math.min(36, Math.max(8, (w - PAD * 2 - sumTabs) / (tabs.length - 1))) : 0;
  const tabX: number[] = [];
  let curX = PAD;
  for (let i = 0; i < tabs.length; i++) {
    tabX.push(curX);
    curX += (tabW[i] ?? 0) + tabGap;
  }
  const ti = tabs.length ? cl(idx, 0, tabs.length - 1) : 0;
  const i0 = Math.min(tabs.length - 1, Math.floor(ti));
  const i1 = Math.min(tabs.length - 1, i0 + 1);
  const frac = ti - i0;
  const ux = tabs.length ? (tabX[i0] ?? PAD) + ((tabX[i1] ?? PAD) - (tabX[i0] ?? PAD)) * frac : 0;
  const uw = tabs.length ? (tabW[i0] ?? 0) + ((tabW[i1] ?? 0) - (tabW[i0] ?? 0)) * frac : 0;

  const badgeW = badge ? wide(badge, 16, k.detail, 500, 0.02) + 34 : 0;
  const titleX = Lead ? PAD + 86 + 26 : PAD;
  const titleRoom = Math.max(120, w - titleX - PAD - (badge ? badgeW + 24 : 0));
  const underRoom = Math.max(120, w - titleX - PAD);
  const contentW = Math.max(0, w - PAD * 2);
  const badgeTop = 66 - 46 * 0.36 - 17;

  return (
    <div style={at(x, y, { width: w, height: h, background: k.ground, borderRadius: k.corner, overflow: 'hidden', boxShadow: '0 28px 70px rgba(0,0,0,.32)' })}>
      <div style={at(0, 0, { width: w, height: HEAD, background: k.panel })}>
        {Lead && <div style={at(PAD, 22, { width: 86, height: 86 })}><Lead s={86} /></div>}
        <Txt x={titleX} y={66} s={46} kind="title" c={k.ink} room={titleRoom}>{title}</Txt>
        <Txt x={titleX} y={98} s={21} c={k.soft} room={underRoom}>{under}</Txt>
        {badge && (
          <div style={at(w - PAD - badgeW, badgeTop, { width: badgeW, height: 34, borderRadius: Math.min(17, k.corner * 0.7), background: tint(k.accent, 0.07), boxShadow: `inset 0 0 0 1.5px ${tint(k.accent, 0.8)}` })}>
            <Txt x={badgeW / 2} y={23} s={16} kind="detail" w={500} track={0.02} c={k.accent} a="c" room={badgeW - 18}>{badge}</Txt>
          </div>
        )}
        {tabs.map((t, i) => {
          const act = tabs.length > 1 ? cl(1 - Math.abs(ti - i), 0, 1) : 1;
          return (
            <React.Fragment key={i}>
              <Txt x={tabX[i] ?? PAD} y={156} s={26} w={weight} c={k.soft} room={(tabW[i] ?? 0) + 1}>{t}</Txt>
              {act > 0 && <Txt x={tabX[i] ?? PAD} y={156} s={26} w={weight} c={k.ink} o={act} room={(tabW[i] ?? 0) + 1}>{t}</Txt>}
            </React.Fragment>
          );
        })}
        {tabs.length > 0 && <div style={at(ux, 171, { width: uw, height: 3, borderRadius: 1.5, background: k.accent })} />}
        <div style={at(0, HEAD - 1.4, { width: w, height: 1.4, background: k.line })} />
      </div>
      <div style={at(0, HEAD, { width: w, height: Math.max(0, h - HEAD), overflow: 'hidden' })}>
        <div style={at(0, 0, { width: w, height: Math.max(0, tops[tops.length - 1] ?? 0), transform: `translateY(${SCROLL_TOP - scroll}px)` })}>
          {sections.map((s, i) => (
            <div key={i} style={at(PAD, tops[i] ?? 0, { width: contentW, height: s.h })}>
              <s.Body f={Math.max(0, f - s.at)} w={contentW} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
