// The furniture of a product's screens: a window, a sidebar, tabs, a field, a command palette, keys, controls, a chat bubble, a toast and a menu.
// It needs <App skin={...}> around it so the skin and fonts are in, and every part is drawn from its props and the frame alone.

import React from 'react';
import {at, Face, fits, Icon, Panel, Txt, useSkin, wide} from './core';
import {cl, go, land, light, tint} from './skin';

const mid = (top: number, h: number, size: number) => top + h / 2 + size * 0.35;

const SIGNS: Readonly<Record<string, string>> = {
  '⌘': '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/>',
  '⇧': '<path d="M12 3L4 12h4v8h8v-8h4z"/>',
  '⌥': '<path d="M4 6h5l7 12h4M14 6h6"/>',
  '⌃': '<path d="M6 15l6-6 6 6"/>',
  '↵': '<path d="M20 4v7a4 4 0 0 1-4 4H4"/><path d="M9 10l-5 5 5 5"/>',
  '⇥': '<path d="M4 12h13M12 7l5 5-5 5M20 5v14"/>',
  '⎋': '<path d="M12 21a9 9 0 1 0-9-9M3 3v6h6M3 3l6 6"/>',
  '←': '<path d="M20 12H4m6-6-6 6 6 6"/>',
  '→': '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  '↑': '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  '↓': '<path d="M12 4v16m6-6-6 6-6-6"/>',
  '⌫': '<path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z"/><path d="M12 9l6 6m0-6-6 6"/>',
};
/** Stroke path markup for a modifier or arrow key glyph the fonts do not carry, or null for an ordinary key. */
export const keySign = (key: string): string | null => SIGNS[key] ?? null;

const keySize = (s: number) => Math.max(15, s * 0.5);
const signSize = (s: number) => Math.max(15, Math.min(22, s * 0.56));
const keyWidth = (key: string, s: number, family: string) => {
  const sign = keySign(key);
  const content = sign ? signSize(s) : wide(key, keySize(s), family, 500, 0);
  return Math.max(s, content + s * (sign ? 0.42 : 0.62));
};
const keysWidth = (keys: string[], s: number, family: string) =>
  keys.reduce((sum, key, i) => sum + keyWidth(key, s, family) + (i ? s * 0.26 : 0), 0);

/** A window: three dots, a title or a browser address field, and a room below the bar for children in local pixels. */
export const Window: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  kind?: 'app' | 'browser' | 'plain';
  address?: string;
  children?: React.ReactNode;
}> = ({x, y, w, h, title, kind = 'app', address, children}) => {
  const k = useSkin();
  const bar = 52;
  const dots = kind !== 'plain';
  return (
    <Panel x={x} y={y} w={w} h={h} style={{overflow: 'hidden'}}>
      {dots && [0, 1, 2].map((i) => (
        <div key={i} style={at(22 + i * 23, (bar - 13) / 2, {width: 13, height: 13, borderRadius: 13, background: tint(k.ink, 0.18)})} />
      ))}
      {kind === 'browser' ? (
        <div style={at(112, 10, {width: Math.max(40, w - 134), height: 32, borderRadius: 14, background: k.ground, boxShadow: `inset 0 0 0 1.3px ${k.line}`})}>
          <Icon n="lock" s={16} c={k.soft} x={12} y={8} />
          <Txt x={36} y={21.6} s={16} kind="detail" c={k.soft} room={Math.max(1, w - 134 - 50)}>{address ?? ''}</Txt>
        </div>
      ) : title ? (
        <Txt x={w / 2} y={bar / 2 + 18 * 0.35} s={18} c={k.soft} a="c" room={Math.max(1, w - (dots ? 200 : 40))}>{title}</Txt>
      ) : null}
      <div style={at(0, bar - 1.5, {width: w, height: 1.5, background: k.line})} />
      <div style={at(0, bar, {width: w, height: Math.max(0, h - bar), overflow: 'hidden'})}>{children}</div>
    </Panel>
  );
};

