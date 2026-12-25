import assert from 'node:assert/strict';
import {test} from 'node:test';
import {balanceFindings, boardFindings, main} from '../tools/cli/balance.mjs';

const word = (text, x, y, cap = 70, w = 600) => ({text, box: [x, y, x + w, y + cap], cap, faults: []});
const film = (...parts) => parts.flatMap(([words, n]) => Array.from({length: n}, () => words)).map((words, i) => ({f: i * 10, words}));

test('balance: a film whose words stand beside the thing, near each other, passes', () => {
  assert.deepEqual(balanceFindings(film([[word('One', 200, 700)], 6], [[word('Two', 420, 760)], 6], [[word('Three', 760, 500)], 6])), []);
});

test('balance: everything in the middle is said once, with its share', () => {
  const found = balanceFindings(film([[word('One', 660, 500)], 6], [[word('Two', 660, 500)], 6], [[word('Three', 660, 500)], 6]));
  assert.equal(found.length, 1);
  assert.match(found[0].msg, /middle of the frame 100%/);
});

test('balance: small print nobody can read, a line stuck to the edge, and a long way for the eye', () => {
  assert.match(balanceFindings(film([[word('tiny', 700, 200, 18)], 5]))[0].msg, /large enough to read.*18 px/);
  assert.match(balanceFindings(film([[word('At the edge', 12, 200)], 5]))[0].msg, /12 px from the side/);
  assert.match(balanceFindings(film([[word('Far left', 100, 100)], 5], [[word('Far right', 1250, 900)], 5]))[0].msg, /has to cross 0\.\d+ .*"Far left" to "Far right"/);
  const wall = Array.from({length: 14}, (_, i) => word(`row ${i}`, 300, 60 * i, 16));
  assert.match(balanceFindings(film([[word('Read me', 300, 900), ...wall], 5]))[0].msg, /14 lines of small print/);
});

test('balance: the last line has to stand before the film stops', () => {
  const name = word('noonward', 760, 500, 80);
  const line = word('Meetings before noon.', 760, 640, 32);
  assert.match(balanceFindings(film([[name], 8], [[name, line], 2]))[0].msg, /"Meetings before noon\." is there at frame 80 and the film stops 0\.7 s later/);
  assert.deepEqual(balanceFindings(film([[name], 8], [[name, line], 4])), []);
  const clock = (t) => word(t, 760, 640, 32);
  assert.deepEqual(balanceFindings(film([[name, clock('08:08')], 8], [[name, clock('08:09')], 1], [[name, clock('08:10')], 1])), []);
});

test('balance: a line that runs out of the frame on purpose is not the main line', () => {
  assert.equal(main([word('huge', -300, 100, 300, 2600), word('small', 300, 800, 60)]).text, 'small');
});

test('balance: the three boards of a direction are read together', () => {
  const centre = word('Said here', 660, 500);
  assert.match(boardFindings('A', ['key', 'use', 'move'].map((board) => ({board, words: [centre]}))).join(), /^A: the first line is in the middle of all three boards/);
  const cut = {...word('Cut line', 300, 200), faults: ['is cut off by the box it is in']};
  assert.deepEqual(boardFindings('B', [{board: 'key', words: [cut]}, {board: 'move', words: [cut]}]), ['B-key: "Cut line" is cut off by the box it is in.']);
});
