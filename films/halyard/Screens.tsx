// What the product shows: the crew screen and the plan, both lying in the water, and the harbour. World pixels.
import React from 'react';
import {ease, lerp, press, ramp} from '../../src/engine/motion';
import {INK, LOOK} from './product';
import {JONAS, MAYA, RACE, type Sailor, SAILORS, WIND} from './slate/crew';

export const Txt: React.FC<{x: number; y: number; s: number; c?: string; w?: number; mono?: boolean; end?: boolean; mid?: boolean; children: React.ReactNode}> = ({x, y, s, c = LOOK.ink, w = 500, mono, end, mid, children}) => (
  <text x={x} y={y} textAnchor={mid ? 'middle' : end ? 'end' : 'start'} style={{fontFamily: mono ? LOOK.detail : LOOK.voice, fontSize: s, fontWeight: w, fill: c, letterSpacing: s > 60 ? '-0.03em' : '-0.005em', fontVariantNumeric: 'tabular-nums'}}>
    {children}
  </text>
);

/** A person: initials in a disc, and the orange ring that draws round when they have said yes. */
export const Person: React.FC<{x: number; y: number; r: number; who: string; yes: number}> = ({x, y, r, who, yes}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={LOOK.surface} stroke={LOOK.line} strokeWidth={4} />
    <Txt x={0} y={r * 0.25} s={r * 0.72} mid>{who}</Txt>
    {yes > 0.01 && <circle r={r} fill="none" stroke={LOOK.accent} strokeWidth={6} strokeDasharray={`${2 * Math.PI * r * yes} ${2 * Math.PI * r}`} transform="rotate(-90)" />}
  </g>
);

export const PANEL = {x: 1776, y: 896, w: 1168, h: 988};
const BAR = {x: 704, w: 420};
const hourX = (h: number) => PANEL.x + BAR.x + ((h - 8) / 10) * BAR.w;
export const rowY = (i: number) => PANEL.y + 312 + i * 90;
export const BUTTON = {x: PANEL.x + PANEL.w - 456, y: PANEL.y + PANEL.h - 100, w: 420, h: 72};

const Row: React.FC<{sailor: Sailor; y: number; come: number; pick: number}> = ({sailor: s, y, come, pick}) => {
  const {x, w} = PANEL;
  if (come <= 0) return null;
  return (
    <g transform={`translate(${lerp(90, 0, come)} 0)`} opacity={come}>
      <rect x={x} y={y + 1} width={w * pick} height={81} fill="#10303F" />
      <line x1={x + 32} y1={y} x2={x + w - 32} y2={y} stroke={LOOK.line} strokeWidth={1.5} />
      {pick > 0 && <rect x={x} y={y + 1} width={8} height={81 * pick} fill={LOOK.accent} />}
      <Person x={x + 68} y={y + 42} r={30} who={s.mark} yes={pick} />
      <Txt x={x + 116} y={y + 38} s={34}>{s.who}</Txt>
      <Txt x={x + 116} y={y + 70} s={26} c={LOOK.soft} w={400}>{`${s.races}, ${s.away} away`}</Txt>
      <Txt x={x + 472} y={y + 52} s={30} c={pick > 0.5 ? LOOK.ink : LOOK.soft}>{s.job}</Txt>
      <rect x={x + BAR.x} y={y + 32} width={BAR.w} height={20} fill="#0F2C3A" />
      {s.free.map(([a, b]) => <rect key={a} x={hourX(a)} y={y + 32} width={(hourX(b) - hourX(a)) * ramp(come, 0.4, 1)} height={20} fill={pick > 0.5 ? LOOK.ink : '#6A8B95'} />)}
    </g>
  );
};

