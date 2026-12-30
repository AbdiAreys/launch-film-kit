// What an act film stands on: a photograph that bends where it lives and nowhere else, letters as points, and the rules of its brief.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';
import {LOOKS, lively} from '../tools/audit/bar.mjs';
import {bannedFindings, creditFindings, explainFindings, fontFindings, screenText, stageFindings, staged} from '../tools/cli/check-rules.mjs';
import {ROOT} from '../tools/cli/lib.mjs';
import {creditsPage} from '../tools/photos/credits.mjs';
import {brief as shootBrief} from '../tools/photos/shoot.mjs';
import {ink, pairs, shout, turned, word, wordWidth} from '../src/engine/letters.ts';

const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const act = `**Look:** act

**Eight things:** ~~a parrot~~, ~~a mouth~~, ~~a zip~~, a dog, a clam, a horn, a leaf, a shell

**The act:** it says the same thing again in your language, and a dog barks

## What it does, in one act

| The line | What proves it, without words | Seconds |
| --- | --- | --- |
| Wan wan | The dog barks and the word comes out of its mouth | 0 to 3 |
| Same voice | Its fur rises and falls with the bark | 3 to 6 |
| The name | The last bark is the name | 6 to 10 |

## What is seen of it

| Seconds | The picture | From where, and how large | What it does there |
| --- | --- | --- | --- |
| 0 to 3 | Its head | From the side, most of the height | Barks |
| 3 to 5 | Its fur | So near that nothing else is there | Rises and falls |
| 5 to 7 | Three dogs in a call | From the front, each in its tile | Bark one after the other |
| 7 to 10 | The whole dog | From behind, small | Barks the name |

## How one picture becomes the next

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| \`bark\` | The dog | The dog | The dog on another ground |
| \`turn\` | The word | The mouth | Another word |
| \`call\` | The frame | The dog in it | A tile of a call |
| \`name\` | The call | The dog's mouth | The name |
`;
const timing = {shots: {main: {events: {bark: 3, turn: 30, call: 90, name: 200}}}};

test('act: a brief with eight things, an act, its proof and a plan of changes passes, and says what is missing', () => {
  assert.ok(staged(act) && staged('**Look:** product') && !staged('**Look:** kinetic'));
  assert.deepEqual(explainFindings(act), []);
  assert.deepEqual(stageFindings(act, timing), []);
  assert.match(stageFindings(act.replace(', a horn, a leaf, a shell', ''), timing)[0].msg, /5 of eight things/);
  assert.match(stageFindings(act.replace(/\*\*The act:\*\*.*/, '**The act:**'), timing)[0].msg, /names no act/);
  assert.match(stageFindings(act.replace(/\| `call`.*\n/, ''), timing)[0].msg, /3 of at least 4/);
  assert.match(stageFindings(act.replace(/\| 3 to 5.*\n/, ''), timing)[0].msg, /3 of at least 4 pictures/);
  const again = act.replace('| Its fur | So near that nothing else is there |', '| Its head | From the side, most of the height |');
  assert.match(stageFindings(again, timing)[0].msg, /the same picture twice/);
  assert.match(stageFindings(act.replace('| 0 to 3 | Its head', '| 0 to 5.5 | Its head'), timing)[0].msg, /stays from 0 to 5\.5/);
  const slides = act.replace('| The dog | The dog |', '| The dog | Nothing: a cut |').replace('| The word | The mouth |', '| The word | Nothing: a cut |');
  assert.match(stageFindings(slides, timing)[0].msg, /One hard cut/);
});

test('act: the two examples hold what is asked of a new one, and the starter has to be filled in', async () => {
  for (const id of ['chameleon', 'rooster']) {
    const {TIMING} = await import(pathToFileURL(path.join(ROOT, 'films', id, 'timing.ts')).href);
    assert.deepEqual(explainFindings(read('films', id, 'brief.md')), [], id);
    assert.deepEqual(stageFindings(read('films', id, 'brief.md'), TIMING), [], id);
  }
  assert.ok(stageFindings(read('templates', 'act', 'brief.md'), timing).length >= 3);
});

test('act: the bar lets Chameleon through, stops a still photograph and one that stays too long, and says that the first cuts of Rooster never rested', () => {
  const chameleon = {hook: 13.2, motion: 16.6, at_once: 0.5, longest_wait: 1, still_share: 0.05, ground_changes_30s: 18, colour: 0.76, cuts_10s: 0, rests_10s: 4, one_picture: 3.7};
  const never = {hook: 17.5, motion: 19.8, at_once: 0.56, longest_wait: 1, still_share: 0, ground_changes_30s: 15, colour: 0.78, cuts_10s: 0, rests_10s: 0, one_picture: 3.7};
  // The third cut. longest_wait was 2.4 when it was drawn; its last line has come 12 frames later since, and 2 is worked out from the same frames, not measured.
  const rooster = {hook: 9.4, motion: 13.1, at_once: 0.39, longest_wait: 2, still_share: 0.01, ground_changes_30s: 10.7, colour: 0.77, cuts_10s: 0, rests_10s: 5, one_picture: 5};
  // One starfish from above, cut 8 of a film that an agent made cold with the page as it was. It met every other row.
  const starfish = {hook: 13.9, motion: 16.1, at_once: 0.43, longest_wait: 1.2, still_share: 0.01, ground_changes_30s: 16.9, colour: 0.51, cuts_10s: 0, rests_10s: 2.5, one_picture: 7};
  const first = {...chameleon, hook: 12, motion: 13.1, at_once: 0.44, ground_changes_30s: 9};
  const short = (m) => lively(m, 'act').filter((r) => r.verdict === 'short').map((r) => r.key);
  const known = LOOKS.act.map((r) => r.key);
  for (const film of [chameleon, first, rooster]) assert.deepEqual(short(film), []);
  assert.deepEqual(short(never), ['rests_10s'], 'its owner: "just without the constant motion"');
  assert.deepEqual(short(starfish), ['one_picture'], 'the person it was made for: "the image stays too stagnant in this film"');
  for (const k of ['hook', 'motion', 'at_once']) assert.ok(known.includes(k) && short({...chameleon, hook: 2, motion: 4, at_once: 0.1}).includes(k), k);
});