/** A sidebar of grouped rows, flush by default so it makes no second edge inside a window; `flush={false}` gives the rounded panel. */
export const Side: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  flush?: boolean;
  groups: {title?: string; items: {icon: string; text: string; count?: string | number; on?: boolean}[]}[];
  who?: {name: string; line: string};
}> = ({x, y, w, h, flush = true, groups, who}) => {
  const k = useSkin();
  const foot = who ? 76 : 0;
  const nodes: React.ReactNode[] = [];
  let cy = 16;
  groups.forEach((g, gi) => {
    if (g.title) {
      if (gi) cy += 12;
      nodes.push(<Txt key={`t${gi}`} x={20} y={cy + 15} s={15} kind="detail" c={k.dim} room={Math.max(1, w - 40)}>{g.title}</Txt>);
      cy += 30;
    } else if (gi) {
      cy += 10;
    }
    g.items.forEach((it, ii) => {
      const top = cy;
      const count = it.count === undefined ? '' : String(it.count);
      const cw = count ? wide(count, 15, k.detail, 500, 0) : 0;
      if (it.on) {
        nodes.push(<div key={`b${gi}-${ii}`} style={at(12, top, {width: Math.max(0, w - 24), height: 44, borderRadius: Math.min(12, k.corner * 0.5), background: k.raised, boxShadow: `inset 0 0 0 1.2px ${tint(k.ink, 0.06)}`})} />);
      }
      nodes.push(<Icon key={`i${gi}-${ii}`} n={it.icon} s={20} c={it.on ? k.ink : k.soft} x={26} y={top + 12} />);
      nodes.push(
        <Txt key={`x${gi}-${ii}`} x={58} y={mid(top, 44, 19)} s={19} c={it.on ? k.ink : k.soft} room={Math.max(1, w - 58 - 20 - (count ? cw + 12 : 0))}>
          {it.text}
        </Txt>,
      );
      if (count) nodes.push(<Txt key={`c${gi}-${ii}`} x={w - 20} y={mid(top, 44, 15)} s={15} kind="detail" c={k.dim} a="r">{count}</Txt>);
      cy += 44;
    });
  });
  const content = (
    <>
      <div style={at(0, 0, {width: w, height: Math.max(0, h - foot), overflow: 'hidden'})}>{nodes}</div>
      {who && (
        <>
          <div style={at(0, h - foot, {width: w, height: 1.4, background: k.line})} />
          <Face x={18} y={h - foot + 18} s={40} name={who.name} />
          <Txt x={70} y={h - foot + 37} s={19} c={k.ink} room={Math.max(1, w - 88)}>{who.name}</Txt>
          <Txt x={70} y={h - foot + 57} s={15} kind="detail" c={k.soft} room={Math.max(1, w - 88)}>{who.line}</Txt>
        </>
      )}
    </>
  );
  return flush ? (
    <div style={at(x, y, {width: w, height: h, background: `color-mix(in oklab, ${k.panel} 55%, ${k.ground})`, overflow: 'hidden'})}>
      {content}
      <div style={at(w - 1.4, 0, {width: 1.4, height: h, background: k.line})} />
    </div>
  ) : (
    <Panel x={x} y={y} w={w} h={h} style={{overflow: 'hidden'}}>{content}</Panel>
  );
};

/** Tabs with an accent underline that slides between items and keeps the width of the nearest item. */
export const Tabs: React.FC<{x: number; y: number; items: string[]; on: number; s?: number}> = ({x, y, items, on, s = 24}) => {
  const k = useSkin();
  if (!items.length) return null;
  const gap = s * 1.5;
  const ws = items.map((text) => wide(text, s, k.voice, k.weight ?? 500, -0.012));
  const xs: number[] = [];
  ws.forEach((w, i) => xs.push(i ? (xs[i - 1] ?? 0) + (ws[i - 1] ?? 0) + gap : 0));
  const total = (xs[xs.length - 1] ?? 0) + (ws[ws.length - 1] ?? 0);
  const v = cl(on, 0, items.length - 1);
  const i = Math.floor(v);
  const j = Math.min(items.length - 1, Math.ceil(v));
  const u = v - i;
  const ux = (xs[i] ?? 0) + ((xs[j] ?? 0) - (xs[i] ?? 0)) * u;
  const uw = (ws[i] ?? 0) + ((ws[j] ?? 0) - (ws[i] ?? 0)) * u;
  const near = Math.round(v);
  return (
    <div style={at(x, y, {width: total, height: s + 16})}>
      {items.map((text, n) => (
        <Txt key={n} x={xs[n]} y={s} s={s} c={n === near ? k.ink : k.soft} room={Math.max(1, (ws[n] ?? 0) + 2)}>{text}</Txt>
      ))}
      <div style={at(ux, s + 10, {width: uw, height: 3, borderRadius: 2, background: k.accent})} />
    </div>
  );
};

