// A table that fills itself cell by cell and can open a gap at one row for a page. It draws its own panel and takes every word and number through props.

import React from 'react';
import {Face, Icon, Meter, Panel, Txt, at, fits, useSkin, wide} from './core';
import {cl, figure, go, keyed, land, settling, tint} from './skin';
import {rand} from '../motion';

export type Column = {
  head: string;
  w: number;
  kind?: 'name' | 'text' | 'figure' | 'score' | 'meter' | 'state';
  a?: 'l' | 'r';
};

export type Cells = readonly (string | number)[];

/** The row that opens, the frame its gap starts to grow and the final height of the gap under it. */
export type Open = {row: number; at: number; to: number};

export type SheetProps = {
  f: number;
  from: number;
  x: number;
  y: number;
  w: number;
  head?: {big: string; small: string};
  bar?: {left: string; right: string};
  columns: readonly Column[];
  rows: readonly Cells[];
  /** Rows visible at once, default 10. */
  shown?: number;
  /** Height of one row in px, default 58. */
  rowH?: number;
  /** Marks one row in the accent from frame at. */
  hot?: {row: number; at: number};
  open?: Open;
  /** Draws the leading square of a name cell; the initials are used when it is left out. */
  Lead?: React.FC<{row: number; s: number}>;
  /** Frame from which the whole sheet fades out over 8 frames. */
  out?: number;
};

const PAD = 22;
const AIR = 28;
const BAR_H = 40;
const HEAD_H = 44;
const RULE = 1.4;

/** How far the gap under the open row has opened at frame f; zero before it opens. */
export const openGap = (f: number, open?: {at: number; to: number; row?: number}): number => {
  if (!open) return 0;
  const {at, to} = open;
  return keyed(f, [[at, 0], [at + 4, 0.03 * to], [at + 8, 0.16 * to], [at + 11, 0.45 * to], [at + 14, to]]);
};

/** The y of the lower edge of the open row at frame f, where the page starts. */
export const openTop = (p: Pick<SheetProps, 'y' | 'head' | 'bar' | 'rowH'>, open: Open, f: number): number => {
  const tableTop = p.y + (p.head ? 170 : 0);
  const topH = (p.bar ? BAR_H : 0) + HEAD_H;
  return tableTop + topH + (open.row + 1) * (p.rowH ?? 58) - openGap(f, open) / 3;
};

/** A number with thousands commas, keeping the decimals it was given. */
const num = (v: string | number) => {
  if (typeof v === 'string') return v;
  const d = (String(v).split('.')[1] ?? '').length;
  return figure(v, d);
};

/** A score always with one decimal, so 4.6 does not arrive as 4.6000000000000005. */
const scoreText = (v: string | number) => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n.toFixed(1) : String(v);
};

