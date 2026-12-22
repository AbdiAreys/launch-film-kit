import React from 'react';
import {AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame} from 'remotion';
import {ease, lerp, ramp} from '../../../src/engine/motion';
import {APP, C, H, HAND, SAY, Shot3D, SLAB, TALL, W} from '../theme';
import {T} from '../timing';
import {Climb} from './Climb';
import {Font} from './Font';
import {Soda} from './Soda';
import {Song} from './Song';

const E = T.kit.events;
const NIGHT = '#1C1142';
/** The shots of this film, as the kit has them on its table: which shot, the frame it is drawn at, and its ink. */
const CARDS: {id: string; Shot: React.FC; at: number; to: number; ink: string}[] = [
  {id: 'melon', Shot: Soda, at: 14, to: 46, ink: '#E8112D'},
  {id: 'lime', Shot: Soda, at: 157, to: 161, ink: '#0B6B2E'},
  {id: 'yuzu', Shot: Soda, at: 205, to: 208, ink: '#E8380D'},
  {id: 'taffy', Shot: Font, at: 49, to: 58, ink: '#5A1FC4'},
  {id: 'dance', Shot: Font, at: 128, to: 152, ink: '#0A8089'},
  {id: 'peak', Shot: Climb, at: 24, to: 60, ink: '#1B4F9C'},
  {id: 'app', Shot: Climb, at: 110, to: 150, ink: '#E8380D'},
  {id: 'loud', Shot: Song, at: 36, to: 84, ink: '#0A7A78'},
];
const N = CARDS.length;
const [CW, CH, GAP] = [592, 333, 26];
const PITCH = CW + GAP;

/** The score: every instrument is cut out of something else. x is a note. */
const BAND: [string, string][] = [
  ['melon', 'x..x..x.x..x.xx.'],
  ['tulips', '..x.x..x.xx.x..x'],
  ['sea', '....x.xx..x.xx.x'],
  ['parrot', 'x...x...x...x.x.'],
  ['balloon', '.xx..x.x.x.x..xx'],
];
const COLS = 16;

/** The play mark, its middle at x, y and its corners R away from it, with corners as soft as the real one's. */
const mark = (x: number, y: number, R: number) => {
  const r = R * 0.13;
  const pts: string[] = [];
  for (const a of [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]) {
    const [ox, oy] = [x + (R - 2 * r) * Math.cos(a), y + (R - 2 * r) * Math.sin(a)];
    for (let k = 0; k <= 10; k++) {
      const b = a - Math.PI / 3 + ((2 * Math.PI) / 3) * (k / 10);
      pts.push(`${(ox + r * Math.cos(b)).toFixed(1)} ${(oy + r * Math.sin(b)).toFixed(1)}`);
    }
  }
  return `M${pts.join('L')}Z`;
};