/** A search or input field: typed letters, a caret after the text, and a focus ring with a soft outer ring. */
export const Field: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  icon?: string;
  text: string;
  typed?: number;
  caret?: boolean;
  hint?: string;
  focus?: number;
}> = ({x, y, w, h, icon, text, typed, caret, hint, focus = 0}) => {
  const k = useSkin();
  const size = cl(h * 0.42, 24, 28);
  const n = typed === undefined ? text.length : cl(Math.floor(typed), 0, text.length);
  const shown = text.slice(0, n);
  const empty = shown.length === 0;
  const label = empty ? hint ?? '' : shown;
  const pad = Math.max(16, h * 0.3);
  const iconS = Math.max(18, Math.min(26, h * 0.4));
  const textX = icon ? pad + iconS + 14 : pad;
  const room = Math.max(1, w - textX - pad);
  const weight = k.weight ?? 500;
  const fs = fits(label, room, size, k.voice, weight, -0.012);
  const fo = cl(focus);
  return (
    <div style={at(x, y, {width: w, height: h, borderRadius: Math.min(h * 0.34, k.corner * 0.65), background: k.panel, boxShadow: `inset 0 0 0 1.4px ${k.line}${fo > 0 ? `, inset 0 0 0 2px ${tint(k.accent, fo)}, 0 0 0 6px ${tint(k.accent, 0.12 * fo)}` : ''}`})}>
      {icon && <Icon n={icon} s={iconS} c={k.soft} x={pad} y={(h - iconS) / 2} />}
      {label && <Txt x={textX} y={mid(0, h, fs)} s={fs} c={empty ? k.dim : k.ink} room={room}>{label}</Txt>}
      {caret && (
        <div style={at(textX + (shown ? wide(shown, fs, k.voice, weight, -0.012) + 3 : 0), h / 2 - fs * 0.6, {width: 2, height: fs * 1.2, borderRadius: 1, background: k.accent})} />
      )}
    </div>
  );
};

