import React from 'react';
import {at, Chip, chipWidth, Count, Face, Icon, Txt, useSkin, wide} from './core';
import {cl, land, tap, tint, type Skin, type Spot} from './skin';

// A list of results at work: a big count, a label, an optional search line and stacked rows that arrive, reorder when a stage
// filters them, and can be picked out of the rest. It needs a panel ground behind it and takes every word through props.

/** One row's content: a face or a drawing, a name, a second line, and optional right-hand data, tag or score. */
export type Entry = {
  name: string;
  /** Colour of the initials square when there is no Art. */
  face?: string;
  /** A drawing drawn in a 56 px square, used instead of the initials. */
  Art?: React.FC<{s: number}>;
  line: string;
  right?: string;
  rightLine?: string;
  tag?: string;
  /** 0 to 5: five stars and the number before the second line. */
  score?: number;
};

/** One state of the list: when it starts, the count it shows and the order of its rows. */
export type Stage = {
  at: number;
  count: number;
  /** Index of the filter chip this stage ticks, if any. */
  tick?: number;
  /** Indices into entries, the order shown after this stage. */
  rows: readonly number[];
};

const PAD = 28;
const FACE = 56;
const GAP = 18;
const TX = PAD + FACE + GAP;
const RIGHT = 144;
const COLGAP = 20;
const ROW = 84;
const FADE = ROW * 1.5;
const CHIP_GAP = 14;
const PICK_IN = 12;
const TAG_S = 15;
const TAG_H = 26;

const Row: React.FC<{k: Skin; w: number; e: Entry; pickP?: number}> = ({k, w, e, pickP = 0}) => {
  const score = e.score;
  const num = score === undefined ? '' : score.toFixed(1);
  const numW = score === undefined ? 0 : wide(num, 17, k.detail, 400);
  const midR = w - PAD - RIGHT - COLGAP;
  const lineX = TX + (score === undefined ? 0 : 85 + 7 + numW + 10);
  const maxLine = Math.max(1, midR - lineX);
  const lineW = wide(e.line, 19, k.voice, k.weight ?? 500, -0.012);
  const visLine = Math.min(lineW, maxLine);
  const tagW = e.tag ? wide(e.tag, TAG_S, k.detail, 400) + 18 : 0;
  const rlW = e.rightLine ? Math.min(RIGHT, wide(e.rightLine, 17, k.detail, 400)) : 0;
  const rlLeft = e.rightLine ? w - PAD - rlW : w - PAD;
  const tagX = lineX + visLine + 14;
  const showTag = Boolean(e.tag) && tagX + tagW <= rlLeft - 20;
  const Art = e.Art;
  return (
    <div style={at(0, 0, {width: w, height: ROW})}>
      {pickP > 0 && (
        <div style={at(PICK_IN, 2, {width: w - PICK_IN * 2, height: ROW - 4, borderRadius: k.corner * 0.6, background: tint(k.accent, 0.12 * pickP), boxShadow: `inset 0 0 0 2px ${tint(k.accent, pickP)}`})} />
      )}
      {Art ? (
        <div style={at(PAD, (ROW - FACE) / 2)}>
          <Art s={FACE} />
        </div>
      ) : (
        <Face x={PAD} y={(ROW - FACE) / 2} s={FACE} name={e.name} c={e.face} round={false} />
      )}
      <Txt x={TX} y={36} s={26} c={k.ink} room={Math.max(1, midR - TX)}>{e.name}</Txt>
      {score !== undefined && (
        <>
          {[0, 1, 2, 3, 4].map((i) => {
            const fill = cl(score - i);
            return (
              <div key={i} style={at(TX + i * 17.5, 50, {width: 15, height: 15})}>
                <Icon n="star" s={15} c={tint(k.ink, 0.16)} sw={1.5} style={{fill: tint(k.ink, 0.16)}} />
                {fill > 0 && (
                  <div style={at(0, 0, {width: 15 * fill, height: 15, overflow: 'hidden'})}>
                    <Icon n="star" s={15} c={k.warn} sw={1.5} style={{fill: k.warn}} />
                  </div>
                )}
              </div>
            );
          })}
          <Txt x={TX + 92} y={64} s={17} kind="detail" c={k.soft}>{num}</Txt>
        </>
      )}
      <Txt x={lineX} y={64} s={19} c={k.soft} style={{width: maxLine, overflow: 'hidden', textOverflow: 'ellipsis'}}>{e.line}</Txt>
      {showTag && (
        <div style={at(tagX, 45, {width: tagW, height: TAG_H, borderRadius: Math.min(8, k.corner * 0.5), boxShadow: `inset 0 0 0 1.4px ${tint(k.accent, 0.55)}`})}>
          <Txt x={9} y={18} s={TAG_S} kind="detail" c={k.accent}>{e.tag}</Txt>
        </div>
      )}
      {e.right && <Txt x={w - PAD} y={36} s={19} kind="detail" c={k.ink} a="r" room={RIGHT}>{e.right}</Txt>}
      {e.rightLine && <Txt x={w - PAD} y={64} s={17} kind="detail" c={k.dim} a="r" room={RIGHT}>{e.rightLine}</Txt>}
    </div>
  );
};

