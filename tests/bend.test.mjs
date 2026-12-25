import assert from 'node:assert/strict';
import {test} from 'node:test';
import {bender, reach} from '../films/douse/bend.ts';

const AT = {x: 700, y: 500};
const bend = (pull, rings = []) => ({at: AT, pull, wide: 480, rings});

test('a table that is not pulled is flat', () => {
  const {to} = bender(bend(0));
  const p = to({x: 1200, y: 300});
  assert.ok(Math.hypot(p.x - 1200, p.y - 300) < 1e-6);
  p.m.forEach((v, i) => assert.ok(Math.abs(v - [1, 0, 0, 1][i]) < 1e-6));
});

test('what the paint finds in a place is what a letter from there says: the two ways round agree', () => {
  for (const pull of [0.5, 2, 3.7]) {
    const b = bend(pull);
    for (const [x, y] of [[760, 520], [1000, 300], [1500, 900], [40, 80]]) {
      const now = bender(b).to({x, y});
      const [dx, dy] = [now.x - AT.x, now.y - AT.y];
      const k = reach(b, dx * dx + dy * dy);
      assert.ok(Math.hypot(AT.x + dx * k - x, AT.y + dy * k - y) < 0.5, `pull ${pull} at ${x},${y}`);
    }
  }
});

test('nothing overtakes anything on its way in, however hard the pull is', () => {
  const {near} = bender(bend(3.7));
  let last = -1;
  for (let r = 0; r < 2400; r += 10) {
    const now = near(r);
    assert.ok(now > last && now <= r + 1e-9);
    last = now;
  }
});

test('a letter is stretched the way the page is', () => {
  const {to} = bender(bend(2));
  const [a, b] = [to({x: 1100, y: 420}), to({x: 1101, y: 420})];
  assert.ok(Math.abs(b.x - a.x - a.m[0]) < 0.03 && Math.abs(b.y - a.y - a.m[1]) < 0.03);
});
