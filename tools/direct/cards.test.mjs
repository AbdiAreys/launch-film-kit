import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {ROOT} from '../cli/lib.mjs';
import {HAND, cardLine, cardText, deal, dealText, joinPlan, joinProblems, readLog, thingsIn} from './cards.mjs';

const {cards, gaps} = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'cards', 'cards.json'), 'utf8'));

test('cards: every card can be used, and says why and how', () => {
  assert.equal(new Set([...cards, ...gaps].map((c) => c.id)).size, cards.length + gaps.length);
  for (const c of cards) {
    assert.ok(HAND.flat().includes(c.kind), `${c.id}: ${c.kind}`);
    for (const k of ['name', 'stays', 'changes', 'why']) assert.ok(c[k]?.length > 3, `${c.id} has no ${k}`);
    assert.ok(Object.keys(c.make).length, `${c.id} does not say how it is made`);
    assert.ok(!/undefined|\[object|\.\./.test(cardText(c)), cardText(c));
  }
  for (const g of gaps) assert.ok(g.name && g.seen && g.make);
});

test('things: read from the brief, blanks left out', () => {
  assert.deepEqual(thingsIn('## What the film shows\n\nText.\n\n1. a night with no alarm\r\n2.\n3. a bell\n\n## The chain\n\n1. not this'), ['a night with no alarm', 'a bell']);
  assert.deepEqual(thingsIn(fs.readFileSync(path.join(ROOT, 'templates', 'film', 'brief.md'), 'utf8')), []);
});

test('deal: three kinds to each thing, no card twice, the same deal every time, another one on the next round', () => {
  const things = Array.from({length: 10}, (_, i) => `thing ${i}`);
  const a = deal({cards, gaps, things, film: 'northwind'});
  const all = a.hands.flatMap((h) => h.cards.map((c) => c.id));
  assert.equal(all.length, 30);
  assert.equal(new Set(all).size, 30);
  for (const h of a.hands) HAND.forEach((kinds, i) => assert.ok(kinds.includes(h.cards[i].kind)));
  assert.equal(a.gaps.length, 2);
  assert.deepEqual(deal({cards, gaps, things, film: 'northwind'}), a);
  assert.notDeepEqual(deal({cards, gaps, things, film: 'northwind', round: 2}), a);
  assert.notDeepEqual(deal({cards, gaps, things, film: 'southwind'}), a);
});

test('deal: a used or turned-down card stays out; when a kind runs out the oldest used one comes back, marked', () => {
  const small = [1, 2, 3].map((id) => ({id, kind: 'join', name: `n${id}`}));
  const log = readLog(['# a comment', cardLine({date: '2026-01-01', film: 'a', verdict: 'used', id: 1}), cardLine({date: '2026-01-02', film: 'b', verdict: 'no', id: 2, note: 'too | loud'})].join('\n'));
  assert.equal(log[1].note, 'too loud');
  const got = deal({cards: small, things: ['x', 'y', 'z'], log, film: 'c'}).hands.map((h) => h.cards[0]);
  assert.deepEqual([got[0].id, got[1].id, got[1].again, got[2]], [3, 1, true, undefined]);
  assert.ok(deal({cards: small, things: ['x', 'y'], log, film: 'a'}).hands.every((h) => !h.cards[0].again), 'a film may be dealt its own cards again');
  assert.match(dealText({film: 'c', round: 2, hands: [{thing: 'x', cards: [small[0]]}], gaps: [], no: [log[1]]}), /^# c: deal 2[\s\S]*Turned down before[\s\S]*- 2: too loud/);
});

test('join plan: old briefs are left alone, blanks and strangers are named', () => {
  const head = '## The joins\n\n| Into | Stays | Its job, before and after | Why only this product | Card |\n| --- | --- | --- | --- | --- |\n';
  const shots = ['ask', 'work', 'end'];
  const say = (rows, log) => joinProblems({plan: joinPlan(`${head}${rows}\n\n## Next\n`), shots, log, film: 'c'});
  assert.equal(joinPlan('## The chain\n'), null);
  assert.deepEqual(joinProblems({plan: null, shots}), []);
  assert.match(say('| | | | | |')[0], /is empty/);
  assert.deepEqual(say('| `work` | the bell | alarm, then doorbell | it rings for people | 12 |\n| end | the bell | doorbell, then mark | it is the mark | |'), []);
  assert.match(say('| work | the bell | | | |').join(), /no line for the cut into end.*not finished for work/s);
  assert.match(say('| work | a | b | c | 12 |\n| end | a | b | c | 12, 14 |\n| gone | a | b | c | |', [{film: 'a', verdict: 'used', id: '14'}]).join(), /names gone.*Card 12 makes more than one.*Card 14 already made a join in a/s);
});
