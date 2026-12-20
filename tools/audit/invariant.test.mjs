// The fixed invariant on made-up 160x90 frames: an inverted mark holds, different glyphs break it, flat is not held.
import assert from 'node:assert/strict';
import test from 'node:test';
import {crop, holdsAt, invariantFindings, ncc, parseInvariant} from './invariant.mjs';

const W = 160;
const H = 90;
const region = {x: 0.375, y: 0.333, w: 0.25, h: 0.333}; // pixels x 60..100, y 30..60

const frame = (ground, draw) => {
  const f = new Uint8Array(W * H).fill(ground);
  if (draw) {
    for (let y = draw.y0; y < draw.y1; y++) {
      for (let x = draw.x0; x < draw.x1; x++) f[y * W + x] = draw.value;
    }
  }
  return f;
};
const repeat = (f, n) => Array.from({length: n}, () => f);

test('invariant: a centred dark square inverts with a flipping ground and holds across cuts', () => {
  const darkOnLight = frame(30, {x0: 68, y0: 38, x1: 92, y1: 52, value: 220});
  const lightOnDark = frame(220, {x0: 68, y0: 38, x1: 92, y1: 52, value: 30});
  const frames = [...repeat(darkOnLight, 15), ...repeat(lightOnDark, 15), ...repeat(darkOnLight, 15)];
  const r = invariantFindings(frames, [0.5, 1.0], 30, region);
  assert.equal(r.findings.length, 0);
  assert.equal(r.cuts.length, 2);
  assert.ok(r.cuts.every((c) => c.held && c.score > 0.9));
});

test('invariant: three flat cards with different centred glyphs fail with an invariant error', () => {
  const a = frame(40, {x0: 60, y0: 30, x1: 80, y1: 40, value: 220});
  const b = frame(40, {x0: 80, y0: 50, x1: 100, y1: 60, value: 220});
  const c = frame(40, {x0: 80, y0: 30, x1: 100, y1: 40, value: 220});
  const frames = [...repeat(a, 15), ...repeat(b, 15), ...repeat(c, 15)];
  const r = invariantFindings(frames, [0.5, 1.0], 30, region);
  assert.equal(r.findings.length, 1);
  assert.equal(r.findings[0].level, 'error');
  assert.equal(r.findings[0].rule, 'invariant');
  assert.match(r.findings[0].msg, /held at 0 of 2 cuts \(0%\)/);
  assert.match(r.findings[0].msg, /Broken at: 0:00\.50, 0:01\.00\./);
  assert.ok(r.cuts.every((x) => !x.held));
});

test('invariant: a flat region does not hold and has zero score', () => {
  const a = frame(50, {x0: 0, y0: 0, x1: 20, y1: 20, value: 220});
  const b = frame(50, {x0: 140, y0: 70, x1: 160, y1: 90, value: 220});
  const frames = [...repeat(a, 15), ...repeat(b, 15)];
  const at = holdsAt(frames, 0.5, 30, region);
  assert.equal(at.flat, true);
  assert.equal(at.held, false);
  assert.equal(at.score, 0);
  const r = invariantFindings(frames, [0.5], 30, region);
  assert.equal(r.findings.length, 1);
  assert.equal(r.findings[0].rule, 'invariant');
});

test('invariant: parseInvariant reads a valid line and rejects bad ranges and overflow', () => {
  assert.deepEqual(parseInvariant('# Score\n- invariant: 0.42, 0.38, 0.16, 0.24\n- thread: the C: tile\n'), {
    x: 0.42,
    y: 0.38,
    w: 0.16,
    h: 0.24,
  });
  assert.equal(parseInvariant('- invariant: 1.2, 0.1, 0.1, 0.1'), null);
  assert.equal(parseInvariant('- invariant: -0.1, 0.1, 0.1, 0.1'), null);
  assert.equal(parseInvariant('- invariant: 0.7, 0.1, 0.4, 0.1'), null);
  assert.equal(parseInvariant('- invariant: 0.1, 0.7, 0.1, 0.4'), null);
  assert.equal(parseInvariant('- invariant: 0.1, 0.1, 0.1'), null);
  assert.equal(parseInvariant('# Score\n- thread: nothing'), null);
});

test('invariant: crop reads the region and ncc is zero for flat sides', () => {
  const f = frame(10, {x0: 60, y0: 30, x1: 100, y1: 60, value: 200});
  const c = crop(f, region);
  assert.equal(c.length, 40 * 30);
  assert.equal(c[0], 200);
  assert.equal(ncc(c, new Float64Array(c.length).fill(100)), 0);
});
