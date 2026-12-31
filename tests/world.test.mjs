// What a world film stands on: six places or more round one shape, each built another way and several layers deep, and a plan of how each becomes the next.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';
import {LOOKS, lively} from '../tools/audit/bar.mjs';
import {explainFindings, stageFindings, staged, starterFindings} from '../tools/cli/check-rules.mjs';
import {ROOT} from '../tools/cli/lib.mjs';
import {combineDesign} from '../tools/qa/replies.mjs';

const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8').replace(/\r\n/g, '\n');
const timingOf = async (id) => (await import(pathToFileURL(path.join(ROOT, 'films', id, 'timing.ts')).href)).TIMING;
const messages = (brief, timing) => stageFindings(brief, timing).map((x) => x.msg).join('\n');

test('world: Moons and Press hold what is asked of a new film, and the starter has to be filled in', async () => {
  for (const id of ['moons', 'press']) {
    const brief = read('films', id, 'brief.md').replace('**Look:** colour', '**Look:** world');
    assert.ok(staged(brief), id);
    assert.deepEqual(explainFindings(brief), [], id);
    assert.deepEqual(stageFindings(brief, await timingOf(id)), [], id);
  }
  assert.ok(stageFindings(read('templates', 'world', 'brief.md')).length >= 4);
  assert.equal(starterFindings({'Film.tsx': read('templates', 'world', 'Film.tsx'), 'kit.tsx': read('templates', 'world', 'kit.tsx')}).length, 2, 'its words and its colours are nobody\'s');
});

test('world: a brief is stopped when it plans one place, one layout, one layer, a long stay or one way of changing', async () => {
  const moons = read('films', 'moons', 'brief.md'); const timing = await timingOf('moons');
  const without = (n) => { let left = n; return moons.replace(/^\| [\d.]+ to [\d.]+ \|(?:[^|\n]*\|){4}\n/gm, (row) => (left-- > 0 ? '' : row)); };
  assert.match(messages(without(5), timing), /5 of at least 6 worlds/);
  assert.match(messages(moons.replace('| A turning table, seen from above |', '| Rings, but with other pictures on them |'), timing), /built the same way/);
  assert.match(messages(moons.replace('The control / the disc / the couples, a ring of peonies, a ring of numbers', 'The couples').replace('The moon / the dance in the band that made room / peonies, stars to the corners', 'The moon'), timing), /2 worlds have fewer than 3 layers/);
  assert.match(messages(moons.replace('| 23.5 to 27.7 |', '| 23.5 to 29 |'), timing), /stays from 23\.5 to 29/);
  assert.match(messages(moons.replace('| It rolls, rim to rim |', '| Same outline, new material |'), timing), /3 changes happen in one way/);
  assert.match(messages(moons.replace(/\*\*Only for them:\*\*.*/, '**Only for them:** it is fast'), timing), /what makes this film theirs/);
  assert.match(messages(moons.replace(/\*\*The shape:\*\*.*/, '**The shape:**'), timing), /names no shape/);
});

test('world: the bar lets Moons through', () => {
  // docs/media/moons-720p.mp4, measured with npm run bar
  const moons = {hook: 14, motion: 20, at_once: 0.641, ways: 4.7, rests_10s: 2.2, longest_wait: 1.2, still_share: 0.07, ground_changes_30s: 11.2, colour: 0.383, light_range: 0.39};
  assert.deepEqual(lively(moons, 'world').filter((r) => r.verdict === 'short'), []);
  assert.ok(LOOKS.world.some((r) => r.key === 'rests_10s'));
});

test('world: two reviewers who could swap its main thing, or who count too few places, stop it, and one alone does not', () => {
  const view = (o) => ({film: {average: false, template: false, places: 8, why: '', frames: [], ...o}, better: 'other', gap: 'some', lacks: ''});
  assert.equal(combineDesign([view(), view()], {worlds: 6}).ok, true);
  assert.equal(combineDesign([view({template: true}), view()], {worlds: 6}).ok, true);
  assert.match(combineDesign([view({template: true}), view({template: true})], {worlds: 6}).reasons.join(), /a template/);
  assert.match(combineDesign([view({places: 4}), view({places: 3})], {worlds: 6}).reasons.join(), /only 4 different places/);
  assert.equal(combineDesign([view({template: true, places: 2}), view({template: true, places: 2})]).ok, true, 'an act film stays with one thing');
});
