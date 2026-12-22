import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Shutter} from '../../../src/engine/Shutter';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {C, H, SAY, Shot3D} from '../theme';
import {T} from '../timing';

const E = T.song.events;
/** The page the route was drawn on parts along the line, and the line is one of six strings. */
export const Song: React.FC = () => (
  <Shutter when={[[E.split, E.split + 15]]}>
    <Strings />
  </Shutter>
);

const Strings: React.FC = () => {
  const f = useCurrentFrame();
  const open = ramp(f, E.split, E.split + 15, ease.inOut) * (H / 2 + 40);
  return (
    <AbsoluteFill>
      <Shot3D name="strings" i={f} />
      {open < H / 2 + 40 && (
        <>
          <div style={{position: 'absolute', left: 0, top: -open, width: '100%', height: H / 2 - 22, background: C.paper}} />
          <div style={{position: 'absolute', left: 0, top: H / 2 + 22 + open, width: '100%', height: H / 2, background: C.paper}} />
        </>
      )}
      <Sung f={f} />
    </AbsoluteFill>
  );
};

const PARTS: [string, number][] = [['It writes', E.strum[0]], ['the music,', E.strum[1]], ['too.', E.pick[0]]];
const INKS = ['#FFC02E', '#FF4F9A', '#FF6A1F', '#FFF3DF'];

/** The words are played with the strings: each group comes on its own stroke, and every string that is picked makes the
 * letters it passes fat for a moment. */
const Sung: React.FC<{f: number}> = ({f}) => {
  const end = E.strum[4] + 12;
  if (f < E.strum[0] - 1 || f >= end) return null;
  let n = 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 866, height: 214, display: 'flex', justifyContent: 'center', gap: '0.25em', fontFamily: SAY, fontSize: 164, lineHeight: '200px', letterSpacing: '-0.045em', color: C.cream, overflow: 'hidden', whiteSpace: 'pre'}}>
      {PARTS.map(([text, at], p) => (
        <span key={p} style={{display: 'inline-block', transform: `translateY(${(1 - ramp(f, at - 1, at + 8, ease.out)) * 215 - ramp(f, end - 9 + p, end - 1, ease.leave) * 215}px)`}}>
          {[...text].map((ch, i) => {
            const k = (n++ / 22) * 11;
            let fat = 0;
            let ink = 3;
            E.pick.forEach((q, j) => {
              const near = Math.max(0, 1 - Math.abs(j - k) / 1.6);
              const hit = f < q - 1 ? 0 : f < q ? f - q + 1 : Math.exp(-(f - q) / 5);
              if (near * hit > fat) [fat, ink] = [near * hit, j % 3];
            });
            const all = E.strum.slice(2).reduce((m, q) => Math.max(m, f < q ? 0 : Math.exp(-(f - q) / 4)), 0);
            const w = Math.max(fat, all * 0.8);
            return (
              <span key={i} style={{fontWeight: lerp(440, 800, w), color: fat > 0.12 ? blend(C.cream, INKS[ink], Math.min(1, fat * 1.5)) : C.cream}}>
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

const blend = (a: string, b: string, t: number) => {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [p, q] = [n(a), n(b)];
  return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join(',')})`;
};
