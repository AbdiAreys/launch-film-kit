// Text rules on made-up OCR samples: joining lines, height, reading time, contrast and the small print report.
import assert from 'node:assert/strict';
import test from 'node:test';
import {LOOK_MAX, joinText, isLargestAtSomeMoment, lookFindings, lookOf, similarity, textFindings, wordCount} from './text.mjs';

const box = (text, {x = 0.1, y = 0.4, w = 0.5, h = 0.05, contrast = 10} = {}) => ({text, conf: 0.95, x, y, w, h, contrast});
const at = (time, ...items) => ({time, items});
const app = (over = {}) => ({text: 'A short line here', from: 0, to: 2, height: 0.05, contrast: 10, words: 3, ...over});
const shot = [{from: 0, to: 10}];
const rules = (list) => list.map((x) => x.rule);

test('word count and similarity', () => {
  assert.equal(wordCount('Why did we drop the annual plan?'), 7);
  assert.equal(similarity('Decisions that stay put.', 'Decisions that stay put'), 1);
  assert.ok(similarity('Decisions that stay put.', 'Decisions that stay pu') >= 0.8);
  assert.ok(similarity('cat', 'dog') < 0.8);
});

test('joinText joins the same line over consecutive samples with OCR differences and small drift', () => {
  const t = 1 / 6;
  const frames = [
    at(0, box('Decisions that stay put.')),
    at(t, box('Decisions that stay put', {x: 0.105, y: 0.405})),
    at(2 * t, box('Decisions that stay put.', {x: 0.098, y: 0.402, contrast: 11})),
  ];
  const apps = joinText(frames, {duration: 1});
  assert.equal(apps.length, 1);
  assert.equal(apps[0].text, 'Decisions that stay put.');
  assert.equal(apps[0].from, 0);
  assert.equal(apps[0].to, 0.5);
  assert.equal(apps[0].words, 4);
  assert.equal(apps[0].height, 0.05);
  assert.equal(apps[0].contrast, 10);
});

test('joinText does not join a different line or a line that jumps across the screen', () => {
  const t = 1 / 6;
  const other = joinText([at(0, box('First line')), at(t, box('A totally different line'))], {duration: 1});
  assert.equal(other.length, 2);
  const jumped = joinText([at(0, box('Same words', {y: 0.02})), at(t, box('Same words', {y: 0.92}))], {duration: 1});
  assert.equal(jumped.length, 2);
});

test('joinText keeps typed growth as one appearance timed from when it is complete', () => {
  const t = 1 / 6;
  const frames = [
    at(0, box('Why', {h: 0.12})),
    at(t, box('Why did', {h: 0.14})),
    at(2 * t, box('Why did we drop', {h: 0.16})),
    at(3 * t, box('Why did we drop the annual plan?', {h: 0.08, contrast: 10})),
    at(4 * t, box('Why did we drop the annual plan?', {h: 0.08, contrast: 10})),
  ];
  const apps = joinText(frames, {duration: 1});
  assert.equal(apps.length, 1);
  assert.equal(apps[0].text, 'Why did we drop the annual plan?');
  assert.equal(apps[0].from, 0.5);
  assert.ok(Math.abs(apps[0].to - 5 / 6) < 1e-4);
  assert.equal(apps[0].words, 7);
  assert.equal(apps[0].height, 0.08);
});

test('joinText drops a word flying into its sentence but keeps the sentence', () => {
  const t = 1 / 6;
  const frames = [
    at(0, box('You', {x: 0.1, y: 0.44})),
    at(t, box('You decided', {x: 0.1, y: 0.44}), box('decided', {x: 0.4, y: 0.05})),
    at(2 * t, box('You decided this', {x: 0.1, y: 0.44}), box('this', {x: 0.6, y: 0.12})),
    at(3 * t, box('You decided this already.', {x: 0.1, y: 0.44}), box('already.', {x: 0.75, y: 0.2})),
    at(4 * t, box('You decided this already.', {x: 0.1, y: 0.44})),
  ];
  const apps = joinText(frames, {duration: 1});
  assert.equal(apps.length, 1);
  assert.equal(apps[0].text, 'You decided this already.');
});

test('height error: largest text in a shot under 1.6% fails, at 1.6% passes', () => {
  const bad = textFindings([app({text: 'Yes', words: 1, height: 0.015})], {shots: shot});
  assert.deepEqual(rules(bad), ['text-height-error']);
  assert.equal(bad[0].level, 'error');
  assert.equal(bad[0].time, 0);
  assert.deepEqual(textFindings([app({text: 'Yes', words: 1, height: 0.016})], {shots: shot}), []);
});

