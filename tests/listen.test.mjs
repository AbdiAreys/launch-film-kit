// What `npm run listen` makes of what the models heard. The numbers are what they said about the two example films.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {heard, heardFindings, hearing} from '../tools/cli/listen.mjs';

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

test('listen: a score that a script worked out is found, and real music is not', () => {
  const at = (p_real, song) => heardFindings(dark, {realness: {p_real}, actions: [{weight: 'critical', action: 'Realness: likely code-synthesized'}, {weight: 'major', action: 'No salient hits (0.00/s): add impacts'}]}, asked, song);
  assert.equal(at(0.11).length, 1);
  assert.match(at(0.64)[0], /sounds computed: 0\.64.*npm run music/);
  assert.deepEqual(at(0.92), [], 'and nobody is told to add hits');
  assert.deepEqual(at(0.6, true), [], 'seven of 22 passages of real electronic songs are this uncertain');
  assert.match(at(0.29, true)[0], /another passage/);
});

test('listen: a film is not graded before somebody listened to the mix it has now', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'heard-'));
  const put = (file, text, at) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true});
    fs.writeFileSync(path.join(root, file), text);
    fs.utimesSync(path.join(root, file), at, at);
  };
  try {
    assert.deepEqual(hearing('f', root), [], 'no sound yet, so nothing to listen to');
    put('public/f/audio/mix.flac', '', 1000);
    put('films/f/brief.md', asked, 1000);
    assert.match(hearing('f', root)[0].msg, /npm run listen -- f/);
    put('out/f/sound/heard.json', JSON.stringify(dark), 2000);
    assert.deepEqual(hearing('f', root), []);
    put('out/f/sound/heard.json', JSON.stringify(toy), 2000);
    assert.match(hearing('f', root)[0].msg, /playful children's piano music/);
    put('out/f/sound/heard.json', JSON.stringify({failed: 'no network'}), 2000);
    assert.deepEqual(hearing('f', root), [], 'a machine that cannot listen may go on');
    put('public/f/audio/mix.flac', '', 3000);
    assert.equal(hearing('f', root).length, 1, 'a new mix has to be heard again');
  } finally {
    fs.rmSync(root, {recursive: true, force: true});
  }
});
