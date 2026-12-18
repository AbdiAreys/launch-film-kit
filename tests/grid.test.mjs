import assert from 'node:assert/strict';
import test from 'node:test';
import {bareCuts, filmEvents, makeGrid, timingProblems} from '../src/engine/grid.ts';

test('makeGrid: 100 BPM is a beat of 18 frames and a bar of 72', () => {
  const g = makeGrid(100, 21);
  assert.deepEqual([g.beat, g.bar, g.total, g.seconds], [18, 72, 1512, 50.4]);
  assert.equal(g.at(3), 144);
  assert.equal(g.at(3, 2), 180);
});

test('makeGrid: a tempo with a fractional beat is refused in plain words', () => {
  assert.throws(() => makeGrid(97, 4), /whole beat/);
  assert.equal(makeGrid(112.5, 4).beat, 16);
});

const t = (shots, bars = 2) => ({grid: makeGrid(100, bars), shots});

test('timingProblems: a clean timing has none', () => {
  assert.deepEqual(timingProblems(t({a: {from: 0, to: 72, events: {x: 3}}, b: {from: 72, to: 144, events: {y: [0, 71]}}})), []);
});

test('timingProblems: finds a gap, an off-beat cut, an event outside its shot, a short film', () => {
  const p = timingProblems(t({a: {from: 0, to: 70, events: {x: 80}}, b: {from: 75, to: 130, events: {}}}));
  assert.ok(p.some((m) => /starts at frame 75, but the shot before it ends at 70/.test(m)));
  assert.ok(p.some((m) => /b starts off the beat/.test(m)));
  assert.ok(p.some((m) => /a\.x is at 80, outside the shot/.test(m)));
  assert.ok(p.some((m) => /shots end at frame 130, the film at 144/.test(m)));
});

test('filmEvents: lists become numbered events in film frames', () => {
  assert.deepEqual(filmEvents(t({a: {from: 0, to: 72, events: {x: 3}}, b: {from: 72, to: 144, events: {y: [1, 5]}}})), {'a.x': 3, 'b.y.0': 73, 'b.y.1': 77});
});

test('bareCuts: every shot after the first says what carries across its cut', () => {
  const shots = {
    b: {from: 72, to: 108, events: {}},
    a: {from: 0, to: 72, events: {}},
    c: {from: 108, to: 144, events: {}, join: {how: 'zoom', at: [0.5, 0.5]}},
    d: {from: 144, to: 216, events: {}, join: {how: 'carry', what: 'the same mark'}},
  };
  assert.deepEqual(bareCuts(t(shots, 3)), ['b']);
});
