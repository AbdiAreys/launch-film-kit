// The ledger rules on small made-up ledgers. Every function must leave its argument alone.
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EXAMPLE,
  addFindings,
  applyRecheck,
  claimFixed,
  emptyLedger,
  heldUp,
  refuse,
  stateLine,
  toRecheck,
  verdict,
} from './ledger.mjs';

const finding = (t, kind, area, severity = 'must', what = 'A long enough finding text', fix = '') => ({
  t,
  kind,
  area,
  severity,
  what,
  fix,
});

const SHA = 'abc123';
const measuredOk = {check: true, audit: true, bar: true, smooth: true};
const round = (n, extra = {}) => ({
  n,
  sha: SHA,
  trusted: {picture: true, sound: true},
  ears: 'listened',
  against: EXAMPLE,
  better: 'this',
  best: true,
  great: ['idea', 'flow'],
  ...extra,
});

test('emptyLedger starts empty with version 1 and returns a fresh object', () => {
  const a = emptyLedger();
  assert.deepEqual(a, {version: 1, rounds: [], findings: [], owner: []});
  const b = emptyLedger();
  assert.notEqual(a, b);
  b.findings.push({});
  assert.deepEqual(a.findings, []);
});

test('addFindings adds new findings with whole-number ids and leaves the input alone', () => {
  const base = emptyLedger();
  const l1 = addFindings(base, 1, [
    finding(12.3, 'covered', 'picture', 'must', 'The logo is covered by a caption.', 'Move it'),
    finding(3, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
  ]);
  assert.deepEqual(base, emptyLedger());
  assert.equal(l1.findings.length, 2);
  assert.deepEqual(l1.findings[0], {
    id: 1,
    round: 1,
    t: 12.3,
    kind: 'covered',
    area: 'picture',
    severity: 'must',
    what: 'The logo is covered by a caption.',
    fix: 'Move it',
    status: 'open',
    note: '',
    seen: [1],
  });
  assert.equal(l1.findings[1].id, 2);
  assert.equal(l1.findings[1].status, 'open');
  const l2 = addFindings(l1, 2, [finding(5, 'unclear', 'story', 'should', 'The story is hard to follow here.')]);
  assert.equal(l2.findings[2].id, 3);
  assert.equal(l1.findings.length, 2);
  assert.notEqual(l2, l1);
});

test('addFindings matches by area, kind and time within 0.8 s', () => {
  const l1 = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.', 'Move it'),
  ]);
  const near = addFindings(l1, 2, [
    finding(10.8, 'covered', 'picture', 'must', 'A different wording of the same fault.'),
  ]);
  assert.equal(near.findings.length, 1);
  assert.equal(near.findings[0].status, 'open');
  assert.equal(near.findings[0].what, 'The logo is covered by a caption.');
  assert.equal(near.findings[0].fix, 'Move it');
  assert.deepEqual(near.findings[0].seen, [1, 2]);
  const far = addFindings(l1, 2, [
    finding(10.81, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
  ]);
  assert.equal(far.findings.length, 2);
  const otherKind = addFindings(l1, 2, [
    finding(10, 'frozen', 'picture', 'must', 'The picture is frozen for too long.'),
  ]);
  assert.equal(otherKind.findings.length, 2);
  const otherArea = addFindings(l1, 2, [
    finding(10, 'covered', 'motion', 'must', 'The logo is covered by a caption.'),
  ]);
  assert.equal(otherArea.findings.length, 2);
});

test('addFindings reopens claimed findings as still there and keeps the old text', () => {
  const l1 = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
  ]);
  const claimed = claimFixed(l1, [1], 'Moved the caption', {at: 10.5});
  const again = addFindings(claimed, 2, [
    finding(10.5, 'covered', 'picture', 'must', 'A new description of the fault.'),
  ]);
  assert.equal(again.findings[0].status, 'open');
  assert.equal(again.findings[0].note, 'still there in round 2');
  assert.equal(again.findings[0].what, 'The logo is covered by a caption.');
  assert.deepEqual(again.findings[0].seen, [1, 2]);
  assert.equal(claimed.findings[0].status, 'claimed');
});

