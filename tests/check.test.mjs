import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {assetFindings, briefField, briefFindings, bannedFindings, creditFindings, cueFindings, effectFindings, letterFindings, missingComponents, mixFindings, oneWorld, openingFindings, parseBanned, codeFindings, starterFindings, staggerFindings, referencedAssets, screenText, sortFindings, staleEvents, waitFindings} from '../tools/cli/check-rules.mjs';
import {ROOT} from '../tools/cli/lib.mjs';
import {parseLoudness, parseMomentary} from '../tools/cli/media.mjs';

const timing = {grid: {total: 144}, shots: {hook: {from: 0, to: 72, events: {}}, stack: {from: 72, to: 144, events: {}}}};
const levels = (list) => list.map((x) => x.level);

test('every shot in timing.ts needs a component in Film.tsx', () => {
  assert.equal(missingComponents(timing, 'const shots = {\n  hook: Hook,\n  stack: Stack,\n};').length, 0);
  const m = missingComponents(timing, 'const shots = {\n  hook: Hook,\n};');
  assert.equal(m.length, 1);
  assert.match(m[0].msg, /"stack"/);
  assert.equal(missingComponents({shots: {'my-shot': {}}}, "{ 'my-shot': X }").length, 0);
  // one continuous place behind all the shots: only the shots with words need a component
  const world = 'const shots = {stack: Words};\n<Cuts timing={TIMING} shots={shots} world={World} />';
  assert.ok(oneWorld(world) && !oneWorld('<Cuts timing={TIMING} shots={shots} />'));
  assert.equal(missingComponents(timing, world).length, 0);
});

test('referencedAssets: finds names in JSX and calls, ignores comments', () => {
  const r = referencedAssets([`// <Photo name="..." />\n<Shot3D name="stack" i={f} />\n<Photo name='fog' w={1} />\nphoto('hero')\nside<Box>('receipt')`]);
  assert.deepEqual([[...r.sequences], [...r.photos].sort(), [...r.side]], [['stack'], ['fog', 'hero'], ['receipt']]);
});

test('assets: a missing sequence, photo and side file are errors; a short or half-finished render is a warning', () => {
  const refs = {sequences: new Set(['stack', 'gone', 'hook']), photos: new Set(['fog', 'nope']), side: new Set(['box'])};
  const assets = {sequences: {stack: {frames: 57}, 'stack-4k60': {frames: 50}, hook: {frames: 72}}, photos: {fog: {}}, side: {}};
  const f = assetFindings(timing, assets, refs);
  assert.equal(f.filter((x) => x.level === 'error').length, 3);
  assert.ok(f.some((x) => x.level === 'warn' && /last frame is held/.test(x.msg)));
  assert.ok(f.some((x) => x.level === 'warn' && /4K60 master will use the 1080p/.test(x.msg)));
});

test('code on screen: warns about commands, code and file names that are drawn, unless the viewers write code', () => {
  assert.deepEqual(codeFindings({'a.tsx': `const go = () => 1; <Said lines={['I made', 'a soda.']} /><b>Free and open source.</b>`}), []);
  const f = codeFindings({'films/x/A.tsx': `<Line text="npm run film" />`, 'films/x/B.tsx': `<p>Film.tsx</p>`});
  assert.deepEqual(levels(f), ['warn', 'warn']);
  assert.match(f[0].msg, /A\.tsx: "npm run film" puts code on screen/);
  assert.deepEqual(codeFindings({'a.tsx': `<p>npm run film</p>`}, '**Code on screen:** yes'), []);
  // "last card" is one install line and nothing else
  const last = '**Code on screen:** last card';
  assert.deepEqual(codeFindings({'a.tsx': `<Line text="git clone https://example.com/x" />`}, last), []);
  assert.equal(codeFindings({'a.tsx': `<Line text="git clone https://example.com/x" />`, 'b.tsx': `<p>npm install</p>`}, last).length, 1);
  assert.equal(codeFindings({'a.tsx': `<p>Film.tsx</p>`}, last).length, 1);
});

