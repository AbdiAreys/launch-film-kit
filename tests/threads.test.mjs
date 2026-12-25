import assert from 'node:assert/strict';
import {test} from 'node:test';
import {along, between, darkOf, engraved, except, giveWay, inkAt, loose, printShows, reeled, rows, split, strokeOf, woven} from '../src/engine/lines.ts';

const N = 20;
const box = {x: 0, y: 0, w: 1920, h: 1080};
const crowd = loose({box, n: N, t: 40, thick: () => 2});
const page = rows({box, n: N, row: (i) => ({y: 100 * (i % 4), place: i >> 2}), thick: () => 1, gap: 2});
const near = (a, b, by = 1e-6) => a.forEach((v, k) => assert.ok(Math.abs(v - b[k]) < by, `${a} is not ${b}`));

test('one picture becomes another point by point, with no jump at either end', () => {
  near(between(crowd, page, () => 0)(3, 0.4), crowd(3, 0.4));
  near(between(crowd, page, () => 1)(3, 0.4), page(3, 0.4));
  const half = between(crowd, page, () => 0.5)(3, 0.4);
  near(half, crowd(3, 0.4).map((v, k) => (v + page(3, 0.4)[k]) / 2));
  for (const from of ['start', 'end']) for (const u of [0, 0.5, 1]) assert.deepEqual([along(0, 0.4, from)(0, u), along(1, 0.4, from)(0, u)], [0, 1]);
  assert.ok(along(0.5)(0, 0) > along(0.5)(0, 1) && along(0.5, 0.4, 'end')(0, 1) > along(0.5, 0.4, 'end')(0, 0));
});

test('a crowd is the same on every machine, keeps moving, and does not jump between frames', () => {
  near(loose({box, n: N, t: 40, thick: () => 2})(7, 0.3), crowd(7, 0.3), 1e-12);
  const steps = [41, 42].map((t) => Math.abs(loose({box, n: N, t, thick: () => 2})(7, 0.3)[1] - loose({box, n: N, t: t - 1, thick: () => 2})(7, 0.3)[1]));
  assert.ok(steps.every((s) => s > 0 && s < 12));
});

test('threads lie on their rows side by side', () => {
  near(page(5, 1), [1920, 102, 1]);
  near(page(9, 0.5), [960, 104, 1]);
});

test('no thread goes through the room that was made for a word', () => {
  const room = {x: 700, y: 500, w: 500, h: 80};
  const lay = giveWay(crowd, room, (i) => (i < 10 ? i - 10 : i - 9), {pad: 20});
  for (let i = 0; i < N; i++)
    for (let u = 0; u <= 1; u += 0.01) {
      const [x, y] = lay(i, u);
      if (x >= room.x && x <= room.x + room.w) assert.ok(i < 10 ? y <= room.y : y >= room.y + room.h, `thread ${i} is at ${x}, ${y}`);
    }
  near(giveWay(crowd, room, () => 1, {open: 0})(2, 0.5), crowd(2, 0.5));
});

test('a crowd that parts leaves the whole width of the gap free, and has no straight edge along it', () => {
  const gap = [440, 660];
  const lay = split(crowd, {box, n: N, gap});
  const shore = [];
  for (let u = 0; u <= 1; u += 0.02) {
    const ys = Array.from({length: N}, (_, i) => lay(i, u)[1]);
    ys.forEach((y, i) => assert.ok(i < N / 2 ? y <= gap[0] : y >= gap[1], `thread ${i} is at ${y}`));
    shore.push(Math.max(...ys.slice(0, N / 2)));
  }
  assert.ok(Math.max(...shore) - Math.min(...shore) > 15, 'the shore is a ruled line');
  near(split(crowd, {box, n: N, gap, open: 0})(2, 0.5), crowd(2, 0.5));
});

test('a seal closes, its rings share out all the threads, and winding ends on it', () => {
  const seal = woven({x: 500, y: 500, rings: [{from: 0, to: 12, r: 200, swing: 30, petals: 6}, {from: 12, to: N, r: 90, swing: 20, petals: 5, lift: 10, lobes: 9}]});
  for (let i = 0; i < N; i++) near(seal(i, 0), seal(i, 1), 1e-6);
  assert.throws(() => woven({x: 0, y: 0, rings: [{from: 0, to: 5, r: 9, swing: 1, petals: 3}]})(7, 0), /share out all the threads/);
  const from = () => [0, 0];
  near(reeled(seal, () => 0, from)(4, 0.3), seal(4, 0.3));
  near(reeled(seal, () => 1, from)(4, 0), [0, 0, 1]);
  // the last bit is drawn in: nothing is left outside when it ends
  near(reeled(seal, () => 0.002, from)(4, 0), seal(4, 0), 1);
  near(reeled(seal, () => 0.4, from)(4, 0.4 - 1e-9), reeled(seal, () => 0.4, from)(4, 0.4), 1e-3);
});

test('an engraved picture is thick where it is dark, and only inside its box', () => {
  const dark = darkOf({cols: 2, rows: 1, light: [0, 1]}, {x: 0, y: 0, w: 200, h: 100});
  assert.equal(dark(50, 50), 1);
  assert.equal(dark(150, 50), 0);
  assert.equal(dark(100, 50), 0.5);
  assert.equal(dark(-300, 50), 0);
  const flat = () => [50, 50, 1];
  near(engraved(flat, dark, {thick: [1, 9], lift: 4})(0, 0), [50, 46, 9]);
  near(except(flat, {2: () => [1, 2, 3]})(2, 0), [1, 2, 3]);
});

test('a thread is as wide on screen as it is thick times how close we are, and is left out when it is not in the frame', () => {
  const straight = (i, u) => [1920 * u, 540 + i * 2000, 4];
  const s = strokeOf(straight, 0, {x: 960, y: 540, k: 3}, 1920, 1080, 50);
  const last = s.edge.length;
  assert.ok(Math.abs(Math.abs(s.edge[1] - s.edge[last - 1]) - 12) < 1e-3);
  assert.equal(strokeOf(straight, 1, {x: 960, y: 540, k: 3}, 1920, 1080), null);
  // the length counts from the thread's own start, so its small print stays where it is when the camera moves
  const a = strokeOf(straight, 0, {x: 960, y: 540, k: 3}, 1920, 1080, 50).mid;
  assert.ok(Math.abs(a[3] - ((a[0] - 960) / 3 + 960)) < 0.5);
  assert.deepEqual([printShows(4), printShows(12)], [0, 1]);
});

test('ink changes colour across the frame', () => {
  assert.equal(inkAt('#102030', 0.5), '#102030');
  assert.equal(inkAt(['#000000', '#646464'], 0.5), 'rgb(50 50 50)');
  assert.equal(inkAt(['#000000', '#646464', '#C80000'], 1), 'rgb(200 0 0)');
  assert.equal(inkAt(['#0A0B0C'], 0.4), '#0A0B0C');
});
