// What `npm run listen` makes of what the models heard. The numbers are what they said about the two example films.
import assert from 'node:assert/strict';
import test from 'node:test';
import {heard, heardFindings} from '../tools/cli/listen.mjs';

const dark = {tags: {music_genre: [{term: 'techno music', z: 3.85}, {term: 'drum and bass music', z: 3.29}], music_mood: [{term: 'futuristic music', z: 3.39}], quality: [{term: 'a warm sound', z: 0.56}]}};
const toy = {tags: {music_genre: [{term: "playful children's piano music", z: 2.9}], music_mood: [{term: 'playful and quirky music', z: 2.8}]}};
const asked = '**Music:** dark techno\n\nAsk the owner.';

test('listen: a jolly score is found when the brief asked for something else', () => {
  assert.equal(heardFindings(toy, null, asked).length, 1);
  assert.match(heardFindings(toy, null, asked)[0], /playful children's piano music.*dark techno/);
  assert.deepEqual(heardFindings(dark, null, asked), []);
  assert.deepEqual(heardFindings(toy, null, '**Music:** playful, the owner wants a music box'), []);
  assert.deepEqual(heardFindings(toy, null, ''), [], 'without a brief nobody asked for anything');
});

test('listen: only what is clearly there is said, and only large faults of the mix count', () => {
  assert.deepEqual(heard(dark, 'quality'), []);
  assert.deepEqual(heard(dark, 'nothing'), []);
  const beside = {actions: [{weight: 'minor', action: 'cut 1-3 kHz'}, {weight: 'critical', action: 'the film clips at 0:12'}]};
  assert.deepEqual(heardFindings(dark, beside, asked), ['The film clips at 0:12.']);
});