test('the starter film may not be left in a finished one', () => {
  for (const shape of ['screen', 'words', 'things']) {
    const read = (p) => fs.readFileSync(path.join(ROOT, 'templates', 'film', 'shapes', shape, p), 'utf8');
    const found = starterFindings({'films/x/product.tsx': read('product.tsx'), 'films/x/placeholder.tsx': read('placeholder.tsx'), 'films/x/Film.tsx': read('Film.tsx')});
    assert.deepEqual(levels(found), ['error', 'error'], `${shape}: the content and its stand-in, not the order of the film`);
    assert.match(found[0].msg, /product\.tsx still has \d+ placeholders \(LINE, ADDRESS, the colours, /);
    assert.match(found[1].msg, /placeholder\.tsx is made-up content/);
    // taking the marks off is not replacing the content
    const bald = starterFindings({'product.tsx': read('product.tsx').replace(/\/\/ PLACEHOLDER/g, '//')});
    assert.deepEqual(levels(bald), ['error']);
    assert.match(bald[0].msg, /still says what the starter film says/);
  }
  assert.match(starterFindings({'a.tsx': `export const LINE = 'Ours.'; // PLACEHOLDER`})[0].msg, /still has 1 placeholder \(LINE\)/);
  assert.deepEqual(starterFindings({'a.tsx': `<Line words={['Say', 'less.']} />`, 'b.tsx': '<input placeholder="Search" />'}), []);
});

test('letters: warns when they are drawn from a font the film does not have', () => {
  const fonts = {voice: {id: 'archivo', family: 'Archivo'}, data: {id: 'dm-mono', family: 'DM Mono'}};
  const look = (letters) => letterFindings({film: 'x', letters, fonts});
  assert.deepEqual(look(null), []);
  assert.deepEqual(look({glyphs: {}}), [], 'an old file does not say where it came from');
  assert.deepEqual(look({from: 'archivo'}), []);
  assert.deepEqual(look({from: 'anybody', why: 'The big word is a poster of its own.'}), []);
  const [f] = look({from: 'anybody', family: 'Anybody'});
  assert.equal(f.level, 'warn');
  assert.match(f.msg, /are Anybody, and the film's fonts are Archivo, DM Mono/);
  assert.match(f.msg, /--font archivo\)/);
});

test('mix: length within one frame, -14 LUFS +-0.5, peak at or under -1', () => {
  assert.deepEqual(mixFindings({mixSeconds: 4.8, filmSeconds: 4.8, lufs: -14.2, peak: -1.2}), []);
  assert.deepEqual(mixFindings({mixSeconds: 4.82, filmSeconds: 4.8, lufs: -14, peak: -1}), []);
  assert.equal(mixFindings({mixSeconds: 4.9, filmSeconds: 4.8, lufs: -14, peak: -2}).length, 1);
  assert.equal(mixFindings({mixSeconds: 4.8, filmSeconds: 4.8, lufs: -12.9, peak: -2}).length, 1);
  assert.equal(mixFindings({mixSeconds: 4.8, filmSeconds: 4.8, lufs: -14, peak: -0.3}).length, 1);
  assert.deepEqual(levels(mixFindings({mixSeconds: null, filmSeconds: 4.8, lufs: null, peak: null})), ['error']);
});

test('opening: music from the first frame, not silence with effects over it', () => {
  const run = (head, rest, n = 40) => [...head, ...Array(n - head.length).fill(rest)];
  // music from the top, about 8 LU under the body: fine
  assert.deepEqual(openingFindings({levels: run([-60, -30], -23), lufs: -15}), []);
  // a 0.5 s held breath, then music: fine
  assert.deepEqual(openingFindings({levels: run(Array(8).fill(-Infinity), -22), lufs: -15}), []);
  // silent for 2.5 s (an early film here): error
  const late = openingFindings({levels: run(Array(28).fill(-163.5), -20), lufs: -14});
  assert.deepEqual(levels(late), ['error']);
  assert.match(late[0].msg, /starts at 2\.5 s/);
  // never audible in the window
  assert.match(openingFindings({levels: Array(40).fill(-Infinity), lufs: -14})[0].msg, /after the first 4 s/);
  // there, but buried 20 LU under the score: warning
  assert.deepEqual(levels(openingFindings({levels: run([-40], -34), lufs: -14})), ['warn']);
  assert.deepEqual(openingFindings({levels: [], lufs: -14}), []);
  assert.deepEqual(parseMomentary('[Parsed_ametadata_1] lavfi.r128.M=-120.691\nx lavfi.r128.M=-23.4\nlavfi.r128.M=-inf'), [-120.691, -23.4, -Infinity]);
});

test('stagger: a sound on every word of a line is flagged, typing and explained runs are not', () => {
  const events = {'hook.land.0': 6, 'hook.land.1': 15, 'hook.land.2': 24, 'ask.keys.0': 20, 'ask.keys.1': 22, 'ask.keys.2': 24, 'msg.0': 2, 'msg.1': 20, 'msg.2': 38, 'n.0': 1, 'n.1': 5, 'n.2': 9};
  assert.deepEqual(levels(staggerFindings({cues: [{on: 'hook.land.*', class: 'hero'}]}, events)), ['warn']);
  assert.deepEqual(staggerFindings({cues: [{on: 'ask.keys.*', class: 'key'}]}, events), []);
  assert.deepEqual(staggerFindings({cues: [{on: 'msg.*', class: 'secondary'}]}, events), []);
  assert.deepEqual(staggerFindings({cues: [{on: ['n.*'], class: 'hero', why: 'three stones, three landings'}]}, events), []);
  assert.deepEqual(staggerFindings({cues: [{on: 'hook.land.?', class: 'hero'}]}, events).length, 1);
  assert.deepEqual(staggerFindings(undefined, events), []);
});

test('loudness is read from ffmpeg ebur128 output', () => {
  assert.deepEqual(parseLoudness('x\n  Summary:\n\n  Integrated loudness:\n    I:         -13.9 LUFS\n    Threshold: -24 LUFS\n\n  True peak:\n    Peak:       -1.5 dBFS\n'), {lufs: -13.9, peak: -1.5});
});

test('events.json older than timing.ts is an error', () => {
  assert.deepEqual(staleEvents({events: {'a.x': 3}}, {'a.x': 3}), []);
  const s = staleEvents({events: {'a.x': 3}}, {'a.x': 5, 'a.y': 9});
  assert.equal(s.length, 1);
  assert.match(s[0].msg, /2 event\(s\) moved/);
});

test('cue sheet: each cue must sit on its picture event', () => {
  const events = {'a.x': 10, 'b.y.0': 80};
  assert.deepEqual(cueFindings([{event: 'a.x', frame: 10}, {event: 'b.y.0', frame: 80, error_frames: -0.4}, {sound: 'no event'}], events), []);
  assert.match(cueFindings({cues: [{event: 'a.x', frame: 10, error_frames: 2.5, sound: 'tap'}]}, events)[0].msg, /tap\) hits 2\.5 frames late/);
  const f = cueFindings({cues: [{event: 'a.x', frame: 13}, {event: 'zz', frame: 1}]}, events);
  assert.equal(f.length, 2);
  assert.match(f[0].msg, /frame 13 .* at 10 \(\+3\)/);
  assert.match(f[1].msg, /does not have/);
});