/** A command palette whose query types itself, filters rows in 1.5 frames apart, and marks the chosen filtered row. */
export const Command: React.FC<{
  x: number;
  y: number;
  w: number;
  f: number;
  from: number;
  query: string;
  cps?: number;
  groups: {title: string; items: {icon?: string; text: string; line?: string; keys?: string[]}[]}[];
  on: number;
}> = ({x, y, w, f, from, query, cps = 22, groups, on}) => {
  const k = useSkin();
  if (f < from) return null;
  const speed = Math.max(1, cps);
  const typed = cl(Math.floor(((f - from) * speed) / 30), 0, query.length);
  const shown = query.slice(0, typed);
  const needle = shown.toLowerCase();
  const hits = (item: {text: string; line?: string}, q: string) =>
    q === '' || item.text.toLowerCase().includes(q) || (item.line ?? '').toLowerCase().includes(q);
  const mark = (text: string, q: string) => {
    if (!q) return [{t: text, on: true}];
    const out: {t: string; on: boolean}[] = [];
    const low = text.toLowerCase();
    let from = 0;
    while (from < text.length) {
      const at = low.indexOf(q, from);
      if (at < 0) {
        out.push({t: text.slice(from), on: false});
        break;
      }
      if (at > from) out.push({t: text.slice(from, at), on: false});
      out.push({t: text.slice(at, at + q.length), on: true});
      from = at + q.length;
    }
    return out;
  };
  type Rec = {gi: number; item: {icon?: string; text: string; line?: string; keys?: string[]}; id: number; pres: number; match: boolean};
  let id = 0;
  const groupRecs = groups.map((g, gi) => {
    const recs: Rec[] = g.items.map((item) => {
      const myId = id++;
      let off = -1;
      for (let c = 1; c <= query.length; c++) {
        if (!hits(item, query.slice(0, c).toLowerCase())) {
          off = c;
          break;
        }
      }
      const match = hits(item, needle);
      let pres = 1;
      if (!match) {
        if (off > 0) {
          const leaveAt = from + (off * 30) / speed + myId * 1.5;
          pres = 1 - go(f, leaveAt, leaveAt + 6);
        } else pres = 0;
      }
      return {gi, item, id: myId, pres, match};
    });
    return {title: g.title, recs};
  });
  const flat = groupRecs.flatMap((g) => g.recs);
  const matching = flat.filter((r) => r.match && r.pres > 0.001);
  const chosen = matching.length ? (matching[Math.round(cl(on, 0, matching.length - 1))]?.id ?? -1) : -1;
  const appear = land(f, from, from + 10);
  type Entry = {kind: 'title' | 'row'; top: number; h: number; head?: string; rec?: Rec};
  const entries: Entry[] = [];
  let cy = 64;
  groupRecs.forEach((g) => {
    const gv = g.recs.reduce((m, r) => Math.max(m, r.pres), 0);
    if (g.title) {
      const th = 34 * gv;
      if (th > 0.01) entries.push({kind: 'title', top: cy, h: th, head: g.title});
      cy += th;
    }
    g.recs.forEach((r) => {
      const rh = 68 * r.pres;
      if (rh > 0.01) entries.push({kind: 'row', top: cy, h: rh, rec: r});
      cy += rh;
    });
  });
  const panelH = cy + 10;
  const headerRoom = Math.max(1, w - 54 - 36);
  const hfs = fits(shown, headerRoom, 24, k.voice, k.weight ?? 500, -0.012);
  const caretX = 54 + (shown ? wide(shown, hfs, k.voice, k.weight ?? 500, -0.012) + 3 : 0);
  return (
    <Panel x={x} y={y} w={w} h={panelH} lift={26} o={appear} style={{transform: `translateY(${(1 - appear) * 10}px)`, overflow: 'hidden'}}>
      <Icon n="search" s={20} c={k.soft} x={20} y={22} />
      {shown && <Txt x={54} y={mid(0, 64, 24)} s={hfs} room={headerRoom}>{shown}</Txt>}
      <div style={at(caretX, 32 - 13, {width: 2, height: 26, borderRadius: 1, background: k.accent})} />
      <div style={at(0, 62.6, {width: w, height: 1.4, background: k.line})} />
      {entries.map((e, i) => {
        if (e.kind === 'title') {
          return (
            <div key={i} style={at(0, e.top, {width: w, height: e.h, overflow: 'hidden'})}>
              <Txt x={22} y={23} s={15} kind="detail" w={600} c={k.soft} room={Math.max(1, w - 44)}>{e.head ?? ''}</Txt>
            </div>
          );
        }
        const r = e.rec;
        if (!r) return null;
        const it = r.item;
        const sel = r.id === chosen;
        const ks = 26;
        const keys = it.keys;
        const kw = keys?.length ? keysWidth(keys, ks, k.detail) : 0;
        const tx = 62;
        const room = Math.max(1, w - tx - 22 - (kw ? kw + 16 : 0));
        const fsT = fits(it.text, room, 25, k.voice, k.weight ?? 500, -0.012);
        return (
          <div key={i} style={at(0, e.top, {width: w, height: e.h, overflow: 'hidden'})}>
            {sel && <div style={at(10, 4, {width: Math.max(0, w - 20), height: 60, borderRadius: Math.min(12, k.corner * 0.5), background: k.raised, boxShadow: `inset 0 0 0 1.2px ${tint(k.ink, 0.06)}`})} />}
            {sel && <div style={at(10, 14, {width: 3.5, height: 40, borderRadius: 2, background: k.accent})} />}
            {it.icon && <Icon n={it.icon} s={24} c={sel ? k.ink : k.soft} x={26} y={22} />}
            <Txt x={tx} y={it.line ? 37 : mid(0, 68, 25)} s={fsT}>
              {mark(it.text, needle).map((seg, si) => <span key={si} style={{color: seg.on ? k.ink : k.soft}}>{seg.t}</span>)}
            </Txt>
            {it.line && <Txt x={tx} y={57} s={18} kind="detail" c={k.soft} room={room}>{it.line}</Txt>}
            {keys?.length ? <Keys x={w - 22 - kw} y={(68 - ks) / 2} keys={keys} s={ks} /> : null}
          </div>
        );
      })}
    </Panel>
  );
};

