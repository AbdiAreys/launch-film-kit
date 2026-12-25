import React from 'react';
import {staticFile} from 'remotion';
import {at, Count, Icon, Paint, Txt, useSkin} from '../../../src/engine/app/core';
import {Phone, Spark} from '../../../src/engine/app/plan';
import {cl, go, keyed, land, part, tint} from '../../../src/engine/app/skin';
import {fill, onPicture, pad, toned, usePictures} from '../../../src/engine/picture';
import {BIRDS, CALLS, drawSong, Shot, SONG, type BirdId} from '../product';
import {F, SONG_INK, SONG_INK_RED, WOOD_DAWN} from '../theme';
import {T} from '../timing';

export const WOOD = staticFile('churr/photos/wood.jpg');
export const MORNING = 'Nine birds|before breakfast.';
/** Where the gaps between the trunks begin, in the picture at rest. */
const GAPS = [374, 650] as const;
/** The songs above the trees: the camera tilts up through them into the last shot. */
export const HIGH = {y: -1090, h: 420, up: 1170, span: 104};
const S = T.dawn.from;
/** The same wood and the same camera as at night, twelve hours of light later. `f` counts from the start of the morning and may be a little before it. */
export const paintWood = (g: CanvasRenderingContext2D, wood: HTMLImageElement, f: number) => {
  fill(g, toned(wood, WOOD_DAWN), 0, 0, 1920, 1080, 0.52, 0.5, 1.16 - 0.0005 * (f + 26));
};
/** What is far away: letters and songs show there, and the trees that stand nearer cover them. */
const far = (g: CanvasRenderingContext2D, wood: HTMLImageElement, f: number) => {
  g.globalCompositeOperation = 'destination-in';
  fill(g, toned(wood, [[0, '#ffffff', 0], [0.14, '#ffffff', 0.1], [0.36, '#ffffff', 1], [1, '#ffffff', 1]]), 0, 0, 1920, 1080, 0.52, 0.5, 1.16 - 0.0005 * (f + 26));
};

const ROWS: readonly {id: BirdId; at: string}[] = [{id: 'robin', at: '04:38'}, {id: 'wren', at: '04:44'}, {id: 'thrush', at: '04:51'}, {id: 'cardinal', at: '04:57'}, {id: 'towhee', at: '05:03'}, {id: 'oriole', at: '05:10'}];
const own = (id: BirdId) => CALLS.find((c) => c.name === id && c.from >= S - 40) ?? CALLS.find((c) => c.name === id) ?? CALLS[0];

