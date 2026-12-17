import assert from 'node:assert/strict';
import test from 'node:test';
import {costOf, estimateStudy, priceFor, videoTokens} from './cost.mjs';

test('video tokens: 258 a frame, 66 at low resolution, 32 a second of audio', () => {
  assert.equal(videoTokens(8, 24), 8 * 24 * 258 + 8 * 32);
  assert.equal(videoTokens(8, 24, 'low'), 8 * 24 * 66 + 8 * 32);
});

test('prices by model family, whatever the effort suffix', () => {
  assert.equal(priceFor('gemini-4-hydrogen').in, 1.5);
  assert.equal(priceFor('gemini-4-neon-high').out, 15);
  assert.equal(priceFor('gemini-4-carbon').in, 4);
  assert.equal(priceFor('some-other-model'), null);
  assert.ok(Math.abs(costOf('gemini-4-neon', 1e6, 1e6) - 18) < 1e-9);
});

test('four 60 s films: call count, and cost rises from hydrogen to neon to carbon', () => {
  const films = Array.from({length: 4}, () => ({duration: 60}));
  const h = estimateStudy({films, model: 'gemini-4-hydrogen'});
  const n = estimateStudy({films, model: 'gemini-4-neon'});
  const c = estimateStudy({films, model: 'gemini-4-carbon'});
  assert.equal(h.steps[0].calls, 4 * 8); // round(60 / 8) = 8 clips each
  assert.equal(h.calls, 32 + 4 + 4 + 3);
  assert.ok(h.usd > 0 && h.usd < n.usd && n.usd < c.usd);
  assert.ok(h.inputTokens > 4 * videoTokens(60, 24));
  assert.equal(estimateStudy({films, model: 'x'}).usd, null);
});

test('a lower fps or resolution costs less', () => {
  const films = [{duration: 60}];
  const full = estimateStudy({films, model: 'gemini-4-neon', fps: 24});
  assert.ok(estimateStudy({films, model: 'gemini-4-neon', fps: 12}).inputTokens < full.inputTokens);
  assert.ok(estimateStudy({films, model: 'gemini-4-neon', resolution: 'low'}).inputTokens < full.inputTokens);
});
