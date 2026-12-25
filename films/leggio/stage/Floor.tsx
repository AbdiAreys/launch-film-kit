import React from 'react';
import {rand} from '../../../src/engine/motion';
import {BOARD, LEAF, PODIUM, type Seat, SEATS, STAGE_Y} from '../plan';
import {C} from '../theme';

// The stage from straight above: maple boards, black stands and chairs, four drums. Nobody is on it yet. Shadows are short and all fall the
// same way, towards the bottom right, as under the lights over a stage.

/** A thing and the hard shadow it throws from a height. Drawn, not filtered: the camera goes down to 15 times this size. */
const Standing: React.FC<{high: number; draw: (paint: (color: string) => string) => React.ReactNode}> = ({high, draw}) => (
  <>
    <g transform={`translate(${high * 0.6} ${high})`} opacity={0.32}>{draw(() => C.shade)}</g>
    {draw((color) => color)}
  </>
);
type Paint = {paint: (color: string) => string};

const boards = Array.from({length: 46}, (_, row) => {
  const cuts = [-560];
  while (cuts[cuts.length - 1] < 2480) cuts.push(cuts[cuts.length - 1] + 300 + rand(row * 17 + cuts.length) * 420);
  return cuts.slice(0, -1).map((x, i) => ({x, w: cuts[i + 1] - x, y: (row - 11) * BOARD, tone: C.maple[Math.floor(rand(row * 31 + i * 7) * C.maple.length)]}));
}).flat();

/** One path to a colour: the floor is drawn 32 times a frame while the shutter is open. */
const planks = C.maple.map((tone) => ({tone, d: boards.filter((b) => b.tone === tone).map((b) => `M${b.x} ${b.y}h${b.w}v${BOARD}h${-b.w}Z`).join('')}));
const seams = boards.map((b) => `M${b.x} ${b.y + 0.5}h${b.w}M${b.x + b.w} ${b.y}v${BOARD}`).join('');
const grain = boards.map((b, i) => `M${b.x + 20} ${b.y + 14 + rand(i) * 8}q${b.w * 0.3} ${rand(i + 50) * 7 - 3} ${b.w * 0.62} 0M${b.x + b.w * 0.3} ${b.y + 31 + rand(i + 9) * 6}q${b.w * 0.3} ${rand(i + 70) * 7 - 3} ${b.w * 0.6} 0`).join('');
const Boards: React.FC = () => (
  <>
    {planks.map(({tone, d}) => <path key={tone} d={d} fill={tone} />)}
    <path d={seams} stroke={C.seam} strokeWidth={1.3} opacity={0.75} fill="none" />
    <path d={grain} stroke={C.seam} strokeWidth={0.9} opacity={0.35} fill="none" />
  </>
);

const Chair: React.FC<Paint & {x: number; turn: number}> = ({x, turn, paint}) => (
  <g transform={`translate(${x} 75) rotate(${turn})`}>
    <path d="M-17 -15Q0 -19 17 -15L19 13Q0 17 -19 13Z" fill={paint(C.seat)} />
    <path d="M-20 13Q0 19 20 13L20 19Q0 26 -20 19Z" fill={paint(C.black)} />
  </g>
);
const Drum: React.FC<Paint & {x: number; y: number; r: number}> = ({x, y, r, paint}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={paint(C.copper)} />
    <circle r={r - 5} fill={paint(C.skin)} />
    {Array.from({length: 8}, (_, i) => <circle key={i} cx={(r - 2.5) * Math.cos((i * Math.PI) / 4 + 0.3)} cy={(r - 2.5) * Math.sin((i * Math.PI) / 4 + 0.3)} r={2.6} fill={paint(C.black)} />)}
  </g>
);
/** A black desk with a lip, just larger than the sheet that lies on it. */
const Stand: React.FC<Paint> = ({paint}) => <rect x={-LEAF.w - 5} y={-LEAF.h / 2 - 5} width={2 * LEAF.w + 10} height={LEAF.h + 11} rx={2.5} fill={paint(C.black)} />;

const at = (s: Seat) => `translate(${s.x} ${s.y - STAGE_Y}) rotate(${s.turn})`;
const podium = `translate(${PODIUM.x} ${PODIUM.y - STAGE_Y})`;
const timpani = SEATS[SEATS.length - 1];

/** Everything that stands still. The four drums are round their player, the largest on the left. */
export const Floor: React.FC = React.memo(() => (
  <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: STAGE_Y, overflow: 'visible'}}>
    <Boards />
    <Standing high={5} draw={(paint) => SEATS.map((s, i) => <g key={i} transform={at(s)}>{(s.chairs === 2 ? [-25, 25] : [0]).map((x) => <Chair key={x} x={x} turn={x / 5} paint={paint} />)}</g>)} />
    <Standing high={9} draw={(paint) => (
      <g transform={`translate(${timpani.x} ${timpani.y - STAGE_Y})`}>
        {[[-194, 34, 50], [-110, 10, 44], [110, 10, 40], [187, 34, 36]].map(([x, y, r]) => <Drum key={x} x={x} y={y} r={r} paint={paint} />)}
      </g>
    )} />
    <Standing high={5} draw={(paint) => <rect x={-70} y={-74} width={140} height={68} transform={podium} fill={paint(C.board)} />} />
    <Standing high={9} draw={(paint) => (
      <>
        {SEATS.map((s, i) => <g key={i} transform={at(s)}><Stand paint={paint} /></g>)}
        <g transform={`${podium} translate(0 44) rotate(180)`}><Stand paint={paint} /></g>
      </>
    )} />
  </svg>
));

/** The red pencil, put down across the conductor's score. */
export const PencilDown: React.FC = () => (
  <svg width={1} height={1} style={{position: 'absolute', left: PODIUM.x + 6, top: PODIUM.y + 46, overflow: 'visible'}}>
    <Standing high={2.5} draw={(paint) => (
      <g transform="rotate(-24)">
        <rect x={-38} y={-3.2} width={64} height={6.4} fill={paint(C.red)} />
        <path d="M26 -3.2L36 0L26 3.2Z" fill={paint(C.maple[2])} />
        <path d="M32.6 -1.1L36 0L32.6 1.1Z" fill={paint(C.red)} />
      </g>
    )} />
  </svg>
);
