import React from 'react';
import {staticFile} from 'remotion';
import {Txt, useSkin, wide} from '../../../src/engine/app/core';
import {land, part} from '../../../src/engine/app/skin';
import {Cells, fill, Found, usePictures} from '../../../src/engine/picture';
import {BIRDS, drawSong, Latin, SONG} from '../product';
import {SONG_NIGHT} from '../theme';
import {T} from '../timing';
import {owlView} from './Hear';

const OWL = staticFile('churr/photos/owl-face.jpg');
/** The eye the camera goes through, in the photograph at rest. */
const EYE = [1283, 541] as const;

/** The cells of a call are the one who made it. Then into its eye. */
export const Face: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const pics = usePictures([SONG, OWL]);
  if (!pics) return null;
  const e = T.face.events;
  const [song, owl] = pics;
  const into = part(f, e.eye, 60) ** 3;
  const zoom = (1.02 + 0.0026 * f) * 34 ** into;
  const u = Math.min(1, into * 1.6 + part(f, 0, 60) * 0.06);
  // the eye drifts to the middle of the frame while it grows
  const ex = EYE[0] + (960 - EYE[0]) * u;
  const ey = EYE[1] + (540 - EYE[1]) * u;
  const at = (x: number, y: number) => [ex + (x - EYE[0]) * zoom, ey + (y - EYE[1]) * zoom] as const;
  const b = BIRDS.barredowl;
  const n = part(f, e.name, e.name + 6) * (1 - part(f, e.eye, e.eye + 6));
  const [lx, ly] = at(EYE[0], EYE[1]);
  const [l2x, l2y] = at(716, 489);
  const r = 84 * zoom;
  return (
    <>
      <Cells
        t={part(f, 0, 21)}
        cell={60}
        way={[0, 0]}
        ragged={0.45}
        soft={0.42}
        old={(g, w, h) => {
          g.fillStyle = k.ground;
          g.fillRect(0, 0, w, h);
          drawSong(g, song, SONG_NIGHT, owlView.a, owlView.b, 0, 0, w, h, owlView.low, owlView.high);
        }}
        next={(g, w, h) => {
          g.fillStyle = k.ground;
          g.fillRect(0, 0, w, h);
          const [x, y] = at(0, 0);
          g.filter = 'brightness(1.02) contrast(1.16) saturate(.95)';
          fill(g, owl, x, y, 1920 * zoom, 1080 * zoom);
          g.filter = 'none';
          const v = g.createRadialGradient(ex, ey, 260, ex, ey, 1350);
          v.addColorStop(0, 'rgba(7,12,12,0)');
          v.addColorStop(1, 'rgba(7,12,12,.86)');
          g.fillStyle = v;
          g.fillRect(0, 0, w, h);
          g.fillStyle = `rgba(7,12,12,${part(f, 52, 59)})`;
          g.fillRect(0, 0, w, h);
        }}
      />
      {n > 0 && (
        <div style={{opacity: n}}>
          <Found x={lx - r} y={ly - r} w={r * 2} h={r * 2} p={part(f, e.name - 4, e.name + 4)} c={k.accent} arm={24} thick={2.6} />
          <Found x={l2x - r * 0.9} y={l2y - r * 0.9} w={r * 1.8} h={r * 1.8} p={part(f, e.name - 1, e.name + 7)} c={k.accent} arm={24} thick={2.6} />
          <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0}}>
            <path d={`M${lx + r} ${ly - r}L${lx + r + 84} ${ly - r - 84}H${lx + r + 84 + 330 * land(f, e.name + 2, e.name + 12)}`} fill="none" stroke={k.accent} strokeWidth="2.200" />
          </svg>
          <Txt x={lx + r + 92} y={ly - r - 104} s={46}>{b.name}</Txt>
          <Txt x={lx + r + 92 + wide(b.name, 46, k.voice) + 20} y={ly - r - 104} s={24} kind="detail" c={k.accent}>{`${Math.round(b.sure * land(f, e.name + 2, e.name + 16))}%`}</Txt>
          <Latin x={lx + r + 92} y={ly - r - 46} s={30} c={k.ink} o={land(f, e.name + 6, e.name + 14)}>{b.latin}</Latin>
          <Txt x={lx + r + 92} y={ly - r - 8} s={19} kind="detail" c={k.ink} o={land(f, e.name + 9, e.name + 16)}>04:06, 212 m away</Txt>
        </div>
      )}
    </>
  );
};