test('addFindings reopens closed findings as came back', () => {
  const l1 = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
  ]);
  const closed = applyRecheck(l1, 2, {'1': 'no'});
  assert.equal(closed.findings[0].status, 'closed');
  const back = addFindings(closed, 3, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
  ]);
  assert.equal(back.findings[0].status, 'open');
  assert.equal(back.findings[0].note, 'came back in round 3');
  assert.deepEqual(back.findings[0].seen, [1, 3]);
});

test('addFindings turns a refused finding into owner and keeps the reason', () => {
  const l1 = addFindings(emptyLedger(), 1, [
    finding(10, 'ugly', 'picture', 'must', 'The end card looks ugly and cheap.'),
  ]);
  const refused = refuse(l1, [1], 'The owner chose this end card.');
  const second = addFindings(refused, 2, [
    finding(10.2, 'ugly', 'picture', 'must', 'The end card looks ugly and cheap.'),
  ]);
  assert.equal(second.findings[0].status, 'owner');
  assert.equal(second.findings[0].note, 'The owner chose this end card.; a second reviewer saw it too, in round 2');
  assert.deepEqual(second.findings[0].seen, [1, 2]);
  const third = addFindings(second, 3, [
    finding(10.4, 'ugly', 'picture', 'must', 'The end card looks ugly and cheap.'),
  ]);
  assert.equal(third.findings[0].status, 'owner');
  assert.deepEqual(third.findings[0].seen, [1, 2, 3]);
  assert.equal(third.findings[0].note, second.findings[0].note);
  assert.equal(refused.findings[0].status, 'refused');
});

test('claimFixed marks open findings claimed, sets the note and moves t with at', () => {
  const l = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
    finding(20, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
  ]);
  const snapshot = structuredClone(l);
  const moved = claimFixed(l, [1, 2], 'Fixed both', {at: 12.5});
  assert.deepEqual(l, snapshot);
  assert.equal(moved.findings[0].status, 'claimed');
  assert.equal(moved.findings[0].note, 'Fixed both');
  assert.equal(moved.findings[0].t, 12.5);
  assert.equal(moved.findings[1].status, 'claimed');
  const kept = claimFixed(l, [1], 'No move');
  assert.equal(kept.findings[0].t, 10);
  assert.equal(kept.findings[0].note, 'No move');
  assert.throws(() => claimFixed(l, [99], 'x'), /99/);
  assert.throws(() => claimFixed(moved, [1], 'again'), /open/i);
});

test('refuse sets a reason and throws on short reasons, unknown ids and broken must findings', () => {
  const l = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
    finding(15, 'untrue', 'story', 'must', 'The claim in the title is not true.'),
    finding(20, 'ugly', 'picture', 'must', 'The end card looks ugly and cheap.'),
    finding(25, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
  ]);
  const snapshot = structuredClone(l);
  assert.throws(() => refuse(l, [4], 'too short'), /12/);
  assert.throws(() => refuse(l, [99], 'A long enough reason here.'), /99/);
  assert.throws(() => refuse(l, [1], 'A long enough reason here.'), /cannot be argued away/i);
  assert.throws(() => refuse(l, [2], 'A long enough reason here.'), /cannot be argued away/i);
  const r = refuse(l, [3, 4], 'The owner chose this on purpose.');
  assert.deepEqual(l, snapshot);
  assert.equal(r.findings[2].status, 'refused');
  assert.equal(r.findings[2].note, 'The owner chose this on purpose.');
  assert.equal(r.findings[3].status, 'refused');
  const hard = [
    ['covered', 'picture'],
    ['frozen', 'picture'],
    ['flash', 'picture'],
    ['cut-off', 'picture'],
    ['unreadable', 'picture'],
    ['misspelt', 'picture'],
    ['untrue', 'story'],
    ['sound-missing', 'sound'],
  ];
  for (const [kind, area] of hard) {
    const one = addFindings(emptyLedger(), 1, [finding(5, kind, area, 'must', 'A long enough finding text.')]);
    assert.throws(() => refuse(one, [1], 'A long enough reason here.'), /cannot be argued away/i, kind);
  }
  const notMust = addFindings(emptyLedger(), 1, [
    finding(5, 'covered', 'picture', 'should', 'A long enough finding text.'),
  ]);
  assert.equal(refuse(notMust, [1], 'A long enough reason here.').findings[0].status, 'refused');
});