test('every photo needs a photographer and a link', () => {
  const photos = {fog: {}, hero: {}};
  const f = creditFindings(photos, {fog: {photographer: 'A', photo_url: 'https://x'}, hero: {photographer: 'B'}});
  assert.equal(f.length, 1);
  assert.match(f[0].msg, /"hero"/);
});

test('banned words: only what is on screen, whole words, any case', () => {
  assert.deepEqual(parseBanned('# comment\nUnleash\n\nseamless # trailing\n'), ['unleash', 'seamless']);
  const src = `import {unleash} from 'x';\n// seamless in a comment\nconst a = 'Unleash the power';\nconst b = <div>A seamless day</div>;\nconst c = 'unleashed';\nconst seamless = 1;`;
  assert.deepEqual(screenText(src).sort(), ['A seamless day', 'Unleash the power', 'unleashed'].sort());
  const f = bannedFindings({'a.tsx': src}, ['unleash', 'seamless']);
  assert.equal(f.length, 2);
});

test('findings sort errors first', () => {
  assert.deepEqual(levels(sortFindings([{level: 'warn', msg: 'a'}, {level: 'error', msg: 'b'}, {level: 'warn', msg: 'c'}])), ['error', 'warn', 'warn']);
});

test('imitated materials: flags imports and calls of material and weather effects from @remotion/effects', () => {
  const importSub = `import {paper} from '@remotion/effects/paper';\nexport const A = () => <Img effects={[paper({})]} />;`;
  const f = effectFindings({'films/x/shots/A.tsx': importSub});
  assert.equal(f.length, 1);
  assert.equal(f[0].level, 'warn');
  assert.equal(f[0].rule, 'imitated-material');
  assert.equal(f[0].msg, 'films/x/shots/A.tsx: paper imitates a material or weather. Imitations look dated beside the real thing. Draw it the way the brand kit draws everything else (docs/brand.md).');

  const mainEntry = `import {filmBurn as burn, noise} from '@remotion/effects';\nburn({});\nnoise();`;
  const m = effectFindings({'films/x/shots/B.tsx': mainEntry});
  assert.deepEqual(m.map((x) => x.rule), ['imitated-material', 'imitated-material']);
  assert.match(m[0].msg, /B\.tsx: filmBurn imitates/);
  assert.match(m[1].msg, /B\.tsx: noise imitates/);

  // a direct call is caught too, and each effect is reported once per file
  assert.equal(effectFindings({'a.tsx': `const a = rainFall({}); const b = rainFall({});`}).length, 1);
  // kebab-case subpaths resolve to the documented effect name
  assert.match(effectFindings({'a.tsx': `import {x} from '@remotion/effects/roughen-edges';`})[0].msg, /: roughenEdges imitates/);
  // substrings are not other effects
  assert.deepEqual(effectFindings({'a.tsx': `const x = waves({});`}).map((x) => /: (wave|waves) /.exec(x.msg)?.[1]), ['waves']);
});