/** The panel's list: a running count, its label, an optional search line and the rows of the current stage. */
export const Results: React.FC<{
  f: number;
  x: number;
  y: number;
  w: number;
  entries: readonly Entry[];
  /** What the count counts, e.g. 'open roles'. */
  label: string;
  filters: readonly string[];
  stages: readonly Stage[];
  /** Rows visible at once, default 6. */
  shown?: number;
  /** Frame the panel starts to arrive. */
  from: number;
  /** Entry index to pick out from frame at. */
  pick?: {row: number; at: number};
  query?: string;
}> = ({f, x, y, w, entries, label, filters, stages, shown = 6, from, pick, query}) => {
  const k = useSkin();
  const n = stages.length;
  let ci = 0;
  for (let i = 0; i < n; i++) if (f >= (i === 0 ? from : stages[i].at)) ci = i;
  const cur = n ? stages[ci] : undefined;
  const prev = ci > 0 ? stages[ci - 1] : undefined;
  const cStart = ci > 0 ? stages[ci].at : from;
  const cFrom = prev ? prev.count : 0;
  const cTo = cur ? cur.count : 0;
  const value = cFrom + (cTo - cFrom) * land(f, cStart, cStart + 9, 3);
  let filterOn = 0;
  for (let i = 0; i <= ci && i < n; i++) {
    const s = stages[i];
    if (s.tick !== undefined && s.tick >= 0 && s.tick < filters.length) {
      filterOn = Math.max(filterOn, land(f, i === 0 ? from : s.at, (i === 0 ? from : s.at) + 4));
    }
  }
  const countColour = filterOn <= 0 ? k.ink : filterOn >= 1 ? k.accent : `color-mix(in oklab, ${k.accent} ${+(filterOn * 100).toFixed(1)}%, ${k.ink})`;
  const hdr = land(f, from, from + 8);

  const placed: {e: number; y: number; o: number; z: number}[] = [];
  const curRows = cur ? cur.rows : [];
  if (!prev) {
    const seen = new Set<number>();
    curRows.forEach((e, j) => {
      if (j >= shown || seen.has(e)) return;
      seen.add(e);
      const p = land(f, from + 2 * j, from + 2 * j + 8);
      placed.push({e, y: j * ROW + 18 * (1 - p), o: p, z: 1});
    });
  } else {
    const t = stages[ci].at;
    const prevAt = new Map<number, number>();
    prev.rows.forEach((e, j) => {
      if (!prevAt.has(e)) prevAt.set(e, j);
    });
    const curAt = new Map<number, number>();
    curRows.forEach((e, j) => {
      if (!curAt.has(e)) curAt.set(e, j);
    });
    const ids = new Set<number>();
    prev.rows.forEach((e, j) => {
      if (j < shown) ids.add(e);
    });
    curRows.forEach((e, j) => {
      if (j < shown) ids.add(e);
    });
    // Leavers fade out fast where they stand, two frames before the stayers start to glide over them.
    const glide = land(f, t + 2, t + 11);
    const leave = land(f, t, t + 4);
    const enter = land(f, t + 4, t + 12);
    ids.forEach((e) => {
      const i = prevAt.get(e);
      const j = curAt.get(e);
      if (i !== undefined && j !== undefined) placed.push({e, y: i * ROW + (j - i) * ROW * glide, o: 1, z: 2});
      else if (j !== undefined) placed.push({e, y: j * ROW, o: enter, z: 1});
      else if (i !== undefined) placed.push({e, y: i * ROW, o: 1 - leave, z: 0});
    });
  }

  const pickP = pick ? land(f, pick.at, pick.at + 4) : 0;
  const dimQ = pick ? land(f, pick.at, pick.at + 8) : 0;
  const height = shown * ROW;
  const fade = Math.min(height, FADE);
  // The black is only the mask channel; the list fades into the panel ground behind it.
  const mask = `linear-gradient(to bottom, rgba(0,0,0,1) calc(100% - ${fade}px), rgba(0,0,0,0) 100%)`;
  return (
    <>
      <div style={at(x, y, {opacity: hdr})}>
        {query !== undefined && (
          <>
            <Icon n="search" s={20} c={k.dim} x={PAD} y={-19} />
            <Txt x={PAD + 29} y={-2} s={20} kind="detail" c={k.dim} room={Math.max(1, w - PAD * 2 - 29)}>{query}</Txt>
          </>
        )}
        <Count x={PAD} y={92} s={112} v={value} kind="title" c={countColour} />
        <Txt x={PAD} y={134} s={27} c={k.soft} room={Math.max(1, w - PAD * 2)}>{label}</Txt>
      </div>
      <div style={at(x, y + 168, {width: w, height, overflow: 'hidden', maskImage: mask, WebkitMaskImage: mask})}>
        {placed.map((p) => {
          const e = entries[p.e];
          if (!e) return null;
          const picked = pick !== undefined && p.e === pick.row;
          const o = p.o * (pick !== undefined && !picked ? 1 - 0.55 * dimQ : 1);
          return (
            <div key={p.e} style={at(0, p.y, {width: w, height: ROW, opacity: o, zIndex: p.z, background: k.panel})}>
              <div style={at(PAD, ROW - 1.4, {width: w - PAD * 2, height: 1.4, background: k.line})} />
              <Row k={k} w={w} e={e} pickP={picked ? pickP : 0} />
            </div>
          );
        })}
      </div>
    </>
  );
};