/** One cell of a row: its waiting bar, then its kind of value settling in. */
const Cell: React.FC<{
  f: number;
  r: number;
  c: number;
  v: string | number;
  col: Column;
  colLeft: number;
  cw: number;
  rowH: number;
  rowAt: number;
  Lead?: React.FC<{row: number; s: number}>;
}> = ({f, r, c, v, col, colLeft, cw, rowH, rowAt, Lead}) => {
  const k = useSkin();
  const kind = col.kind ?? 'text';
  const right = col.a === 'r';
  const anchor = right ? colLeft + cw : colLeft;
  const at0 = rowAt + 1.35 * c;
  const base = rowH * 0.62;
  const seed = r * 37 + c * 11 + 3;
  const barO = c > 0 ? land(f, rowAt, rowAt + 6) * (1 - go(f, at0, at0 + 5)) : 0;
  const bw = Math.max(0, cw) * (0.55 + 0.25 * rand(seed + 101));
  const bar = barO > 0 ? (
    <div style={at(right ? anchor - bw : anchor, (rowH - 11) / 2, {width: bw, height: 11, background: tint(k.ink, 0.14), opacity: barO})} />
  ) : null;
  if (f < at0) return bar;
  const settle = (text: string) => settling(text, f, at0, 6, seed);
  const room = Math.max(1, cw);

  if (kind === 'name') {
    const text = String(v);
    const sq = rowH * 0.62;
    const gap = 12;
    const textRoom = Math.max(1, cw - sq - gap);
    const wgt = k.weight ?? 500;
    const size = fits(text, textRoom, 24, k.voice, wgt, -0.012);
    const tw = wide(text, size, k.voice, wgt, -0.012);
    const start = right ? anchor - (sq + gap + tw) : anchor;
    const faceO = land(f, at0, at0 + 8);
    return (
      <>
        {bar}
        <div style={at(start, (rowH - sq) / 2, {width: sq, height: sq, opacity: faceO})}>
          {Lead ? <Lead row={r} s={sq} /> : <Face x={0} y={0} s={sq} name={text} round={false} />}
        </div>
        <Txt x={start + sq + gap} y={base} s={size} c={k.ink} room={textRoom}>{settle(text)}</Txt>
      </>
    );
  }

  if (kind === 'text') {
    return (
      <>
        {bar}
        <Txt x={anchor} y={base} s={21} c={k.ink} o={0.88} a={col.a ?? 'l'} room={room}>{settle(String(v))}</Txt>
      </>
    );
  }

  if (kind === 'figure') {
    return (
      <>
        {bar}
        <Txt x={anchor} y={base} s={20} kind="detail" a={col.a ?? 'l'} room={room}>{settle(num(v))}</Txt>
      </>
    );
  }

  if (kind === 'score') {
    const text = scoreText(v);
    const st = 16;
    const gap = 7;
    const textRoom = Math.max(1, cw - st - gap);
    const size = fits(text, textRoom, 20, k.detail, 400, 0);
    const tw = wide(text, size, k.detail, 400, 0);
    const start = right ? anchor - (st + gap + tw) : anchor;
    const starO = land(f, at0, at0 + 6);
    return (
      <>
        {bar}
        <Icon n="star" s={st} c={k.warn} sw={1.8} x={start} y={base - 7 - st / 2} style={{opacity: starO, fill: k.warn}} />
        <Txt x={start + st + gap} y={base} s={size} kind="detail" room={textRoom}>{settle(text)}</Txt>
      </>
    );
  }

  if (kind === 'meter') {
    const val = typeof v === 'number' ? v : Number(v);
    const p = Number.isFinite(val) ? cl(val, 0, 1) : 0;
    const text = `${figure(Math.round(p * 100))}%`;
    const mw = 90;
    const gap = 10;
    const textRoom = Math.max(1, cw - mw - gap);
    const size = fits(text, textRoom, 20, k.detail, 400, 0);
    const tw = wide(text, size, k.detail, 400, 0);
    const start = right ? anchor - (mw + gap + tw) : anchor;
    const meterO = land(f, at0, at0 + 6);
    const fill = p * land(f, at0, at0 + 10, 3);
    return (
      <>
        {bar}
        <div style={at(0, 0, {opacity: meterO})}>
          <Meter x={start} y={base - 11} w={mw} h={8} p={fill} />
        </div>
        <Txt x={start + mw + gap} y={base} s={size} kind="detail" room={textRoom}>{settle(text)}</Txt>
      </>
    );
  }

  const raw = String(v);
  const bang = raw.endsWith('!');
  const word = bang ? raw.slice(0, -1) : raw;
  const colour = bang ? k.good : k.soft;
  const dot = 8;
  const gap = 9;
  const textRoom = Math.max(1, cw - dot - gap);
  const wgt = k.weight ?? 500;
  const size = fits(word, textRoom, 21, k.voice, wgt, -0.012);
  const tw = wide(word, size, k.voice, wgt, -0.012);
  const start = right ? anchor - (dot + gap + tw) : anchor;
  const dotO = land(f, at0, at0 + 6);
  return (
    <>
      {bar}
      <div style={at(start, base - 7 - dot / 2, {width: dot, height: dot, borderRadius: dot / 2, background: colour, opacity: dotO})} />
      <Txt x={start + dot + gap} y={base} s={size} c={colour} room={textRoom}>{settle(word)}</Txt>
    </>
  );
};

