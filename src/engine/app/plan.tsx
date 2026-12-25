// The larger pieces of a product's screens: a month, a day column, a board, an editor, files, a phone, a spark line, steps, a badge and people.
// It needs <App skin={...}> around it so the skin and fonts are in, and every part is drawn from its props and the frame alone.

import React from 'react';
import {at, Face, fits, Icon, Meter, Panel, Txt, useSkin, wide} from './core';
import {cl, land, tint, travel} from './skin';

const mid = (top: number, h: number, size: number) => top + h / 2 + size * 0.35;
const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** A month grid: `first` is the weekday of the 1st from Sunday (0), `on` are selected days, `marks` put a coloured dot on a day. */
export const Month: React.FC<{
  x: number;
  y: number;
  w: number;
  first: number;
  days: number;
  marks: {day: number; c?: string}[];
  on?: number[];
  title: string;
}> = ({x, y, w, first, days, marks, on = [], title}) => {
  const k = useSkin();
  const f0 = Math.round(cl(first, 0, 6));
  const nd = Math.floor(cl(days, 0, 31));
  const rows = Math.ceil((f0 + nd) / 7);
  const cw = w / 7;
  const ch = Math.max(36, cw * 0.84);
  const gridTop = 62;
  const markMap = new Map<number, string>();
  marks.forEach((m) => markMap.set(m.day, m.c ?? k.accent));
  const picked = new Set(on);
  return (
    <div style={at(x, y, {width: w, height: gridTop + rows * ch})}>
      <Txt x={0} y={24} s={24} w={600} room={Math.max(1, w)}>{title}</Txt>
      {WEEK.map((day, i) => (
        <Txt key={i} x={i * cw + cw / 2} y={51} s={15} kind="detail" w={500} c={k.dim} a="c">{day}</Txt>
      ))}
      {Array.from({length: nd}, (_, i) => {
        const day = i + 1;
        const slot = f0 + i;
        const col = slot % 7;
        const row = Math.floor(slot / 7);
        const cx = col * cw;
        const cy = gridTop + row * ch;
        const isOn = picked.has(day);
        const mark = markMap.get(day);
        const sq = Math.min(30, ch * 0.54, cw * 0.6);
        const sqLeft = cx + (cw - (sq + 11)) / 2;
        const sqTop = cy + (ch - sq) / 2;
        return (
          <React.Fragment key={day}>
            {isOn && <div style={at(cx + 3, cy + 2, {width: Math.max(0, cw - 6), height: Math.max(0, ch - 4), borderRadius: Math.min(11, k.corner * 0.45), background: tint(k.accent, 0.16)})} />}
            {mark ? (
              <>
                <div style={at(sqLeft, sqTop, {width: sq, height: sq, borderRadius: Math.min(8, k.corner * 0.35), background: tint(mark, 0.18)})} />
                <Txt x={sqLeft + sq / 2} y={sqTop + sq / 2 + 18 * 0.35} s={18} w={600} c={k.ink} a="c">{String(day)}</Txt>
                <div style={at(sqLeft + sq + 5, cy + ch / 2 - 3, {width: 6, height: 6, borderRadius: 6, background: mark})} />
              </>
            ) : (
              <Txt x={cx + cw / 2} y={cy + ch * 0.5 + 18 * 0.35} s={18} w={isOn ? 600 : 500} c={isOn ? k.ink : k.soft} a="c">{String(day)}</Txt>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** A day column with hour lines in detail and event blocks that grow in 4 frames apart. `from` and `to` are hours. */
export const Day: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  from: number;
  to: number;
  events: {at: number; len: number; title: string; line?: string; c?: string}[];
  f: number;
  start: number;
  now?: number;
}> = ({x, y, w, h, from, to, events, f, start, now}) => {
  const k = useSkin();
  const span = Math.max(0.001, to - from);
  const hourH = h / span;
  const gutter = Math.min(52, Math.max(36, w * 0.24));
  const colX = gutter;
  const colW = Math.max(1, w - gutter);
  const hours: number[] = [];
  for (let hr = Math.ceil(from); hr <= to + 1e-6; hr++) hours.push(hr);
  return (
    <div style={at(x, y, {width: w, height: h})}>
      {hours.map((hr) => {
        const yy = (hr - from) * hourH;
        return (
          <React.Fragment key={hr}>
            <div style={at(colX, yy - 0.65, {width: colW, height: 1.3, background: tint(k.ink, 0.10)})} />
            <Txt x={gutter - 10} y={yy + 15 * 0.35} s={15} kind="detail" c={k.dim} a="r">{String(hr)}</Txt>
          </React.Fragment>
        );
      })}
      {events.map((ev, i) => {
        const t = start + i * 4;
        const p = land(f, t, t + 9);
        if (p <= 0) return null;
        const top = (ev.at - from) * hourH + 2;
        const full = Math.max(4, ev.len * hourH - 4);
        const hh = full * p;
        if (hh <= 0.5) return null;
        const c = ev.c ?? k.accent;
        return (
          <div key={i} style={at(colX + 4, top, {width: Math.max(1, colW - 8), height: hh, opacity: Math.min(1, p * 1.5), borderRadius: Math.min(8, k.corner * 0.4), background: tint(c, 0.16), boxShadow: `inset 0 0 0 1.2px ${tint(c, 0.24)}`, overflow: 'hidden'})}>
            <div style={at(0, 0, {width: 3, height: hh, background: c})} />
            <Txt x={12} y={27} s={21} w={600} c={k.ink} room={Math.max(1, colW - 30)}>{ev.title}</Txt>
            {ev.line && <Txt x={12} y={47} s={17} kind="detail" c={k.soft} room={Math.max(1, colW - 30)}>{ev.line}</Txt>}
          </div>
        );
      })}
      {now !== undefined && now >= from && now <= to && (() => {
        const yy = (now - from) * hourH;
        return (
          <>
            <div style={at(colX, yy - 1, {width: colW, height: 2, borderRadius: 1, background: k.accent})} />
            <div style={at(colX - 4, yy - 4, {width: 8, height: 8, borderRadius: 8, background: k.accent})} />
          </>
        );
      })()}
    </div>
  );
};

/** Overlapping faces of `names`, with an optional `+more` circle at the end; the leftmost face sits on top. */
export const People: React.FC<{x: number; y: number; s: number; names: string[]; more?: number}> = ({x, y, s, names, more}) => {
  const k = useSkin();
  const extra = more !== undefined && more > 0 ? more : 0;
  const count = names.length + (extra ? 1 : 0);
  if (!count) return null;
  const step = s * 0.76;
  const ring = Math.max(1.5, s * 0.055);
  const fs = Math.max(15, s * 0.34);
  const initials = (name: string) => name.split(/\s+/).map((w) => w[0] ?? '').join('').slice(0, 2).toUpperCase();
  return (
    <div style={at(x, y, {width: s + (count - 1) * step, height: s})}>
      {names.map((name, i) => (
        <div key={i} style={at(i * step, 0, {width: s, height: s, borderRadius: s, boxShadow: `0 0 0 ${ring}px ${k.panel}`, zIndex: count - i})}>
          <Face x={0} y={0} s={s} name={name}>
            <span style={{fontFamily: k.voice, fontWeight: 600, fontSize: s * 0.34, color: k.soft, letterSpacing: '-0.01em', lineHeight: 1}}>{initials(name)}</span>
          </Face>
        </div>
      ))}
      {extra > 0 && (
        <div style={at(names.length * step, 0, {width: s, height: s, borderRadius: s, background: k.raised, boxShadow: `inset 0 0 0 1.3px ${k.line}, 0 0 0 ${ring}px ${k.panel}`, zIndex: 1})}>
          <Txt x={s / 2} y={s / 2 + fs * 0.35} s={fs} kind="detail" w={600} a="c" c={k.soft}>{`+${extra}`}</Txt>
        </div>
      )}
    </div>
  );
};

export type BoardCard = {title: string; line?: string; tag?: string; who?: string[]; c?: string};
export type BoardColumn = {title: string; count: number; cards: BoardCard[]};
export type BoardMove = {from: [number, number]; to: [number, number]; at: number; frames?: number};

const CardView: React.FC<{x: number; y: number; w: number; card: BoardCard; lift: number}> = ({x, y, w, card, lift}) => {
  const k = useSkin();
  const col = card.c ?? k.accent;
  const who = card.who ?? [];
  const faceS = 24;
  const pw = who.length ? faceS + (who.length - 1) * faceS * 0.76 : 0;
  const tagAvail = Math.max(1, w - 28 - (pw ? pw + 8 : 0));
  const tag = card.tag;
  const tagFs = tag ? fits(tag, Math.max(1, tagAvail - 16), 15, k.detail, 500, 0) : 15;
  const tagW = tag ? wide(tag, tagFs, k.detail, 500, 0) + 16 : 0;
  return (
    <div
      style={at(x, y, {
        width: w,
        height: 112,
        borderRadius: Math.min(16, k.corner * 0.7),
        background: k.panel,
        boxShadow: `inset 0 0 0 1.4px ${k.line}, 0 ${2 + 14 * lift}px ${6 + 28 * lift}px rgba(0,0,0,${0.08 + 0.22 * lift}), 0 1px 3px rgba(0,0,0,.10)`,
        transform: `rotate(${2 * lift}deg) scale(${1 + 0.03 * lift})`,
        zIndex: lift > 0 ? 5 : 1,
      })}
    >
      <Txt x={14} y={36} s={24} w={600} room={Math.max(1, w - 28)}>{card.title}</Txt>
      {card.line && <Txt x={14} y={57} s={15} kind="detail" c={k.soft} room={Math.max(1, w - 28)}>{card.line}</Txt>}
      {tag && (
        <div style={at(14, 76, {width: tagW, height: 24, borderRadius: 7, background: tint(col, 0.15), boxShadow: `inset 0 0 0 1px ${tint(col, 0.25)}`})}>
          <Txt x={tagW / 2} y={12 + tagFs * 0.35} s={tagFs} kind="detail" w={500} a="c" c={col}>{tag}</Txt>
        </div>
      )}
      {who.length > 0 && <People x={w - 14 - pw} y={76} s={faceS} names={who} />}
    </div>
  );
};

/** A kanban board; a card in `move` lifts 2 degrees, travels there along `travel`, and the rest make room without a jump. */
export const Board: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  f: number;
  columns: BoardColumn[];
  move?: BoardMove;
}> = ({x, y, w, h, f, columns, move}) => {
  const k = useSkin();
  const n = Math.max(1, columns.length);
  const gap = 16;
  const colW = (w - gap * (n - 1)) / n;
  const head = 58;
  const cardH = 112;
  const cgap = 12;
  const slot = (ci: number, ri: number): [number, number] => [ci * (colW + gap) + 12, head + ri * (cardH + cgap)];
  type Id = {c: number; r: number};
  const orig: Id[][] = columns.map((col, ci) => col.cards.map((_, ri) => ({c: ci, r: ri})));
  let ok = false;
  let fc = 0;
  let fr = 0;
  let tc = 0;
  let tr = 0;
  let begin = 0;
  let frames = 20;
  if (move) {
    fc = Math.round(move.from[0]);
    fr = Math.round(move.from[1]);
    tc = Math.round(move.to[0]);
    tr = Math.round(move.to[1]);
    const src = columns[fc];
    const dst = columns[tc];
    if (src && dst && fc >= 0 && tc >= 0 && fc < columns.length && tc < columns.length && fr >= 0 && fr < src.cards.length) {
      ok = true;
      begin = move.at;
      frames = Math.max(1, move.frames ?? 20);
    }
  }
  const finalIds: Id[][] = orig.map((list) => list.slice());
  if (ok) {
    const srcList = finalIds[fc];
    if (srcList) {
      const idx = srcList.findIndex((id) => id.c === fc && id.r === fr);
      if (idx >= 0) srcList.splice(idx, 1);
    }
    const dstList = finalIds[tc];
    if (dstList) {
      const ins = Math.round(cl(tr, 0, dstList.length));
      dstList.splice(ins, 0, {c: fc, r: fr});
    }
  }
  const dest = new Map<string, {ci: number; row: number}>();
  finalIds.forEach((list, ci) => list.forEach((id, row) => dest.set(`${id.c},${id.r}`, {ci, row})));
  const t = ok ? land(f, begin, begin + frames) : 1;
  const rise = Math.min(6, Math.max(1, frames / 2));
  const up = ok ? land(f, begin, begin + rise) * (1 - land(f, begin + frames - rise, begin + frames)) : 0;
  const movedKey = `${fc},${fr}`;
  const movedCard = ok ? columns[fc]?.cards[fr] : undefined;
  const movedStart = slot(fc, fr);
  const movedFin = dest.get(movedKey) ?? {ci: fc, row: fr};
  const movedEnd = slot(movedFin.ci, movedFin.row);
  const stops: [number, number, number][] = [[begin, movedStart[0], movedStart[1]], [begin + frames, movedEnd[0], movedEnd[1]]];
  const pos = ok ? travel(f, stops, 0.1) : movedStart;
  const cardW = Math.max(1, colW - 24);
  return (
    <div style={at(x, y, {width: w, height: h})}>
      {columns.map((col, ci) => {
        const left = ci * (colW + gap);
        const count = String(col.count);
        const pillW = Math.max(28, wide(count, 15, k.detail, 500, 0) + 16);
        return (
          <React.Fragment key={ci}>
            <div style={at(left, 0, {width: colW, height: h, borderRadius: k.corner, background: tint(k.ink, 0.045), boxShadow: `inset 0 0 0 1.4px ${tint(k.ink, 0.07)}`})} />
            <Txt x={left + 14} y={38} s={24} w={600} room={Math.max(1, colW - 28 - pillW - 8)}>{col.title}</Txt>
            <div style={at(left + colW - 14 - pillW, 14, {width: pillW, height: 24, borderRadius: 12, background: tint(k.ink, 0.07)})}>
              <Txt x={pillW / 2} y={12 + 15 * 0.35} s={15} kind="detail" w={500} a="c" c={k.soft}>{count}</Txt>
            </div>
          </React.Fragment>
        );
      })}
      {columns.map((col, ci) =>
        col.cards.map((card, ri) => {
          if (ok && ci === fc && ri === fr) return null;
          const oldP = slot(ci, ri);
          const to = ok ? dest.get(`${ci},${ri}`) ?? {ci, row: ri} : {ci, row: ri};
          const newP = slot(to.ci, to.row);
          return (
            <CardView
              key={`${ci}-${ri}`}
              x={oldP[0] + (newP[0] - oldP[0]) * t}
              y={oldP[1] + (newP[1] - oldP[1]) * t}
              w={cardW}
              card={card}
              lift={0}
            />
          );
        }),
      )}
      {ok && movedCard && <CardView x={pos[0]} y={pos[1]} w={cardW} card={movedCard} lift={up} />}
    </div>
  );
};

export type CodeRole = 'soft' | 'accent' | 'good' | 'warn';
export type CodeSpan = {text: string; c?: CodeRole};
export type CodeLine = CodeSpan[];

/** An editor: lines arrive 1.5 frames apart, or type at 60 letters a second; `marks` are 1-based lines tinted with good. */
export const Code: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  lines: CodeLine[];
  f: number;
  from: number;
  name?: string;
  typed?: boolean;
  marks?: number[];
  /** Letter size; 22 is the default and scales the line height (36) and line numbers (17) with it. */
  size?: number;
}> = ({x, y, w, h, lines, f, from, name, typed, marks = [], size = 22}) => {
  const k = useSkin();
  const head = name ? 44 : 0;
  const base = Math.max(1, size);
  const unit = base / 22;
  const lineH = 36 * unit;
  const numS = 17 * unit;
  const codeX = 66;
  const room = Math.max(1, w - codeX - 18);
  const role = (c?: CodeRole) => (c === 'soft' ? k.soft : c === 'accent' ? k.accent : c === 'good' ? k.good : c === 'warn' ? k.warn : k.ink);
  const reveal = typed ? Math.max(0, Math.floor((f - from) * 2)) : Infinity;
  let used = 0;
  const rows: React.ReactNode[] = [];
  lines.forEach((line, i) => {
    const len = line.reduce((sum, sp) => sum + sp.text.length, 0);
    const startChars = used;
    used += len;
    let shownCount = len;
    let o = 1;
    if (typed) {
      shownCount = Math.min(len, Math.max(0, reveal - startChars));
      if (shownCount <= 0) return;
      const lineFrame = from + startChars / 2;
      o = land(f, lineFrame, lineFrame + 5);
    } else {
      const t = from + i * 1.5;
      if (f < t) return;
      o = land(f, t, t + 8);
      if (o <= 0) return;
    }
    const top = head + 14 + i * lineH;
    const shownSpans: CodeSpan[] = [];
    let left = shownCount;
    for (const sp of line) {
      if (left <= 0) break;
      const piece = sp.text.slice(0, left);
      if (piece) shownSpans.push({text: piece, c: sp.c});
      left -= piece.length;
    }
    const flat = shownSpans.map((sp) => sp.text).join('');
    const fs = Math.max(15, fits(flat, room, base, k.detail, 400, 0));
    const baseY = top + lineH / 2 + fs * 0.35;
    rows.push(
      <React.Fragment key={i}>
        {marks.includes(i + 1) && <div style={at(0, top, {width: w, height: lineH, background: tint(k.good, 0.12)})} />}
        <Txt x={46} y={top + lineH / 2 + numS * 0.35} s={numS} kind="detail" w={400} c={k.dim} a="r" o={o}>{String(i + 1)}</Txt>
        <Txt x={codeX} y={baseY} s={fs} kind="detail" w={400} o={o} style={{width: room, overflow: 'hidden', transform: `translateY(${(1 - o) * 4}px)`}}>
          {shownSpans.map((sp, si) => <span key={si} style={{color: role(sp.c)}}>{sp.text}</span>)}
        </Txt>
      </React.Fragment>,
    );
  });
  return (
    <Panel x={x} y={y} w={w} h={h} style={{overflow: 'hidden'}}>
      {name && (
        <>
          <Txt x={18} y={28} s={16} kind="detail" c={k.soft} room={Math.max(1, w - 36)}>{name}</Txt>
          <div style={at(0, 43.5, {width: w, height: 1.3, background: k.line})} />
        </>
      )}
      {rows}
    </Panel>
  );
};

/** File rows with an icon and an upload meter; `p` defaults to 0 while a file waits. */
export const Files: React.FC<{x: number; y: number; w: number; items: {name: string; line: string; icon?: string; p?: number}[]}> = ({x, y, w, items}) => {
  const k = useSkin();
  const rowH = 68;
  const meterW = Math.max(60, Math.min(170, w * 0.24));
  const textRoom = Math.max(1, w - 56 - meterW - 34);
  return (
    <div style={at(x, y, {width: w, height: items.length * rowH})}>
      {items.map((it, i) => {
        const top = i * rowH;
        return (
          <React.Fragment key={i}>
            <div style={at(0, top + 14, {width: 40, height: 40, borderRadius: Math.min(11, k.corner * 0.5), background: tint(k.accent, 0.13)})}>
              <Icon n={it.icon ?? 'file'} s={22} c={k.accent} x={9} y={9} />
            </div>
            <Txt x={56} y={top + 36} s={24} room={textRoom}>{it.name}</Txt>
            <Txt x={56} y={top + 56} s={15} kind="detail" c={k.soft} room={textRoom}>{it.line}</Txt>
            <Meter x={w - meterW} y={top + 31} w={meterW} h={6} p={cl(it.p ?? 0)} />
            {i < items.length - 1 && <div style={at(0, top + rowH - 0.7, {width: w, height: 1.3, background: k.line})} />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/**
 * A phone seen from the front: a thin metal edge, an island, a status bar and children in a 390-unit wide screen.
 * The screen is laid out in 390 units and scaled with a CSS transform, never CSS zoom. Children start below the app bar,
 * or below the status bar when there is none, and end above the tab bar when `bar` is given.
 */
export const Phone: React.FC<{
  x: number;
  y: number;
  h: number;
  children?: React.ReactNode;
  time?: string;
  title?: string;
  back?: boolean;
  bar?: {icons: string[]; on: number};
}> = ({x, y, h, children, time = '9:41', title, back, bar}) => {
  const k = useSkin();
  const w = h * 0.485;
  const edge = Math.max(6, w * 0.03);
  const r = w * 0.135;
  const sw = w - edge * 2;
  const sh = h - edge * 2;
  const scale = sw / 390;
  const unitsH = sh / scale;
  const statusH = 54;
  const appH = title || back ? 92 : 0;
  const tabH = bar ? 82 : 0;
  const contentTop = statusH + appH;
  const contentH = Math.max(0, unitsH - contentTop - tabH);
  const metal = `linear-gradient(145deg, color-mix(in oklab, ${k.ink} 58%, ${k.raised}), color-mix(in oklab, ${k.ink} 86%, ${k.raised}))`;
  const tabs = bar?.icons ?? [];
  const onTab = bar ? Math.round(cl(bar.on, 0, Math.max(0, tabs.length - 1))) : -1;
  return (
    <div
      style={at(x, y, {
        width: w,
        height: h,
        borderRadius: r,
        background: metal,
        boxShadow: `0 ${h * 0.03}px ${h * 0.07}px rgba(0,0,0,.30), 0 2px 6px rgba(0,0,0,.16), inset 0 1.5px 0 rgba(255,255,255,.24), inset 0 0 ${edge}px rgba(0,0,0,.28)`,
      })}
    >
      <div style={at(edge, edge, {width: sw, height: sh, borderRadius: Math.max(0, r - edge), background: k.ground, overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.22)'})}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 390, height: unitsH, transform: `scale(${scale})`, transformOrigin: '0 0', background: k.ground}}>
          <Txt x={28} y={33} s={15} kind="detail" w={600} c={k.ink}>{time}</Txt>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={at(284 + i * 5, 34 - (4 + i * 3), {width: 3, height: 4 + i * 3, borderRadius: 1, background: k.ink})} />
          ))}
          <Icon n="wifi" s={17} c={k.ink} x={309} y={18.5} />
          <div style={at(334, 21, {width: 24, height: 12, borderRadius: 3.6, boxShadow: `inset 0 0 0 1.5px ${k.ink}`})} />
          <div style={at(336.8, 23.8, {width: 18, height: 6.4, borderRadius: 1.4, background: k.ink})} />
          <div style={at(359.5, 24.5, {width: 2, height: 5, borderRadius: 1, background: k.ink})} />
          <div style={at(139, 11, {width: 112, height: 32, borderRadius: 16, background: '#050505', zIndex: 2})} />
          {(title || back) && (
            <>
              {back && <Icon n="chevron-left" s={26} c={k.ink} x={18} y={98.5} />}
              {title && <Txt x={back ? 52 : 22} y={122} s={30} w={600} room={Math.max(1, 390 - (back ? 52 : 22) - 22)}>{title}</Txt>}
            </>
          )}
          <div style={at(0, contentTop, {width: 390, height: contentH, overflow: 'hidden'})}>{children}</div>
          {bar && (
            <div style={at(0, unitsH - tabH, {width: 390, height: tabH, background: k.ground, boxShadow: `inset 0 1.3px 0 ${tint(k.ink, 0.1)}`})}>
              {tabs.map((name, i) => {
                const slot = 390 / Math.max(1, tabs.length);
                const cx = slot * (i + 0.5);
                return <Icon key={i} n={name} s={26} c={i === onTab ? k.accent : k.soft} x={cx - 13} y={41 - 13} />;
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/** A small line chart drawn up to `p`, optionally filled under the line. */
export const Spark: React.FC<{x: number; y: number; w: number; h: number; values: number[]; p: number; c?: string; fill?: boolean}> = ({x, y, w, h, values, p, c, fill}) => {
  const k = useSkin();
  const v = cl(p);
  if (values.length < 2 || v <= 0 || w <= 0 || h <= 0) return null;
  const col = c ?? k.accent;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const range = hi - lo || 1;
  const pad = Math.min(4, w / 4, h / 4);
  const pts: [number, number][] = values.map((val, i): [number, number] => [
    pad + ((w - pad * 2) * i) / (values.length - 1),
    h - pad - (h - pad * 2) * ((val - lo) / range),
  ]);
  let drawn: [number, number][] = [pts[0]];
  if (v >= 1) {
    drawn = pts.slice();
  } else {
    const lens: number[] = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      lens.push(d);
      total += d;
    }
    const target = total * v;
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const d = lens[i - 1];
      if (acc + d <= target + 1e-6) {
        drawn.push(b);
        acc += d;
      } else {
        const u = d > 0 ? (target - acc) / d : 0;
        drawn.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
        break;
      }
    }
  }
  const line = drawn.map((pt, i) => `${i ? 'L' : 'M'}${pt[0].toFixed(2)} ${pt[1].toFixed(2)}`).join('');
  const last = drawn[drawn.length - 1];
  const area = fill && drawn.length > 1 ? `${line}L${last[0].toFixed(2)} ${h}L${drawn[0][0].toFixed(2)} ${h}Z` : '';
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={at(x, y, {overflow: 'visible'})}>
      {area && <path d={area} fill={tint(col, 0.14)} />}
      <path d={line} fill="none" stroke={col} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      {last && <circle cx={last[0]} cy={last[1]} r={3} fill={col} />}
    </svg>
  );
};

/** Step dots; `on` is the current step index and may sit between two. */
export const Dots: React.FC<{x: number; y: number; n: number; on: number}> = ({x, y, n, on}) => {
  const k = useSkin();
  const count = Math.max(0, Math.floor(n));
  if (!count) return null;
  const d = 10;
  const gap = 10;
  return (
    <div style={at(x, y, {width: count * d + (count - 1) * gap, height: d})}>
      {Array.from({length: count}, (_, i) => {
        const v = cl(1 - Math.abs(i - on));
        return (
          <React.Fragment key={i}>
            <div style={at(i * (d + gap), 0, {width: d, height: d, borderRadius: d, background: tint(k.ink, 0.18)})} />
            {v > 0 && <div style={at(i * (d + gap), 0, {width: d, height: d, borderRadius: d, background: k.accent, opacity: v})} />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** A small detail badge in the colour given, or the accent. */
export const Badge: React.FC<{x: number; y: number; text: string; c?: string}> = ({x, y, text, c}) => {
  const k = useSkin();
  const col = c ?? k.accent;
  const w = wide(text, 15, k.detail, 500, 0) + 18;
  return (
    <div style={at(x, y, {width: w, height: 24, borderRadius: 12, background: tint(col, 0.15), boxShadow: `inset 0 0 0 1px ${tint(col, 0.25)}`})}>
      <Txt x={w / 2} y={12 + 15 * 0.35} s={15} kind="detail" w={500} a="c" c={col}>{text}</Txt>
    </div>
  );
};
