import assert from 'node:assert/strict';
import test from 'node:test';
import {crumb, leaves, spans} from '../src/engine/crumble-math.ts';
import {edgeAt, frontAt, ribbonsDepth, wipeProgress} from '../src/engine/ribbons-math.ts';
import {unwoven, WEAVES, weaveStage, woven} from '../src/engine/weave-math.ts';

test('crumble: a cell starts at home, ends at the point it is pulled to, and is gone by then', () => {
  const home = {x: 900, y: 500}, to = {x: 960, y: 240};
  for (const [cx, cy] of [[0, 0], [7, 3], [40, 21]]) {
    const first = crumb(0, cx, cy, home, to, 10, 1);
    assert.deepEqual([first.x, first.y, first.s, first.o], [900, 500, 1, 1]);
    const end = spans(1, cx, cy).pull[1], last = crumb(end + 1, cx, cy, home, to, 10, 1);
    assert.ok(Math.abs(last.x - to.x) <= 151 && last.y - to.y <= 41, 'it reaches the point');
    assert.equal(last.o, 0);
  }
});

test('crumble: the right side leaves before the left, and no cell twice', () => {
  const mean = (cx) => Array.from({length: 40}, (_, y) => leaves(cx, y, 80, 40, 1)).reduce((a, b) => a + b, 0) / 40;
  assert.ok(mean(79) < mean(40) && mean(40) < mean(2));
  assert.equal(leaves(12, 9, 80, 40, 3), leaves(12, 9, 80, 40, 3));
});

test('ribbons: the front starts off the frame, never goes back and ends past the last band', () => {
  const bands = [{width: 58, gap: 64}, {width: 400, gap: 0}], depth = ribbonsDepth(bands), swing = 70;
  assert.equal(depth, 522);
  let was = -Infinity;
  for (let f = 0; f <= 18; f++) {
    const x = frontAt(f, 18, depth, 1920, swing);
    assert.ok(x >= was);
    was = x;
  }
  assert.ok(frontAt(0, 18, depth, 1920, swing) <= -swing + 1e-9 && was >= 1920 + depth + swing - 1e-9);
  assert.equal(wipeProgress(18, 18), 1);
  for (let y = 0; y < 1080; y += 20) assert.ok(Math.abs(edgeAt(y, 5, 1, swing)) <= swing);
});

test('weave: a cell only ever fills up, stage by stage, and then is solid', () => {
  for (const [cx, cy] of [[0, 0], [5, 2], [30, 9]]) {
    let was = -1;
    for (let f = 0; f < 40; f++) {
      const s = weaveStage(f, cx, cy, 12, 1);
      assert.ok(s >= was, 'never steps back');
      was = s;
    }
    assert.equal(was, WEAVES - 1);
  }
  const share = (k) => Array.from({length: 1600}, (_, i) => woven(k, i % 40, Math.floor(i / 40))).filter(Boolean).length / 1600;
  assert.ok(share(0) < share(WEAVES - 1) && share(WEAVES - 1) === 1);
  assert.equal(typeof unwoven, 'function');
});
