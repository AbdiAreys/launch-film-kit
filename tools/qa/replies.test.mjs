// Rules for reading a reviewer model's reply, on made-up prose and JSON.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {areaOf, codesIn, combineGrades, jsonIn, KINDS, lineFindings, LINES, MOST_GREAT, readChecks, readFindings, readGrades, SEVERITIES, shownIn, toldIn} from './replies.mjs';

test('kinds, severities and areas', () => {
  assert.deepEqual(Object.keys(KINDS), ['picture', 'sound', 'standard']);
  assert.deepEqual(SEVERITIES, ['must', 'should']);
  assert.equal(areaOf('flash'), 'picture');
  assert.equal(areaOf('cut-off'), 'picture');
  assert.equal(areaOf('untrue'), 'picture');
  assert.equal(areaOf('shaking'), 'picture');
  assert.equal(areaOf('pasted'), 'picture');
  assert.equal(areaOf('surprise'), 'standard');
  assert.equal(areaOf('sound-late'), 'sound');
  assert.equal(areaOf('wobble'), null);
  assert.equal(areaOf(undefined), null);
});

test('jsonIn reads JSON in prose and in a fenced block', () => {
  assert.deepEqual(jsonIn('Here it is: {"a": 1} done'), {a: 1});
  assert.deepEqual(jsonIn('```json\n{"ok": true}\n```'), {ok: true});
  assert.deepEqual(jsonIn('prose\n```json\n{"x": [1, 2]}\n```\nmore prose'), {x: [1, 2]});
  assert.deepEqual(jsonIn('[1, 2, 3]'), [1, 2, 3]);
  assert.equal(jsonIn('no json here'), null);
  assert.equal(jsonIn(''), null);
});

test('jsonIn scans strings and escapes so braces inside them do not close it', () => {
  const obj = {what: 'a } brace and { brace', quote: 'say "}" now', path: 'c:\\temp\\'};
  assert.deepEqual(jsonIn(`look ${JSON.stringify(obj)} end`), obj);
});

test('jsonIn takes the last of two top-level objects', () => {
  assert.deepEqual(jsonIn('{"a": 1} then {"b": "two"}'), {b: 'two'});
  assert.deepEqual(jsonIn('first {"a": 1}\n```json\n{"second": [true]}\n```'), {second: [true]});
});

test('jsonIn returns null for a cut-off reply, but keeps an earlier complete object', () => {
  assert.equal(jsonIn('{"product": "x", "findings": [{"t": 1.2, "kind": "covered"'), null);
  assert.deepEqual(jsonIn('{"a": 1} and then {"b": '), {a: 1});
});

test('readFindings reads the expected shape and time formats', () => {
  const reply = [
    'Review:',
    '```json',
    JSON.stringify({
      findings: [
        {t: 12.1, kind: 'covered', severity: 'must', what: 'The logo is covered by the caption.', fix: 'Move the caption up.'},
        {t: '3.5s', kind: 'frozen', severity: 'should', what: 'The middle section feels long and dull.'},
        {t: '0:12.0', kind: 'sound-late', severity: 'must', what: 'The hit lands late after the cut.', fix: 'Nudge it back.'},
        {t: '4.25', kind: 'jump', severity: 'should', what: 'The cut jumps without showing the cause.'},
      ],
    }),
    '```',
  ].join('\n');
  const r = readFindings(reply, {duration: 20});
  assert.deepEqual(r.problems, []);
  assert.equal(r.findings.length, 4);
  assert.deepEqual(r.findings[0], {
    t: 12.1,
    kind: 'covered',
    area: 'picture',
    severity: 'must',
    what: 'The logo is covered by the caption.',
    fix: 'Move the caption up.',
  });
  assert.deepEqual(r.findings[1], {
    t: 3.5,
    kind: 'frozen',
    area: 'picture',
    severity: 'should',
    what: 'The middle section feels long and dull.',
    fix: '',
  });
  assert.equal(r.findings[2].area, 'sound');
  assert.equal(r.findings[2].t, 12);
  assert.equal(r.findings[3].t, 4.3);
});

test('readFindings drops bad findings with a line each in problems', () => {
  const text = JSON.stringify({
    findings: [
      {kind: 'covered', severity: 'must', what: 'This text is long enough'},
      {t: 99, kind: 'covered', severity: 'must', what: 'This text is long enough'},
      {t: -0.1, kind: 'covered', severity: 'must', what: 'This text is long enough'},
      {t: 5, kind: 'wobble', severity: 'must', what: 'This text is long enough'},
      {t: 5, kind: 'covered', severity: 'must', what: 'too short'},
      {t: 5, kind: 'covered', severity: 'whatever', what: 'This one is kept with default severity', fix: 7},
    ],
  });
  const r = readFindings(text, {duration: 10});
  assert.equal(r.findings.length, 1);
  assert.deepEqual(r.findings[0], {
    t: 5,
    kind: 'covered',
    area: 'picture',
    severity: 'should',
    what: 'This one is kept with default severity',
    fix: '',
  });
  assert.equal(r.problems.length, 5);
  assert.ok(r.problems.some((p) => /t/.test(p)));
  assert.ok(r.problems.some((p) => /kind/.test(p)));
  assert.ok(r.problems.some((p) => /what/.test(p)));
});

