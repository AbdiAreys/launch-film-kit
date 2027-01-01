// The rhythm of a film, as it is planned in brief.md: the films people liked pass, and a plan at one speed is stopped before anything is drawn.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {against, figures, rhythm, rhythmFindings} from '../tools/audit/rhythm.mjs';

const plan = (rows) => `# A film\n\n## The rhythm\n\n| Seconds | Part | What is seen | Mostly | Pace |\n| --- | --- | --- | --- | --- |\n${rows.map(([a, b, part, mostly, pace]) => `| ${a} to ${b} | ${part} | Something | ${mostly} | ${pace} |`).join('\n')}\n\n## The look\n`;
const GOOD = [[0, 2, 'hook', 'picture', 5], [2, 4, 'problem', 'interface', 2], [4, 6, 'reveal', 'mark', 4], [6, 10, 'show', 'interface', 3], [10, 13, 'show', 'picture', 2], [13, 15, 'show', 'picture', 4], [15, 17, 'rest', 'words', 1], [17, 21, 'peak', 'picture', 5], [21, 24, 'sign', 'mark', 2]];
const errors = (list) => list.filter((x) => x.level === 'error').map((x) => x.msg);

test('the films that people liked pass', () => {
  for (const [film, seconds, look] of [['moons', 32, 'world'], ['press', 38.4, 'colour'], ['chameleon', 10, 'act'], ['rooster', 14, 'act']]) assert.deepEqual(errors(rhythmFindings(fs.readFileSync(`films/${film}/brief.md`, 'utf8'), seconds, look)), [], film);
});

test('a plan is read row by row', () => {
  const rows = rhythm(plan(GOOD));
  assert.equal(rows.length, 9);
  assert.deepEqual({...rows[0], sees: ''}, {from: 0, to: 2, part: 'hook', sees: '', mostly: 'picture', pace: 5});
  assert.equal(figures(rows).steps, 6);
  assert.deepEqual(errors(rhythmFindings(plan(GOOD), 24, 'world')), []);
});

test('one speed from the first second to the last is an error', () => {
  const found = errors(rhythmFindings(plan(GOOD.map(([a, b, p, m]) => [a, b, p, m, 3])), 24, 'world'));
  assert.ok(found.some((m) => m.includes('one speed')), found.join('\n'));
  assert.ok(found.some((m) => m.includes('nothing is fast from 0.0 s') || m.includes('nothing is fast from 0 s')), found.join('\n'));
});

test('one thing that strong films do as well is a warning, two together are an error', () => {
  const screen = GOOD.map(([a, b, p, m, n]) => [a, b, p, n < 5 ? 'interface' : m, n]);
  const only = rhythmFindings(plan(screen), 24, 'product');
  assert.deepEqual(errors(only), []);
  assert.ok(only.some((x) => x.level === 'warn' && x.msg.includes('interface')));
  const both = rhythmFindings(plan(screen.map(([a, b, p, m, n]) => [a, b, p, m, Math.min(n, 3)])), 24, 'product');
  assert.ok(errors(both).some((m) => m.includes('interface')) && errors(both).some((m) => m.includes('nothing is fast')), JSON.stringify(both));
});

test('a calm film passes when the person asked for one, and is still told', () => {
  const calm = GOOD.map(([a, b, p]) => [a, b, p, 'interface', 2]);
  assert.ok(errors(rhythmFindings(plan(calm), 24, 'product')).length);
  assert.ok(errors(rhythmFindings(`**Calm:** <their words>\n${plan(calm)}`, 24, 'product')).length, 'the empty line of a template is nobody\'s word');
  const asked = rhythmFindings(`**Calm:** "keep it slow and quiet"\n${plan(calm)}`, 24, 'product');
  assert.deepEqual(errors(asked), []);
  assert.ok(asked.length >= 3);
});

test('a film without a largest part is told so', () => {
  assert.ok(rhythmFindings(plan(GOOD.map(([a, b, p, m, n]) => [a, b, p === 'peak' ? 'show' : p, m, n])), 24, 'world').some((x) => x.level === 'warn' && x.msg.includes('no peak')));
});

test('holes, another length and empty plans are found', () => {
  assert.ok(errors(rhythmFindings(plan([...GOOD.slice(0, 3), ...GOOD.slice(4)]), 24, 'world')).some((m) => m.includes('begins at')));
  assert.ok(errors(rhythmFindings(plan(GOOD), 30, 'world')).some((m) => m.includes('the film at 30 s')));
  assert.ok(errors(rhythmFindings('# A film\n', 24, 'world')).some((m) => m.includes('is empty')));
  assert.ok(errors(rhythmFindings(plan([[0, 2, 'intro', 'picture', 5]]), 2, 'world')).some((m) => m.includes('row 1')));
});

test('the finished film is compared with its own plan, and not with another film', () => {
  const rows = rhythm(plan([[0, 1, 'hook', 'picture', 5], [1, 2, 'rest', 'words', 1], [2, 3, 'peak', 'picture', 4]]));
  const film = (...change) => change.flatMap((c) => Array(30).fill(c));
  assert.deepEqual(against(rows, film(9, 1, 6)).map((r) => r.off), [0, 0, 0]);
  assert.deepEqual(against(rows, film(90, 10, 60)).map((r) => r.off), [0, 0, 0], 'strong colours change more, and mean nothing by themselves');
  assert.deepEqual(against(rows, film(1, 9, 6)).map((r) => [r.does, r.off]), [[1, -4], [5, 4], [4, 0]], 'the rest moves and the hook stands');
});