const chipX = (k: Skin, filters: readonly string[], x: number, h: number) => {
  const xs: number[] = [];
  let left = x;
  for (const text of filters) {
    xs.push(left);
    left += chipWidth(text, h, k, false, true) + CHIP_GAP;
  }
  return xs;
};

/** The filter chips of the panel: they arrive from the right and tick over as the stages pass. */
export const Filters: React.FC<{
  f: number;
  x: number;
  y: number;
  h?: number;
  filters: readonly string[];
  stages: readonly Stage[];
  from: number;
}> = ({f, x, y, h = 54, filters, stages, from}) => {
  const k = useSkin();
  const xs = chipX(k, filters, x, h);
  return (
    <>
      {filters.map((text, i) => {
        const p = land(f, from + i * 3, from + i * 3 + 8);
        const ticks = stages.filter((s) => s.tick === i).map((s) => s.at);
        const atOn = ticks.length ? Math.min(...ticks) : undefined;
        const on = atOn === undefined ? 0 : land(f, atOn, atOn + 4);
        const down = ticks.reduce((m, a) => Math.max(m, tap(f, a)), 0);
        return <Chip key={i} x={xs[i] + 30 * (1 - p)} y={y} h={h} text={text} box on={on} o={p} down={down} />;
      })}
    </>
  );
};

/** The middle of the box of chip `i` in its resting place, for the pointer. */
export const chipSpot = (k: Skin, filters: readonly string[], i: number, x: number, y: number, h = 54): Spot => {
  const xs = chipX(k, filters, x, h);
  return [xs[i] + chipWidth(filters[i], h, k, false, true) / 2, y + h / 2];
};
