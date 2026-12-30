// The review is held to the person who ordered the films. They approved films/press ("the best representation of what I want the kit to make consistently") and
// turned films/dot down because it does not show what its product does. Both reviewers who graded the two side by side liked the second one better.
// Whatever is changed in the standard, the first film has to come out ready and the second one must not.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {combineGrades, lineFindings, readGrades} from './replies.mjs';
import {EXAMPLE, addFindings, emptyLedger, verdict} from './ledger.mjs';
import {holds} from './gate.mjs';

const opinions = JSON.parse(readFileSync(new URL('./fixtures/verdicts.json', import.meta.url), 'utf8'));
const judged = (name) => {
  const g = combineGrades(opinions.map(({A, reply}) => {
    const got = readGrades(JSON.stringify(reply));
    const me = A === name ? 'A' : 'B';
    return {film: got[me], better: got.better === me ? 'this' : 'other'};
  }));
  const ledger = {...addFindings(emptyLedger(), 1, lineFindings(g)), rounds: [{n: 1, sha: 'x', trusted: {picture: true, sound: true}, ears: 'listened', best: true, against: EXAMPLE, ...g}]};
  return {g, v: verdict(ledger, {sha: 'x', measured: {check: true, bar: true}})};
};

test('the film the owner approved comes out ready', () => {
  const {g, v} = judged('approved');
  assert.equal(v.state, 'ready', v.reasons.join(' '));
  assert.equal(g.better, 'this');
  assert.deepEqual(g.great, ['flow']);
  assert.ok(g.greatForOne.includes('product'));
});

test('the film the owner turned down does not, for the reason they gave', () => {
  const {g, v} = judged('turned-down');
  assert.equal(v.state, 'again');
  assert.deepEqual(g.notYet, ['product', 'flow']);
  assert.match(g.lines.product[0].why, /seconds without the product/);
  assert.equal(g.better, 'other');
});

test('both reviewers liked the other one better, so liking does not decide', () => {
  for (const {A, reply} of opinions) assert.equal(readGrades(JSON.stringify(reply)).liked, A === 'turned-down' ? 'A' : 'B');
});

// The second cold film was sent after 27 minutes, with no review, and its owner called it "very sloppy work". `check` had nothing to say and `bar` said that it met the bar. These are two
// new reviewers who graded it beside films/moons afterwards. The gate for a proof has to stop the one and let the other through.
test('a sloppy film does not open the way to a long render, and the film it was held against does', () => {
  const pair = JSON.parse(readFileSync(new URL('./fixtures/sloppy.json', import.meta.url), 'utf8'));
  const opens = (name) => {
    const g = combineGrades(pair.map(({A, reply}) => {
      const got = readGrades(JSON.stringify(reply));
      const me = A === name ? 'A' : 'B';
      return {film: got[me], better: got.better === me ? 'this' : 'other'};
    }));
    return {g, ok: holds({trusted: {picture: true}, ...g})};
  };
  const [sloppy, moons] = [opens('sloppy'), opens('moons')];
  assert.equal(sloppy.ok, false);
  assert.deepEqual(sloppy.g.notYet, ['product', 'motion', 'pace', 'look']);
  assert.equal(moons.ok, true);
  assert.equal(holds({trusted: {picture: true}, ...judged('approved').g}), true, 'and the film the owner approved');
});
