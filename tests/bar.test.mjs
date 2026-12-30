import assert from 'node:assert/strict';
import test from 'node:test';
import {LIVELY, LOOKS, MOVES, lively, score, summary} from '../tools/audit/bar.mjs';

const good = {hook: 21.9, motion: 27.5, at_once: 0.54, ways: 5, longest_wait: 3.1, still_share: 0.005, ground_changes_30s: 10.9, colour: 0.61, light_range: 0.53, rests_10s: 1};

test('bar: Press passes every row of its look, a slow grey one is told what is short', () => {
  assert.ok(lively(good, 'colour').every((r) => r.verdict === 'ok'));
  const slow = lively({hook: 2, motion: 5, at_once: 0.28, ways: 2.2, longest_wait: 9, still_share: 0.3, ground_changes_30s: 1, colour: 0.05, light_range: 0.1, rests_10s: 0});
  assert.equal(slow.filter((r) => r.verdict === 'short').length, LIVELY.length);
  assert.equal(lively({}).filter((r) => r.verdict === 'short').length, LIVELY.length, 'a missing number is not a pass');
});

test('bar: a steady bass or level is advice and never fails a film', () => {
  const bar = {metrics: {low_swing_db: {p10: 5.6, p25: 8.2, p75: 20}, level_swing_db: {p10: 4, p25: 5.6, p75: 12}}};
  const rows = score({low_swing_db: 1, level_swing_db: 1}, bar).filter((r) => r.key.endsWith('swing_db'));
  assert.deepEqual(rows.map((r) => r.verdict), ['advice', 'advice']);
  assert.ok(summary(rows).meets);
});

test('bar: a tech film may be nearly black and white, and a bright one is told so', () => {
  const dark = {hook: 12, motion: 13, at_once: 0.4, ways: 3.2, longest_wait: 3, still_share: 0.1, ground_changes_30s: 3, colour: 0.04, light_range: 0.4, rests_10s: 3};
  assert.ok(lively(dark, 'tech').every((r) => r.verdict === 'ok'));
  assert.deepEqual(lively(dark).filter((r) => r.verdict === 'short').map((r) => r.key), ['ground_changes_30s', 'colour']);
  const [bright] = lively({...dark, colour: 0.6}, 'tech').filter((r) => r.verdict === 'short');
  assert.equal(bright.key, 'colour');
  assert.equal(bright.side, 'at most');
  for (const rows of Object.values(LOOKS)) assert.ok(rows.every((row) => row.fix && row.label));
});

test('bar: the film its owner liked best meets the numbers of the plates look, and a grey one does not', () => {
  const moons = {hook: 19.5, motion: 20.6, at_once: 0.64, ways: 4.7, longest_wait: 0, still_share: 0.045, ground_changes_30s: 13.4, colour: 0.22, light_range: 0.43, rests_10s: 2.2};
  assert.ok(lively(moons, 'plates').every((r) => r.verdict === 'ok'));
  assert.deepEqual(lively({...moons, colour: 0.04}, 'plates').filter((r) => r.verdict === 'short').map((r) => r.key), ['colour']);
});

test('bar: the kinetic look, where a new film starts, lets Moons through and says that a film never stops', () => {
  const moons = {hook: 19.5, motion: 20.6, at_once: 0.64, ways: 4.7, longest_wait: 0, still_share: 0.045, ground_changes_30s: 13.4, colour: 0.22, light_range: 0.43, rests_10s: 2.2};
  assert.deepEqual(lively(moons, 'kinetic').filter((r) => r.verdict === 'short'), []);
  // "I dont want constant motion, moons didnt have constant motion, it had a balance"
  assert.deepEqual(lively({...moons, rests_10s: 0}, 'kinetic').filter((r) => r.verdict === 'short').map((r) => r.key), ['rests_10s']);
  const grounds = {...moons, ground_changes_30s: 5, colour: 0.12, light_range: 0.3};
  assert.deepEqual(lively(grounds, 'kinetic').filter((r) => r.verdict === 'short'), [], 'two or three grounds are enough');
  assert.equal(lively(grounds, 'colour').filter((r) => r.verdict === 'short').length, 3);
});

