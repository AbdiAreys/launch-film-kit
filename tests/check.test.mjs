import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {assetFindings, bannedFindings, captureFindings, chainFindings, creditFindings, cueFindings, effectFindings, explainFindings, explainRows, flashFindings, foundFindings, furnitureFindings, inkFindings, letterFindings, missingComponents, mixFindings, movesFindings, musicFindings, muteFindings, openingFindings, parseBanned, pastedFindings, plainRenderFindings, seeThrough, shakeFindings, codeFindings, stageFindings, starterFindings, staggerFindings, referencedAssets, screenText, sortFindings, staleEvents, themeFindings} from '../tools/cli/check-rules.mjs';
import {ROOT} from '../tools/cli/lib.mjs';
import {looked, lookedFindings, lookedFor} from '../tools/cli/looked.mjs';
import {parseLoudness, parseMomentary} from '../tools/cli/media.mjs';

const timing = {grid: {total: 144}, shots: {hook: {from: 0, to: 72, events: {}}, stack: {from: 72, to: 144, events: {}}}};
const levels = (list) => list.map((x) => x.level);

test('every shot in timing.ts needs a component in Film.tsx', () => {
  assert.equal(missingComponents(timing, 'const shots = {\n  hook: Hook,\n  stack: Stack,\n};').length, 0);
  const m = missingComponents(timing, 'const shots = {\n  hook: Hook,\n};');
  assert.equal(m.length, 1);
  assert.match(m[0].msg, /"stack"/);
  assert.equal(missingComponents({shots: {'my-shot': {}}}, "{ 'my-shot': X }").length, 0);
  assert.equal(missingComponents({shots: {main: {}}}, 'const f = useCurrentFrame();\nreturn <Scene f={f} />;').length, 0, 'a film without Cuts draws itself');
  assert.equal(missingComponents({shots: {main: {}}}, 'const f = useCurrentFrame();\nreturn <Cuts shots={shots} />;').length, 1);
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

test('a film has a chain before it has shots, and no way of changing more than twice', () => {
  const brief = '## The chain\n\nA slider in a dull window, the same slider as wide as the frame, an arm that bends at its knob, a ball in the hand of the arm, the ball as the o of the name.\n\n## Rules\n\nFast.';
  assert.deepEqual(chainFindings(brief, timing), []);
  assert.deepEqual(levels(chainFindings('', timing)), ['error']);
  assert.deepEqual(levels(chainFindings('## The chain\n\n(fill in)\n\n## Rules\n\nA long list of words that is not the chain and that must not be counted as one, whatever it says here at length.', timing)), ['error']);
  assert.deepEqual(levels(chainFindings(fs.readFileSync(path.join(ROOT, 'templates', 'picture', 'brief.md'), 'utf8'), timing)), ['error'], 'the template is not a chain');
  const whips = {shots: Object.fromEntries(['a', 'b', 'c', 'd'].map((id, i) => [id, i ? {join: {how: 'whip'}} : {}]))};
  assert.match(chainFindings(brief, whips)[0].msg, /"whip" is used 3 times \(into b, c, d\)/);
});

test('a film says what the product does, and its pictures do what its lines say', () => {
  const four = '1. **Who:** a small team\n2. **They ask, in their own words:** "Ship it."\n3. **What the product does with it, that can be seen:** it goes live\n4. **What they have afterwards:** a live site\n';
  const table = (...rows) => `## What it does, and who asks\n\n${four}\n| The line | What does it on screen | Seconds |\n| --- | --- | --- |\n${rows.join('\n')}\n\n## The chain\n\n| a | b | c |\n`;
  const done = ['| Ship it. | The button is pressed | 1 |', '| It is live. | The page opens | 3 |', '| Undo. | It goes back | 5 |'];
  assert.deepEqual(explainFindings(table(...done)), []);
  assert.equal(explainRows(table(...done).replaceAll('\n', '\r\n')).length, 3, 'a table with Windows line ends, and only the one under its own heading');
  assert.deepEqual(levels(explainFindings('')), ['error']);
  assert.deepEqual(levels(explainFindings(table(...done.slice(1)))), ['error'], 'three lines at least');
  assert.deepEqual(levels(explainFindings(table(...done).replace('a small team', ''))), ['error'], 'somebody has to ask');
  assert.deepEqual(levels(explainFindings(fs.readFileSync(path.join(ROOT, 'templates', 'picture', 'brief.md'), 'utf8'))), ['error'], 'the template says nothing yet');
  assert.deepEqual(levels(explainFindings(table(...done, '| On time. | Not done: trains go by | 7 |'))), ['warn']);
  const most = explainFindings(table(...done, '| On time. | Not done: trains go by | 7 |', '| Loved. |  | 9 |'));
  assert.deepEqual(levels(most), ['error']);
  assert.match(most[0].msg, /2 of 5 lines .*"On time\.", "Loved\."/);
  for (const id of ['press', 'hourfold']) assert.deepEqual(explainFindings(fs.readFileSync(path.join(ROOT, 'films', id, 'brief.md'), 'utf8')), [], id);
});

test('a film says what was found before it was designed', () => {
  const heads = ['The film nine agents of ten would make for this, which I leave', 'Three kinds of pictures I looked at', "Why it would not be true with a rival's name on it", 'The shape they share', 'Two or three colours', 'What is loud', 'What somebody feels'];
  const brief = (said) => `## What was found, before anything was designed\n\n${heads.map((h, i) => `${i + 1}. **${h}:** ${said(i)}`).join('\n')}\n\n## The chain\n\n1. **A:**\n`;
  assert.deepEqual(foundFindings(brief(() => 'three plain words')), []);
  assert.deepEqual(foundFindings(brief((i) => (i ? 'three plain words' : '\n   on the next line, and longer'))), [], 'an answer may begin on the line below');
  assert.deepEqual(foundFindings(brief(() => 'three plain words').replaceAll('\n', '\r\n')), []);
  const some = foundFindings(brief((i) => (i === 3 ? '' : 'three plain words')));
  assert.deepEqual(levels(some), ['error']);
  assert.match(some[0].msg, /still empty: "The shape they share"\)/);
  assert.deepEqual(levels(foundFindings('')), ['error']);
  assert.deepEqual(levels(foundFindings(fs.readFileSync(path.join(ROOT, 'templates', 'picture', 'brief.md'), 'utf8'))), ['error'], 'the template has found nothing yet');
});

test('the product is drawn in code, not shown as a capture', () => {
  assert.deepEqual(captureFindings({'a.tsx': '// <Capture name="x" />\n<Slider v={3} />'}), []);
  assert.deepEqual(levels(captureFindings({'a.tsx': '<Capture name="x" />', 'b.tsx': "<Img src={staticFile('x/captures/page.png')} />"})), ['warn', 'warn']);
  assert.deepEqual(captureFindings({'a.tsx': '<Capture name="x" />'}, '**Capture on screen:** the film takes the picture apart'), []);
});

test('the starter film may not be left in a finished one', () => {
  const starter = Object.fromEntries(['theme.ts', 'timing.ts', 'shots/Ask.tsx', 'shots/End.tsx'].map((p) => [p, fs.readFileSync(path.join(ROOT, 'templates', 'picture', p), 'utf8')]));
  const found = starterFindings(starter);
  for (const p of Object.keys(starter)) assert.ok(found.some((x) => x.level === 'error' && x.msg.startsWith(p)), `${p} is found`);
  assert.deepEqual(starterFindings({'a.tsx': `<Line words={['Say', 'less.']} />`}), []);
});

test('a film that has a mix has to play it', () => {
  assert.deepEqual(muteFindings({'Film.tsx': '<AbsoluteFill><Mix /></AbsoluteFill>'}), []);
  assert.equal(muteFindings({'Film.tsx': '<AbsoluteFill>{/* <Mix /> */}</AbsoluteFill>'})[0].level, 'error');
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
  // a sound on every picture of a burst: no class and no "why" excuses it
  const burst = [{from: 1, to: 9, why: 'five moons'}];
  assert.deepEqual(levels(staggerFindings({cues: [{on: 'n.*', class: 'key', why: 'each is put down'}]}, events, burst)), ['error']);
  assert.deepEqual(staggerFindings({cues: [{on: 'msg.*', class: 'secondary'}]}, events, burst), []);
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

test('rendered 3D: a shot with no scan, photograph or screen on it is an error', () => {
  const plain = 'from look import *\na = args()\n# scan(\nassign(body, satin("body", INK))\nrun(sc, "arm", a, 72)\n';
  const look = 'def satin(n, c):\n    return Nodes(n).mat\n\n\ndef scan(n):\n    g.node("ShaderNodeTexImage")\n    return m\n\n\ndef studio(sc):\n    pass\n';
  const at = (shot, helper = look) => plainRenderFindings({'films/x/blender/arm.py': shot, 'films/x/blender/look.py': helper});
  assert.equal(at(plain).length, 1);
  assert.equal(at(plain)[0].level, 'error');
  assert.match(at(plain)[0].msg, /arm\.py renders a plain-coloured thing/);
  assert.deepEqual(at(plain.replace('satin("body", INK)', 'scan("oak")')), []);
  assert.deepEqual(at(plain.replace('satin("body", INK)', 'glass(texture("ui.png", draw))')), []);
  assert.deepEqual(plainRenderFindings({}), []);
});

test('rendered 3D: the starter and the example film are textured', () => {
  for (const d of ['tools/blender/starter', 'films/press/blender']) {
    const names = fs.readdirSync(new URL(`../${d}/`, import.meta.url)).filter((n) => n.endsWith('.py'));
    const scripts = Object.fromEntries(names.map((n) => [n, fs.readFileSync(new URL(`../${d}/${n}`, import.meta.url), 'utf8')]));
    assert.ok(Object.values(scripts).some((s) => /\bargs\(/.test(s)));
    assert.deepEqual(plainRenderFindings(scripts), [], d);
  }
});

test('furniture: counters, timecodes and camera labels are not design, unless the product really shows them', () => {
  const at = (source) => furnitureFindings({'films/x/shots/Box.tsx': source}).length;
  for (const bad of ["<Label>01 / 05</Label>", "text='00:12:07'", "<i>REC</i>", "const t = 'FIG. 3';", "<b>SCROLL</b>"]) assert.equal(at(bad), 1, bad);
  for (const fine of ["const k = 138 / 830;", "<b>46 refunds</b>", "<b>12:30</b>", "<p>Record the call live</p>", "const r = '16 / 9';", "// real: its run list numbers the steps\n<b>02 / 46</b>"]) assert.equal(at(fine), 0, fine);
  for (const d of ['films/press', 'films/moons', 'films/dot', 'films/hourfold']) {
    const names = fs.readdirSync(new URL(`../${d}`, import.meta.url), {recursive: true}).filter((n) => /\.tsx$/.test(n));
    assert.deepEqual(furnitureFindings(Object.fromEntries(names.map((n) => [n, fs.readFileSync(new URL(`../${d}/${n.replaceAll('\\', '/')}`, import.meta.url), 'utf8')]))), [], d);
  }
});

test('finesse: a thing that shakes with no cause written down is an error', () => {
  const at = (source) => shakeFindings({'films/x/shots/Box.tsx': source});
  const box = 'const shakeX = amp * (0.6 * Math.sin(f * 1.9) + 0.4 * Math.sin(f * 3.1 + 0.8));';
  const [found] = at(`const a = 1;\n${box}`);
  assert.equal(found.level, 'error');
  assert.match(found.msg, /Box\.tsx:2 shakes something/);
  assert.equal(at('const y = 3 * Math.cos((f - E.warn) * 2.7 + 1);').length, 1);
  assert.equal(at('const y = 3 * Math.sin(f / 0.8);').length, 1);
  // its cause is written down, it dies away, or it is slow enough to be a sway
  assert.deepEqual(at(`// shakes: the motor under it\n${box}`), []);
  assert.deepEqual(at(`${box} // shakes: the motor under it`), []);
  assert.deepEqual(at('const ring = 0.2 * Math.exp(-(f - E.loud) / 6) * Math.sin((f - E.loud) * 1.9 + i);'), []);
  assert.deepEqual(at('const y = H / 2 + Math.sin(f / 9) * 12;'), []);
  assert.deepEqual(at(`// ${box}`), []);
  assert.equal(at(`// shakes:\n${box}`).length, 1);
});

test('finesse: the example films and the starter shake nothing without a cause', () => {
  for (const d of ['films/press', 'films/hourfold', 'templates/world', 'templates/film', 'templates/picture']) {
    const names = fs.readdirSync(new URL(`../${d}/`, import.meta.url), {recursive: true}).map(String).filter((n) => /\.tsx?$/.test(n));
    assert.ok(names.length > 3, d);
    assert.deepEqual(shakeFindings(Object.fromEntries(names.map((n) => [n, fs.readFileSync(new URL(`../${d}/${n.replaceAll('\\', '/')}`, import.meta.url), 'utf8')]))), [], d);
  }
});

test('native: a cut-out laid over a photograph of somewhere else is an error', () => {
  const photos = {box: {file: 'x/photos/box.webp'}, bay: {file: 'x/photos/bay.jpg'}, peak: {file: 'x/photos/peak.jpg'}, 'peak-cut': {file: 'x/photos/peak-cut.webp'}};
  const credits = {box: {photo_url: 'u/1'}, bay: {photo_url: 'u/2'}, peak: {photo_url: 'u/3'}, 'peak-cut': {photo_url: 'u/3'}};
  const at = (source) => pastedFindings({'films/x/shots/Bay.tsx': source}, photos, new Set(['box', 'peak-cut']), credits);
  const bare = '<Photo name="bay" w={9} h={9} />\n<Photo\n  name="box"\n  w={9} />';
  assert.equal(at(bare).length, 1);
  assert.equal(at(bare)[0].level, 'error');
  assert.match(at(bare)[0].msg, /"box" as it is, in a shot that shows the photograph "bay"/);
  assert.equal(at("<Img src={staticFile('x/photos/bay.jpg')} /><Img src={staticFile('x/photos/box.webp')} />").length, 1);
  assert.deepEqual(at('<Photo name="bay" w={9} h={9} /><Stand photo={photo(\'box\')} x={1} floor={2} w={3} />'), []);
  assert.deepEqual(at(`// stands: its shadow and light are in Bench.tsx\n${bare}`), []);
  assert.deepEqual(at('<Photo name="box" w={9} h={9} />'), [], 'alone on a plain ground');
  const kit = 'export const Box = () => <Photo name="box" w={9} h={9} />;\nexport const Robot = () => <div><Box /></div>;\nexport const Room = () => null;';
  const both = (shot, helpers = kit) => pastedFindings({'films/x/kit.tsx': helpers, 'films/x/shots/Bay.tsx': shot}, photos, new Set(['box', 'peak-cut']), credits);
  assert.equal(both('const Bay = () => <><Photo name="bay" /><Robot /></>;').length, 1, 'through two components of another file');
  assert.match(both('const Bay = () => <><Photo name="bay" /><Robot /></>;')[0].msg, /Bay\.tsx/);
  assert.deepEqual(both('const Bay = () => <><Photo name="bay" /><Room /></>;'), []);
  assert.deepEqual(both('const Bay = () => <><Photo name="bay" /><Robot /></>;', kit.replace('<Photo name="box" w={9} h={9} />', "<Stand photo={photo('box')} x={1} floor={2} w={3} />")), []);
  assert.deepEqual(at('<Photo name="peak" /><Photo name="peak-cut" />'), [], 'a layer of the same photograph');
});

test('native: which pictures have see-through parts', () => {
  const webp = (kind, i, v) => { const b = Buffer.alloc(40); b.write('RIFF', 0); b.write(`WEBP${kind}`, 8); b[i] = v; return b; };
  assert.equal(seeThrough(webp('VP8X', 20, 0x10)), true);
  assert.equal(seeThrough(webp('VP8X', 20, 0x20)), false);
  assert.equal(seeThrough(webp('VP8 ', 20, 0x10)), false);
  const png = Buffer.alloc(40); png.write('PNG', 1); png[25] = 6;
  assert.equal(seeThrough(png), true);
  png[25] = 2;
  assert.equal(seeThrough(png), false);
});

test('music: a brief for dark techno and a score on cheerful instruments is a warning, and only then', () => {
  const score = {tracks: {a: {instrument: 'marimba'}, b: {instrument: 'kick'}, c: {instrument: 'pizz-strings'}}};
  const [found] = musicFindings(score, '**Music:** dark techno');
  assert.equal(found.level, 'warn');
  assert.match(found.msg, /marimba, pizz-strings/);
  assert.deepEqual(musicFindings(score, '**Music:** playful'), []);
  assert.deepEqual(musicFindings(score, 'an older brief'), []);
  assert.deepEqual(musicFindings({tracks: {b: {instrument: 'kick'}}}, '**Music:** dark techno'), []);
});

test('imitated materials: flags imports and calls of material and weather effects from @remotion/effects', () => {
  const importSub = `import {paper} from '@remotion/effects/paper';\nexport const A = () => <Img effects={[paper({})]} />;`;
  const f = effectFindings({'films/x/shots/A.tsx': importSub});
  assert.equal(f.length, 1);
  assert.equal(f[0].level, 'warn');
  assert.equal(f[0].rule, 'imitated-material');
  assert.equal(f[0].msg, 'films/x/shots/A.tsx: paper imitates a material or weather. Put a frame of it beside a photograph of the real thing; if it loses, use the photograph, or a scanned surface in Blender (docs/worlds.md).');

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
  assert.deepEqual(effectFindings({'a.tsx': `import {clock, wave} from '../../src/engine/motion';\nwave(t, 0, 10, {spread: 7});`}), [], 'the crowd of the engine is no water');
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

test('a look that is a material stops the film, and art or flat motion does not', () => {
  assert.deepEqual(levels(themeFindings('**Look:** plates. One kind of old picture: American coverlets, woven in two dyes\n\nMore.')), ['error']);
  assert.deepEqual(levels(themeFindings('**Look:** plates.\nThe ground is dark wood grain')), ['error']);
  assert.deepEqual(themeFindings('**Look:** plates. Engravings of engines, and one thread that stays\n\nThe can stands on a gingham cloth for two seconds.'), []);
  assert.deepEqual(themeFindings(''), []);
  for (const file of ['templates/world', 'templates/film', 'templates/picture', 'films/press', 'films/moons', 'films/hourfold', 'films/dot']) assert.deepEqual(themeFindings(fs.readFileSync(path.join(ROOT, file, 'brief.md'), 'utf8')), [], file);
});

test('colours: a theme is held against its own pictures, the brand, and the films that came with the kit', () => {
  const inks = {a: ['#E34A50', '#FBD764', '#000000'], b: ['#F1E3CF']};
  assert.deepEqual(inkFindings({theme: "a: '#E34A50', b: '#F0E2CE', c: '#FFFFFF', // #00FF00\n", inks}), inkFindings({theme: "x: '#E34A50'", inks}));
  assert.match(inkFindings({theme: "a: '#2C4CF0', b: '#92CDFB', c: '#0D5B43'", inks})[0].msg, /3 of the 3 colours in theme\.ts are in none/);
  assert.deepEqual(inkFindings({theme: "a: '#2C4CF0', b: '#92CDFB', c: '#0D5B43'", inks, brief: '**Brand colours:** #2C4CF0 #92CDFB #0D5B43\n'}), []);
  assert.match(inkFindings({theme: "a: '#2C4CF0'", inks: null})[0].msg, /Nobody has read the colours/);
  assert.deepEqual(inkFindings({theme: "a: '#000000', b: '#F2F2F2'", inks: null}), []);
  assert.match(inkFindings({theme: "a: '#FF5A1F'", inks, others: {press: "x: '#FF5A1F'"}}).map((f) => f.msg).join(' '), /is a colour of films\/press/);
});

test('colours: cream, black and one warm accent is what everybody has', () => {
  const inks = {a: ['#F6EFE2', '#E8622C', '#101010', '#2C6CF0']};
  const said = (theme, brief) => inkFindings({theme, inks, brief}).map((x) => x.msg).join(' ');
  assert.match(said("a: '#F6EFE2', b: '#111111', c: '#E8622C'"), /cream, black or one warm accent \(#E8622C\)/);
  assert.match(said("a: '#FFFFFF', b: '#000000', c: '#E8622C'"), /cream, black or one warm accent/);
  assert.equal(said("a: '#F6EFE2', b: '#111111', c: '#E8622C'", '**Brand colours:** #E8622C\n'), '', 'unless it is the brand');
  assert.equal(said("a: '#F6EFE2', b: '#111111', c: '#E8622C', d: '#2C6CF0'"), '', 'a real colour beside them');
  assert.equal(said("a: '#F6EFE2', b: '#111111', c: '#2C6CF0'"), '');
});

test('explain: a picture that is only there is a label', () => {
  const brief = (done) => `## What it does, and who asks\n\n1. **Who:** a small team\n2. **They ask:** ship it today\n3. **What it does:** merges the branches\n4. **Afterwards:** one release\n\n| The line | What does it on screen | Seconds |\n| --- | --- | --- |\n| Ship it | The branches close into one | 1 |\n| Today | ${done} | 2 |\n| Done | The light goes green and runs down the line | 3 |\n`;
  for (const x of ['The logo appears', 'A screenshot is shown', 'the product name fades in.', 'Our dashboard is on screen']) assert.match(explainFindings(brief(x))[0]?.msg ?? '', /only there/, x);
  for (const x of ['The logo opens and the branches run out of it', 'A row appears and pushes the others down', 'Three cans in turn arrive as line drawings']) assert.deepEqual(explainFindings(brief(x)), [], x);
});

test('flash: an old picture is there for half a second, on a word that means it, and nowhere else', () => {
  const table = '## Words that mean something else too\n\n| The word | What else it is | The picture | Which thing | Seconds |\n| --- | --- | --- | --- | --- |\n| "reach" | the target, and Icarus on his way up | Icarus, by Joos de Momper, 1635 | the sun is the button | 6 |\n';
  const credits = {icarus: {year: '1635'}, ship: {year: 1880}, poster: {year: 2019}};
  const flashes = [{from: 100, to: 115, word: 'reach', photo: 'icarus'}];
  const run = (o = {}) => flashFindings({brief: `**Look:** kinetic\n\n${table}`, flashes, credits, sources: {'shots/A.tsx': "const A = 'Reach for it'; photo('icarus')", 'timing.ts': "word: 'reach'"}, ...o}).map((x) => x.msg);
  assert.deepEqual(run(), []);
  assert.match(run({brief: '**Look:** kinetic\n'})[0], /does not say what else "reach" means/);
  assert.match(run({sources: {'timing.ts': "word: 'reach'"}})[0], /nowhere in the film/);
  assert.match(run({credits: {}})[0], /credits\.json/);
  const wall = {'shots/A.tsx': "'Reach'; photo('icarus'); photo('ship'); photo('poster')"};
  assert.match(run({sources: wall})[0], /The old picture "ship" is part of the film and not a flash/);
  assert.deepEqual(run({sources: wall, brief: `**Look:** plates, the product is an archive\n\n${table}`}), []);
});

test('looked: what was opened since the film began is counted, and nothing else', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'looked-'));
  try {
    assert.equal(lookedFindings(lookedFor('acme', root)).length, 3);
    looked('pictures', 'old', root);
    looked('new', 'acme', root);
    for (const x of ['moths', 'locks', 'locks']) looked('pictures', x, root);
    looked('pieces', ['A', 'B', 'C', 'D'], root);
    looked('fonts', ['voice=x'], root);
    const left = lookedFindings(lookedFor('acme', root));
    assert.equal(left.length, 1);
    assert.match(left[0].msg, /opened 2 sheets of pictures \(moths, locks\)/);
    looked('pictures', 'maps', root);
    assert.deepEqual(lookedFindings(lookedFor('acme', root)), []);
  } finally {
    fs.rmSync(root, {recursive: true, force: true});
  }
});

test('check: what moves and what rests is planned: a burst has three things or more, and one row in five at least is a rest', () => {
  const plan = (rows) => `## What moves, and what rests\n\n| Seconds | What moves, and which way | How the frame is laid out | What leads | How full |\n| --- | --- | --- | --- | --- |\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n\n## Rules\n`;
  const burst = 'the wheel turns, the wall runs left, a hand falls';
  const good = [['0-2', burst, 'one hand fills it', 'the hand', '6'], ['2-4', burst, 'a wall of forty', 'the wall', '8'], ['4-6', 'rest: the wheel goes on by a tooth', 'a wall of forty', 'the wheel', '1'], ['6-8', burst, 'a strip across', 'the strip', '9']];
  assert.deepEqual(movesFindings(plan(good), 8), [], 'a rest keeps the picture before it');
  assert.deepEqual(movesFindings(plan(good).replaceAll('\n', '\r\n'), 8), []);
  assert.match(movesFindings(plan(good), 30)[0].msg, /4 rows, and this film needs 10/);
  assert.match(movesFindings(plan([...good, ['8-10', 'the hand, the wall', 'a row', 'the hand', '10']]), 8)[0].msg, /1 of 5 rows .* neither a burst nor a rest \(8-10\)/);
  assert.match(movesFindings(plan([...good, ['8-10', burst, 'A strip across', 'the strip', '10']]), 8)[0].msg, /keeps its layout .*\(8-10\)/);
  assert.deepEqual(movesFindings(plan([...good.slice(0, 3), ['6-8', 'rest: the dot', 'dark', 'a dot', '0'], good[3]]), 8), [], 'two rests are welcome');
  assert.match(movesFindings(plan(good.map((r) => [r[0], burst, `layout ${r[0]}`, r[3], r[4]])), 8)[0].msg, /has no rests in 4 rows/, 'a film that never stops');
  const fuller = (...n) => movesFindings(plan(n.map((x, i) => [`${i}`, i === 1 ? 'rest: the wheel' : burst, `layout ${i}`, 'the hand', x])), 8).map((x) => x.msg);
  assert.deepEqual(fuller(7, 3, 2, 6, 9), []);
  assert.match(fuller(6, 7, 8, 9)[0], /as full at one end/);
  assert.match(fuller(9, 2, 6, 5, 4)[0], /fullest before its last third/);
  assert.match(fuller(3, 6, 6, 6, 9)[0], /three rows in a row/);
  assert.match(fuller(3, '', 6, 9)[0], /1 of 4 rows .* do not say what leads/);
  assert.deepEqual(levels(movesFindings('')), ['error']);
  assert.deepEqual(levels(movesFindings(fs.readFileSync(path.join(ROOT, 'templates', 'picture', 'brief.md'), 'utf8'))), ['error'], 'the template has planned nothing yet');
  assert.deepEqual(movesFindings('**Energy:** calm'), [], 'a quiet film on purpose');
});

test('check: a product film is told in six lines, each with the picture that proves it', () => {
  const row = (n) => `| Line ${n} | a hundred phones, and one of them turns yellow | 2 |`;
  const brief = (n) => `**Look:** product\n\n## What it does, in six lines\n\n| The line | What proves it, without words | Seconds |\n| --- | --- | --- |\n${Array.from({length: n}, (_, i) => row(i)).join('\n')}\n`;
  assert.deepEqual(explainFindings(brief(6)), []);
  assert.deepEqual(levels(explainFindings(brief(3))), ['error']);
  assert.match(explainFindings(brief(3))[0].msg, /six lines/);
  assert.deepEqual(levels(explainFindings(`${brief(5)}| The name | the logo appears | 1 |\n`)), ['error'], 'a picture that is only there is a label');
  assert.deepEqual(levels(explainFindings(fs.readFileSync(path.join(ROOT, 'templates', 'film', 'brief.md'), 'utf8'))), ['error'], 'the starter says nothing yet');
});

test('check: a product film follows one case, and something stays on screen in its large changes', () => {
  const timing = {shots: {main: {events: {wall: 30, name: 60, window: 90, press: 120, back: 150, all: 180, end: 210}}}};
  const row = (at, stays = 'one phone') => `| \`${at}\` | a wall of phones | ${stays} | the window |`;
  const brief = (rows, one = 'row 8,214,067 of the orders table') => `**Look:** product\n\n**The one case:** ${one}\n\n## How one picture becomes the next\n\n| At | What is there | What of it stays | What it becomes |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n`;
  const six = ['wall', 'name', 'window', 'press', 'all', 'end'];
  assert.deepEqual(stageFindings(brief(six.map((e) => row(e))), timing), []);
  assert.deepEqual(stageFindings(brief(six.map((e, i) => row(e, i < 3 ? 'Nothing: a cut, because it breaks' : 'the bar'))), timing), [], 'three cuts are allowed');
  assert.match(stageFindings(brief(six.map((e, i) => row(e, i < 4 ? 'Nothing: a cut' : 'the bar'))), timing)[0].msg, /film of slides/);
  assert.match(stageFindings(brief(six.map((e) => row(e)), ''), timing)[0].msg, /names no case/);
  assert.match(stageFindings(brief([row('wall')]), timing)[0].msg, /1 of at least 5/);
  assert.match(stageFindings(brief([...six.map((e) => row(e)), row('morph')]), timing)[0].msg, /not in timing\.ts: morph/);
  assert.equal(stageFindings(fs.readFileSync(path.join(ROOT, 'templates', 'film', 'brief.md'), 'utf8'), timing).length, 2, 'the starter has no case and no table yet');
});