/** The button opens on the kit at work: somebody asks, the shots are drawn, filmed and scored, and it closes on the film. */
export const Kit: React.FC = () => {
  const f = useCurrentFrame();
  const open = ramp(f, E.open, E.open + 11, ease.in);
  const shut = ramp(f, E.close, E.close + 12, ease.inOut);
  const last = ramp(f, E.close + 11, E.close + 19, ease.inOut);
  const R = f < 40 ? open * 3900 : Math.exp(lerp(Math.log(3900), Math.log(430), shut)) * (1 - last);
  const k = 1 - 0.62 * shut; // what is in the window goes with it
  return (
    <AbsoluteFill>
      <Shot3D name="marks" i={(f < 40 ? 120 : 144 - (T.kit.to - T.kit.from)) + f} />
      <AbsoluteFill style={{clipPath: `path('${mark(960, 540, Math.max(0.01, R))}')`, background: NIGHT}}>
        <AbsoluteFill style={{transform: `scale(${k})`, background: NIGHT, boxShadow: `0 0 0 1600px ${NIGHT}`}}>
          <Table f={f} />
          <Words f={f} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Table: React.FC<{f: number}> = ({f}) => {
  const split = ramp(f, E.draw - 5, E.draw + 6, ease.inOut);
  const fit = ramp(f, E.score - 5, E.score + 9, ease.inOut);
  const small = (W - 120) / (N * PITCH - GAP);
  const s = lerp(1, small, fit);
  // along the row while it is drawn, back along it while it is filmed, and then all of it
  const go = lerp(2.05, 5.4, ramp(f, E.draw - 2, E.film - 2, ease.sway)) - 3.9 * ramp(f, E.film - 2, E.score + 2, ease.sway);
  const mid = lerp(go, (N - 1) / 2, fit);
  const y = lerp(lerp(730, 760, split), 452, fit);
  return (
    <>
      {CARDS.map((c, i) => {
        // before it is eight cards it is one sheet of paper, with what somebody asked for on it
        const w = lerp(1640 / N + 2, CW * s, split);
        const h = lerp(350, CH * s, split);
        const x = lerp(140 + (i * 1640) / N, 960 + (i - mid) * PITCH * s - w / 2, split);
        if (x > W + 40 || x + w < -40) return null;
        const pen = ramp(f, E.draw - 5 + i * 0.9, E.draw + 4 + i * 0.9, ease.inOut);
        const near = [3, 2, 1, 0, 1, 2, 3, 4][N - 1 - i]; // the ones in the picture first
        const real = ramp(f, E.film + near * 2.6, E.film + 9 + near * 2.6, ease.inOut);
        const at = Math.min(c.to, c.at + Math.max(0, f - E.film - near * 2.6 - 4) * 0.9);
        const edge = Array.from({length: 25}, (_, q) => `${((q / 24) * 100).toFixed(1)}% ${((1 - real) * 116 - 8 + 5 * Math.sin(q * 0.9 + f * 0.6 + i)).toFixed(1)}%`);
        return (
          <div key={c.id} style={{position: 'absolute', left: x, top: y - h / 2, width: w, height: h, background: '#FFF8EA', overflow: 'hidden', borderRadius: 5 * split}}>
            {split > 0.3 && real < 1 && (
              <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${pen * 125}% 0, ${pen * 125 - 25}% 100%, 0 100%)`}}>
                <div style={{position: 'absolute', inset: 0, background: c.ink, maskImage: `url(${staticFile(`press/boards/${c.id}.webp`)})`, maskSize: '100% 100%'}} />
                <Img src={staticFile(`press/boards/${c.id}.webp`)} style={{display: 'none'}} />
              </div>
            )}
            {real > 0 && (
              <div style={{position: 'absolute', inset: 0, clipPath: real < 1 ? `polygon(${edge.join(',')}, 100% 120%, 0 120%)` : undefined}}>
                <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `scale(${w / W}, ${h / H})`}}>
                  <Freeze frame={at}>
                    <c.Shot />
                  </Freeze>
                </div>
              </div>
            )}
          </div>
        );
      })}
      <Asked f={f} />
      {fit > 0 && <Score f={f} />}
    </>
  );
};

/** What somebody said to their agent. */
const Asked: React.FC<{f: number}> = ({f}) => {
  if (f >= E.draw) return null;
  const line = (n: number) => (1 - ramp(f, E.ask + 5 + n * 2, E.ask + 14 + n * 2, ease.out)) * 162 - ramp(f, E.draw - 8 + n, E.draw - 1, ease.leave) * 162;
  return (
    <div style={{position: 'absolute', left: 196, top: 570, fontFamily: APP, fontWeight: 600, fontSize: 148, lineHeight: '156px', letterSpacing: '-0.04em', color: C.ink, whiteSpace: 'nowrap'}}>
      <div style={{overflow: 'hidden', height: 156}}>
        <div style={{transform: `translateY(${line(0)}px)`}}>Make a launch film</div>
      </div>
      <div style={{overflow: 'hidden', height: 156}}>
        <div style={{transform: `translateY(${line(1)}px)`, display: 'flex'}}>
          <span style={{whiteSpace: 'pre'}}>for my </span>
          {/* whatever it is */}
          <span style={{display: 'block', height: 156, overflow: 'hidden'}}>
            <span style={{display: 'block', transform: `translateY(${-156 * (ramp(f, E.ask + 10, E.ask + 15, ease.inOut) + ramp(f, E.ask + 15, E.ask + 20, ease.inOut))}px)`}}>
              {['soda.', 'font.', 'song.'].map((t, i) => (
                <span key={t} style={{display: 'block', color: ['#E8112D', '#E8480D', '#0A7A78'][i]}}>{t}</span>
              ))}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

/** The score under the shots. A line goes through the film once, and every note it meets turns up. */
const Score: React.FC<{f: number}> = ({f}) => {
  const [x0, x1, y0, dy] = [60, W - 60, 634, 92];
  const head = ramp(f, E.score + 3, E.close + 1, ease.linear) * (COLS + 0.8);
  const x = x0 + (head / COLS) * (x1 - x0);
  return (
    <>
      {BAND.map(([m, notes], r) =>
        [...notes].map((c, i) => {
          if (c !== 'x' || head < i) return null;
          const u = (head - i) * 1.6;
          const big = u < 1.2 ? ease.out(u / 1.2) * 1.32 : 1 + 0.32 * Math.exp(-(u - 1.2) / 1.3);
          const px = x0 + ((i + 0.5) / COLS) * (x1 - x0);
          return <Img key={`${r}-${i}`} src={staticFile(`press/cut/${m}.webp`)} style={{position: 'absolute', left: px - 58, top: y0 + r * dy - 58, width: 116, height: 116, transform: `scale(${big}) rotate(${-120 * Math.exp(-u / 1.1)}deg)`}} />;
        }),
      )}
      {head > 0 && <div style={{position: 'absolute', left: x - 4, top: 330, width: 8, height: 730, background: '#FFE14A', opacity: head > COLS + 0.7 ? 0 : 1}} />}
    </>
  );
};

/** What happens, in two words, each time in the hand of whoever does it. */
const Words: React.FC<{f: number}> = ({f}) => {
  const rise = (from: number, by = 420) => (1 - ramp(f, from, from + 9, ease.out)) * by;
  const off = (to: number, by = 440) => -ramp(f, to - 6, to, ease.leave) * by;
  const box = (h: number, top: number): React.CSSProperties => ({position: 'absolute', left: 0, right: 0, top, height: h, overflow: 'hidden', textAlign: 'center', whiteSpace: 'nowrap'});
  const pen = ramp(f, E.draw - 4, E.draw + 8, ease.inOut) * 112;
  return (
    <>
      {f >= E.ask && f < E.draw && (
        <div style={box(430, 70)}>
          <div style={{fontFamily: SAY, fontWeight: 800, fontSize: 400, lineHeight: '430px', letterSpacing: '-0.055em', color: '#FFE14A', transform: `translateY(${rise(E.ask) + off(E.draw)}px)`}}>
            {[...'You ask.'].map((c, i) => (
              <span key={i} style={{fontWeight: 800 - 520 * Math.exp(-(((f - E.ask - 5 - i * 1.7) / 2.6) ** 2))}}>{c}</span>
            ))}
          </div>
        </div>
      )}
      {f >= E.draw - 4 && f < E.film && (
        <div style={{...box(520, 30), clipPath: `polygon(0 0, ${pen}% 0, ${pen - 8}% 100%, 0 100%)`}}>
          <div style={{fontFamily: HAND, fontSize: 560, lineHeight: '540px', color: '#5DF2C0', transform: `translateY(${off(E.film, 540)}px)`}}>It draws.</div>
        </div>
      )}
      {f >= E.film - 1 && f < E.score && (
        // the letters are windows on a shot
        <AbsoluteFill style={{height: 560, isolation: 'isolate', overflow: 'hidden', mixBlendMode: 'screen'}}>
          <div style={{position: 'absolute', left: 0, top: -260, width: W, height: H}}>
            <Shot3D name="soda" i={150 + (f - E.film) * 2.2} style={{filter: 'saturate(1.25)'}} />
          </div>
          <div style={{position: 'absolute', inset: 0, background: '#000', mixBlendMode: 'multiply'}}>
            <div style={box(500, 50)}>
              <div style={{fontFamily: TALL, fontSize: 470, lineHeight: '500px', color: '#FFF', transform: `translateY(${rise(E.film - 1, 500) + off(E.score, 500)}px)`}}>It films.</div>
            </div>
          </div>
        </AbsoluteFill>
      )}
      {f >= E.score - 1 && (
        <div style={box(300, 20)}>
          <div style={{fontFamily: SLAB, fontSize: 262, lineHeight: '300px', letterSpacing: '-0.01em'}}>
            {[...'It scores.'].map((c, i) => (
              <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${rise(E.score - 1 + i * 0.7, 300)}px)`, color: ['#FF4F9A', '#FFC02E', '#FF6A1F', '#FFF3DF'][(i + Math.floor(Math.max(0, f - E.score) / 6)) % 4]}}>
                {c}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