test('bar: good pictures that wait are short of movement, in every look', () => {
  // the third cut of a cold film, of which the owner said: "the film lacks visual complexity, not enough movement"
  const waits = {hook: 12, motion: 8.6, at_once: 0.31, ways: 3.3, longest_wait: 2, still_share: 0.156, ground_changes_30s: 12, colour: 0.4, light_range: 0.5, rests_10s: 3};
  const short = (look) => lively(waits, look).filter((r) => r.verdict === 'short').map((r) => r.key);
  assert.deepEqual(short('plates'), ['motion', 'at_once']);
  assert.deepEqual(short('tech').filter((k) => k !== 'colour'), ['motion', 'at_once']);
  for (const key of MOVES) assert.ok(LIVELY.some((r) => r.key === key), `${key} is a row`);
});

test('bar: a product film rests, and is neither nervous nor dead', () => {
  // measured: five films that software companies paid for, the fourth cut of one that never stopped ("so overtuned", said its owner), and films/press, which is the other kind
  const paid = [
    {calm_share: 0.69, rests_10s: 4.1, still_share: 0.396, motion: 1.99, at_once: 0.028},
    {calm_share: 0.47, rests_10s: 3.7, still_share: 0.119, motion: 5.07, at_once: 0.213},
    {calm_share: 0.56, rests_10s: 5.4, still_share: 0.152, motion: 5.9, at_once: 0.154},
    {calm_share: 0.67, rests_10s: 3.3, still_share: 0.11, motion: 2.65, at_once: 0.209},
    {calm_share: 0.61, rests_10s: 4.6, still_share: 0.074, motion: 11.64, at_once: 0.244},
  ];
  const short = (m) => lively(m, 'product').filter((r) => r.verdict === 'short' && r.key !== 'cuts_10s').map((r) => r.key);
  assert.ok(paid.filter((m) => !short(m).length).length >= 4, 'at most one of the five misses, by a little');
  assert.deepEqual(short({calm_share: 0.02, rests_10s: 0, still_share: 0.01, motion: 30, at_once: 0.4}), ['calm_share', 'rests_10s']);
  assert.deepEqual(short({calm_share: 0.04, rests_10s: 1, still_share: 0, motion: 24.3, at_once: 0.4}), ['calm_share', 'rests_10s']);
  assert.deepEqual(short({calm_share: 0.81, rests_10s: 5.7, still_share: 0.46, motion: 4, at_once: 0.13}), ['still_share'], 'the first cut of films/slowlane, in which everything stood still in a rest');
  assert.deepEqual(short({calm_share: 0.61, rests_10s: 5.7, still_share: 0.295, motion: 6.51, at_once: 0.106}), ['at_once'], 'its sixth cut: "right, but too plain"');
  assert.deepEqual(short({calm_share: 0.361, rests_10s: 4.5, still_share: 0.125, motion: 14.34, at_once: 0.275}), [], 'the cut that is in the kit');
});

test('bar: a product film that swaps its scenes is stiff', () => {
  const stiff = (cuts_10s) => lively({cuts_10s}, 'product').find((r) => r.key === 'cuts_10s').verdict === 'short';
  for (const cuts of [0, 0.9, 1.2, 1.2]) assert.ok(!stiff(cuts), 'four studied films in which everything flows');
  assert.ok(!stiff(3), 'films/slowlane');
  assert.ok(stiff(4.5) && stiff(7.5), 'two cuts whose owner said "the motions were too stiff"');
});

test('bar: an empty ground and a rest are no fault in a product film', () => {
  const bar = {metrics: {fill: {p10: 0.2, p25: 0.3, p75: 0.8}, empty_share: {p25: 0, p75: 0.1, p90: 0.2}, still_share: {p25: 0.04, p75: 0.16, p90: 0.32}}};
  const m = {fill: 0.1, empty_share: 0.4, still_share: 0.28};
  const of = (look) => Object.fromEntries(score(m, bar, look).map((r) => [r.key, r.verdict]));
  assert.deepEqual([of('product').fill, of('product').empty_share, of('product').still_share], ['info', 'info', 'ok']);
  assert.deepEqual([of('kinetic').fill, of('kinetic').empty_share, of('kinetic').still_share], ['far below', 'far below', 'below']);
});