/** A row of key caps with a lower edge; indices in `down` are held 3 px lower. */
export const Keys: React.FC<{x: number; y: number; keys: string[]; s?: number; down?: number[]}> = ({x, y, keys, s = 28, down = []}) => {
  const k = useSkin();
  const fs = keySize(s);
  const gap = s * 0.26;
  let cx = 0;
  return (
    <div style={at(x, y, {width: keysWidth(keys, s, k.detail), height: s})}>
      {keys.map((key, i) => {
        const w = keyWidth(key, s, k.detail);
        const held = down.includes(i);
        const sign = keySign(key);
        const signS = signSize(s);
        const node = (
          <div
            key={i}
            style={at(cx, 0, {
              width: w,
              height: s,
              borderRadius: Math.min(s * 0.28, k.corner * 0.5),
              background: k.raised,
              boxShadow: `inset 0 0 0 1.3px ${k.line}, 0 ${held ? 0 : Math.max(2, s * 0.1)}px 0 ${tint(k.ink, 0.22)}`,
              transform: `translateY(${held ? 3 : 0}px)`,
            })}
          >
            {sign ? (
              <svg
                width={signS}
                height={signS}
                viewBox="0 0 24 24"
                fill="none"
                stroke={k.ink}
                strokeWidth={1.9}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{display: 'block', position: 'absolute', left: (w - signS) / 2, top: (s - signS) / 2}}
                dangerouslySetInnerHTML={{__html: sign}}
              />
            ) : (
              <Txt x={w / 2} y={mid(0, s, fs)} s={fs} kind="detail" w={500} a="c">{key}</Txt>
            )}
          </div>
        );
        cx += w + gap;
        return node;
      })}
    </div>
  );
};

/** A switch that slides between off and on with `p`; the off track is visible on dark skins and warms to the accent. */
export const Toggle: React.FC<{x: number; y: number; s: number; p: number}> = ({x, y, s, p}) => {
  const k = useSkin();
  const v = cl(p);
  const tw = s * 1.8;
  const knob = s * 0.74;
  const left = s * 0.13 + (tw - s * 0.26 - knob) * v;
  return (
    <div style={at(x, y, {width: tw, height: s})}>
      <div style={at(0, 0, {width: tw, height: s, borderRadius: s, background: `color-mix(in oklab, ${k.accent} ${v * 100}%, ${tint(k.ink, 0.2)})`, boxShadow: `inset 0 0 0 1.4px ${v > 0.5 ? tint(k.accent, 0.5) : k.line}`})} />
      <div style={at(left, s * 0.13, {width: knob, height: knob, borderRadius: knob, background: tint(k.ink, 0.9), boxShadow: `0 ${s * 0.03}px ${s * 0.08}px rgba(0,0,0,.28)`})} />
    </div>
  );
};

/** A slider rail with its knob at `p`, and an optional detail label above its left end. */
export const Slider: React.FC<{x: number; y: number; w: number; p: number; label?: string}> = ({x, y, w, p, label}) => {
  const k = useSkin();
  const v = cl(p);
  const rail = 6;
  const knob = 22;
  const cx = knob / 2 + Math.max(0, w - knob) * v;
  const dark = light(k.panel) < 0.5;
  const knobBg = dark ? k.ink : k.panel;
  const knobShadow = `0 2px 6px rgba(0,0,0,.25)${dark ? '' : `, inset 0 0 0 1.5px ${k.line}`}`;
  return (
    <div style={at(x, y, {width: w, height: rail})}>
      {label !== undefined && <Txt x={0} y={-12} s={15} kind="detail" c={k.soft} room={Math.max(1, w)}>{label}</Txt>}
      <div style={at(0, 0, {width: w, height: rail, borderRadius: rail / 2, background: tint(k.ink, 0.14)})} />
      {v > 0 && <div style={at(0, 0, {width: cx, height: rail, borderRadius: rail / 2, background: k.accent})} />}
      <div style={at(cx - knob / 2, rail / 2 - knob / 2, {width: knob, height: knob, borderRadius: knob, background: knobBg, boxShadow: knobShadow})} />
    </div>
  );
};

