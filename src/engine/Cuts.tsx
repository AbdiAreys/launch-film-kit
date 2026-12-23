import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Join, ShotTiming, Timing} from './grid';
import {Handoff, handoffFrames, isHandoff} from './Handoff';
import {carriedReach, pushIn, pushOut} from './motion';
import {whipIn, whipOut, zoomIn} from './type';

/** The edit: every shot of the timing, cut to cut, with the join each shot declares in timing.ts (see `Join` in grid.ts).
 * A shot's component reads useCurrentFrame() from 0. A shot without a component yet shows its name, so a film plays end
 * to end from its first day. A film that is one continuous place passes it as `world`: it is drawn behind every shot and reads the
 * frame of the film, and only the shots that hold something of their own, such as words, need a component. */
export const Cuts: React.FC<{timing: Timing; shots: Record<string, React.FC | undefined>; world?: React.FC}> = ({timing, shots, world: World}) => {
  const list = Object.entries(timing.shots).sort((a, b) => a[1].from - b[1].from);
  return (
    <>
      {World ? <World /> : null}
      {list.map(([id, s], i) => {
        const Shot = shots[id];
        if (!Shot && World) return null;
        return (
          <Sequence key={id} name={id} from={s.from} durationInFrames={s.to - s.from}>
            <Joined id={id} shot={s} next={list[i + 1]?.[1]} Shot={Shot ?? (() => <Missing id={id} />)} prev={i ? {shot: list[i - 1][1], Shot: shots[list[i - 1][0]]} : undefined} />
          </Sequence>
        );
      })}
    </>
  );
};

const Missing: React.FC<{id: string}> = ({id}) => (
  <AbsoluteFill style={{background: '#ddd', alignItems: 'center', justifyContent: 'center', font: '600 96px Arial, sans-serif', color: '#999'}}>{id}</AbsoluteFill>
);

const DIR = {left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1]} as const;
const pct = (p: readonly [number, number] | undefined) => `${(p?.[0] ?? 0.5) * 100}% ${(p?.[1] ?? 0.5) * 100}%`;

type Move = {scale: number; origin: string; x: number; y: number; blur: number; vertical: boolean};
const still = (): Move => ({scale: 1, origin: '50% 50%', x: 0, y: 0, blur: 0, vertical: false});

/** Where a whip has carried the picture, in frame widths, at frame `f`; blur follows the speed. */
const whip = (j: Extract<Join, {how: 'whip'}>, side: 'in' | 'out', f: number, len: number, width: number): Move => {
  const [dx, dy] = DIR[j.dir ?? 'left'];
  const reach = 0.32; // of the frame: the rest of the travel is hidden in the blur
  const [out, into] = [j.frames ?? 6, j.frames ?? 8];
  const at = (n: number) => (side === 'out' ? whipOut(n, len, out) * reach : -whipIn(n, into) * carriedReach(reach, out, into));
  const p = at(f);
  const speed = Math.abs(at(f + 0.5) - at(f - 0.5)) * width;
  return {...still(), x: dx * p, y: dy * p, blur: Math.min(140, speed * 0.45), vertical: dy !== 0};
};

/** The shot after the cut. A zoom keeps pushing at the speed the shot before had, and brakes to a stop at 106% over 14 frames. It starts
 * smaller than the frame, and its edges are filled for the two frames that shows (see `edges` below). A pull starts large and settles back to 100%. */
const moveIn = (j: Join | undefined, f: number, width: number): Move => {
  if (!j || j.how === 'carry' || isHandoff(j)) return still();
  if (j.how === 'whip') return whip(j, 'in', f, 0, width);
  const n = j.frames ?? 14;
  const scale = j.how === 'zoom' ? pushIn(f, j.amount ?? 0.35, j.frames ?? 10, n) : zoomIn(f, -(j.amount ?? 0.12), n);
  return {...still(), scale, origin: pct(j.to ?? j.at)};
};

/** The shot before the cut. A zoom pushes into `at`, speed building to the cut, and is all the way in on its last frame;
 * the scale grows by a constant factor a frame, so a dive into a letter (amount 100 and more) reads as one move. A pull
 * is all in the next shot: shrinking this one would show its edges. */
const moveOut = (j: Join | undefined, f: number, len: number, width: number): Move => {
  if (!j || j.how === 'carry' || j.how === 'pull' || isHandoff(j)) return still();
  if (j.how === 'whip') return whip(j, 'out', f, len, width);
  return {...still(), scale: pushOut(f, len, j.amount ?? 0.35, j.frames ?? 10), origin: pct(j.at)};
};

const Layer: React.FC<{m: Move; id: string; children: React.ReactNode}> = ({m, id, children}) => {
  const blurred = m.blur > 0.5;
  return (
    <AbsoluteFill style={{transform: `translate(${m.x * 100}%, ${m.y * 100}%) scale(${m.scale})`, transformOrigin: m.origin, filter: blurred ? `url(#${id})` : undefined}}>
      {blurred && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={m.vertical ? `0 ${m.blur}` : `${m.blur} 0`} edgeMode="duplicate" />
          </filter>
        </svg>
      )}
      {children}
    </AbsoluteFill>
  );
};

type JoinedProps = {id: string; shot: ShotTiming; next?: ShotTiming; Shot: React.FC; prev?: {shot: ShotTiming; Shot?: React.FC}};

const Joined: React.FC<JoinedProps> = ({id, shot, next, Shot, prev}) => {
  const f = useCurrentFrame();
  const {width} = useVideoConfig();
  const len = shot.to - shot.from;
  const a = moveIn(shot.join, f, width);
  const b = moveOut(next?.join, f, len, width);
  if (isHandoff(shot.join) && prev?.Shot && f < handoffFrames(shot.join)) {
    const Old = prev.Shot;
    const oldFrame = prev.shot.to - prev.shot.from - 1;
    const held = moveIn(prev.shot.join, oldFrame, width); // a shot entered by a zoom is still at 106%
    return (
      <Handoff join={shot.join} f={f} id={`handoff-${id}`} oldFrame={oldFrame} old={held.scale === 1 ? <Old /> : <Layer m={held} id={`held-${id}`}><Old /></Layer>}>
        <Shot />
      </Handoff>
    );
  }
  if (a.scale === 1 && b.scale === 1 && !a.x && !a.y && !b.x && !b.y && !a.blur && !b.blur) return <Shot />;
  // a shot smaller than the frame, or moved off it, would show the film's ground at its edges: fill them with the same
  // shot, still and soft, which nobody sees during a move this fast
  const edges = a.scale < 1 || b.scale < 1 || a.x || a.y || b.x || b.y;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {edges ? (
        <AbsoluteFill style={{filter: 'blur(36px)', transform: 'scale(1.08)'}}>
          <Shot />
        </AbsoluteFill>
      ) : null}
      <Layer m={b} id={`join-out-${id}`}>
        <Layer m={a} id={`join-in-${id}`}>
          <Shot />
        </Layer>
      </Layer>
    </AbsoluteFill>
  );
};
