// The whole row in the morning. Mara gets smaller and is one of them, four are awake, and the last one sleeps. The name comes up behind them, where the words went down.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {flow, go} from '../../src/engine/flow';
import {clamp01, lerp} from '../../src/engine/motion';
import {Say} from '../../src/engine/product';
import {type Bend, type Place, Puppets, bends, moved, nod, rgb} from '../../src/engine/puppet';
import {Behind, C, CUT, DOZE, H, LEFT, LID_DAY, NAME, ONES, RIGHT, ROW, W, chest, lay, lid, type} from './kit';
import {LARGE, WORD} from './Mara';
import {E} from './timing';

const K = W / 1344;
const AT: Place = {k: K, x: 0, y: 196};
/** Where one duck ends and the next begins, in the photograph. */
const ENDS = [0, 251, 503, 799, 1064, 1344];
/** The widest place of Mara's chest, in both of her photographs. It joins them. */
const ONE = [674, 620] as const; const IN = [378, 530] as const;
const SIZE_IN = 255 / 868; // how much smaller she is in the row's photograph
/** Her head as low as it is in the large picture. She lifts it on the way. */
const low = (d: number): Bend => ([px, py]) => {
  const up = clamp01((520 - py) / 170); const side = clamp01((135 - Math.abs(px - 385)) / 35);
  return [px, py + d * up * up * (3 - 2 * up) * side * side * (3 - 2 * side)];
};
const HEADS = [{at: [200, 320], about: [168, 430]}, {at: [388, 325], about: [360, 420]}, {at: [735, 335], about: [705, 440]}, {at: [918, 325], about: [895, 430]}] as const;

export const Row: React.FC<{f: number}> = ({f}) => {
  const t = go(f, E.row, 0.36);
  const k = LARGE.k * Math.exp(lerp(0, Math.log((K * SIZE_IN) / LARGE.k), t)); // Mara, from as high as the frame to one of five
  const x = lerp(LARGE.x + ONE[0] * LARGE.k, IN[0] * K, t); const y = lerp(LARGE.y + ONE[1] * LARGE.k, IN[1] * K + AT.y, t);
  const zoom = k / (K * SIZE_IN);
  const turned = clamp01((f - E.row + 1) / 3); // she turns her head on the way
  const portrait: Place = {k, x: x - ONE[0] * k, y: y - ONE[1] * k};
  const chestOf = chest(f, 674, 620, 300, 1.2, 0.02);
  const apart = 1 + 1.7 * (1 - t);
  const heads: Bend[] = HEADS.map((h, i) => nod({at: h.at, about: h.about, deg: flow(f, [[0, 0], [E.name + 4 + 2 * i, -7 + 1.5 * i], [E.wink + 6 + 3 * (3 - i), 5 - i]], 0.4), all: 85, none: 165}));
  const alive: Bend[] = [chest(f, 120, 560, 130, 0), chest(f, 378, 560, 120, 1.2), chest(f, 650, 560, 130, 2.4), chest(f, 940, 560, 130, 3.9), chest(f, 1190, 560, 130, 5, 0.03)];
  const place = (i: number): Place => ({k: K * zoom, x: x - IN[0] * K * zoom + ((ENDS[i] + ENDS[i + 1]) / 2 - IN[0]) * K * zoom * (i === 1 ? 0 : apart - 1), y: y - IN[1] * K * zoom});
  const ducks = ONES.map((_, i) => lay(CUT.row, bends(alive[i], heads[i], ...(i === 1 ? [low(86 * (1 - go(f, E.row + 6, 0.5)))] : [])), place(i)));
  const all = lay(CUT.row, bends(...alive, ...heads), AT, 170, 60); // together again, they are one photograph
  const joined = t > 0.995;
  const wink = flow(f, [[-99, 0], [E.wink, 1], [E.shut, 0]], 0.9);
  const small = k / LARGE.k;
  return (
    <AbsoluteFill style={{background: C.day}}>
      <div style={{...type(56, 500, C.ink), position: 'absolute', left: 78, top: 56}}>7:00 am. {f < E.row + 2 ? 'Mara' : 'Everybody'} is up.</div>
      {/* Mara's name goes down behind the row, and Tuck's comes up */}
      {t < 0.995 && <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${x - (LARGE.x + ONE[0] * LARGE.k) * small}px, ${y - (LARGE.y + ONE[1] * LARGE.k) * small}px) scale(${small})`}}>
        <Behind text="Mara" size={WORD.size} x={WORD.x} y={WORD.y} color={C.ink} drop={() => 1100 * t} />
      </div>}
      {f > E.name - 9 && <Behind text={NAME} size={580} x={62} y={606} color={C.ink} room={[0, 0, 0.036, 0.036]} drop={(i) => 920 * (1 - go(f, E.name, 0.38, 1.2 * i))} />}
      {joined
        ? <Puppets layers={[{mesh: moved(all, 28, 14), tex: ROW, flat: rgb('#C98F0C', 0.5)}, {mesh: all, tex: ROW}]} />
        : <Puppets layers={[...ducks.map((mesh, i) => (i === 1 && turned === 0 ? null : {mesh: moved(mesh, 28, 14), tex: ONES[i], flat: rgb('#C98F0C', 0.5)})), ...ducks.map((mesh, i) => (i === 1 && turned === 0 ? null : {mesh, tex: ONES[i]}))]} />}
      {turned < 1 && (() => { const m = lay(CUT.mara, chestOf, portrait, 90, 70); return (
        <Puppets style={{opacity: 1 - turned}} layers={[{mesh: m, tex: DOZE}, {mesh: lid(588, 207, [28, 32], 1, chestOf, portrait), tex: LEFT}, {mesh: lid(756, 207, [28, 32], 1, chestOf, portrait), tex: RIGHT}]} />
      ); })()}
      {wink > 0.03 && <Puppets layers={[{mesh: lid(1199, 397, [24, 22], wink, alive[4], place(4)), tex: LID_DAY}]} />}
      {f >= E.line && <div style={{...type(84, 500, C.ink), position: 'absolute', left: 1420, top: 190, lineHeight: 1.08}}><Say f={f} at={E.line}>On call,</Say><br /><Say f={f} at={E.line + 6}>so you</Say><br /><Say f={f} at={E.line + 12}>can sleep.</Say></div>}
    </AbsoluteFill>
  );
};