/** Morning. Everybody at once: the songs are written across the mist, and the phone that was left in the ferns has all their names. */
export const Dawn: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const pics = usePictures([WOOD, SONG]);
  if (!pics) return null;
  const [wood, song] = pics;
  const e = T.dawn.events;
  const up = HIGH.up * go(f, e.up - 9, T.dawn.to - S, 2.6);
  const rise = land(f, e.phone, e.phone + 22, 4);
  const now = 1214;
  const span = 104;
  return (
    <div style={{position: 'absolute', inset: 0, background: k.ground, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${up}px)`}}>
        <Paint
          draw={(g) => {
            paintWood(g, wood, f);
            const air = pad('dawn-air', 1920, 1080);
            const abs = S + f;
            const px = 1920 / span;
            drawSong(air, song, SONG_INK, abs - now / px, abs - 7, 0, 44, now - 7 * px, 420, 0.42, 0.98);
            drawSong(air, song, SONG_INK_RED, abs - 7, abs, now - 7 * px, 44, 7 * px, 420, 0.42, 0.98);
            const zoom = 1.16 - 0.0005 * (f + 26);
            air.font = `500 ${45 * zoom}px ${F.voice}`;
            air.letterSpacing = '-0.8px';
            air.fillStyle = k.ink;
            let n = 0;
            // each part of the line stands in its own gap between the trunks
            MORNING.split('|').forEach((bit, side) => {
              const [gx, gy] = onPicture(wood, GAPS[side], 598, 0.52, 0.5, zoom);
              let x = gx;
              [...bit].forEach((ch) => {
                const q = land(f, 12 + n * 0.8, 24 + n * 0.8);
                n++;
                air.globalAlpha = q;
                air.fillText(ch, x, gy + 10 * (1 - q));
                x += air.measureText(ch).width;
              });
            });
            air.globalAlpha = 1;
            far(air, wood, f);
            g.globalCompositeOperation = 'multiply';
            g.drawImage(air.canvas, 0, 0);
            g.globalCompositeOperation = 'source-over';
          }}
        />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, perspective: 2200}}>
          <div style={{position: 'absolute', left: 1236, top: 96 + 1040 * (1 - rise), width: 450, height: 930, transform: `rotateY(${-17 + 6 * part(f, e.phone, 150)}deg) rotateX(3deg) rotateZ(${1.5 * rise}deg)`, filter: 'drop-shadow(0 40px 50px rgba(20,28,27,.32))'}}>
            <Phone x={0} y={0} h={930} time="06:14" bar={{icons: ['bird', 'audio-lines', 'map-pin', 'user'], on: 0}}>
              <Morning f={f} song={song} />
            </Phone>
          </div>
        </div>
        <Paint
          draw={(g) => {
            // the ferns stand in front of the phone
            const near = pad('dawn-near', 1920, 1080);
            paintWood(near, wood, f);
            near.globalCompositeOperation = 'destination-in';
            const down = (y0: number, y1: number) => {
              const m = near.createLinearGradient(0, y0, 0, y1);
              m.addColorStop(0, 'rgba(0,0,0,0)');
              m.addColorStop(1, 'rgba(0,0,0,1)');
              near.fillStyle = m;
              near.fillRect(0, 0, 1920, 1080);
            };
            down(925, 1005);
            g.drawImage(near.canvas, 0, 0);
            // their dark leaves reach higher than the ground does
            near.globalCompositeOperation = 'source-over';
            near.clearRect(0, 0, 1920, 1080);
            fill(near, toned(wood, [[0, '#1b2625', 1], [0.34, '#43544f', 1], [0.56, '#5d706a', 0], [1, '#5d706a', 0]]), 0, 0, 1920, 1080, 0.52, 0.5, 1.16 - 0.0005 * (f + 26));
            near.globalCompositeOperation = 'destination-in';
            down(872, 965);
            g.drawImage(near.canvas, 0, 0);
          }}
        />
        <div style={{position: 'absolute', left: 0, top: -1500, width: 1920, height: 2100, background: `linear-gradient(${k.ground} 71%, ${tint(k.ground, 0)})`, opacity: part(f, e.up - 15, e.up)}} />
        {up > 200 && <div style={{position: 'absolute', left: 0, top: HIGH.y}}><Paint h={HIGH.h} draw={(g) => drawSong(g, song, SONG_INK, S + f - HIGH.span, S + f, 0, 0, 1920, HIGH.h, 0.42, 0.98)} /></div>}
      </div>
    </div>
  );
};

const Morning: React.FC<{f: number; song: HTMLImageElement}> = ({f, song}) => {
  const k = useSkin();
  const e = T.dawn.events;
  const n = e.rows.filter((r) => f >= r).length;
  return (
    <>
      <Txt x={22} y={42} s={31} w={600}>Good morning</Txt>
      <div style={at(330, 14, {width: 38, height: 38, borderRadius: 19, overflow: 'hidden'})}><Shot id="barredowl" w={38} h={38} zoom={1.6} /></div>
      <div style={at(18, 64, {width: 354, height: 112, borderRadius: 20, background: k.panel, boxShadow: `inset 0 0 0 1.200px ${k.line}`})}>
        <Count x={20} y={62} s={52} v={Math.round(keyed(f, [[e.phone + 6, 0], [e.rows[5] + 4, 9]]))} kind="voice" w={500} />
        <Txt x={60} y={62} s={20} c={k.soft}>birds</Txt>
        <Txt x={20} y={92} s={15} kind="detail" c={k.dim}>{`${Math.round(keyed(f, [[e.phone, 0], [e.up, 331]]))} calls overnight`}</Txt>
        <Spark x={196} y={26} w={138} h={60} values={[2, 1, 1, 2, 3, 2, 4, 9, 14, 11]} p={part(f, e.phone + 10, e.up - 30)} c={k.accent} fill />
      </div>
      {ROWS.map((r, i) => {
        const p = land(f, e.rows[i], e.rows[i] + 9);
        const b = BIRDS[r.id];
        const c = own(r.id);
        return p <= 0 ? null : (
          <div key={r.id} style={at(18, 190 + i * 78 + 26 * (1 - p), {width: 354, height: 78, opacity: p})}>
            <Shot id={r.id} w={56} h={56} r={14} style={{left: 0, top: 10}} />
            <Txt x={70} y={35} s={18.5} w={600} room={160}>{b.name}</Txt>
            <Txt x={70} y={58} s={14} kind="detail" c={k.dim}>{`since ${r.at}`}</Txt>
            <div style={at(238, 12, {width: 92, height: 52, overflow: 'hidden'})}><Paint w={92} h={52} draw={(g) => drawSong(g, song, SONG_INK, c.from, c.from + (c.to - c.from) * cl(p * 1.1), 0, 0, 92 * cl(p * 1.1), 52, Math.max(0, c.low - 0.05), Math.min(1, c.high + 0.05))} /></div>
            <Icon n="chevron-right" s={16} c={k.dim} x={338} y={30} />
            {i < n - 1 && <div style={at(70, 77, {width: 284, height: 1, background: k.line})} />}
          </div>
        );
      })}
    </>
  );
};