/** The crew screen at frame `g` of its stretch. From `lift` the two chosen rows have left it: they are boats by then. */
export const Crew: React.FC<{g: number; wind: number; rows: number; maya: number; jonas: number; pressAt: number; lifted: boolean}> = ({g, wind, rows, maya, jonas, pressAt, lifted}) => {
  const {x, y, w, h} = PANEL;
  const picks = [ramp(g, maya, maya + 12, ease.inOut), ramp(g, jonas, jonas + 12, ease.inOut)];
  const n = (picks[0] > 0.5 ? 1 : 0) + (picks[1] > 0.5 ? 1 : 0);
  const down = press(g, pressAt);
  const touch = ramp(g, pressAt - 16, pressAt, ease.inOut);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={LOOK.corner} fill={LOOK.surface} />
      <Txt x={x + 36} y={y + 66} s={46}>{`${RACE.boat} needs two`}</Txt>
      <Txt x={x + w - 36} y={y + 64} s={32} c={LOOK.soft} end mono>{`${RACE.date}, ${RACE.start}`}</Txt>
      {n < 2 ? (
        <g>
          <Txt x={x + 28} y={y + 214} s={168}>{String(2 - n)}</Txt>
          <Txt x={x + 140} y={y + 156} s={40}>{n === 1 ? 'place open' : 'places open'}</Txt>
          <Txt x={x + 140} y={y + 206} s={30} c={LOOK.soft}>Trim and bow. You helm.</Txt>
        </g>
      ) : (
        <g>
          <Txt x={x + 36} y={y + 162} s={72}>Both chosen</Txt>
          <Txt x={x + 36} y={y + 212} s={30} c={LOOK.soft}>Trim and bow. You helm.</Txt>
        </g>
      )}
      <Txt x={x + 500} y={y + 112} s={26} c={LOOK.soft}>South-west wind, knots</Txt>
      {WIND.map(([hr, kn, gust], i) => {
        const cx = x + 500 + i * 92;
        const p = ramp(g, wind + i * 2, wind + i * 2 + 10);
        return (
          <g key={hr}>
            <rect x={cx} y={y + 196 - gust * 3 * p} width={76} height={gust * 3 * p} fill="#123443" />
            <rect x={cx} y={y + 196 - kn * 3 * p} width={76} height={kn * 3 * p} fill="#2A6175" />
            {p > 0.4 && <Txt x={cx + 38} y={y + 188} s={28} mid mono>{kn}</Txt>}
            <Txt x={cx + 38} y={y + 228} s={25} c={LOOK.soft} mid mono>{`${String(hr).padStart(2, '0')}:00`}</Txt>
          </g>
        );
      })}
      <Txt x={x + 36} y={y + 294} s={30}>{`8 near ${RACE.harbour} can sail`}</Txt>
      {[8, 11, 15, 18].map((hr) => <Txt key={hr} x={hourX(hr)} y={y + 294} s={25} c={LOOK.soft} mid mono>{String(hr).padStart(2, '0')}</Txt>)}
      {SAILORS.map((s, i) => (lifted && s.pick ? null : <Row key={s.who} sailor={s} y={rowY(i)} come={ramp(g, rows + i * 3, rows + i * 3 + 8)} pick={s.pick ? picks[i] : 0} />))}
      <rect x={hourX(9.5)} y={rowY(0)} width={hourX(15) - hourX(9.5)} height={540 * ramp(g, rows + 10, rows + 30, ease.inOut)} fill="none" stroke={LOOK.accent} strokeWidth={2} strokeDasharray="6 8" />
      <g transform={`translate(${BUTTON.x + BUTTON.w / 2} ${BUTTON.y + BUTTON.h / 2}) scale(${1 - 0.06 * down})`}>
        <rect x={-BUTTON.w / 2} y={-BUTTON.h / 2} width={BUTTON.w} height={BUTTON.h} rx={LOOK.corner} fill={n === 2 ? LOOK.accent : '#163745'} />
        <Txt x={0} y={12} s={34} c={n === 2 ? LOOK.grounds[1] : LOOK.soft} mid w={600}>{`Ask ${MAYA.who.split(' ')[0]} and ${JONAS.who.split(' ')[0]}`}</Txt>
      </g>
      <Txt x={x + 36} y={y + h - 52} s={28} c={LOOK.soft}>{`Race ${RACE.be} to ${RACE.back}, dashed`}</Txt>
      {/* the thumb: it comes down on the button and leaves */}
      {touch > 0 && g < pressAt + 14 && (
        <g transform={`translate(${lerp(BUTTON.x + 420, BUTTON.x + 300, touch)} ${lerp(BUTTON.y + 190, BUTTON.y + 44, touch)})`}>
          <circle r={34 - 8 * down} fill={LOOK.ink} opacity={0.34} />
          <circle r={34 - 8 * down} fill="none" stroke={LOOK.ink} strokeWidth={3} />
          {g >= pressAt && <circle r={34 + (g - pressAt) * 7} fill="none" stroke={LOOK.ink} strokeWidth={3} opacity={1 - (g - pressAt) / 14} />}
        </g>
      )}
    </g>
  );
};

export const PLAN = {x: -30, y: 540, w: 1260, h: 570};

