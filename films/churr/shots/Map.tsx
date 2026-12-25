import React from 'react';
import {Icon, Paint, Txt, useSkin} from '../../../src/engine/app/core';
import {keyed, land, part, tint} from '../../../src/engine/app/skin';
import {pad, usePictures} from '../../../src/engine/picture';
import {BIRDS, PLACE} from '../product';
import {T} from '../timing';
import {paintWood, WOOD} from './Dawn';
import {Ground, Pin, SEEN, seen} from './Ground';

/** The wood from above. Every call rings, the recorders that heard it agree on a place, and a bird stands up there. Then the light comes over it. */
export const Map: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const pics = usePictures([WOOD]);
  const e = T.map.events;
  const tip = keyed(f, [[0, 0], [14, 18], [40, 43], [90, 50]]);
  const turn = keyed(f, [[0, 0], [30, -7], [90, -15]]);
  const near = keyed(f, [[0, 1], [30, 1.02], [90, 1.3]]);
  const hud = land(f, 8, 20) * (1 - part(f, e.dawn - 4, e.dawn + 6));
  // the ring of the last call goes on over the whole wood, lying on the ground as the others did
  const wide = (g: CanvasRenderingContext2D, r: number) => {
    const s = SEEN[SEEN.length - 1];
    g.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      g.lineTo(...seen(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, tip, turn, near, tip * 1.2, 240).slice(0, 2) as [number, number]);
    }
    g.closePath();
  };
  const morning = f >= e.dawn ? 280 * 17 ** (part(f, e.dawn, 89) ** 1.15) : 0;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: k.ground, perspective: 1700, perspectiveOrigin: '50% 34%'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformStyle: 'preserve-3d', transform: `translateY(${tip * 1.2}px) scale(${near}) rotateX(${tip}deg) rotateZ(${turn}deg)`}}>
          <Ground f={f} from={e.ring} />
        </div>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${tint(k.ground, 0.96)} 4%, ${tint(k.ground, 0)} 46%)`, opacity: part(f, 4, 30)}} />
        {SEEN.map((s, i) => {
          const [x, y, n] = seen(s.x, s.y, tip, turn, near, tip * 1.2);
          return <Pin key={s.id} f={f} from={e.ring[i]} id={s.id} x={x} y={y} label={BIRDS[s.id].name} line={`${s.at}  heard by 3`} style={{transform: `scale(${0.5 + 0.5 * n})`, transformOrigin: '0 0'}} />;
        })}
      </div>
      <div style={{opacity: hud}}>
        <Icon n="trees" s={34} c={k.accent} x={72} y={64} />
        <Txt x={122} y={94} s={40}>{PLACE}</Txt>
        <Txt x={72} y={136} s={21} kind="detail" c={k.soft}>9 recorders   38 hectares   1 night</Txt>
        <div style={{position: 'absolute', left: 72, top: 1002, width: 190, height: 9, borderLeft: `2px solid ${k.soft}`, borderRight: `2px solid ${k.soft}`, borderBottom: `2px solid ${k.soft}`}} />
        <Txt x={276} y={1012} s={18} kind="detail" c={k.soft}>100 m</Txt>
        <Txt x={1848} y={94} s={21} kind="detail" a="r" c={k.soft}>{`${Math.round(keyed(f, [[6, 22], [e.dawn, 214]]))} calls placed`}</Txt>
      </div>
      {pics && morning > 0 && (
        <Paint
          draw={(g) => {
            const wood = pad('map-morning', 1920, 1080);
            paintWood(wood, pics[0], f - 90);
            const all = part(f, 86, 89);
            // three waves: the picture bends a little in the outer two, as a wood does in moving water
            [1, 0.86, 0.72].forEach((q, i) => {
              g.save();
              wide(g, morning * q);
              g.clip();
              const z = 1 + (2 - i) * 0.03 * (1 - all);
              g.globalAlpha = i === 0 ? part(f, e.dawn, e.dawn + 5) : 1;
              g.drawImage(wood.canvas, 960 * (1 - z), 540 * (1 - z), 1920 * z, 1080 * z);
              g.restore();
              wide(g, morning * q);
              g.strokeStyle = i === 0 ? k.accent : tint('#ffffff', 0.5);
              g.globalAlpha = 1 - all;
              g.lineWidth = i === 0 ? 5 : 2;
              g.stroke();
              g.globalAlpha = 1;
            });
          }}
        />
      )}
    </>
  );
};
