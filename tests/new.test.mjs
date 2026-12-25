import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';
import {ROOT} from '../tools/cli/lib.mjs';
import {BOARDS, QUESTIONS, SAYS} from '../tools/start/start.mjs';
import {boardIndex} from '../tools/start/boards.mjs';
import {SHAPES, barsFor, fill, layout, newFilm, tokens} from '../tools/cli/new.mjs';

const shapes = Object.keys(SHAPES);
// a folder that looks like a checkout: the engine's grid maths, which every timing.ts imports
const checkout = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-new-'));
  fs.mkdirSync(path.join(root, 'src', 'engine'), {recursive: true});
  fs.copyFileSync(path.join(ROOT, 'src', 'engine', 'grid.ts'), path.join(root, 'src', 'engine', 'grid.ts'));
  return root;
};
// the slate starts from boards somebody picked, so its film needs those first
const approved = (root, id) => {
  const dir = path.join(root, 'films', id);
  const says = SAYS.map((s) => `- **${s}:** ${s === 'Leans' ? 'tech' : s === 'Look' ? 'tech' : `${s} ID`}`).join('\n');
  const write = (f, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, f)), {recursive: true});
    fs.writeFileSync(path.join(dir, f), text);
  };
  write('brief.md', `${QUESTIONS.map((q) => `**${q.field}:** ${q.field === 'Direction' ? 'tech' : 'yes'}`).join('\n')}\n**Answered by:** owner\n**In their words:** make it feel like three in the morning\n\n## What the film shows\n\n1. a lid\n2. a shelf\n3. a key\n4. a queue\n`);
  write('kit/KIT.md', '## Mark\n\nA dot.\n');
  write('explore/EXPLORE.md', `- **The average:** a floating window\n${['A', 'B', 'C'].map((x) => `## ${x}. Way ${x}\n${says.replaceAll('ID', x)}`).join('\n')}\n`);
  write('explore/shown.json', JSON.stringify({boards: {A: BOARDS, B: BOARDS, C: BOARDS}}));
  write('explore/pick.json', JSON.stringify({picked: 'B', by: 'owner', move: 96}));
  for (const x of ['A', 'B', 'C']) write(`explore/boards/${x}.tsx`, 'export const LOOK = {};\n');
  write('explore/boards/index.ts', boardIndex(['A', 'B', 'C']));
};
const make = (choice) => {
  if (choice.shape === 'slate') approved(choice.root, choice.id);
  return newFilm(choice);
};
const matches = (pattern, id) => new RegExp(`^${pattern.replace(/\./g, '\\.').replace(/\*/g, '[^.]+')}$`).test(id);

test('new: copies the starter film in each shape, fills every token, leaves none behind', () => {
  for (const shape of shapes) {
    const root = checkout();
    const dir = path.join(root, 'films', 'northwind');
    const files = make({root, id: 'northwind', name: 'Northwind "Pro"', shape});
    const own = shape === 'slate' ? ['slate/B.tsx', 'slate/index.ts'] : ['placeholder.tsx', 'letters.json', 'brief.md'];
    for (const f of [...own, 'product.tsx', 'timing.ts', 'fonts.json', 'Film.tsx', 'index.ts', 'banned.txt', 'sound/score.json', 'sound/cues.json', 'sound/foley.json']) assert.ok(files.includes(f), `${shape}: ${f} is copied`);
    assert.ok(!files.some((f) => /^(direction|blender|shapes)\//.test(f)), 'the folders only some films need stay out');
    for (const f of files) assert.doesNotMatch(fs.readFileSync(path.join(dir, f), 'utf8'), /__[A-Z_0-9]+__/, `${shape}: ${f} has no unfilled token`);
    assert.match(fs.readFileSync(path.join(dir, 'product.tsx'), 'utf8'), /NAME = "Northwind \\"Pro\\""/);
    assert.match(fs.readFileSync(path.join(dir, 'index.ts'), 'utf8'), /id: 'northwind'/);
    const {fonts} = JSON.parse(fs.readFileSync(path.join(dir, 'fonts.json'), 'utf8'));
    for (const f of Object.values(fonts)) for (const x of f.files) assert.ok(fs.existsSync(path.join(root, 'public', 'northwind', 'fonts', x.file)), `${x.file} comes with the film`);
  }
});

test('new: timing, score and cues are clean in every shape, tempo and length it accepts', async () => {
  const grid = await import(pathToFileURL(path.join(ROOT, 'src', 'engine', 'grid.ts')).href);
  for (const shape of shapes)
    for (const bpm of [120, 150]) {
      const [few, many] = barsFor(bpm);
      for (let bars = few; bars <= many; bars++) {
        const root = checkout();
        const dir = path.join(root, 'films', 'x');
        const what = `${shape}, ${bpm} BPM, ${bars} bars`;
        make({root, id: 'x', shape, bpm, bars});
        const {TIMING} = await import(pathToFileURL(path.join(dir, 'timing.ts')).href);
        assert.deepEqual(grid.timingProblems(TIMING), [], what);
        assert.deepEqual(grid.bareCuts(TIMING), [], `${what}: every cut carries something over`);
        assert.equal(TIMING.grid.total, grid.makeGrid(bpm, bars).total);
        const events = Object.keys(grid.filmEvents(TIMING));
        for (const [id, s] of Object.entries(TIMING.shots)) for (const v of Object.values(s.events)) if (Array.isArray(v)) assert.ok(v.every((x, i) => !i || x > v[i - 1]), `${what}: ${id} has one event at a time`);
        const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, 'sound', f), 'utf8'));
        const [score, cues, foley] = [read('score.json'), read('cues.json'), read('foley.json')];
        assert.equal(Object.keys(score.chords).length, bars, `${what}: a chord for every bar`);
        for (const c of Object.values(score.chords)) assert.ok(score.voicings[c], `${what}: ${c} has a voicing`);
        for (const [name, t] of Object.entries(score.tracks)) {
          for (const at of Object.keys(t.play)) assert.match(at, /^\d+(-\d+)?$/, `${what}: ${name}`);
          for (const on of Object.keys(t.on ?? {})) assert.ok(events.includes(on), `${what}: ${name} plays on ${on}`);
        }
        const said = [...cues.cues.map((c) => c.on), ...Object.keys(cues.silent)];
        for (const e of events) assert.equal(said.filter((p) => matches(p, e)).length, 1, `${what}: ${e} has a sound or a reason, once`);
        for (const p of said) assert.ok(events.some((e) => matches(p, e)), `${what}: ${p} is an event`);
        for (const c of cues.cues) assert.ok(foley.sounds[c.play], `${what}: ${c.play} is in foley.json`);
      }
    }
});