test('readFindings keeps the near edge but not past it, and at most the first 25', () => {
  const edge = readFindings(
    JSON.stringify({findings: [{t: 10.5, kind: 'jump', severity: 'must', what: 'Exactly at the far edge is kept.'}]}),
    {duration: 10},
  );
  assert.equal(edge.findings.length, 1);
  const past = readFindings(
    JSON.stringify({findings: [{t: 10.51, kind: 'jump', severity: 'must', what: 'Just past the edge is dropped.'}]}),
    {duration: 10},
  );
  assert.equal(past.findings.length, 0);
  const many = Array.from({length: 30}, (_, i) => ({
    t: i * 0.1,
    kind: 'covered',
    severity: 'must',
    what: `Long enough finding number ${i}`,
  }));
  const r = readFindings(JSON.stringify({findings: many}), {duration: 30});
  assert.equal(r.findings.length, 25);
  assert.equal(r.findings[24].what, 'Long enough finding number 24');
});

test('readFindings with no JSON says so', () => {
  assert.deepEqual(readFindings('The model said nothing useful.', {duration: 10}), {
    findings: [],
    problems: ['the reply has no JSON'],
  });
});

test('readChecks answers every id and turns missing or odd answers into unsure', () => {
  const text = [
    '```json',
    JSON.stringify({
      answers: [
        {id: 'c1', seen: 'yes', note: 'logo visible'},
        {id: 'c2', seen: 'no'},
        {id: 'c3', seen: 'maybe', note: 'not sure'},
        {id: 'c4', seen: 'unsure', note: 'cannot tell'},
        {id: 'c9', seen: 'yes', note: 'unknown id ignored'},
      ],
    }),
    '```',
  ].join('\n');
  const r = readChecks(text, ['c1', 'c2', 'c3', 'c4', 'c5']);
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.answers.c1, {seen: 'yes', note: 'logo visible'});
  assert.deepEqual(r.answers.c2, {seen: 'no', note: ''});
  assert.deepEqual(r.answers.c3, {seen: 'unsure', note: 'not sure'});
  assert.deepEqual(r.answers.c4, {seen: 'unsure', note: 'cannot tell'});
  assert.deepEqual(r.answers.c5, {seen: 'unsure', note: ''});
  assert.equal('c9' in r.answers, false);
  const none = readChecks('no json', ['c1']);
  assert.deepEqual(none.answers, {c1: {seen: 'unsure', note: ''}});
  assert.deepEqual(none.problems, ['the reply has no JSON']);
});

test('the lines a film is graded on are the ones in docs/standard.md, in the same order', () => {
  const page = fs.readFileSync(new URL('../../docs/standard.md', import.meta.url), 'utf8');
  assert.deepEqual([...page.matchAll(/^\| \*\*`(\w+)`\*\* \|/gm)].map((m) => m[1]), LINES);
});

const film = (grade, extra = {}) => ({
  sells: 'A tool', lines: [{t: 1, line: 'Ship it.', done: 'the button is pressed'}], away: [], textures: [], clear_at: '0:03', leave_at: null, keep: {t: 4, what: 'the arm'}, bigger: {t: 9, what: 'the flood'},
  grades: Object.fromEntries(LINES.map((l) => [l, {grade, t: 1, why: 'seen', lift: 'more'}])), ...extra,
});

test('readGrades reads both films, and takes a fifth great as good', () => {
  const r = readGrades(JSON.stringify({better: 'B', why: 'x', codes: {A: ['abc'], B: ['XYZ']}, A: film('great'), B: film('Not yet')}));
  assert.deepEqual(r.problems, []);
  assert.equal(r.better, 'B');
  assert.deepEqual(r.codes, {A: ['ABC'], B: ['XYZ']});
  assert.equal(LINES.filter((l) => r.A.grades[l].grade === 'great').length, MOST_GREAT);
  assert.equal(r.A.grades.surprise.grade, 'good');
  assert.equal(r.B.grades.idea.grade, 'not yet');
  assert.equal(r.A.clearAt, 3);
  assert.equal(r.A.leaveAt, null);
  assert.deepEqual(r.A.keep, {t: 4, what: 'the arm'});
});

test('readGrades says what is missing', () => {
  const r = readGrades(JSON.stringify({better: 'both', A: {grades: {idea: 'good', look: {grade: 'superb'}}}}));
  assert.equal(r.better, 'same');
  assert.equal(r.A.grades.idea.grade, 'good');
  assert.equal(r.A.grades.look.grade, null);
  assert.equal(r.B, null);
  assert.ok(r.problems.includes('film B was not graded'));
  assert.ok(r.problems.includes('film A: no grade for look'));
  assert.deepEqual(readGrades('sorry').problems, ['the reply has no JSON']);
});

