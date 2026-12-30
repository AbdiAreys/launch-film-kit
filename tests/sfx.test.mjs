import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {RECIPES, mixFindings, planFindings, planHits} from '../tools/cli/check-rules.mjs';
import {LANDS, translate} from '../tools/sound/plan.mjs';
import {go} from '../src/engine/flow.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const events = {'main.press': 60, 'main.card.0': 100, 'main.card.1': 108, 'main.card.2': 116, 'main.fly': 200, 'main.land': 260, 'main.end': 700, 'main.key.0': 400, 'main.key.1': 404, 'main.key.2': 408, 'main.key.3': 412};
const why = 'The hand presses Ship';
const tick = (on, more = {}) => ({on, recipe: 'ceramic_tick', gain: -14, why, ...more});
const air = (on) => ({on, recipe: 'velvet_air_swell', gain: -16, why: 'The whole frame travels'});
const errors = (cues) => planFindings({cues}, events).filter((x) => x.level === 'error').map((x) => x.msg);

test('a plan: every sound has a reason, a real event, a recipe that exists and a level from its range', () => {
  assert.deepEqual(errors([tick('main.press')]), []);
  assert.match(errors([tick('main.press', {why: undefined})])[0], /does not say why/);
  assert.match(errors([tick('main.press', {gain: -6})])[0], /between -16 and -13/);
  assert.match(errors([tick('main.gone')])[0], /no picture event/);
  assert.match(errors([tick('main.press', {recipe: 'whoosh'})])[0], /nobody makes/);
});

test('a plan: few sounds, no air under one move after another, no sound on each of a group, and typing is one thing', () => {
  assert.match(errors([air('main.fly'), air('main.land')])[0], /60 frames later/);
  assert.deepEqual(errors([air('main.fly'), air('main.end')]), []);
  assert.match(errors([{on: 'main.card.*', recipe: 'soft_bubble_pop', gain: -12, why: 'Three cards land'}])[0], /A group gets one sound/);
  assert.deepEqual(errors([tick('main.key.*')]), []);
  assert.match(errors(['main.press', 'main.land', 'main.end'].map((on) => ({on, recipe: 'sub_weight_drop', gain: -9, why: 'The name stands there'})))[0], /3 sub drops/);
  const many = Object.fromEntries(Array.from({length: 9}, (_, i) => [`a.e${i}`, i * 30]));
  assert.match(planFindings({cues: [tick('a.*')]}, many).map((x) => x.msg).join(), /more than 8 sounds/);
});

test('a plan becomes what the mixer reads: names of events, no frames, and as many versions as a sound plays', () => {
  const plan = {cues: [tick('main.key.*'), tick('main.press', {params: {pitch_hz: 900}}), {on: 'main.land', when: 'lands', recipe: 'soft_bubble_pop', gain: -12, why: 'The card stops there'}]};
  const {foley, cues} = translate(plan, planHits(plan, events));
  assert.equal(foley.sounds.ceramic_tick.variants, 4);
  assert.deepEqual(foley.sounds['ceramic_tick-v2'], {variants: 1, make: 'ceramic_tick', pitch_hz: 900});
  assert.equal(cues.cues[2].offset_ms, (LANDS * 1000) / 30);
  assert.ok(cues.cues.every((c) => c.class === 'felt'));
  assert.equal(cues.master.ceiling, -2);
});

test('a thing that moves with flow has arrived when its sound plays', () => assert.ok(go(LANDS, 0) > 0.8 && go(LANDS, 0) < 0.95));

test('the peak a mix may have is the one it was made for', () => {
  const mix = {mixSeconds: 10, filmSeconds: 10, lufs: -14, peak: -1.4};
  assert.equal(mixFindings(mix).length, 0);
  assert.equal(mixFindings({...mix, ceiling: -2}).length, 1);
});

test('the skill, the rules and the sound makers name the same five sounds and the same levels', () => {
  const skill = fs.readFileSync(path.join(ROOT, '.agents/skills/launch-sfx/SKILL.md'), 'utf8');
  const makers = fs.readFileSync(path.join(ROOT, 'tools/sound/foley.py'), 'utf8');
  for (const [name, [low, high]] of Object.entries(RECIPES)) {
    assert.match(skill, new RegExp(`\`${name}\` \\|[^|]+\\| ${low} to ${high}`));
    assert.match(makers, new RegExp(`^def ${name}\\(`, 'm'));
  }
});