test('height error is checked per shot against its largest text only', () => {
  const shots = [{from: 0, to: 5}, {from: 5, to: 10}];
  const small = app({text: 'tiny', words: 1, height: 0.015, from: 0, to: 1, contrast: 10});
  const big = app({text: 'A real headline', words: 2, height: 0.06, from: 5, to: 9, contrast: 10});
  const f = textFindings([small, big], {shots});
  assert.equal(f.filter((x) => x.rule === 'text-height-error').length, 1);
  assert.equal(f.find((x) => x.rule === 'text-height-error').time, 0);
  const covered = textFindings([app({text: 'tiny', words: 1, height: 0.015, from: 0, to: 1}), big], {shots});
  assert.equal(covered.filter((x) => x.rule === 'text-height-error').length, 1);
});

test('height warning: 3 or more words under 2.2% with nothing larger; 2 words or 2.2% pass', () => {
  const f = textFindings([app({height: 0.02, words: 3, to: 2})], {shots: shot});
  assert.deepEqual(rules(f), ['text-height-warn']);
  assert.equal(f[0].level, 'warn');
  assert.deepEqual(textFindings([app({height: 0.02, words: 2})], {shots: shot}), []);
  assert.deepEqual(textFindings([app({height: 0.022, words: 4})], {shots: shot}), []);
  const largest = textFindings([app({height: 0.02, words: 4, to: 2})], {shots: shot});
  assert.deepEqual(rules(largest), ['text-height-warn']);
});

test('small print beside larger text is counted in one report line, not warned', () => {
  const big = app({text: 'Big headline', words: 2, height: 0.08, from: 0, to: 4, contrast: 10});
  const a = app({text: 'three small words', words: 3, height: 0.018, from: 1, to: 3, contrast: 10});
  const b = app({text: 'four more tiny words', words: 4, height: 0.015, from: 1, to: 3, contrast: 10});
  const f = textFindings([big, a, b], {shots: shot});
  assert.equal(f.filter((x) => x.level === 'warn').length, 0);
  const info = f.filter((x) => x.rule === 'text-small-print');
  assert.equal(info.length, 1);
  assert.equal(info[0].level, 'info');
  assert.match(info[0].msg, /2 appearances/);
  assert.equal(isLargestAtSomeMoment(a, [big, a]), false);
  assert.equal(isLargestAtSomeMoment({...a, height: 0.09}, [big, {...a, height: 0.09}]), true);
});

test('time: 3 words need 70% of 0.3 s plus 0.25 s a word; short warns, long passes', () => {
  const short = textFindings([app({text: 'Three short words', words: 3, from: 1, to: 1.5, height: 0.05, contrast: 10})], {shots: shot});
  assert.deepEqual(rules(short), ['text-time']);
  assert.equal(short[0].time, 1);
  assert.equal(short[0].level, 'warn');
  const long = textFindings([app({text: 'Three short words', words: 3, from: 1, to: 1.75, height: 0.05, contrast: 10})], {shots: shot});
  assert.equal(long.filter((x) => x.rule === 'text-time').length, 0);
});

test('time: one word held 0.25 s is enough, shorter warns; a shadowed line is ignored', () => {
  const ok = textFindings([app({text: 'Day', words: 1, from: 1, to: 1.25, height: 0.05, contrast: 10})], {shots: shot});
  assert.deepEqual(ok, []);
  const short = textFindings([app({text: 'Day', words: 1, from: 1, to: 1.2, height: 0.05, contrast: 10})], {shots: shot});
  assert.deepEqual(rules(short), ['text-time']);
  const two = textFindings([app({text: 'Two words', words: 2, from: 1, to: 1.55, height: 0.05, contrast: 10})], {shots: shot});
  assert.deepEqual(rules(two), ['text-time']);
  const big = app({text: 'A much larger line', words: 2, height: 0.09, from: 0, to: 4, contrast: 10});
  const small = app({text: 'four small words', words: 4, height: 0.02, from: 1, to: 1.2, contrast: 10});
  const f = textFindings([big, small], {shots: shot});
  assert.equal(f.filter((x) => x.rule === 'text-time').length, 0);
});

test('contrast: 3:1 over 4% height, 4.5:1 otherwise; boundaries pass', () => {
  const largeBad = textFindings([app({height: 0.05, contrast: 2.9, words: 1, from: 1, to: 3})], {shots: shot});
  assert.deepEqual(rules(largeBad), ['text-contrast']);
  assert.deepEqual(textFindings([app({height: 0.05, contrast: 3, words: 1, from: 1, to: 3})], {shots: shot}), []);
  const normalBad = textFindings([app({height: 0.03, contrast: 4.4, words: 1, from: 1, to: 3})], {shots: shot});
  assert.deepEqual(rules(normalBad), ['text-contrast']);
  assert.deepEqual(textFindings([app({height: 0.03, contrast: 4.5, words: 1, from: 1, to: 3})], {shots: shot}), []);
  // "over 4%" means exactly 4% still needs the 4.5:1 threshold
  assert.deepEqual(rules(textFindings([app({height: 0.04, contrast: 4, words: 1, from: 1, to: 3})], {shots: shot})), ['text-contrast']);
});

