// A film leaves the kit when a review of this very film says so, or when its owner does.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {ownerTakes, proof, sourceOf, standing, standingLine} from './gate.mjs';
import {EXAMPLE, emptyLedger} from './ledger.mjs';

const kit = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-gate-'));
  test.after(() => fs.rmSync(root, {recursive: true, force: true}));
  const w = (p, t) => {
    fs.mkdirSync(path.dirname(path.join(root, p)), {recursive: true});
    fs.writeFileSync(path.join(root, p), t);
  };
  w('src/a.ts', '1');
  w('films/f/Film.tsx', 'x');
  w('public/f/audio/mix.flac', 'music');
  const review = (extra = {}) => w('films/f/qa.json', JSON.stringify({...emptyLedger(), rounds: [{
    n: 1, sha: 'x', source: sourceOf('f', root), trusted: {picture: true, sound: true}, ears: 'listened', against: EXAMPLE, better: 'this', best: true, great: ['idea', 'flow'], measured: {check: true}, ...extra,
  }]}));
  return {root, w, review};
};

test('ready while nothing changed, and old as soon as the picture or the mix does', () => {
  const {root, w, review} = kit();
  assert.equal(standing('f', root).state, 'none');
  assert.match(standingLine('f', root), /^A cut, not a finished film\. NOT REVIEWED/);
  review();
  assert.equal(standing('f', root).ready, true);
  assert.match(standingLine('f', root), /^READY TO SHOW/);
  w('films/f/brief.md', 'only words');
  assert.equal(standing('f', root).ready, true);
  w('films/f/Film.tsx', 'y');
  assert.equal(standing('f', root).state, 'stale');
  w('films/f/Film.tsx', 'x');
  w('public/f/audio/mix.flac', 'other music');
  assert.equal(standing('f', root).state, 'stale');
});

test('a review that is not good enough does not let the film out', () => {
  const {root, review} = kit();
  for (const extra of [{great: []}, {better: 'other'}, {measured: {check: false}}, {trusted: {picture: false}}, {early: true}]) {
    review(extra);
    assert.equal(standing('f', root).ready, false, JSON.stringify(extra));
  }
});

test("the owner's words are kept as they said them", () => {
  const {root} = kit();
  ownerTakes('f', 'send it, I love it', root);
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'films/f/qa.json'), 'utf8')).owner[0].words, 'send it, I love it');
});

test('nothing long is rendered before a short proof held', () => {
  const {root, review, w} = kit();
  assert.equal(proof('f', root).ok, false, 'nobody has seen it');
  assert.equal(proof('press', root).ok, true, 'the films of the kit');
  review({early: true, great: ['idea'], notYet: ['product']});
  assert.equal(proof('f', root).ok, true);
  w('films/f/Film.tsx', 'the rest of the film');
  assert.equal(proof('f', root).ok, true, 'building on is what it was for');
  for (const extra of [{great: []}, {notYet: ['look']}, {notYet: ['motion']}, {notYet: ['flow']}, {trusted: {picture: false}}]) {
    review({early: true, ...extra});
    assert.equal(proof('f', root).ok, false, JSON.stringify(extra));
  }
  ownerTakes('f', 'yes, go on', root);
  assert.equal(proof('f', root).ok, true, 'the owner is above every review');
});

test('a product film goes on when its twelve stills are there, and no reviewer opens or shuts that way', () => {
  const {root, w} = kit();
  w('films/f/brief.md', '**Look:** product\n');
  assert.equal(proof('f', root).ok, false);
  assert.match(proof('f', root).why, /twelve stills/);
  w('out/f/stills/sheet.jpg', 'x');
  for (let i = 0; i < 11; i++) w(`out/f/stills/${String(i * 30).padStart(5, '0')}.jpg`, 'x');
  assert.equal(proof('f', root).ok, false, 'eleven are not twelve');
  w('out/f/stills/00400.jpg', 'x');
  assert.equal(proof('f', root).ok, false, 'nobody has written what stays when one picture becomes the next');
  assert.match(proof('f', root).why, /becomes the next/);
  const row = '| `press` | a wall of phones | one phone | the window |\n';
  w('films/f/brief.md', `**Look:** product\n\n**The one case:** row 8,214,067 of the table\n\n## How one picture becomes the next\n\n| At | There | Stays | Becomes |\n| --- | --- | --- | --- |\n${row.repeat(5)}`);
  assert.equal(proof('f', root).ok, true);
  w('films/f/brief.md', '**Look:** world\n');
  assert.equal(proof('f', root).ok, false, 'a world film begins with three ideas, and its twelve stills do not open it');
  assert.match(proof('f', root).why, /0 of 3 ideas/);
  w('films/f/brief.md', '**Look:** kinetic\n');
  assert.equal(proof('f', root).ok, false, 'the other kind is graded');
});
