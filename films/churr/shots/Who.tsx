import React from 'react';
import {Paint, Pointer, tap, useSkin} from '../../../src/engine/app/core';
import {Shelf, type Good} from '../../../src/engine/app/Shelf';
import {land, part, tint, travel} from '../../../src/engine/app/skin';
import {Slots} from '../../../src/engine/app/Slots';
import {fill, pad, toned, usePictures} from '../../../src/engine/picture';
import {BIRDS, Shot, type BirdId} from '../product';
import {WOOD_DUSK, WOOD_LIGHT, WOOD_MIDNIGHT} from '../theme';
import {T} from '../timing';
import {WOOD} from './Dawn';

const good = (id: BirdId): Good => ({title: BIRDS[id].name, line: BIRDS[id].sings, note: `${BIRDS[id].times} calls`, Art: (p) => <Shot id={id} w={p.w} h={p.h} />});
// the middle one is the fourth: it answers the question above it
const DUSK: BirdId[] = ['jay', 'towhee', 'oriole', 'cardinal', 'veery', 'phoebe', 'wren'];
const NIGHT: BirdId[] = ['nighthawk', 'barredowl', 'veery', 'whip', 'screech', 'thrush', 'towhee'];
const DAY: BirdId[] = ['wren', 'tanager', 'robin', 'thrush', 'oriole', 'cardinal', 'phoebe'];
export const CARD = {w: 452, h: 398, cy: 700};
const HOURS = [WOOD_DUSK, WOOD_MIDNIGHT, WOOD_LIGHT];

/** A question with two holes in it. Every time it changes, the wheel turns to who answers it. */
export const Who: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const e = T.who.events;
  const p = travel(f, [[80, 1500, 1000], [e.press - 4, 1030, 770]]);
  const open = 1 - land(f, 0, 22);
  const pics = usePictures([WOOD]);
  return (
    <>
      {pics && (
        <Paint
          draw={(g) => {
            // the wood behind the question has the light of the hour that is asked for
            const zoom = 1.5 - 0.0012 * f + 0.3 * open;
            HOURS.forEach((ramp, i) => {
              const p = i ? part(f, e.turn[i - 1], e.turn[i - 1] + 15) : part(f, 0, 16);
              if (p <= 0 || (i < 2 && f > e.turn[i] + 16)) return;
              const w = pad('who-wood', 1920, 1080);
              fill(w, toned(pics[0], ramp), 0, 0, 1920, 1080, 0.44 + 0.05 * i, 0.44, zoom);
              g.globalAlpha = p;
              g.drawImage(w.canvas, 0, 0);
            });
            g.globalAlpha = 1;
            const v = g.createLinearGradient(0, 0, 0, 1080);
            v.addColorStop(0, tint(k.ground, 0.46));
            v.addColorStop(0.3, tint(k.ground, 0.6));
            v.addColorStop(1, tint(k.ground, 0.86));
            g.fillStyle = v;
            g.fillRect(0, 0, 1920, 1080);
          }}
        />
      )}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - 0.45 * open})`, transformOrigin: '960px 540px', opacity: part(f, 0, 6)}}>
        <Shelf f={f} from={-3} sets={[DUSK, NIGHT, DAY].map((s) => s.map(good))} turns={e.turn} cy={CARD.cy} w={CARD.w} h={CARD.h} radius={1700} step={16.6} pick={e.press} />
        <Slots
          f={f}
          from={2}
          size={84}
          bits={['Who sings', [{text: 'at dusk', icon: 'sunset'}, {text: 'at midnight', icon: 'moon'}, {text: 'at first light', icon: 'sunrise'}], [{text: 'by the pond', icon: 'droplet'}, {text: 'in the pines', icon: 'tree-pine'}, {text: 'in the open', icon: 'sun'}]]}
          turns={e.turn.map((t) => t + 2)}
          places={[[0, 960, 268, 1], [120, 960, 268, 1]]}
        />
      </div>
      <Pointer x={p[0]} y={p[1]} down={tap(f, e.press)} o={part(f, 80, 85)} s={44} />
    </>
  );
};