test('contrast is not warned for small print shadowed by a larger line', () => {
  const big = app({text: 'Big headline', words: 2, height: 0.08, from: 0, to: 4, contrast: 10});
  const small = app({text: 'small low contrast line', words: 4, height: 0.018, from: 1, to: 3, contrast: 1.5});
  const f = textFindings([big, small], {shots: shot});
  assert.equal(f.filter((x) => x.rule === 'text-contrast').length, 0);
});

test('text-time: a line inside a declared stretch becomes a note with the reason; others still warn', () => {
  const half = app({text: 'HEL', words: 3, from: 1, to: 1.4});
  const [plain] = textFindings([half], {shots: shot});
  assert.equal(plain.level, 'warn');
  const why = 'the word grows out of the H';
  const [said] = textFindings([half], {shots: shot, declared: [{from: 1, to: 1.3, why}]});
  assert.equal(said.level, 'info');
  assert.match(said.msg, /declared: the word grows out of the H$/);
  for (const d of [{from: 1.1, to: 2, why}, {from: 0, to: 1.1, why}]) assert.equal(textFindings([half], {shots: shot, declared: [d]})[0].level, 'warn');
  // only the reading time can be declared: small and pale words stay warnings
  const pale = textFindings([app({contrast: 1.5})], {shots: shot, declared: [{from: 0, to: 10, why}]});
  assert.deepEqual(pale.map((x) => [x.rule, x.level]), [['text-contrast', 'warn']]);
});

const samples = (n, make) => Array.from({length: n}, (_, i) => ({time: i / 6, items: [make(i)]}));

test('rest: a sentence that is stretched for a second and a half never stands still; one that arrives and stays does', () => {
  const line = 'Your refund went out today';
  const stretched = joinText(samples(9, (i) => box(line, {w: 0.4 + 0.05 * i, h: 0.1})), {duration: 3});
  assert.equal(stretched.length, 1);
  assert.ok(stretched[0].rest < 0.2);
  assert.deepEqual(rules(textFindings(stretched)), ['text-rest']);
  const still = joinText(samples(9, (i) => box(line, {x: i < 2 ? 0.3 - 0.1 * i : 0.1 + 0.001 * (i % 2), h: 0.1})), {duration: 3});
  assert.ok(still[0].rest > 1);
  assert.deepEqual(textFindings(still), []);
});

test('rest: many sentences a minute that never stand still are an error, fewer a warning; declared ones and short words are not counted', () => {
  const restless = (text, from) => app({text, words: 5, from, to: from + 2, height: 0.1, rest: 0.2});
  const three = [restless('one two three four five', 0), restless('red green blue black white', 3), restless('up down left right centre', 6)];
  const level = (seconds) => textFindings(three, {shots: [{from: 0, to: seconds}]}).find((x) => x.rule === 'words-never-rest')?.level;
  assert.deepEqual([level(10), level(20), level(60)], ['error', 'warn', undefined]);
  assert.equal(textFindings(three.slice(1)).filter((x) => x.rule === 'words-never-rest').length, 0);
  assert.deepEqual(textFindings(three, {declared: [{from: 0, to: 9, why: 'the words are the product'}]}), []);
  assert.deepEqual(textFindings([app({text: 'Say it now', words: 3, height: 0.1, rest: 0.2})]), []);
});

test('look: bold letters and pale boxes are named above what nine of ten studied films do', () => {
  const film = (stroke, panels) => samples(12, () => ({...box('Say it plainly', {h: 0.1}), stroke})).map((f) => ({...f, panels}));
  assert.deepEqual(lookFindings(film(0.15, [])), []);
  assert.deepEqual(rules(lookFindings(film(0.22, [{a: 0.2, l: 0.97, flat: 0.99}]))), ['type-bold', 'plain-box']);
  // a dark panel, a pale one full of picture and a small one are not empty boxes
  assert.equal(lookOf(film(0.15, [{a: 0.2, l: 0.3, flat: 1}, {a: 0.2, l: 0.97, flat: 0.9}, {a: 0.02, l: 0.97, flat: 1}])).boxes, 0);
  assert.ok(LOOK_MAX.bold < 1 && LOOK_MAX.boxes < 1);
  assert.deepEqual(lookFindings([]), []);
  const weights = (list) => samples(30, (i) => ({...box('Say it plainly', {h: 0.1}), stroke: list[i % list.length]}));
  assert.deepEqual(rules(lookFindings(weights([0.14, 0.15, 0.16]))), ['type-flat'], 'one weight all through');
  assert.deepEqual(lookFindings(weights([0.08, 0.14, 0.17])), [], 'light and heavy');
});