test('toRecheck returns open and claimed findings as copies', () => {
  let l = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
    finding(20, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
    finding(30, 'ugly', 'picture', 'should', 'The end card looks ugly and cheap.'),
  ]);
  l = claimFixed(l, [2], 'Tightened the middle');
  l = refuse(l, [3], 'The owner chose this on purpose.');
  const list = toRecheck(l);
  assert.deepEqual(list.map((f) => f.id), [1, 2]);
  list[0].status = 'closed';
  assert.equal(l.findings[0].status, 'open');
});

test('applyRecheck settles open and claimed findings and leaves the rest alone', () => {
  let l = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
    finding(20, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
    finding(30, 'ugly', 'picture', 'should', 'The end card looks ugly and cheap.'),
    finding(40, 'jump', 'picture', 'should', 'The cut jumps without a reason here.'),
  ]);
  l = claimFixed(l, [2], 'Tightened the middle');
  l = refuse(l, [3], 'The owner chose this on purpose.');
  l.findings[3].status = 'owner';
  const snapshot = structuredClone(l);
  const r = applyRecheck(l, 2, {'1': 'yes', '2': 'no', '3': 'yes', '4': 'yes'});
  assert.deepEqual(l, snapshot);
  assert.equal(r.findings[0].status, 'open');
  assert.equal(r.findings[0].note, 'still there in round 2');
  assert.equal(r.findings[1].status, 'closed');
  assert.equal(r.findings[1].note, 'gone in round 2');
  assert.equal(r.findings[2].status, 'refused');
  assert.equal(r.findings[2].note, 'The owner chose this on purpose.');
  assert.equal(r.findings[3].status, 'owner');
});

test('applyRecheck leaves unsure and missing answers as they were', () => {
  const l = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
    finding(20, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
  ]);
  const claimed = claimFixed(l, [1], 'Moved it');
  const stayed = applyRecheck(claimed, 2, {'1': 'unsure'});
  assert.equal(stayed.findings[0].status, 'claimed');
  assert.equal(stayed.findings[0].note, 'Moved it');
  const missing = applyRecheck(l, 2, {});
  assert.equal(missing.findings[0].status, 'open');
  assert.equal(missing.findings[1].status, 'open');
});

test('verdict none when there is no round yet', () => {
  const v = verdict(emptyLedger(), {sha: SHA, measured: measuredOk});
  assert.equal(v.state, 'none');
  assert.deepEqual(v.reasons, ['Nobody has reviewed this film yet.']);
  assert.deepEqual(v.next, []);
});

