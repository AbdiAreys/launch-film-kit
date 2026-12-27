// A film leaves the kit when a review of this very film says so, or when its owner does.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {ownerTakes, sourceOf, standing, standingLine} from './gate.mjs';
import {EXAMPLE, emptyLedger} from './ledger.mjs';

const kit = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-gate-'));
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
