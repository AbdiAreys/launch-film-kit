import assert from 'node:assert/strict';
import test from 'node:test';
import {LIVELY, LOOKS, lively, score, summary} from '../tools/audit/bar.mjs';

const good = {hook: 21.9, motion: 27.5, longest_wait: 3.1, still_share: 0.005, ground_changes_30s: 10.9, colour: 0.61, light_range: 0.53};

test('bar: a lively film passes every row, a slow grey one is told what is short', () => {
  assert.ok(lively(good).every((r) => r.verdict === 'ok'));
  const slow = lively({hook: 2, motion: 5, longest_wait: 9, still_share: 0.2, ground_changes_30s: 1, colour: 0.05, light_range: 0.1});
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
  const dark = {hook: 12, motion: 9, longest_wait: 3, still_share: 0.1, ground_changes_30s: 3, colour: 0.04, light_range: 0.4};
  assert.ok(lively(dark, 'tech').every((r) => r.verdict === 'ok'));
  assert.deepEqual(lively(dark).filter((r) => r.verdict === 'short').map((r) => r.key), ['motion', 'ground_changes_30s', 'colour']);
  const [bright] = lively({...dark, colour: 0.6}, 'tech').filter((r) => r.verdict === 'short');
  assert.equal(bright.key, 'colour');
  assert.equal(bright.side, 'at most');
  for (const rows of Object.values(LOOKS)) assert.ok(rows.every((row) => row.fix && row.label && (row.min != null || row.max != null)));
});

test('bar: a dark collage is held to its own numbers, not to the bright ones', () => {
  const m = {hook: 5, motion: 9, longest_wait: 3, still_share: 0.1, ground_changes_30s: 3, colour: 0.2, light_range: 0.3};
  assert.ok(lively(m, 'collage').every((r) => r.verdict === 'ok'));
  assert.ok(lively(m, 'colour').some((r) => r.verdict === 'short'));
  assert.equal(lively({...m, colour: 0.6}, 'collage').find((r) => r.key === 'colour').verdict, 'short');
});
