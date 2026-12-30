import assert from 'node:assert/strict';
import test from 'node:test';
import {bareCuts, declaredAt, declaredProblems, filmEvents, flashAt, flashProblems, makeGrid, timingProblems} from '../src/engine/grid.ts';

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

test('declared: a stretch with a reason is found by its frames, and only whole', () => {
  const one = {...t({a: {from: 0, to: 144, events: {}}}), declared: [{from: 30, to: 42, why: 'the word grows out of the O'}]};
  assert.deepEqual(timingProblems(one), []);
  assert.equal(declaredAt(one, 30), 'the word grows out of the O');
  assert.equal(declaredAt(one, 41), 'the word grows out of the O');
  assert.equal(declaredAt(one, 42), undefined);
  assert.equal(declaredAt(one, 40, 44), undefined, 'a stretch that runs past the end is not covered');
  assert.equal(declaredAt(t({}), 3), undefined);
});

test('declared: no reason, no such frames or more than 15% of the film is a problem, and then nothing counts', () => {
  const film = (...declared) => ({...t({a: {from: 0, to: 144, events: {}}}), declared});
  assert.match(declaredProblems(film({from: 3, to: 9, why: ' '}))[0], /no reason/);
  assert.match(declaredProblems(film({from: 140, to: 150, why: 'x'}))[0], /not a stretch of the film/);
  assert.match(declaredProblems(film({from: 9, to: 9, why: 'x'}))[0], /not a stretch of the film/);
  assert.deepEqual(declaredProblems(film({from: 0, to: 21, why: 'x'})), []);
  assert.deepEqual(declaredProblems(film({from: 0, to: 21, why: 'x'}, {from: 5, to: 15, why: 'y'})), [], 'an overlap counts once');
  const wide = film({from: 0, to: 12, why: 'x'}, {from: 40, to: 52, why: 'y'});
  assert.match(declaredProblems(wide)[0], /16\.7% of the film; the most is 15%/);
  assert.equal(declaredAt(wide, 3), undefined);
  assert.equal(timingProblems(wide).length, 1, 'npm run check fails');
});

test('flashes: half a second, three seconds apart, an eighth of the film, and the measurements know about them', () => {
  const film = (flashes, bars = 12) => ({...t({a: {from: 0, to: 72 * bars, events: {}}}, bars), flashes});
  const one = {from: 100, to: 115, word: 'reach', photo: 'icarus'};
  assert.deepEqual(flashProblems(film([one, {...one, from: 300, to: 318, photo: ['a', 'b', 'c']}])), []);
  assert.deepEqual(timingProblems(film([one])), []);
  assert.match(flashProblems(film([{...one, to: 140}]))[0], /40 frames long.*10 to 24/);
  assert.match(flashProblems(film([{...one, to: 104}]))[0], /4 frames long/);
  assert.match(flashProblems(film([one, {...one, from: 150, to: 165}]))[0], /1\.2 s after the one before it/);
  assert.match(flashProblems(film([{...one, photo: ['a', 'b', 'c', 'd', 'e', 'f']}]))[0], /6 pictures in 15 frames/);
  assert.match(flashProblems(film([{...one, word: ' '}]))[0], /needs the word/);
  assert.match(flashProblems(film([0, 120, 240, 360, 480, 600].map((from) => ({...one, from, to: from + 24})))).at(-1), /17% of the film/);
  assert.equal(flashAt(film([one]), 114)?.word, 'reach');
  assert.equal(flashAt(film([one]), 115), undefined);
  assert.equal(declaredAt(film([one]), 99, 101), 'a flash on "reach"', 'its opening is no fault');
  assert.equal(declaredAt(film([one]), 40, 41), undefined);
});
