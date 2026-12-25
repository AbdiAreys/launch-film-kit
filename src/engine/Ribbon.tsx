import React from 'react';
import {outline} from './shapes';
import {type Eye, longOf, part, seenBy} from './stroke';
import type {Point} from './stretch';

// Draws the line of stroke.ts: flat ends, one thickness, words inside it. SVG only, and no colour or timing of its own. Everything here goes in
// one <svg>. docs/tastes/one-line.md has the scenes.

/** Words that ride in the line. `at` is how far along it their middle is: move it and they travel, bend the line and they bend with it. What has
 * not come onto the line yet, or has run off its end, is not there. */
export type Rider = {text: string; at: number; size: number; ink: string; font: string; weight?: number; tracking?: number; /** how far below the middle of the line the letters stand, in font sizes: half the height of a capital */ drop?: number};
/** A stretch of the line in another colour, and thinner if it is something inside the line: a train, a cursor, the part that is done. */
export type Stretch = {from: number; to: number; ink: string; weight?: number};

export const Ribbon: React.FC<{
  pts: readonly Point[];
  weight: number;
  ink: string;
  /** draw it only from here to here, in lengths along it: the line as it arrives */
  from?: number;
  to?: number;
  runs?: readonly Stretch[];
  riders?: readonly Rider[];
  /** where the line passes over itself, and what runs in it goes over too: [from, to] in lengths, and how wide the gap of the ground's colour is on both sides (a seventh of the line) */
  over?: readonly (readonly [number, number, number?])[];
  ground?: string;
}> = ({pts, weight, ink, from = 0, to, runs = [], riders = [], over = [], ground}) => {
  const way = React.useId().replace(/\W/g, ''); // an open shutter draws the same line many times in one frame
  const long = longOf(pts);
  const lap = weight / 10;
  const end = Math.min(long, to ?? long);
  const draw = (a: number, b: number, colour: string, wide: number, key?: string) => {
    const p = part(pts, Math.max(from, a), Math.min(end, b));
    return p.length > 1 ? <path key={key} d={outline(p, false)} fill="none" stroke={colour} strokeWidth={wide} strokeLinejoin="round" strokeLinecap="butt" /> : null;
  };
  return (
    <g>
      {draw(from, end, ink, weight)}
      {runs.map((r, i) => draw(r.from, r.to, r.ink, r.weight ?? weight, `run${i}`))}
      {over.map(([a, b, gap = weight / 7], i) => (
        <React.Fragment key={i}>
          {ground ? draw(a, b, ground, weight + 2 * gap) : null}
          {/* a little longer than its gap, so that no seam shows where the two meet */}
          {draw(a - lap, b + lap, ink, weight)}
          {runs.map((r, j) => draw(Math.max(a - lap, r.from), Math.min(b + lap, r.to), r.ink, r.weight ?? weight, `run${j}`))}
        </React.Fragment>
      ))}
      {riders.length ? <path id={way} d={outline(pts, false)} fill="none" stroke="none" /> : null}
      {riders.map((r, i) => (
        <text key={i} fill={r.ink} dy={r.size * (r.drop ?? 0.35)} textAnchor="middle" style={{fontFamily: r.font, fontSize: r.size, fontWeight: r.weight ?? 500, letterSpacing: `${r.tracking ?? 0}em`, color: r.ink}}>
          <textPath href={`#${way}`} startOffset={r.at}>
            {r.text}
          </textPath>
        </text>
      ))}
    </g>
  );
};

/** Everything a camera looks at. */
export const Seen: React.FC<{eye: Eye; children: React.ReactNode}> = ({eye, children}) => <g transform={seenBy(eye)}>{children}</g>;