/** Single-choice rows; `on` is the chosen index and may sit between two. */
export const Radio: React.FC<{x: number; y: number; w: number; items: string[]; on: number; s?: number}> = ({x, y, w, items, on, s = 24}) => {
  const k = useSkin();
  const rowH = Math.max(44, s * 1.8);
  const d = Math.max(20, s * 0.85);
  return (
    <div style={at(x, y, {width: w, height: items.length * rowH})}>
      {items.map((text, i) => {
        const v = cl(1 - Math.abs(i - on));
        const top = i * rowH;
        const topRing = top + (rowH - d) / 2;
        return (
          <div key={i}>
            <div style={at(2, topRing, {width: d, height: d, borderRadius: d, boxShadow: `inset 0 0 0 2px color-mix(in oklab, ${k.accent} ${v * 100}%, ${k.line})`})} />
            <div style={at(2 + d * 0.27, topRing + d * 0.27, {width: d * 0.46, height: d * 0.46, borderRadius: d, background: k.accent, opacity: v})} />
            <Txt x={d + 18} y={mid(top, rowH, s)} s={s} c={v > 0.5 ? k.ink : k.soft} room={Math.max(1, w - d - 18)}>{text}</Txt>
          </div>
        );
      })}
    </div>
  );
};

/** A chat bubble that arrives with `p`, with optional sender, time and a picture at its top. */
export const Bubble: React.FC<{
  x: number;
  y: number;
  w: number;
  text: string[];
  mine?: boolean;
  name?: string;
  time?: string;
  p: number;
  Art?: React.ReactNode;
}> = ({x, y, w, text, mine, name, time, p, Art}) => {
  const k = useSkin();
  const v = cl(p);
  if (v <= 0) return null;
  const padX = 20;
  const padY = 16;
  const size = 24;
  const lineH = 32;
  const r = k.corner;
  const tail = Math.min(8, r * 0.3);
  const artW = w - padX * 2;
  const artH = Art ? artW * 0.56 : 0;
  const artGap = Art && text.length ? 12 : 0;
  const nameH = name ? 22 : 0;
  const textH = text.length ? size + (text.length - 1) * lineH : 0;
  const timeH = time ? 22 : 0;
  const H = padY * 2 + nameH + artH + artGap + textH + (text.length && time ? 4 : 0) + timeH;
  const textTop = padY + nameH + artH + artGap;
  const fg = mine ? k.onAccent : k.ink;
  return (
    <div
      style={at(x, y, {
        width: w,
        height: H,
        opacity: v,
        transform: `translateY(${(1 - v) * 8}px) scale(${0.97 + 0.03 * v})`,
        transformOrigin: mine ? '100% 100%' : '0% 100%',
        borderRadius: `${r}px ${r}px ${mine ? tail : r}px ${mine ? r : tail}px`,
        background: mine ? k.accent : k.panel,
        boxShadow: mine ? '0 6px 16px rgba(0,0,0,.16)' : `inset 0 0 0 1.4px ${k.line}, 0 4px 14px rgba(0,0,0,.10)`,
        overflow: 'hidden',
      })}
    >
      {name && <Txt x={padX} y={padY + 15} s={15} kind="detail" w={600} c={mine ? tint(k.onAccent, 0.78) : k.soft} room={Math.max(1, artW)}>{name}</Txt>}
      {Art && (
        <div style={at(padX, padY + nameH, {width: artW, height: artH, borderRadius: Math.min(14, r * 0.6), overflow: 'hidden', background: tint(mine ? k.onAccent : k.ink, 0.06)})}>
          <div style={{position: 'absolute', inset: 0}}>{Art}</div>
        </div>
      )}
      {text.map((line, i) => (
        <Txt key={i} x={padX} y={textTop + size + i * lineH} s={size} c={fg} room={Math.max(1, artW)}>{line}</Txt>
      ))}
      {time && <Txt x={w - padX} y={H - padY - 4} s={15} kind="detail" c={mine ? tint(k.onAccent, 0.75) : k.dim} a="r">{time}</Txt>}
    </div>
  );
};

