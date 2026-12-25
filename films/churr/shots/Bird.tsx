import React from 'react';
import {at, Icon, Paint, Panel, Txt, useSkin} from '../../../src/engine/app/core';
import {Columns, Grid, Heading, Line, Page} from '../../../src/engine/app/Page';
import {cl, go, land, part} from '../../../src/engine/app/skin';
import {usePictures} from '../../../src/engine/picture';
import {BIRDS, drawSong, Shot, SONG} from '../product';
import {SONG_NIGHT} from '../theme';
import {T} from '../timing';
import {Ground} from './Ground';
import {CARD, Who} from './Who';

const S = T.bird.from;
const P = {x: 190, y: 60, w: 1540, h: 1060};
const B = BIRDS.thrush;
const HERO = {w: 604, h: 500};

/** A stretch of the film's own sound with a play head that is where the ear is. */
const Song: React.FC<{w: number; h: number; from: number; to: number; abs: number; title: string; note: string; low: number; high: number}> = ({w, h, from, to, abs, title, note, low, high}) => {
  const k = useSkin();
  const pics = usePictures([SONG]);
  const [x, y, iw, ih] = [24, 74, w - 48, h - 98];
  const p = cl((abs - from) / (to - from));
  const live = abs >= from && abs < to;
  return (
    <>
      <Panel x={0} y={0} w={w} h={h} />
      <div style={at(22, 18, {width: 40, height: 40, borderRadius: 20, background: k.accent})}><Icon n={live ? 'pause' : 'play'} s={20} c={k.onAccent} x={10} y={10} /></div>
      <Txt x={76} y={46} s={23}>{title}</Txt>
      <Txt x={w - 24} y={45} s={17} kind="detail" a="r" c={k.soft}>{note}</Txt>
      <div style={at(x, y, {width: iw, height: ih, borderRadius: 10, overflow: 'hidden', background: k.ground})}>
        {pics && (
          <Paint
            w={Math.round(iw)}
            h={Math.round(ih)}
            draw={(g) => {
              g.globalAlpha = 0.34;
              drawSong(g, pics[0], SONG_NIGHT, from, to, 0, 0, iw, ih, low, high);
              g.save();
              g.beginPath();
              g.rect(0, 0, iw * p, ih);
              g.clip();
              g.globalAlpha = 1;
              drawSong(g, pics[0], SONG_NIGHT, from, to, 0, 0, iw, ih, low, high);
              g.restore();
            }}
          />
        )}
        <div style={at(iw * p - 1, 0, {width: 2, height: ih, background: k.accent})} />
      </div>
    </>
  );
};

