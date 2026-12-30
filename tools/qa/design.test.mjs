// The look, judged from still frames alone. Eight new agents compared four films with films/moons, whose design its owner likes better than nearly anything made with the kit. The same owner approved
// films/press, and called the first cut of a freight film "very sloppy". Whatever is changed in the prompt or the numbers, those three have to come out the way the owner said.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {combineDesign, readDesign} from './replies.mjs';

const replies = JSON.parse(readFileSync(new URL('./fixtures/design.json', import.meta.url), 'utf8'));
/** What two reviewers said about `film`, or with `of` 'example' what the same two said about the film it was beside. */
const judged = (film, of = 'me') => combineDesign(replies.filter((r) => r.film === film).map(({me, reply}) => {
  const got = readDesign(JSON.stringify(reply));
  const it = of === 'me' ? me : me === 'A' ? 'B' : 'A';
  return {film: got[it], better: got.better === 'same' ? 'same' : got.better === it ? 'this' : 'other', gap: got.gap, lacks: got.lacks};
}));

test('the film the owner approved is designed, though both would rather have the other one', () => {
  const d = judged('press');
  assert.equal(d.ok, true, d.reasons.join('; '));
  assert.deepEqual(d.better, ['other', 'other']);
  assert.equal(d.lacks.length, 2);
});

test('the film whose design the owner likes is designed, whoever looks at it', () => {
  for (const film of ['press', 'sloppy-1', 'sloppy-2', 'proof']) assert.equal(judged(film, 'example').ok, true, film);
});

test('the film the owner called sloppy is average, first cut and fourth', () => {
  for (const film of ['sloppy-1', 'sloppy-2']) {
    const d = judged(film);
    assert.equal(d.ok, false, film);
    assert.ok(d.marked.length >= 9, `${film}: ${d.marked}`);
    assert.match(d.reasons.join(' '), /both say most designers/);
    assert.match(d.most[0], /bars/);
  }
});

test('one reviewer alone decides nothing', () => {
  const [a, b] = replies.filter((r) => r.film === 'press').map((r) => readDesign(JSON.stringify(r.reply))[r.me]);
  assert.notEqual(a.average, b.average);
  const plain = {average: false, why: '', frames: a.frames.map((f) => ({...f, tells: []}))};
  assert.equal(combineDesign([{film: {...a, average: true}, better: 'other', gap: 'class', lacks: ''}, {film: plain, better: 'this', gap: 'some', lacks: ''}]).ok, true);
});

test('a reply without frames is not read as a good one', () => {
  assert.equal(readDesign('no json').A, null);
  const got = readDesign('{"better": "A", "A": {"average": "no"}, "B": {"average": "no", "frames": [{"n": 1, "tells": ["glow", "made up"]}]}}');
  assert.equal(got.A, null);
  assert.deepEqual(got.B.frames[0].tells, ['glow']);
});
