import React from 'react';
import {Paint} from './app/core';
import {after, coming, corners, css, facing, opened, type Quad, type Rect} from './doors-math.ts';
import {fill, onPicture, pad, toned} from './picture';

// The ways from a place into the product and back, drawn: `Facing`, `Opening` and `Standing`. The arithmetic is in doors-math.ts.

const FRAME: Rect = {x: 0, y: 0, w: 1920, h: 1080};

/** A flat wall, window, page or screen in a photograph becomes the interface. `quad` is its corners in the picture as it stands in the frame; the children are
 * laid out flat, as large as `to`, and lie on it exactly. `p` 0 to 1 turns the wall to face us until it fills `to`, the whole frame if nothing else is said,
 * and the picture goes with it. */
export const Facing: React.FC<{quad: Quad; p: number; picture: React.ReactNode; to?: Rect; fade?: number; children: React.ReactNode}> = ({quad, p, picture, to = FRAME, fade = 1, children}) => {
  const flat = corners({x: 0, y: 0, w: to.w, h: to.h});
  const now = facing(flat, coming(quad, p, to));
  const layer = (transform: string | undefined, w: number, h: number): React.CSSProperties => ({position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform});
  return (
    <>
      {p < 1 && fade > 0 && <div style={{...layer(p > 0 ? css(after(now, facing(quad, flat))) : undefined, 1920, 1080), opacity: fade}}>{picture}</div>}
      <div style={layer(css(now), to.w, to.h)}>{children}</div>
    </>
  );
};

/** The next place, seen through an opening that grows from `box` over the whole frame. The box is a real thing on screen: a day in a calendar, a ring, a photo. */
export const Opening: React.FC<{box: Rect; p: number; corner?: number; edge?: string; thick?: number; children: React.ReactNode}> = ({box, p, corner = 0, edge, thick = 3, children}) => {
  if (p <= 0) return null;
  const b = opened(box, p);
  const r = Math.min(corner * (b.w / box.w) * (1 - p), b.w / 2, b.h / 2);
  // what is behind it comes nearer as the opening does, but slower: it is farther away
  const s = Math.max(b.w / 1920, b.h / 1080) ** 0.45;
  const [cx, cy] = [b.x + b.w / 2, b.y + b.h / 2];
  return (
    <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: r, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -b.x, top: -b.y, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${cx - 960 * s}px, ${cy - 540 * s}px) scale(${s})`}}>{children}</div>
      {edge && p < 1 && <div style={{position: 'absolute', inset: 0, borderRadius: r, boxShadow: `inset 0 0 0 ${thick}px ${edge}`, opacity: 1 - p}} />}
    </div>
  );
};

/** Words that stand far back in a photograph: what is darker than `behind` in the picture is nearer, and covers them. `x`, `y` is the baseline in the picture at
 * zoom 1. `at` gives the strength of letter n, 0 to 1. */
export const Standing: React.FC<{img: HTMLImageElement; text: string; x: number; y: number; size: number; font: string; c: string; at?: (n: number) => number; behind?: number; fx?: number; fy?: number; zoom?: number; weight?: number}> = ({img, text, x, y, size, font, c, at = () => 1, behind = 0.4, fx = 0.5, fy = 0.5, zoom = 1, weight = 500}) => (
  <Paint
    draw={(g) => {
      const a = pad('standing', 1920, 1080);
      const [px, py] = onPicture(img, x, y, fx, fy, zoom);
      a.font = `${weight} ${size * zoom}px ${font}`;
      a.letterSpacing = `${-0.018 * size}px`;
      a.fillStyle = c;
      let left = px;
      [...text].forEach((ch, n) => {
        a.globalAlpha = Math.min(1, Math.max(0, at(n)));
        a.fillText(ch, left, py);
        left += a.measureText(ch).width;
      });
      a.globalAlpha = 1;
      a.globalCompositeOperation = 'destination-in';
      fill(a, toned(img, [[0, '#ffffff', 0], [Math.max(0.01, behind - 0.08), '#ffffff', 0], [behind + 0.08, '#ffffff', 1], [1, '#ffffff', 1]]), 0, 0, 1920, 1080, fx, fy, zoom);
      g.drawImage(a.canvas, 0, 0);
    }}
  />
);
