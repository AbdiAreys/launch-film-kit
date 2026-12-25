import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cuts} from '../../src/engine/Cuts';
import {type Pen, Relief, type Scene, maskOf, setAlong} from '../../src/engine/Relief';
import {type Eye, type Land, farFrom, hill, lookUp, rough, shelf, walk} from '../../src/engine/land.ts';
import {clamp01, ease, lerp, pluck, ramp, track} from '../../src/engine/motion.ts';
import {along, zoomed} from '../../src/engine/shapes.ts';
import type {Point} from '../../src/engine/stretch.ts';
import {GRIP, PANEL, drawApp, drawPointer, levelY} from './app';
import {BLOCKS, CORNER, HOME, LIBRARY, LOW, TOPMOST, decibels, minutes, section, town, wayAt} from './city.ts';
import {C, F, INKS, Mix, TOP} from './theme';
import {T, TIMING} from './timing';

const NAME = 'lowroad';
const SIZE = 300;
const FOOT = 590; // the line the name stands on
const setName = (g: Pen) => {
  g.font = `560 ${SIZE}px ${F.voice}`;
  g.letterSpacing = '4px';
  g.textAlign = 'left';
};
const LOUD: readonly (readonly [number, number, number, number])[] = [[40, 60, 250, 0.62], [1800, 30, 300, 0.56], [1905, 960, 270, 0.62], [120, 1080, 215, 0.52]];

/** Each number the mean of the 25 round it. */
const evened = (v: Float32Array, w: number, h: number) => {
  const across = (from: Float32Array, step: number) => from.map((_, i) => {
    let sum = 0;
    for (let k = -2; k <= 2; k++) sum += from[Math.max(0, Math.min(w * h - 1, i + k * step))];
    return sum / 5;
  });
  return across(across(v, 1), w);
};

/** What is slow to make, once: the name as land, and where its first letter is. */
const cast = () => {
  const m = maskOf((g) => {
    setName(g);
    g.fillText(NAME, 960 - g.measureText(NAME).width / 2, FOOT);
  }, 1);
  // the middle of the first letter, half way up it
  const row = Array.from(m.alpha.slice(Math.round((FOOT - SIZE * 0.4) / m.cell) * m.w).slice(0, m.w), (a) => a > 127);
  const first = row.indexOf(true);
  const stem = ((first + row.indexOf(false, first)) / 2) * m.cell;
  // a mask has steps along its slopes, and close up they show: even them out
  const off = lookUp(evened(farFrom(m.alpha, m.w, m.h), m.w, m.h), m.w, m.h, m.cell);
  /** the walk once it has led into the name: up from the foot of the frame, round the hill, into the first letter */
  const road = walk(Array.from({length: 60}, (_, i): Point => {
      const [u, v] = [Math.min(1, i / 40), Math.max(0, (i - 40) / 19)];
      return v ? [stem, lerp(FOOT - 26, FOOT - SIZE * 0.68, v)] : [stem + 210 * (1 - u) ** 2 + 30 * Math.sin(Math.PI * u) * (1 - u), lerp(1130, FOOT - 26, u)];
    }));
  return {
    stem,
    road,
    /** how far along that road the camera is when it arrives, 0 to 1 */
    arrive: 1 - (SIZE * 0.68 - SIZE * 0.36) / road.length,
    /** a pale plain with loud hills far off, and the name cut deep into it. `noise` is 1 when the hills stand, and below 0 they have become hollows */
    name: (x: number, y: number, noise: number) => {
      const d = off(x, y) * m.cell;
      let h = 0.452 + 0.05 * (rough(x / 150, y / 130, 40) - 0.5);
      for (const [cx, cy, r, tall] of LOUD) h += tall * noise * hill(x + 90 * (rough(x / 130, y / 130, 41) - 0.5), y + 90 * (rough(x / 130, y / 130, 42) - 0.5), cx, cy, r);
      return lerp(0.03, h, clamp01((d + 13) / 19));
    },
  };
};