/** A glassy notice with a lifted shadow that arrives with `p`, and an optional accent action. */
export const Toast: React.FC<{x: number; y: number; w: number; icon: string; title: string; line: string; p: number; action?: string}> = ({x, y, w, icon, title, line, p, action}) => {
  const k = useSkin();
  const v = cl(p);
  if (v <= 0) return null;
  const pad = 18;
  const box = 44;
  const tx = pad + box + 14;
  const actionW = action ? wide(action, 18, k.voice, 600, -0.012) + 26 : 0;
  const room = Math.max(1, w - tx - pad - (action ? actionW + 14 : 0));
  const textH = 24 + 8 + 15;
  const H = Math.max(box, textH) + pad * 2;
  const top = (H - textH) / 2;
  const aW = actionW;
  return (
    <div
      style={at(x, y, {
        width: w,
        height: H,
        opacity: v,
        transform: `translateY(${(1 - v) * 10}px)`,
        borderRadius: 20,
        background: tint(k.panel, 0.88),
        backdropFilter: 'blur(18px) saturate(1.25)',
        WebkitBackdropFilter: 'blur(18px) saturate(1.25)',
        boxShadow: `inset 0 0 0 1.4px ${tint(k.ink, 0.14)}, inset 0 1px 0 rgba(255,255,255,.18), 0 ${16 + 6 * v}px ${36 + 10 * v}px rgba(0,0,0,.26), 0 2px 6px rgba(0,0,0,.12)`,
      })}
    >
      <div style={at(pad, pad, {width: box, height: box, borderRadius: box, background: tint(k.accent, 0.16), display: 'grid', placeItems: 'center'})}>
        <Icon n={icon} s={22} c={k.accent} />
      </div>
      <Txt x={tx} y={top + 24} s={24} w={600} room={room}>{title}</Txt>
      <Txt x={tx} y={top + 24 + 8 + 15} s={15} kind="detail" c={k.soft} room={room}>{line}</Txt>
      {action && (
        <div style={at(w - pad - aW, H / 2 - 17, {width: aW, height: 34, borderRadius: Math.min(17, k.corner * 0.6), background: k.accent, boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,.22)'})}>
          <Txt x={aW / 2} y={17 + 18 * 0.35} s={18} w={600} a="c" c={k.onAccent}>{action}</Txt>
        </div>
      )}
    </div>
  );
};

/** A menu that opens from its top left corner with `p`; rows may carry keys, a rule above or a warning tone. */
export const Menu: React.FC<{
  x: number;
  y: number;
  w: number;
  items: {icon?: string; text: string; keys?: string[]; bad?: boolean; rule?: boolean}[];
  on?: number;
  p: number;
}> = ({x, y, w, items, on, p}) => {
  const k = useSkin();
  const v = cl(p);
  if (v <= 0) return null;
  const pad = 8;
  const rowH = 48;
  const sepH = 13;
  const keyS = 24;
  const hasIcon = items.some((it) => !it.rule && it.icon);
  const tx = hasIcon ? 58 : 22;
  let cy = pad;
  const rows = items.map((item) => {
    const top = cy;
    const h = item.rule ? sepH : rowH;
    cy += h;
    return {item, top, h};
  });
  const H = cy + pad;
  const sel = on === undefined ? -1 : Math.round(cl(on, 0, items.length - 1));
  return (
    <Panel x={x} y={y} w={w} h={H} lift={28} o={v} style={{overflow: 'hidden', transformOrigin: '0 0', transform: `scale(${0.9 + 0.1 * v})`}}>
      {rows.map(({item, top, h}, i) => {
        if (item.rule) {
          return <div key={i} style={at(14, top + h / 2 - 0.65, {width: Math.max(0, w - 28), height: 1.3, background: k.line})} />;
        }
        const selected = i === sel;
        const keys = item.keys;
        const kw = keys?.length ? keysWidth(keys, keyS, k.detail) : 0;
        return (
          <React.Fragment key={i}>
            {selected && <div style={at(8, top, {width: Math.max(0, w - 16), height: rowH, borderRadius: Math.min(12, k.corner * 0.5), background: k.raised, boxShadow: `inset 0 0 0 1.2px ${tint(k.ink, 0.06)}`})} />}
            {hasIcon && item.icon && <Icon n={item.icon} s={22} c={item.bad ? k.warn : k.soft} x={20} y={top + 13} />}
            <Txt x={tx} y={mid(top, rowH, 24)} s={24} c={item.bad ? k.warn : k.ink} room={Math.max(1, w - tx - 18 - (kw ? kw + 14 : 0))}>{item.text}</Txt>
            {keys?.length ? <Keys x={w - 18 - kw} y={top + (rowH - keyS) / 2} keys={keys} s={keyS} /> : null}
          </React.Fragment>
        );
      })}
    </Panel>
  );
};
