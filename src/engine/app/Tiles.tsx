import React from 'react';
import {at, Icon, Txt, useSkin} from './core';
import {cl, go, land, part, tint} from './skin';

// Results as pictures: a wall of cards that thins out while somebody narrows the search. The ones that stay close up the gaps, the ones that go sink away.

export type Tile = {title: string; line: string; /** Said on the right in the accent: the one number people choose by. */ note?: string; icon?: string; Art: React.FC<{w: number; h: number}>};
export type Slot = {x: number; y: number; w: number; h: number};
/** One state of the wall: which tiles are on it, in order, and the places they have. Fewer results may have larger ones. */
export type Shown = {at: number; show: readonly number[]; slots: readonly Slot[]};

/** Where tile `i` is, and how much of it, at frame f. */
export const tileAt = (f: number, i: number, stages: readonly Shown[]): Slot & {o: number; z: number} => {
  let n = 0;
  while (n + 1 < stages.length && f >= stages[n + 1].at) n++;
  const now = stages[n].show.indexOf(i);
  const old = n ? stages[n - 1].show.indexOf(i) : now;
  const rank = Math.max(0, now < 0 ? old : now);
  const t = stages[n].at + rank * 1.5;
  const {slots} = stages[n];
  const was = stages[Math.max(0, n - 1)].slots;
  const spot = (k: number, of = slots) => of[Math.min(of.length - 1, Math.max(0, k))];
  if (now < 0) return {...spot(old, was), o: old < 0 || old >= was.length || n === 0 ? 0 : 1 - go(f, stages[n].at, stages[n].at + 7, 2), z: 1 - 0.12 * go(f, stages[n].at, stages[n].at + 7, 2)};
  if (now >= slots.length) return {...spot(now), o: 0, z: 1};
  const b = spot(now);
  if (old < 0 || old >= was.length) return {...b, o: n ? land(f, t + 4, t + 13) : 1, z: n ? 0.92 + 0.08 * land(f, t + 4, t + 13) : 1};
  const a = spot(old, was);
  const p = n ? land(f, t, t + 14, 3) : 1;
  return {x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, w: a.w + (b.w - a.w) * p, h: a.h + (b.h - a.h) * p, o: 1, z: 1};
};
/** How much of a tile is its picture. */
const FOOT = 84;
export const artOf = (s: Slot): Slot => ({x: s.x, y: s.y, w: s.w, h: s.h - FOOT});

export const Tiles: React.FC<{f: number; items: readonly Tile[]; stages: readonly Shown[]; /** The one that is pressed: the others go quiet. */ pick?: {i: number; at: number}}> = ({f, items, stages, pick}) => {
  const k = useSkin();
  const chosen = pick ? land(f, pick.at, pick.at + 8) : 0;
  return (
    <>
      {items.map((t, i) => {
        const s = tileAt(f, i, stages);
        if (s.o <= 0) return null;
        const mine = pick?.i === i;
        const [aw, ah] = [s.w, s.h - FOOT];
        return (
          <div key={i} style={at(s.x, s.y, {width: s.w, height: s.h, borderRadius: k.corner, overflow: 'hidden', background: k.panel, opacity: s.o * (pick && !mine ? 1 - 0.6 * chosen : 1), transform: `scale(${s.z * (mine && pick ? 1 - 0.03 * (part(f, pick.at - 2, pick.at) - land(f, pick.at, pick.at + 6)) : 1)})`})}>
            <div style={at(0, 0, {width: aw, height: ah, overflow: 'hidden'})}><t.Art w={aw} h={ah} /></div>
            <Txt x={22} y={ah + 38} s={27} room={s.w - 190}>{t.title}</Txt>
            <Txt x={22} y={ah + 68} s={24} c={k.soft} room={s.w - 190}>{t.line}</Txt>
            {t.note && <Txt x={s.w - 22} y={ah + 52} s={25} a="r" c={k.accent}>{t.note}</Txt>}
            {t.icon && <Icon n={t.icon} s={24} c={k.accent} x={s.w - 28 - 24 - (t.note?.length ?? 0) * 14} y={ah + 31} />}
            <div style={{position: 'absolute', inset: 0, borderRadius: k.corner, boxShadow: `inset 0 0 0 ${mine ? 1.4 + 1.8 * chosen : 1.4}px ${mine && chosen > 0 ? tint(k.accent, cl(chosen)) : k.line}`}} />
          </div>
        );
      })}
    </>
  );
};