/** One bird: its picture, its song playing, what is known, when it sings, and where it was. */
export const Bird: React.FC<{f: number}> = ({f}) => {
  const k = useSkin();
  const e = T.bird.events;
  const o = land(f, 0, 14, 4);
  const mix = (a: number, b: number) => a + (b - a) * o;
  const [cw, ch] = [CARD.w * 1.12, CARD.h * 1.12];
  const r = {x: mix(960 - cw / 2, P.x), y: mix(CARD.cy - ch / 2, P.y), w: mix(cw, P.w), h: mix(ch, P.h)};
  const hero = {x: mix(0, 36), y: mix(0, 212), w: mix(cw, HERO.w), h: mix(ch * 0.56, HERO.h)};
  const grow = land(f, e.open, 121, 3) * 0.5 + go(f, e.open, 121, 2) * 0.5;
  const m = (a: number, b: number) => a + (b - a) * grow;
  const map = {x: m(P.x + 36, 0), y: m(P.y + 212, 0), s: m((P.w - 72) / 1920, 1)};
  return (
    <>
      {f < 14 && <div style={{position: 'absolute', inset: 0, opacity: 1 - part(f, 0, 12)}}><Who f={120 + f} /></div>}
      <div style={at(r.x, r.y, {width: r.w, height: r.h, borderRadius: k.corner, overflow: 'hidden', background: k.panel, boxShadow: `0 30px 90px rgba(0,0,0,.5), inset 0 0 0 1.4px ${k.line}`})}>
        <div style={{opacity: part(f, 3, 9)}}>
          <Page
            f={f}
            x={0}
            y={0}
            w={P.w}
            h={P.h}
            title={B.name}
            under="38 calls last night, the first at 04:51"
            badge={`${B.sure}% sure`}
            tabs={['Its song', 'When it sings', 'Where it was']}
            stops={[[e.next, 1], [e.map, 2]]}
            sections={[
              {
                h: 544,
                at: 6,
                Body: ({f: g, w}) => (
                  <>
                    {f >= 13 && <Shot id="thrush" w={HERO.w} h={HERO.h} r={k.corner} />}
                    <div style={at(HERO.w + 20, 0, {width: w - HERO.w - 20, height: 264})}>
                      <Song w={w - HERO.w - 20} h={264} from={S + e.play} to={S + e.play + 36} abs={S + f} title={B.sings} note="05:12, recorder 6" low={0.46} high={0.94} />
                    </div>
                    <div style={at(HERO.w + 20, 284, {})}>
                      <Grid f={g} w={w - HERO.w - 20} items={[{icon: 'feather', label: 'latin name', value: B.latin}, {icon: 'audio-lines', label: 'pitch', value: '2.1 to 5.9 kHz'}, {icon: 'ruler', label: 'nearest', value: '34 metres'}, {icon: 'calendar', label: 'here since', value: '2 May', extra: '41 nights'}]} />
                    </div>
                  </>
                ),
              },
              {
                h: 860,
                at: e.next + 10,
                Body: ({f: g, w}) => (
                  <>
                    <Heading f={g} w={w} label="WHEN IT SINGS" title="First light, and again at dusk" note="41 nights at Pine Hollow" />
                    <div style={at(0, 116, {})}><Columns f={g * 1.6} w={w * 0.56} h={300} title="calls by hour" hot={7} items={[['20', 9], ['21', 4], ['22', 1], ['23', 0], ['00', 0], ['03', 1], ['04', 12], ['05', 26], ['06', 17], ['07', 6]].map(([label, value]) => ({label: String(label), value: Number(value)}))} /></div>
                    <div style={at(w * 0.56 + 20, 116, {width: w * 0.44 - 20, height: 300})}>
                      <Song w={w * 0.44 - 20} h={300} from={S + e.again} to={S + e.again + 40} abs={S + f} title="Heard again" note="05:26" low={0.5} high={1} />
                    </div>
                    <div style={at(0, 436, {})}><Line f={g - 6} w={w} h={300} title="calls a night since May" values={[4, 9, 14, 12, 22, 31, 28, 36, 41, 33, 39, 38]} labels={['May', 'June', 'July']} mark={8} /></div>
                  </>
                ),
              },
              {h: 900, at: e.map + 8, Body: ({w}) => <div style={at(0, 0, {width: w, height: 830, overflow: 'hidden', borderRadius: k.corner})}><div style={{transform: `scale(${w / 1920})`, transformOrigin: '0 0'}}><Ground f={0} from={[999, 999, 999, 999]} draw={part(f, e.map + 6, e.map + 34)} /></div></div>},
            ]}
          />
        </div>
        {f < 13 && (
          <>
            <Shot id="thrush" w={hero.w} h={hero.h} r={mix(0, k.corner)} style={{left: hero.x, top: hero.y}} />
            <div style={{opacity: 1 - part(f, 0, 4)}}>
              <Txt x={22} y={ch * 0.56 + ch * 0.44 * 0.3} s={27}>{B.name}</Txt>
              <Txt x={22} y={ch * 0.56 + ch * 0.44 * 0.54} s={20} c={k.soft}>{B.sings}</Txt>
            </div>
          </>
        )}
      </div>
      {f >= e.open && (
        <div style={at(map.x, map.y, {width: 1920 * map.s, height: 1080 * map.s, overflow: 'hidden', borderRadius: k.corner * (1 - grow), boxShadow: '0 40px 90px rgba(0,0,0,.6)'})}>
          <div style={{transform: `scale(${map.s})`, transformOrigin: '0 0'}}><Ground f={0} from={[999, 999, 999, 999]} /></div>
        </div>
      )}
    </>
  );
};
