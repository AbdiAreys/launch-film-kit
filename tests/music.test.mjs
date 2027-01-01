// What `npm run music` keeps of what it measured. The numbers are those of real songs.
import assert from 'node:assert/strict';
import test from 'node:test';
import {creditLine, credited, passage, rank, tempoOff, wanted} from '../tools/cli/music.mjs';

const song = (o) => ({title: 'Beyond', artist: 'A', licence: 'CC BY 3.0', page: 'https://archive.org/details/x', url: 'u', file: 'f', seconds: 452, bpm: 120, beat: 67, lets_go: 22.1, tones: 221, ...o});

test('music: a song fits at the film\'s tempo, at half of it and at double', () => {
  assert.equal(tempoOff(120, 120), 0);
  assert.equal(tempoOff(60, 120), 0);
  assert.ok(tempoOff(118.49, 120) > 1);
  assert.deepEqual(rank([song({}), song({title: 'Stop', bpm: 118.49})], 120).map((s) => s.title), ['Beyond']);
  assert.equal(rank([song({}), song({title: 'Stop', bpm: 118.49})], null).length, 2, 'without a film every tempo is welcome');
});

test('music: a few held tones, a song without a beat and somebody else\'s song are left out', () => {
  assert.equal(rank([song({lets_go: 5.3})], 120).length, 0);
  assert.equal(rank([song({tones: 11})], 120).length, 0);
  assert.equal(rank([song({beat: 3})], 120).length, 0);
  assert.equal(rank([song({title: 'HYFR DJ RMX'})], 120).length, 0);
  assert.equal(rank([song({}), song({url: 'copy'})], 120).length, 1, 'the same song twice is one song');
});

test('music: the credit names the song, the artist, the licence and the page', () => {
  assert.match(creditLine(song({})), /"Beyond" \| A \| \[CC BY 3\.0\]\(https:\/\/creativecommons\.org\/licenses\/by\/3\.0\/\) \| https:\/\/archive\.org\/details\/x/);
  assert.match(creditLine(song({licence: 'CC0 1.0'})), /publicdomain\/zero/);
});

test('music: the plan is asked for beat by beat, and the passage is one piece', () => {
  const rows = [{from: 0, to: 2, part: 'hook', pace: 5}, {from: 2, to: 4, part: 'rest', pace: 1}, {from: 4, to: 5.5, part: 'peak', pace: 5}];
  assert.deepEqual(wanted(rows, 0.5), {want: [5, 5, 5, 5, 1, 1, 1, 1, 5, 5, 5], peak: 8});
  assert.deepEqual(passage(51, 126), [['1:1-13:3', '126']]);
  assert.deepEqual(passage(48, 9), [['1-12', '9']]);
});

test('music: another song takes the place of the credit, and of nothing else', () => {
  const first = credited('# Credits\n\n- p1: a photographer\n', song({}));
  assert.match(first, /a photographer[\s\S]*"Beyond" \| A/);
  const second = credited(`${first}\n## Invented\n`, song({title: 'Cost $& more', artist: 'B'}));
  assert.ok(!second.includes('Beyond') && second.includes('"Cost $& more" | B') && second.includes('## Invented') && second.includes('a photographer'), second);
});