test('verdict stale when the film changed after the last review', () => {
  const l = addFindings({...emptyLedger(), rounds: [round(1)]}, 1, [
    finding(10, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
  ]);
  const snapshot = structuredClone(l);
  const v = verdict(l, {sha: 'a-different-sha', measured: measuredOk});
  assert.deepEqual(l, snapshot);
  assert.equal(v.state, 'stale');
  assert.deepEqual(v.reasons, ['The film changed after the last review.']);
  assert.equal(v.next.length, 1);
});

test('verdict untrusted when the last reviewer missed the planted picture faults', () => {
  const l = {
    ...emptyLedger(),
    rounds: [round(1, {trusted: {picture: false, sound: true}})],
  };
  const v = verdict(l, {sha: SHA, measured: measuredOk});
  assert.equal(v.state, 'untrusted');
  assert.deepEqual(v.reasons, [
    'The reviewers did not look at everything, or missed the faults planted to test them. Nothing they said counts.',
  ]);
});

test('verdict stuck after three cuts in a row that are no better than the best one', () => {
  const losing = (n) => round(n, {better: 'other', best: false});
  const at = (...rounds) => verdict({...emptyLedger(), rounds}, {sha: SHA, measured: measuredOk}).state;
  assert.equal(at(round(1), losing(2), losing(3), losing(4)), 'stuck');
  assert.notEqual(at(round(1), losing(2), losing(3)), 'stuck');
  assert.notEqual(at(round(1), losing(2), round(3), losing(4)), 'stuck');
  assert.notEqual(at(losing(1), losing(2), round(3, {better: undefined, best: false})), 'stuck');
});

test('verdict owner when owner findings remain and no must is open or claimed', () => {
  let l = addFindings(emptyLedger(), 1, [
    finding(10, 'ugly', 'picture', 'must', 'The end card looks ugly and cheap.'),
    finding(20, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
  ]);
  l = refuse(l, [1, 2], 'The owner chose this on purpose.');
  l = addFindings(l, 2, [
    finding(10, 'ugly', 'picture', 'must', 'The end card looks ugly and cheap.'),
    finding(20, 'dull', 'motion', 'should', 'The middle section is rather dull.'),
  ]);
  l = {...l, rounds: [round(2)]};
  const v = verdict(l, {sha: SHA, measured: measuredOk});
  assert.equal(v.state, 'owner');
  assert.equal(v.reasons.length, 1);
  assert.match(v.reasons[0], /\b2\b/);
  assert.match(v.reasons[0], /owner/i);
  assert.deepEqual(v.next, []);
});

test('verdict again for an open or claimed must finding', () => {
  let l = addFindings(emptyLedger(), 1, [
    finding(10, 'covered', 'picture', 'must', 'The logo is covered by a caption.'),
    finding(12, 'flow', 'standard', 'must', 'Scenes with cuts between them.'),
  ]);
  l = {...l, rounds: [round(1)]};
  let v = verdict(l, {sha: SHA, measured: measuredOk});
  assert.equal(v.state, 'again');
  assert.deepEqual(v.reasons, ['1 fault that a stranger would notice.', 'Not yet: flow.']);
  assert.equal(v.next.length, 2);
  v = verdict({...claimFixed(l, [1], 'Moved the caption'), rounds: [round(2)]}, {sha: SHA, measured: measuredOk});
  assert.equal(v.state, 'again');
  assert.equal(v.reasons.length, 2);
});

test('verdict again when too little is great, a measure fails, or an earlier cut is better', () => {
  const at = (rounds, measured = measuredOk) => verdict({...emptyLedger(), rounds}, {sha: SHA, measured});
  assert.equal(at([round(1, {great: ['idea']})]).state, 'again');
  assert.match(at([round(1, {great: ['idea']})]).reasons[0], /Only idea is great/);
  assert.match(at([round(1, {great: []})]).reasons[0], /Nothing is great/);
  const v = at([round(1)], {check: true, audit: false, bar: false});
  assert.deepEqual(v.reasons, ['npm run audit, npm run bar does not pass.']);
  assert.match(at([round(1), round(2, {against: 'the best cut so far (round 1)', better: 'other', best: false})]).reasons[0], /still an earlier one/);
  assert.match(at([round(1, {better: 'other'})]).reasons[0], /has not held its own beside the kit's example/);
});

test('a cut has to hold its own beside the example, and beating a weak cut of your own is not enough', () => {
  const beside = (n, better, extra) => round(n, {better, ...extra});
  const mine = (n, better, extra) => round(n, {against: 'the best cut so far (round 1)', better, ...extra});
  assert.equal(heldUp([]), false);
  assert.equal(heldUp([beside(1, 'other')]), false);
  for (const better of ['this', 'same', 'split']) assert.equal(heldUp([beside(1, better)]), true, better);
  assert.equal(heldUp([beside(1, 'other'), mine(2, 'this')]), false);
  assert.equal(heldUp([beside(1, 'other'), beside(2, 'split'), mine(3, 'this')]), true);
  assert.equal(heldUp([beside(1, 'this'), mine(2, 'other', {best: false})]), false);
  assert.equal(heldUp([beside(1, 'this'), mine(2, 'other', {best: false}), mine(3, 'same', {best: false})]), true);
});

test('an early look says so, and one in which nobody saw anything great starts again', () => {
  const at = (extra) => verdict({...emptyLedger(), rounds: [round(1, {early: true, ...extra})]}, {sha: SHA, measured: {}});
  assert.equal(at({great: [], greatForOne: ['look']}).state, 'early');
  assert.equal(at({great: [], greatForOne: ['look']}).reasons.length, 2);
  assert.equal(at({great: []}).state, 'restart');
  assert.match(at({great: []}).reasons[0], /throw the idea out/);
});

test('verdict ready with all the extra sentences that apply', () => {
  const ready = 'Great: idea, flow. Show it. Only the owner can say that it is good.';
  const at = (extra, measured = measuredOk) => verdict({...emptyLedger(), rounds: [round(1, extra)]}, {sha: SHA, measured});
  assert.equal(at({}).state, 'ready');
  assert.deepEqual(at({}).reasons, [ready]);
  assert.match(at({ears: 'read'}).reasons[1], /read from pictures, not heard/);
  const deaf = at({trusted: {picture: true, sound: false}}, {check: true, audit: null});
  assert.equal(deaf.state, 'ready');
  assert.match(deaf.reasons[1], /Nobody can vouch for the sound/);
  assert.equal(deaf.reasons[2], 'npm run audit was not run.');
  let smaller = addFindings({...emptyLedger(), rounds: [round(1)]}, 1, [
    finding(10, 'jump', 'picture', 'should', 'The middle card skips a little.'),
    finding(20, 'cut-off', 'picture', 'should', 'The end card loses an edge.'),
  ]);
  smaller = claimFixed(smaller, [2], 'Changed the end card');
  const v = verdict(smaller, {sha: SHA, measured: measuredOk});
  assert.equal(v.state, 'ready');
  assert.deepEqual(v.reasons, [ready, '2 smaller findings are still open.']);
  assert.equal(v.next.length, 2);
});

test('a line of the standard is one finding wherever in the film it is', () => {
  let l = addFindings(emptyLedger(), 1, [finding(3, 'pace', 'standard')]);
  l = addFindings(claimFixed(l, [1], 'Cut two seconds'), 2, [finding(31, 'pace', 'standard')]);
  assert.equal(l.findings.length, 1);
  assert.equal(l.findings[0].status, 'open');
  assert.deepEqual(l.findings[0].seen, [1, 2]);
});

test('verdict next sorts by severity, sightings then time, and copies findings', () => {
  const mk = (id, severity, t, seen, status = 'open') => ({
    id,
    round: 1,
    t,
    kind: 'dull',
    area: 'motion',
    severity,
    what: 'A long enough finding text.',
    fix: '',
    status,
    note: '',
    seen,
  });
  const ledger = {
    version: 1,
    owner: [],
    rounds: [round(1)],
    findings: [
      mk(1, 'should', 1, [1, 2, 3]),
      mk(2, 'must', 20, [1]),
      mk3(),
      mk(5, 'should', 5, [1, 2, 3, 4]),
      mk(6, 'must', 1, [1, 2, 3], 'closed'),
      mk(7, 'should', 9, [1], 'claimed'),
      mk(8, 'should', 8, [1]),
      mk(10, 'should', 3, [1]),
      mk(11, 'should', 2, [1]),
    ],
  };
  function mk3() {
    return mk(3, 'must', 10, [1, 2]);
  }
  ledger.findings.push(mk(4, 'must', 10, [1]));
  const snapshot = structuredClone(ledger);
  const v = verdict(ledger, {sha: SHA, measured: measuredOk});
  assert.deepEqual(ledger, snapshot);
  assert.deepEqual(v.next.map((f) => f.id), [3, 4, 2, 5, 1, 11, 10, 8, 7]);
  v.next[0].status = 'closed';
  assert.equal(ledger.findings[2].status, 'open');
});

test('stateLine labels every verdict state', () => {
  assert.equal(stateLine('none'), 'NOT REVIEWED');
  assert.equal(stateLine('stale'), 'REVIEW IS OLD');
  assert.equal(stateLine('untrusted'), 'REVIEW DOES NOT COUNT');
  assert.equal(stateLine('restart'), 'START AGAIN');
  assert.equal(stateLine('stuck'), 'STUCK');
  assert.equal(stateLine('owner'), 'ASK THE OWNER');
  assert.equal(stateLine('again'), 'GO AGAIN');
  assert.equal(stateLine('ready'), 'READY TO SHOW');
});
