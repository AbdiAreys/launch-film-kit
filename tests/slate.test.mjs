import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {arrange, wear} from '../src/engine/look.ts';
import {boardIndex, slateFrom} from '../tools/start/boards.mjs';
import {addRound, openPoints, parseRounds, pointsIn, roundsOf} from '../tools/start/rounds.mjs';

const board = (more = '') => `import React from 'react';
import {ease} from '../../../../src/engine/motion';
import fonts from '../../fonts.json';
import {NAME} from './brand';
import list from '../kit-list.json';
export const LOOK = {};
${more}`;

test('the slate is the picked boards and what they import, with paths that work where they now stand', () => {
  const files = {'A.tsx': board(), 'B.tsx': board('// the one'), 'brand.tsx': `import x from '../../../../src/engine/ink';`, 'C.tsx': board(), 'index.ts': boardIndex(['A', 'B', 'C'])};
  const s = slateFrom(files, 'B');
  assert.deepEqual(Object.keys(s).sort(), ['B.tsx', 'brand.tsx', 'index.ts']);
  assert.match(s['B.tsx'], /'\.\.\/\.\.\/\.\.\/src\/engine\/motion'/);
  assert.match(s['B.tsx'], /'\.\.\/fonts\.json'/);
  assert.match(s['B.tsx'], /'\.\/brand'/);
  assert.match(s['B.tsx'], /'\.\.\/explore\/kit-list\.json'/);
  assert.match(s['index.ts'], /import \* as B from '\.\/B';/);
  assert.doesNotMatch(s['index.ts'], /'\.\/A'/);
  assert.match(s['index.ts'], /export \{LOOK\} from '\.\/B'/);
});

test('an index with named imports works too, and a missing board is named', () => {
  const index = `import {AKey, AUse, AMove} from './A';\nimport {BKey, BUse, BMove} from './B';\nexport default [{id: 'A-key', component: AKey}, {id: 'B-key', component: BKey}, {id: 'B-use', component: BUse}, {id: 'B-move', component: BMove, frames: 90}];`;
  const s = slateFrom({'A.tsx': '', 'B.tsx': '', 'index.ts': index}, 'B');
  assert.match(s['index.ts'], /import \{BKey, BUse, BMove\} from '\.\/B';/);
  assert.doesNotMatch(s['index.ts'], /AKey/);
  assert.throws(() => slateFrom({'A.tsx': '', 'B.tsx': '', 'index.ts': index}, 'A'), /no A-use, A-move/);
});

test('parts walk from the product to the film, the touched one first, and the rest close where they are', () => {
  const parts = [{id: 'a', home: {x: 0, y: 0, w: 100, h: 40}}, {id: 'b', home: {x: 0, y: 50, w: 100, h: 40}}, {id: 'c', home: {x: 0, y: 500, w: 100, h: 40}}];
  const to = {a: {x: 300, y: 300, w: 900, h: 200}, c: {x: 300, y: 600, w: 900, h: 200}};
  const at = (f) => Object.fromEntries(arrange(parts, to, f, 10, {first: 'a', frames: 20, lag: 4}).map((x) => [x.id, x]));
  assert.deepEqual(at(10).a.box, parts[0].home);
  assert.ok(at(20).a.p > at(20).c.p);
  assert.deepEqual(at(60).a.box, to.a);
  assert.deepEqual(at(60).c.box, to.c);
  assert.equal(at(60).b.here, 0);
  assert.deepEqual(arrange([], {}, 0, 0), []);
});

test('a look goes over into another, and the numbers with it', () => {
  const a = {grounds: ['#fff'], surface: '#fff', ink: '#000', soft: '#666', accent: '#00f', line: '#ddd', rule: 1, corner: 12, voice: 'App', weight: 500, size: 16};
  const b = {...a, grounds: ['#111', '#222'], surface: '#eee', corner: 0, voice: 'Film', size: 64};
  assert.deepEqual(wear(a, b, 0).surface, '#fff');
  assert.equal(wear(a, b, 1).surface, '#eee');
  assert.equal(wear(a, b, 0.5).corner, 6);
  assert.match(wear(a, b, 0.25).surface, /^color-mix\(in oklab, #eee 25%, #fff\)$/);
  assert.equal(wear(a, b, 1).grounds.length, 2);
});

test('what they said is kept, a line for each point, until it is answered', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-round-'));
  fs.mkdirSync(path.join(root, 'films', 'acme'), {recursive: true});
  assert.deepEqual(pointsIn('The words are too big. I love the door; keep it\nno | bounce'), ['The words are too big.', 'I love the door', 'keep it', 'no   bounce']);
  assert.equal(addRound('acme', {about: 'explore', words: 'B, but calmer.'}, root), 1);
  assert.equal(addRound('acme', {about: 'film', words: 'It jumps. Nice colours.'}, root), 2);
  const rounds = roundsOf('acme', root);
  assert.deepEqual(rounds.map((r) => [r.n, r.about, r.points.length]), [[1, 'explore', 1], [2, 'film', 2]]);
  assert.equal(openPoints(rounds).length, 3);
  const file = path.join(root, 'films', 'acme', 'rounds.md');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('| It jumps. |  |', '| It jumps. | one camera from 0:04 to 0:11 |'));
  assert.deepEqual(openPoints(roundsOf('acme', root)), ['round 1: B, but calmer.', 'round 2: Nice colours.']);
  assert.deepEqual(parseRounds(''), []);
});
