import assert from 'node:assert/strict';
import {test} from 'node:test';
import {align, fromCharacters, guess, scriptProblems, split} from './voice-words.mjs';

test('voice: character times become words, and a tag is not a word', () => {
  const text = '[warm] Hi there.';
  const characters = [...text];
  const w = fromCharacters({characters, character_start_times_seconds: characters.map((_, i) => i / 10), character_end_times_seconds: characters.map((_, i) => (i + 1) / 10)});
  assert.deepEqual(w, [{text: 'Hi', start: 0.7, end: 0.9}, {text: 'there.', start: 1, end: 1.6}]);
  assert.deepEqual(split(text), ['Hi', 'there.']);
});

test('voice: the script keeps its own words, and a word that was heard wrong is placed and reported', () => {
  const heard = [{text: 'Meet', start: 0, end: 0.3}, {text: 'Nova,', start: 0.3, end: 0.7}, {text: 'today', start: 0.8, end: 1.2}];
  const {words, off} = align('Meet Novah today.', heard);
  assert.deepEqual(words.map((w) => w.text), ['Meet', 'Novah', 'today.']);
  assert.ok(Math.abs(words[1].start - 0.3) < 1e-9 && Math.abs(words[1].end - 0.8) < 1e-9);
  assert.deepEqual(off, {script: ['Novah'], heard: ['Nova,']});
  assert.equal(align('Meet Nova today', heard).off, null);
});

test('voice: words never run backwards, even when nothing was heard', () => {
  for (const heard of [[], [{text: 'three', start: 1, end: 1.4}]]) {
    const {words} = align('one two three four five', heard);
    assert.ok(words.every((w, i) => Number.isFinite(w.start) && w.end >= w.start && (!i || w.start >= words[i - 1].start)));
  }
});

test('voice: a line that runs into the next one, and a script with too many words, are found', () => {
  const at = {fps: 60, frames: 600};
  const line = (id, frame, n, seconds) => ({id, frame, seconds, text: Array(n).fill('word').join(' ')});
  assert.deepEqual(scriptProblems([line('a', 0, 5), line('b', 300, 5)], at), []);
  assert.match(scriptProblems([line('b', 300, 2), line('a', 0, 5, 5.4)], at)[0], /"a" lasts 5\.4 s and has 5\.0 s before "b"/);
  assert.match(scriptProblems([line('a', 0, 40)], at).join(' '), /40 words in 10 s is 4\.0 a second/);
  assert.ok(guess('One. Two. Three.') > guess('One two three'));
});