/** One plan, the same on three phones: the names on the right tick as each has it. */
export const Plan: React.FC<{g: number; got: readonly number[]; dawn: number}> = ({g, got, dawn}) => {
  const {x, y, w, h} = PLAN;
  const morning = g >= dawn + 18;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={LOOK.corner} fill={LOOK.surface} />
      <Txt x={x + 44} y={y + 70} s={44}>{RACE.date}</Txt>
      <Txt x={x + w - 44} y={y + 68} s={32} c={morning ? LOOK.accent : LOOK.soft} end mono>{morning ? 'today' : 'sent Thursday, 19:12'}</Txt>
      <Txt x={x + 36} y={y + 254} s={200}>{RACE.be}</Txt>
      <Txt x={x + 46} y={y + 310} s={34} c={LOOK.soft}>{`Be there. Start ${RACE.start}.`}</Txt>
      <Txt x={x + 44} y={y + 414} s={62}>{RACE.berth}</Txt>
      <Txt x={x + 44} y={y + 484} s={38}>Bring gloves, a warm layer, lunch</Txt>
      <Txt x={x + 44} y={y + 536} s={28} c={LOOK.soft}>{`${RACE.boat}, ${RACE.harbour} Harbour. Wind ${RACE.wind}.`}</Txt>
      {[['YOU', 'You', 'helm'], [MAYA.mark, 'Maya', 'trim'], [JONAS.mark, 'Jonas', 'bow']].map(([mark, name, job], i) => {
        const p = ramp(g, got[i], got[i] + 10);
        const top = y + 130 + i * 112;
        return (
          <g key={name}>
            <line x1={x + 790} y1={top - 8} x2={x + w - 44} y2={top - 8} stroke={LOOK.line} strokeWidth={1.5} />
            <Person x={x + 830} y={top + 46} r={38} who={mark} yes={p} />
            <Txt x={x + 888} y={top + 44} s={40}>{name}</Txt>
            <Txt x={x + 888} y={top + 82} s={28} c={LOOK.soft}>{job}</Txt>
            {p > 0 && (
              <g transform={`translate(${x + w - 100} ${top + 46})`}>
                <path d="M-22 0L-6 16L26 -18" fill="none" stroke={LOOK.accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

const PIERS = [-520, -40, 440, 920, 1400];

/** Wrayford harbour, north of where the boat lies: a quay with lit windows, five pontoons and the boats tied to them. */
export const Harbour: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={-1500} y={-1500} width={4400} height={560} fill="#0B1A1F" />
    <rect x={-1500} y={-952} width={4400} height={26} fill="#5A5446" />
    {Array.from({length: 17}, (_, i) => {
      const x = -1200 + i * 230;
      const d = 110 + (i % 3) * 34;
      return (
        <g key={i}>
          <rect x={x} y={-1010 - d} width={170} height={d} fill={['#1D343C', '#2A3A3A', '#33302C'][i % 3]} />
          <rect x={x} y={-1010 - d} width={170} height={d / 2} fill="#000" opacity={0.25} />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={x + 18 + k * 38} y={-1040} width={18} height={14} fill={(i + k) % 3 ? '#F3C877' : '#41585F'} />)}
        </g>
      );
    })}
    {PIERS.map((px, i) => (
      <g key={px}>
        <rect x={px - 22} y={-926} width={44} height={330} fill="#8C7C5C" />
        {Array.from({length: 27}, (_, k) => <line key={k} x1={px - 22} y1={-920 + k * 12} x2={px + 22} y2={-920 + k * 12} stroke="#5C503B" strokeWidth={2} />)}
        {[0, 1, 2].flatMap((row) => [-1, 1].map((side) => {
          if ((i + row + side) % 4 === 0) return null;
          const by = -870 + row * 100 + 3 * Math.sin(f / 14 + i + row);
          return (
            <g key={`${row}${side}`} transform={`translate(${px + side * 112} ${by}) scale(${side} 1)`}>
              <path d="M84 0C50 -30 0 -38 -70 -30V30C0 38 50 30 84 0Z" fill={(i + row) % 2 ? '#D9D3C4' : '#9FB3B6'} />
              <rect x={-52} y={-14} width={50} height={28} rx={6} fill="#1C333F" />
              <circle cx={14} cy={0} r={7} fill="#F2F4F1" />
              <line x1={-60} y1={0} x2={-88} y2={6} stroke={INK.deck} strokeWidth={3} />
            </g>
          );
        }))}
        <Txt x={px} y={-562} s={54} mid mono>{['A', 'B', 'C', 'D', 'E'][i]}</Txt>
      </g>
    ))}
  </g>
);