test('imitated materials: allowed print treatments, Print, comments and other packages pass', () => {
  const ok = `// paper and filmBurn in a comment are not imports
  import {Print} from '../../src/engine/print';
  import {halftone} from '@remotion/effects/halftone';
  import {duotone} from '@remotion/effects/duotone';
  import {dotGrid} from '@remotion/effects/dot-grid';
  import {grayscale} from '@remotion/effects/grayscale';
  import {lut} from '@remotion/effects/lut';
  import {something} from 'other-package';
  export const A = () => <Print src="x" treatment={{kind: 'effects', effects: [halftone({}), duotone({}), dotGrid({}), grayscale({}), lut({content: ''})]}} />;
  const paper = 1; const pick = (x: number) => x; pick(paper);`;
  assert.deepEqual(effectFindings({'films/x/shots/Ok.tsx': ok}), []);
  assert.deepEqual(effectFindings({}), []);
  assert.deepEqual(effectFindings({'a.tsx': `import {halftoneLinearGradient, linearGradientTint, gridlines} from '@remotion/effects';`}), []);
});

test('brief: the lines that make a film this company\'s own are asked for while they are empty', () => {
  const brief = '**Look:** tech\n\n**Brand colours:** #0B1026\n**Brand typeface:** \n**Brand kit:** kit/KIT.md\n**Key picture:**\n**Only ours:** the night desk\n';
  assert.equal(briefField(brief, 'Brand colours'), '#0B1026');
  assert.equal(briefField(brief, 'Brand typeface'), '');
  assert.equal(briefField(brief, 'Tempo'), null);
  const [one] = briefFindings(brief);
  assert.equal(one.level, 'warn');
  assert.match(one.msg, /brand typeface, key picture\./);
  assert.deepEqual(briefFindings('**Look:** tech\n'), [], 'a brief from before these lines');
  assert.equal(briefFindings(fs.readFileSync('templates/film/brief.md', 'utf8')).length, 1, 'the empty template is asked');
});

test('a long stretch in which timing.ts starts nothing is named, and the end card is not', () => {
  const T = (events) => ({grid: {total: 300}, shots: {a: {from: 0, to: 150, events}, b: {from: 150, to: 300, events: {say: 15}}}});
  assert.deepEqual(waitFindings(T({say: 10, more: [40, 80], end: 120})), []);
  const [slow] = waitFindings(T({say: 10}));
  assert.equal(slow.level, 'warn');
  assert.match(slow.msg, /10 to 150 \(4\.7 s\)/);
  assert.doesNotMatch(slow.msg, /300/);
});