const square = (x) => [x, 0, x + 500, 0, x + 500, 700, x, 700];
const FONT = {a: {w: 600, c: [square(50)]}, b: {w: 600, c: [square(50), [200, 200, 400, 200, 400, 500, 200, 500]]}, c: {w: 300, c: [[50, 0, 250, 0, 250, 700, 50, 700]]}};

test('letters: a word is laid out by its widths, and one word turns into the next without a jump', () => {
  const [one, two] = [word(FONT, 'ab', 100, 10, 200), word(FONT, 'bca', 100, 10, 200)];
  assert.deepEqual(one.map((l) => l.ch), ['a', 'b']);
  assert.ok(Math.abs(one[1].x - one[0].x - 60) < 1e-6);
  assert.ok(Math.abs(wordWidth(FONT, 'ab', 100) - 120) < 1e-6);
  const all = pairs(one, two);
  assert.equal(all.length, 3, 'one for each letter of the longer word');
  for (const p of all) for (const {a, b} of p) assert.equal(a.length, b.length, 'every point has a partner');
  const xs = (d) => [...d.matchAll(/[ML](-?[\d.]+) /g)].map((m) => Number(m[1]));
  const path0 = xs(turned(all[0], () => 0)); const half = xs(turned(all[0], () => 0.5)); const end = xs(turned(all[0], () => 1));
  assert.ok(half.every((x, i) => Math.abs(x - (path0[i] + end[i]) / 2) < 0.11), 'half way is half way for every point');
});

test('letters: what is called out begins small at the mouth, grows, and stays inside the cone', () => {
  assert.deepEqual([...ink(FONT, 'a')], [50, 550, 0, 700]);
  const cone = {from: [100, 500], face: 1, up: 0.5, down: 0.4, near: 60, far: 1500};
  const out = shout(FONT, 'abc', cone, () => 1);
  const box = (d) => { const p = [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]); return {l: Math.min(...p.map((q) => q[0])), r: Math.max(...p.map((q) => q[0])), h: Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1]))}; };
  const [a, b, c] = out.map((x) => box(x.d));
  assert.ok(a.l >= 100 + 55 && c.r <= 100 + 1505, `${a.l} to ${c.r}`);
  assert.ok(a.h < b.h && b.h < c.h, 'every letter is taller than the one before');
  assert.equal(shout(FONT, 'ab', cone, (i) => (i ? 0 : 1))[1].d, '', 'a letter that has not come out is not there');
});

test('photos: the order to an image model has the prompt word for word, and forbids everything else', () => {
  const text = shootBrief({prompt: 'A brass padlock, open.', ar: '16:9', like: ['C:/x/hero.jpg'], id: 'lock'});
  assert.match(text, /BEGIN\nA brass padlock, open\.\nEND/);
  assert.match(text, /ONLY your image generation tool/);
  assert.match(text, /C:\/x\/hero\.jpg/);
  assert.doesNotMatch(shootBrief({prompt: 'x', ar: '1:1', like: [], id: 'x'}), /Reference images/);
});

test('credits: a photograph that was made for the film needs no link, one that was found does', () => {
  const made = {hero: {file: 'hero.webp', license: 'own', photographer: 'made for this film with antigravity'}};
  assert.deepEqual(creditFindings({hero: 'hero.webp'}, made), []);
  assert.equal(creditFindings({hero: 'hero.webp'}, {hero: {photographer: 'Somebody'}}).length, 1);
  assert.match(creditsPage({film: 'x', photos: made, fonts: {}}), /^- hero: made for this film with an image model$/m);
});

test('screen text: shaders, colours, CSS and comparisons are not words, and words still are', () => {
  const source = "const s = `#version 300 es\\nvoid main(){}`; const a = 'color-mix(in srgb, red 20%, blue)'; const b = '#FF5500'; x = f >= a && f < b; <p>Same voice</p>; const c = 'joins your call';";
  assert.deepEqual(screenText(source).sort(), ['Same voice', 'joins your call']);
  assert.equal(bannedFindings({'A.tsx': source}, ['voice']).length, 1);
});

test('fonts: a film whose letters are all shapes is not told that the browser lacks a letter', () => {
  const font = {why: 'fat', family: 'Dela Gothic One', kind: 'own', license: 'OFL-1.1', drawn: 'outlines.json', files: []};
  const ask = (fonts) => fontFindings({film: 'x', fonts, files: {}, sources: {'A.tsx': "const w = 'Hello';"}, covered: () => false});
  assert.deepEqual(ask({voice: font}), []);
  assert.match(ask({voice: {...font, drawn: undefined, files: [{file: 'a.woff2', sha256: 'x'}]}}).map((x) => x.msg).join('\n'), /None of the film's fonts has/);
});
