// The example film about a bench mat: its arithmetic has to be true, or the watch falls apart in the wrong order.
import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraAt, downAt, homeAt, LAST, outAt, PARTS, PIVOT, poseOf, seat, ticks} from '../films/setdown/movement.ts';
import {CAMERA, E, TICK, TIMING} from '../films/setdown/timing.ts';

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const reach = (p) => ('r' in p.shape ? p.shape.r : p.shape.low);

test('setdown: every part goes out, is counted, and comes home', () => {
  assert.equal(outAt(E.down - 1), 0);
  assert.equal(outAt(E.kept + 60), PARTS.length);
  assert.equal(outAt(E.flip), 1);
  assert.equal(outAt(E.runs), 0);
  for (const p of PARTS) {
    const at = (f) => [poseOf(p, f).x, poseOf(p, f).y];
    assert.ok(far(at(0), seat(p)) < 0.01 && far(at(downAt(p) + 1), p.lay) < 0.01 && far(at(TIMING.grid.total), seat(p)) < 0.01, `part ${p.n}`);
  }
});

test('setdown: the last in is the first out, and the forgotten screw is the last of all', () => {
  const home = [...PARTS].sort((a, b) => homeAt(a) - homeAt(b)).map((p) => p.n);
  assert.deepEqual(home, PARTS.map((p) => p.n).reverse());
  assert.equal(home.at(-1), LAST.n);
});

test('setdown: nothing jumps, and nothing on the mat lies on anything else', () => {
  for (const p of PARTS)
    for (let f = 1; f < TIMING.grid.total; f++) assert.ok(far(Object.values(poseOf(p, f - 1)), Object.values(poseOf(p, f))) < 190, `part ${p.n} at ${f}`);
  for (const a of PARTS) for (const b of PARTS) if (a.n < b.n && a.kind !== 'cock' && b.kind !== 'cock') assert.ok(far(a.lay, b.lay) > (a.kind === 'screw' && b.kind === 'screw' ? 60 : reach(a) + 13 + 9), `${a.n} and ${b.n}`);
});

test('setdown: the wheels are as far apart as real ones', () => {
  const meshes = [['barrel', 'centre', 85 + 13], ['centre', 'third', 72 + 9], ['third', 'fourth', 58 + 7.7], ['fourth', 'escape', 54 + 4.7]];
  for (const [a, b, d] of meshes) assert.ok(Math.abs(far(PIVOT[a], PIVOT[b]) - d) < 1.5, `${a} and ${b}`);
});

test('setdown: the watch stops, and starts on the frame the last screw is in', () => {
  assert.equal(ticks(E.stops + 1), ticks(E.runs - 1));
  assert.ok(ticks(E.runs + TICK * 4) - ticks(E.runs - 1) >= 4);
  for (const [a, b] of Object.values(CAMERA)) assert.ok(cameraAt(a).z > 0 && cameraAt(b).z > 0);
});