/** A table that fills row by row and cell by cell, with a title above it, a summary bar and an optional page opening through it. */
export const Sheet: React.FC<SheetProps> = ({f, from, x, y, w, head, bar, columns, rows, shown = 10, rowH = 58, hot, open, Lead, out}) => {
  const k = useSkin();
  const outP = out === undefined ? 0 : go(f, out, out + 8);
  if (outP >= 1) return null;

  const gap = openGap(f, open);
  const up = gap / 3;
  const grow = land(f, from, from + 14, 4);
  const n = Math.max(0, Math.min(rows.length, Math.floor(shown)));
  const barH = bar ? BAR_H : 0;
  const tableTop = y + (head ? 170 : 0);
  const headerY = tableTop - up + barH;
  const rowsTop = tableTop + barH + HEAD_H;
  const rowsH = n * rowH;
  const topH = barH + HEAD_H;
  const panelTop = tableTop - up;
  const panelH = topH + rowsH * grow;

  const avail = Math.max(0, w - PAD * 2);
  const airTotal = AIR * Math.max(0, columns.length - 1);
  const total = columns.reduce((s, c) => s + c.w, 0);
  const usable = Math.max(0, avail - airTotal);
  const scale = total > 0 ? Math.min(1, usable / total) : 0;
  const colX: number[] = [];
  const colW: number[] = [];
  let cursor = 0;
  columns.forEach((c, i) => {
    colX.push(cursor);
    const width = c.w * scale;
    colW.push(width);
    cursor += width + (i < columns.length - 1 ? AIR : 0);
  });

  const split = open && gap > 0 ? openTop({y, head, bar, rowH}, open, f) : undefined;
  const upperH = split === undefined ? panelH : Math.max(0, Math.min(panelH, split - panelTop));
  const lowerH = split === undefined ? 0 : Math.max(0, panelH - upperH);
  const wrapTop = rowsTop - up;
  const wrapH = rowsH + gap;
  const maskP = open ? 1 - land(f, open.at, open.at + 8) : 1;
  const fade = Math.min(wrapH, 1.5 * rowH * maskP);
  // The black is only the mask channel; the rows fade into the panel behind them.
  const mask = fade > 0.01
    ? `linear-gradient(to bottom, rgba(0,0,0,1) calc(100% - ${fade.toFixed(2)}px), rgba(0,0,0,0) 100%)`
    : undefined;
  const wrapStyle = at(x, wrapTop, {width: w, height: wrapH, maskImage: mask, WebkitMaskImage: mask});
  const barTop = tableTop - up;
  const barRoom = Math.max(20, (w - PAD * 2 - 16) / 2);

  return (
    <div style={at(0, 0, {width: 1920, height: 1080, opacity: 1 - outP})}>
      {split === undefined ? (
        <Panel x={x} y={panelTop} w={w} h={panelH} />
      ) : (
        <>
          <Panel x={x} y={panelTop} w={w} h={upperH} />
          {lowerH > 0 && <Panel x={x} y={split + gap} w={w} h={lowerH} />}
        </>
      )}

      {head && (
        <>
          <Txt x={x + w / 2} y={y + 124 - up} s={118} kind="title" a="c" room={Math.max(1, w)}>{settling(head.big, f, from, 9)}</Txt>
          <Txt x={x + w / 2} y={y + 14 - up} s={17} kind="detail" c={k.accent} track={0.12} a="c" room={Math.max(1, w)}>{head.small}</Txt>
        </>
      )}

      {bar && (
        <>
          <div style={at(x, barTop, {width: w, height: BAR_H, borderRadius: `${k.corner}px ${k.corner}px 0 0`, background: tint(k.accent, 0.1), boxShadow: `inset 0 0 0 ${RULE}px ${tint(k.accent, 0.4)}`})} />
          <Txt x={x + PAD} y={barTop + 26} s={16} kind="detail" c={k.accent} room={barRoom}>{bar.left}</Txt>
          <Txt x={x + w - PAD} y={barTop + 26} s={16} kind="detail" c={k.soft} a="r" room={barRoom}>{bar.right}</Txt>
        </>
      )}

      {columns.map((col, i) => {
        const a = col.a ?? 'l';
        const left = PAD + (colX[i] ?? 0);
        const cw = colW[i] ?? 0;
        const anchor = a === 'r' ? left + cw : left;
        return (
          <Txt key={i} x={x + anchor} y={headerY + 27} s={14} kind="detail" c={k.dim} track={0.06} a={a} room={Math.max(1, cw)}>{col.head}</Txt>
        );
      })}
      <div style={at(x + PAD, headerY + HEAD_H - RULE, {width: Math.max(0, w - PAD * 2), height: RULE, background: k.line})} />

      {n > 0 && (
        <div style={wrapStyle}>
          {rows.slice(0, n).map((row, r) => {
            const rowAt = from + 6 + 1.7 * r;
            const rowY = r * rowH + (open && r > open.row ? gap : 0);
            const ruleO = land(f, rowAt, rowAt + 6);
            const hp = hot && hot.row === r ? land(f, hot.at, hot.at + 4) : 0;
            return (
              <div key={r} style={at(0, rowY, {width: w, height: rowH})}>
                {hp > 0 && (
                  <div style={at(2, 2, {width: Math.max(0, w - 4), height: Math.max(0, rowH - 4), borderRadius: Math.min(8, k.corner * 0.6), background: tint(k.accent, 0.16 * hp), boxShadow: `inset 0 0 0 ${RULE}px ${tint(k.accent, hp)}`})} />
                )}
                {columns.map((col, c) => {
                  if (c >= row.length) return null;
                  return (
                    <Cell key={c} f={f} r={r} c={c} v={row[c]} col={col} colLeft={PAD + (colX[c] ?? 0)} cw={colW[c] ?? 0} rowH={rowH} rowAt={rowAt} Lead={Lead} />
                  );
                })}
                <div style={at(PAD, rowH - RULE, {width: Math.max(0, w - PAD * 2), height: RULE, background: k.line, opacity: ruleO})} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