// where the camera is on the walk
const way = walk(LOW);
const near = (s: number): Point => {
  const n = 9; // the way bends, a camera does not follow every bend
  const some = Array.from({length: n}, (_, i) => way.at(Math.max(0, Math.min(way.length, s + (i - (n - 1) / 2) * 26))));
  return [some.reduce((a, p) => a + p.x, 0) / n, some.reduce((a, p) => a + p.y, 0) / n];
};
const [START, STOP] = [0.3, 0.71];
const {loud, pull, walk: foot, name} = T;
const DIVE = pull.from + pull.events.dive;

const eyeAt = (f: number): Eye => {
  const [x, y, z] = track(f, [[0, 1105, 402, Math.log(2.5)], [loud.events.back - 6, 1170, 425, Math.log(2.25)], [loud.to + 6, 960, 540, 0]]);
  if (f < DIVE) return {x, y, zoom: Math.exp(z)};
  const go = ramp(f, DIVE, foot.from + 16, ease.inOut);
  const [wx, wy] = near(way.length * lerp(START, STOP, ramp(f, DIVE + 4, name.from + 6, (t) => 0.5 * t + 0.5 * ease.sway(t))));
  return {x: lerp(960, wx, go), y: lerp(540, wy, go), zoom: zoomed(1, 2.7, go)};
};

const DOME = 0.8; // how much later the edge of the shelf is up than its middle

/** Where a line that goes up the frame is at each height: read from its point `mid` outwards, as long as it keeps going up or down. */
const besideOf = (path: readonly Point[], mid: number) => {
  const at = new Float32Array(1400); // heights -160 to 1240
  const go = (step: 1 | -1) => {
    let [x, y] = path[mid];
    for (let i = mid + step; path[i]; i += step) {
      const [nx, ny] = path[i];
      if ((y - ny) * step <= 0) continue;
      for (let r = Math.round(y); r !== Math.round(ny); r -= step) if (r >= -160 && r < 1240) at[r + 160] = lerp(x, nx, (r - y) / (ny - y));
      [x, y] = [nx, ny];
    }
    for (let r = Math.round(y); r >= -160 && r < 1240; r -= step) at[r + 160] = x;
  };
  go(1);
  go(-1);
  return (sy: number) => at[Math.max(0, Math.min(1399, Math.round(sy) + 160))];
};