test('new: the shapes open, go and stand differently', () => {
  assert.equal(new Set(shapes.map((s) => Object.keys(SHAPES[s].least)[0])).size, shapes.length, 'every opening is its own');
  assert.equal(new Set(shapes.map((s) => Object.keys(SHAPES[s].least).join())).size, shapes.length, 'and every order');
  for (const s of shapes) for (const bars of [15, 18, 22]) assert.equal(Object.values(layout(s, bars)).reduce((a, b) => a + b), bars);
});

test('new: refuses a taken name, a bad name, no shape, a tempo or a length the film cannot have', () => {
  const root = checkout();
  const film = {root, id: 'a', shape: 'words', bpm: 120, bars: 14};
  newFilm(film);
  assert.throws(() => newFilm(film), /films\/a already exists/);
  assert.throws(() => newFilm({...film, id: 'Bad Name'}), /not a usable film name/);
  assert.throws(() => newFilm({...film, id: 'b', shape: undefined}), /Say what the product is with --shape: slate/);
  assert.throws(() => newFilm({...film, id: 'b', shape: 'toString'}), /There is no shape "toString"/);
  assert.throws(() => newFilm({...film, id: 'b', bpm: 130}), /Use 120 or 150/);
  assert.throws(() => newFilm({...film, id: 'b', bpm: 100}), /Use 120 or 150/);
  assert.throws(() => newFilm({...film, id: 'b', bars: 9}), /they last 18\.0 s.*12 to 18 bars/);
  assert.throws(() => newFilm({...film, id: 'b', bpm: 150, bars: 30}), /15 to 22 bars/);
  assert.throws(() => newFilm({...film, id: 'b', shape: 'slate', bpm: undefined, bars: undefined}), /Nobody has picked a direction for "b"/);
  assert.ok(!fs.existsSync(path.join(root, 'films', 'b')), 'a refusal leaves nothing behind');
});

test('tokens and fill', () => {
  const t = tokens({id: 'abc', shape: 'screen', bpm: 120, bars: 12});
  assert.equal(t.NAME, 'Abc');
  assert.equal(t.DIVE, '3');
  assert.equal(t.R_DIVE, '3-5');
  assert.equal(t.HOLE, '4:3');
  assert.equal(t.HOLE_AT, '4:2');
  assert.equal(fill('__ID__ __NOPE__ __N_DIVE__', t), 'abc __NOPE__ 3');
});

test('a credits page lists photographs and fonts, and keeps what was written by hand', async () => {
  const {creditsPage, ELSE} = await import('../tools/photos/credits.mjs');
  const photos = {kettle: {photographer: 'A Person', photographer_url: 'https://example.com/a', photo_url: 'https://example.com/p', source: 'Unsplash'}};
  const first = creditsPage({film: 'demo', photos, fonts: {voice: {family: 'Some Sans', license: 'OFL-1.1'}}});
  assert.match(first, /kettle: \[A Person\]/);
  assert.match(first, /Some Sans, OFL-1\.1/);
  const again = creditsPage({film: 'demo', photos: {}, fonts: {}, old: `${first}\n- The oak table: Poly Haven, CC0\n`});
  assert.ok(again.includes(ELSE) && again.includes('The oak table'), 'the hand-written line is still there');
  assert.ok(!again.includes('kettle'), 'a photo that has gone is gone');
});
