import assert from 'node:assert/strict';
import test from 'node:test';
import {LIVELY, LOOKS, MOVES, lively, score, summary} from '../tools/audit/bar.mjs';

const good = {hook: 21.9, motion: 27.5, at_once: 0.54, ways: 5, longest_wait: 3.1, still_share: 0.005, ground_changes_30s: 10.9, colour: 0.61, light_range: 0.53};

test('bar: a lively film passes every row, a slow grey one is told what is short', () => {
  assert.ok(lively(good).every((r) => r.verdict === 'ok'));
  const slow = lively({hook: 2, motion: 5, at_once: 0.28, ways: 2.2, longest_wait: 9, still_share: 0.2, ground_changes_30s: 1, colour: 0.05, light_range: 0.1});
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
  const dark = {hook: 12, motion: 13, at_once: 0.4, ways: 3.2, longest_wait: 3, still_share: 0.1, ground_changes_30s: 3, colour: 0.04, light_range: 0.4};
  assert.ok(lively(dark, 'tech').every((r) => r.verdict === 'ok'));
  assert.deepEqual(lively(dark).filter((r) => r.verdict === 'short').map((r) => r.key), ['motion', 'at_once', 'ways', 'ground_changes_30s', 'colour']);
  const [bright] = lively({...dark, colour: 0.6}, 'tech').filter((r) => r.verdict === 'short');
  assert.equal(bright.key, 'colour');
  assert.equal(bright.side, 'at most');
  for (const rows of Object.values(LOOKS)) assert.ok(rows.every((row) => row.fix && row.label));
});

test('bar: the film its owner liked best meets the numbers of the plates look, and a grey one does not', () => {
  const moons = {hook: 19.5, motion: 20.6, at_once: 0.64, ways: 4.7, longest_wait: 0, still_share: 0.045, ground_changes_30s: 13.4, colour: 0.22, light_range: 0.43};
  assert.ok(lively(moons, 'plates').every((r) => r.verdict === 'ok'));
  assert.deepEqual(lively({...moons, colour: 0.04}, 'plates').filter((r) => r.verdict === 'short').map((r) => r.key), ['colour']);
});

test('bar: the kinetic look, where a new film starts, lets Press and Moons through and asks for the same movement', () => {
  const moons = {hook: 19.5, motion: 20.6, at_once: 0.64, ways: 4.7, longest_wait: 0, still_share: 0.045, ground_changes_30s: 13.4, colour: 0.22, light_range: 0.43};
  for (const film of [good, moons]) assert.deepEqual(lively(film, 'kinetic').filter((r) => r.verdict === 'short'), []);
  const grounds = {...good, ground_changes_30s: 5, colour: 0.12, light_range: 0.3};
  assert.deepEqual(lively(grounds, 'kinetic').filter((r) => r.verdict === 'short'), [], 'two or three grounds are enough');
  assert.equal(lively(grounds, 'colour').filter((r) => r.verdict === 'short').length, 3);
});

test('bar: good pictures that wait are short of movement, in every look', () => {
  // the third cut of a cold film, of which the owner said: "the film lacks visual complexity, not enough movement"
  const waits = {hook: 12, motion: 8.6, at_once: 0.31, ways: 3.3, longest_wait: 2, still_share: 0.156, ground_changes_30s: 12, colour: 0.4, light_range: 0.5};
  const short = (look) => lively(waits, look).filter((r) => r.verdict === 'short').map((r) => r.key);
  assert.deepEqual(short('plates'), ['motion', 'at_once', 'ways', 'still_share']);
  assert.deepEqual(short('tech').filter((k) => k !== 'colour'), ['motion', 'at_once', 'still_share']);
  for (const key of MOVES) assert.ok(LIVELY.some((r) => r.key === key), `${key} is a row`);
});