const sceneAt = ({stem, name: named, road, arrive}: ReturnType<typeof cast>, f: number): Scene => {
  const horn = Math.max(0, ...loud.events.horn.map((at) => pluck(f, loud.from + at, 5)));
  const eye = eyeAt(f);
  const city = town(horn);
  const up = ramp(f, loud.from + loud.events.back + 6, pull.from + 8, ease.inOut) * (1 - ramp(f, DIVE, DIVE + 24, ease.inOut));

  // the valley becomes the first letter: the same green, seen from further and further away
  const turn = ramp(f, name.from - 16, name.from + 4, ease.sway);
  const out = ramp(f, name.from - 4, name.from + name.events.land, ease.inOut);
  const close = zoomed(9, 1, out);
  // the last thing that happens: the hills go down through every colour, until the whole town is as quiet as the name
  const noise = lerp(1, -0.42, ramp(f, name.from + name.events.sink, name.from + name.events.sunk, ease.inOut));
  const seen = (sx: number, sy: number): Point => [lerp(stem, 960, out) + (sx - 960) / close, lerp(FOOT - SIZE * 0.36, 540, out) + (sy - 540) / close];
  // the walk
  const held = ramp(f, pull.from + pull.events.grab - 2, pull.from + pull.events.grab) - ramp(f, pull.from + pull.events.let, pull.from + pull.events.let + 6);
  const pulled = ramp(f, pull.from + pull.events.grab, pull.from + pull.events.let, ease.inOut);
  const line = wayAt(ramp(f, pull.from + pull.events.grab + 1, pull.from + pull.events.let - 3, ease.inOut));
  const heights = section(line);
  const cap = lerp(0.965, 0.315, pulled);
  const drawn = ramp(f, loud.from + loud.events.shelf - 6, pull.from + 12, ease.inOut);
  const steps = foot.events.step.reduce((n, at) => n + ramp(f, foot.from + at - 4, foot.from + at + 5, ease.inOut), 0) / foot.events.step.length;
  const gone = 1 - turn;

  // the same line in both places. It is still bent as it was in the town when the valley opens, and the letter opens along it, bent as much;
  // then both are pulled straight together. What is at the middle of the frame stays there.
  const straight = ramp(f, name.from - 10, name.from + 18, ease.inOut);
  const [mx, my] = seen(960, 540);
  const stemAt = 960 + (stem - mx) * close;
  const path = along(line, 300).map(([x, y], i): Point => {
    const u = i / 299;
    const {x: nx, y: ny} = road.at(road.length * (u < STOP ? (u / STOP) * arrive : lerp(arrive, 1, (u - STOP) / (1 - STOP))));
    return [lerp(960 + (x - eye.x) * eye.zoom, 960 + (nx - mx) * close, straight), lerp(540 + (y - eye.y) * eye.zoom, 540 + (ny - my) * close, straight)];
  });
  const bent = turn > 0 && straight < 1 ? besideOf(path, Math.round(STOP * 299)) : undefined;

  const land: Land = (x, y, sx, sy) => {
    let h = turn < 1 ? city(x, y, sx, sy) : 0;
    if (up > 0) {
      // the ground round the shelf is levelled first, so that no road runs into its edge. The shelf rises from its middle, and its edge comes last
      h = lerp(h, 0.17, clamp01(1.6 * up) * shelf(sx, sy, PANEL, 60, 210));
      const m = Math.min(1, Math.hypot((sx - PANEL.x) / PANEL.w - 0.5, (sy - PANEL.y) / PANEL.h - 0.5) * Math.SQRT2 + 0.36 * (rough(sx / 150, sy / 150, 61) - 0.5));
      h = lerp(h, 0.999, clamp01(up * (1 + DOME) - DOME * m) * shelf(sx, sy, PANEL, 44, 92));
    }
    if (turn > 0) h = lerp(h, named(...seen(bent ? sx - (bent(sy) - stemAt) : sx, sy), noise), turn);
    return h;
  };

  return {
    land,
    eye,
    step: turn > 0.4 ? 2 : 3,
    look: {inks: INKS, light: [-0.75, -0.66], lift: lerp(7, 4, turn), dark: 0.55, rule: 0.13 * (1 - out)},
    prints: [
      {
        to: TOP - 1,
        draw: (g) => {
          if (gone <= 0) return;
          g.globalAlpha = 0.15 * clamp01(1 - 1.8 * turn);
          g.fillStyle = '#04140F';
          g.beginPath();
          for (const b of BLOCKS) b.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.fill();
          // names as a map has them: along the road, on the road
          g.globalAlpha = gone * (1 - ramp(f, loud.from + loud.events.shelf - 4, loud.from + loud.events.shelf + 6));
          g.fillStyle = C.bone;
          g.font = `520 34px ${F.voice}`;
          setAlong(g, 'Ring Road, 8:40', [[880, 408], [1180, 438]], {start: 2, off: -2, spacing: 0.4});
        },
      },
      {
        on: 'frame',
        draw: (g) => {
          const shown = path.slice(0, Math.max(2, Math.round(300 * drawn)));
          g.lineJoin = g.lineCap = 'round';
          const thick = lerp(Math.sqrt(eye.zoom), Math.sqrt(close) * 0.62, turn);
          for (const [w, ink] of [[13, C.ink], [6.5, C.bone]] as const) {
            g.lineWidth = w * thick;
            g.strokeStyle = ink;
            g.beginPath();
            shown.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
            g.stroke();
          }
          // on foot: left, right, left, beside the line wherever it goes
          const [a, b] = [START + 0.05, STOP + 0.02];
          for (let i = 0, u = a; u < b && turn < 0.6; i++, u += 17 / way.length) {
            const k = ramp(steps, (u - a) / (b - a), (u - a) / (b - a) + 0.03);
            if (!k) continue;
            const [[x, y], [tx, ty]] = [path[Math.floor(u * 299)], path[Math.floor(u * 299) + 1]];
            const part = u * 299 - Math.floor(u * 299);
            g.save();
            g.globalAlpha = clamp01(1 - 1.7 * turn) * k;
            g.translate(lerp(x, tx, part), lerp(y, ty, part));
            g.rotate(Math.atan2(ty - y, tx - x));
            g.scale(eye.zoom, eye.zoom);
            g.beginPath();
            g.ellipse(0, i % 2 ? 11 : -11, 5.4, 2.3, 0, 0, 7);
            g.ellipse(-7, i % 2 ? 11 : -11, 2.1, 1.8, 0, 0, 7);
            g.fillStyle = C.bone;
            g.fill();
            g.restore();
          }
        },
      },
      {
        draw: (g) => {
          if (gone > 0) {
            g.globalAlpha = gone;
            for (const [[x, y], at] of [[HOME, 0.02], [LIBRARY, 0.98]] as const) {
              const k = ramp(drawn, at - 0.02, at + 0.02, ease.linear);
              g.beginPath();
              g.arc(x, y, 12 * k, 0, 7);
              g.fillStyle = C.ink;
              g.fill();
              g.beginPath();
              g.arc(x, y, 6 * k, 0, 7);
              g.fillStyle = C.bone;
              g.fill();
            }
            g.font = `560 33px ${F.voice}`;
            g.fillStyle = C.bone;
            g.textAlign = 'center'; // over the end of the walk: beside it the name would run into the side of the frame
            g.globalAlpha = gone * ramp(drawn, 0.9, 1);
            g.fillText('Quay Library', LIBRARY[0], LIBRARY[1] - 28);
            g.textAlign = 'left';
            g.globalAlpha = gone * ramp(f, foot.from - 6, foot.from + 6) * (1 - ramp(f, foot.from + foot.events.past, foot.from + foot.events.past + 9));
            g.font = `500 25px ${F.voice}`;
            const from = way.length * 0.36;
            setAlong(g, 'You can hear the birds.', Array.from({length: 40}, (_, i) => near(from + i * 9)), {off: -50, spacing: 0.3});
          }
        },
      },
      {
        on: 'frame',
        from: TOP, // it is there as soon as the shelf is high enough, and not before
        draw: (g) => up > 0.3 && drawApp(g, {heights, cap, minutes: minutes(line), held, done: f >= pull.from + pull.events.let}),
      },
      {
        from: TOP,
        draw: (g) => {
          // it is as large as the hilltop it stands on
          g.globalAlpha = 1 - ramp(f, loud.from + loud.events.shelf - 10, loud.from + loud.events.shelf - 2);
          g.fillStyle = C.ink;
          g.textAlign = 'center';
          const size = 27 + 15 * Math.min(1, horn);
          g.font = `500 ${size}px ${F.voice}`;
          g.fillText(`${decibels(city(CORNER[0], CORNER[1], 0, 0))}`, TOPMOST[0], TOPMOST[1] + 0.36 * size);
        },
      },
      {
        on: 'frame',
        draw: (g) => {
          if (up > 0.6) {
            const come = ramp(f, pull.from - 6, pull.from + pull.events.grab - 3, ease.travel);
            const leave = ramp(f, pull.from + pull.events.let + 4, DIVE + 14, ease.leave);
            drawPointer(g, lerp(1010, GRIP + 4, come) + 260 * leave, lerp(1130, levelY(cap) + 4, come) + 420 * leave, held);
          }
          const say = ramp(f, name.from + name.events.line, name.from + name.events.line + 14, ease.arrive);
          if (say > 0) {
            g.globalAlpha = say;
            g.fillStyle = C.ink;
            g.textAlign = 'center';
            g.font = `480 46px ${F.voice}`;
            g.fillText('Walks that stay under the noise.', 960, 742 + 10 * (1 - say));
          }
        },
      },
    ],
  };
};

const World: React.FC = () => <Relief cast={cast} at={sceneAt} />;

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.low}}>
    <Cuts timing={TIMING} shots={{}} world={World} />
    <Mix />
  </AbsoluteFill>
);