test('a film whose theme is a texture is not yet on look, and a texture as an accent is left alone', () => {
  const read = (textures) => readGrades(JSON.stringify({better: 'A', A: film('good', {textures}), B: film('good')}));
  assert.equal(read([{from: 3, to: 6, what: 'the ground: wood'}, {from: 20, to: 22, what: 'the ground: grass'}]).A.grades.look.grade, 'good');
  const woven = read([{from: '0:02', to: '0:12', what: 'the screen: cloth'}, {from: 0, to: 10, what: 'the words: cloth'}]).A;
  assert.equal(woven.grades.look.grade, 'not yet');
  assert.match(woven.grades.look.why, /^A texture is its theme for 12 seconds \(the words: cloth, the screen: cloth\)/);
  assert.equal(woven.grades.native.grade, 'good', 'and nothing else changes');
  assert.ok(read(undefined).problems.includes('film A: its textures were not listed'));
});

test('a film whose lines are only said, or that leaves its product, is not yet on product whatever its grade', () => {
  const lines = (done, said) => [...Array(done).fill({t: 1, line: 'Done.', done: 'it happens'}), ...Array(said).fill({t: 2, line: 'Said.', done: ''})];
  const read = (extra) => readGrades(JSON.stringify({better: 'A', A: film('good', extra), B: film('good')})).A;
  assert.equal(read({lines: lines(6, 4)}).grades.product.grade, 'good');
  const said = read({lines: lines(5, 4)});
  assert.equal(said.grades.product.grade, 'not yet');
  assert.match(said.grades.product.why, /^4 of its 9 lines are said and nothing does them/);
  assert.equal(said.grades.flow.grade, 'good', 'and nothing else changes');
  assert.equal(read({lines: lines(1, 1)}).grades.product.grade, 'good', 'two lines are too few to count');
  assert.equal(read({away: [{from: 10, to: 15, what: 'a sun'}]}).grades.product.grade, 'good');
  const away = read({away: [{from: 1, to: 2}, {from: '0:27', to: '0:40', what: 'a sun'}]});
  assert.match(away.grades.product.why, /^13 seconds without the product, from 27\.0 s \(a sun\)/);
  assert.equal(shownIn({lines: [{line: 'x', done: 'Nothing.'}, {line: 'y', done: 'no hand, the arm moves'}, {line: ''}, null]}).said.length, 1);
  assert.ok(readGrades(JSON.stringify({better: 'A', A: film('good', {lines: undefined}), B: film('good')})).problems.includes('film A: its lines were not listed'));
});

test('words that were read wrong are kept with what they were meant to say, and move no grade', () => {
  const read = (misread) => readGrades(JSON.stringify({better: 'A', A: film('good', {misread}), B: film('good')}));
  const one = read([{t: '0:10', reads: 'done in 6 minutes 46', means: '46 done in 6 minutes'}, {t: 3}, null]);
  assert.deepEqual(one.problems, []);
  assert.deepEqual(one.A.misread, [{t: 10, reads: 'done in 6 minutes 46', means: '46 done in 6 minutes'}]);
  assert.equal(one.A.grades.product.grade, 'good');
  assert.deepEqual(read(undefined).A.misread, []);
});

test('combineGrades keeps only what both saw', () => {
  const a = readGrades(JSON.stringify({better: 'A', A: film('good', {grades: {idea: 'great', flow: 'not yet', look: 'not yet', sound: 'not heard'}}), B: film('good')})).A;
  const b = readGrades(JSON.stringify({better: 'A', A: film('good', {grades: {idea: 'great', flow: 'not yet', look: 'great', sound: 'good'}}), B: film('good')})).A;
  const c = combineGrades([{film: a, better: 'this'}, {film: b, better: 'other'}]);
  assert.deepEqual(c.great, ['idea']);
  assert.deepEqual(c.notYet, ['flow']);
  assert.deepEqual(c.doubts, ['look']);
  assert.equal(c.better, 'split');
  assert.equal(combineGrades([{film: a, better: 'this'}, {film: b, better: 'same'}]).better, 'this');
  assert.deepEqual(combineGrades([{film: a, better: 'this'}]).great, []);
});

test('one reviewer is enough on the lines where nobody doubted the approved film', () => {
  const view = (grades) => ({film: readGrades(JSON.stringify({better: 'A', A: film('good', {grades}), B: film('good')})).A, better: 'this'});
  const g = combineGrades([view({look: 'not yet', motion: 'not yet', pace: 'not yet'}), view({pace: 'not yet'})]);
  assert.deepEqual(g.doubts, ['motion', 'look']);
  assert.deepEqual(lineFindings(g).map((f) => [f.kind, f.severity]), [['pace', 'should'], ['look', 'must']]);
});

test('codesIn and toldIn read what a reviewer says about its own work', () => {
  const text = JSON.stringify({told: 'Nothing.', log: [{sheet: 'x/f-001.jpg', code: 'abc', what: 'a card'}, {sheet: 'f-002.jpg'}, null]});
  assert.deepEqual(codesIn(text), {'f-001.jpg': 'ABC', 'f-002.jpg': ''});
  assert.equal(toldIn(text), '');
  assert.equal(toldIn('{"told": "none"}'), '');
  assert.equal(toldIn('{"told": "that the ending is new"}'), 'that the ending is new');
  assert.deepEqual(codesIn('nothing'), {});
});
