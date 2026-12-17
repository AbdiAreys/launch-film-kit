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

test('astra tokens: four 768x432 frames are about 1,616 tokens and sound is 20 a second', () => {
  assert.equal(videoTokens(4, 1, 'medium', 'astra'), 4 * 404 + 4 * 20);
  assert.equal(videoTokens(4, 1, 'astra'), 1616 + 80);
});

test('astra price: $8 in, $0.40 cached, $40 out; above 272k input doubles in and 1.5x out', () => {
  assert.equal(priceFor('gpt-6.3-astra').in, 8);
  assert.ok(Math.abs(costOf('gpt-6.3-astra', 200000, 200000) - (200000 * 8 + 200000 * 40) / 1e6) < 1e-9);
  assert.ok(Math.abs(costOf('gpt-6.3-astra', 200000, 0, {cached: 100000}) - (100000 * 8 + 100000 * 0.4) / 1e6) < 1e-9);
  assert.ok(Math.abs(costOf('gpt-6.3-astra', 272000, 1000) - (272000 * 8 + 1000 * 40) / 1e6) < 1e-9);
  assert.ok(Math.abs(costOf('gpt-6.3-astra', 300000, 1000) - (300000 * 16 + 1000 * 60) / 1e6) < 1e-9);
  assert.equal(estimateStudy({films: [{duration: 60}], model: 'gpt-6.3-astra'}).usd > 0, true);
});
