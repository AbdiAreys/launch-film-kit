import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {fontFindings} from '../tools/cli/check-rules.mjs';
import {ROOT, filmIds} from '../tools/cli/lib.mjs';
import {fromBrand, partners, rank, spread} from '../tools/fonts/pick.mjs';
import {STARTER, catalog, filmFontsDir, getFont, parseChoice, readFilmFonts, sha} from '../tools/fonts/store.mjs';
import {covers, readFont} from '../tools/fonts/woff2.mjs';

const {families, like} = catalog();
const starter = (name) => fs.readFileSync(path.join(STARTER, name));

test('woff2: reads the baseline, the weights and the letters out of the file', () => {
  const f = readFont(starter('schibsted-grotesk-latin-wght-normal.woff2'));
  assert.ok(f.ascent > 0.7 && f.ascent < 1.3 && f.descent > 0.1 && f.descent < 0.5);
  assert.deepEqual(f.axes.wght, [400, 900]);
  assert.ok(covers(f.chars, 'a') && covers(f.chars, 'é') && !covers(f.chars, '漢'));
  assert.deepEqual(readFont(starter('ibm-plex-mono-latin-400-normal.woff2')).axes, {});
});

test('catalogue: every family can be downloaded, partners exist, licences are free ones', () => {
  const ids = new Set(families.map((f) => f.id));
  assert.equal(ids.size, families.length, 'no family twice');
  for (const f of families) {
    assert.ok(f.package && /^\d+\.\d+\.\d+$/.test(f.version), `${f.id}: a pinned package`);
    assert.ok(f.axis || f.weights?.length, `${f.id}: its weights`);
    assert.ok(f.jobs.length && f.feel, `${f.id}: a job and a sentence`);
    assert.match(f.license, /OFL|Apache/, `${f.id}: ${f.license}`);
    if (f.width) assert.ok(f.width.length === 2 && f.width[0] <= 100 && f.width[1] >= 100 && f.width[0] < f.width[1], `${f.id}: narrowest and widest, in percent`);
    for (const w of f.with ?? []) assert.ok(ids.has(w), `${f.id} goes with ${w}, which is not there`);
  }
  for (const id of ['anybody', 'archivo', 'mona-sans', 'roboto-flex']) assert.ok(families.find((f) => f.id === id)?.width, `${id} is what stretch recommends`);
  for (const [paid, free] of Object.entries(like)) assert.ok(ids.has(free), `${paid}: ${free}`);
});

test('pick: the words decide, and the shortlist is a real choice', () => {
  const top = (words, n = 8) => spread(rank(families, words), n).map((x) => x.font);
  assert.notDeepEqual(top(['calm', 'outdoors']).map((f) => f.id), top(['urgent', 'industrial']).map((f) => f.id));
  assert.ok(new Set(top(['warm', 'food']).map((f) => f.kind)).size >= 4, 'at least four kinds');
  assert.ok(!top(['clean']).slice(0, 3).some((f) => f.common), 'the common ones do not come first');
  for (const p of partners(families, families.find((f) => f.id === 'young-serif'))) assert.ok(p.worker.jobs.includes('worker'));
  assert.equal(fromBrand(families, like, ['Literata'])[0].free, 'literata');
});

test('store: a choice is a family and its weights; starter fonts need no network', async () => {
  assert.deepEqual(parseChoice('literata:500,500i'), {id: 'literata', weights: [{weight: 500, italic: false}, {weight: 500, italic: true}]});
  assert.throws(() => parseChoice('Young Serif'), /not a font choice/);
  const net = globalThis.fetch;
  globalThis.fetch = () => assert.fail('went to the network');
  try {
    const {font, files} = await getFont(parseChoice('newsreader'));
    assert.equal(font.family, 'Newsreader');
    assert.ok(files.some((f) => f.name === 'newsreader-LICENSE.txt'));
    await assert.rejects(getFont(parseChoice('newsreader:950')), /has no 950/);
  } finally {
    globalThis.fetch = net;
  }
});

test('films: every font file is the locked one, with its licence beside it', () => {
  // zz- films are private trials that git never sees
  for (const id of filmIds().filter((x) => !x.startsWith('zz-'))) {
    const fonts = readFilmFonts(id)?.fonts;
    assert.ok(fonts?.voice, `${id} has a voice`);
    for (const f of Object.values(fonts)) {
      for (const x of f.files) assert.equal(sha(fs.readFileSync(path.join(filmFontsDir(id), x.file))), x.sha256, `${id}: ${x.file}`);
      if (f.id) assert.ok(fs.existsSync(path.join(filmFontsDir(id), `${f.id}-LICENSE.txt`)), `${id}: licence of ${f.family}`);
    }
  }
});

test('check: fonts', () => {
  const font = (o = {}) => ({family: 'Jost', kind: 'geometric', id: 'jost', why: 'Station clocks.', files: [{file: 'jost.woff2', sha256: 'a'}], ...o});
  const look = (o = {}) => fontFindings({film: 'x', fonts: {voice: font()}, files: {'jost.woff2': 'a'}, sources: {'theme.ts': 'const SAY = F.voice;'}, ...o});
  const says = (list, level, re) => assert.ok(list.some((x) => x.level === level && re.test(x.msg)), JSON.stringify(list));
  assert.deepEqual(look(), []);
  // one family is enough, and so are seven
  assert.deepEqual(look({fonts: {voice: font(), hanoi: font({family: 'Phudu'})}, sources: {'theme.ts': 'F.voice; F.hanoi;'}}), []);
  says(look({fonts: null}), 'error', /fonts\.json is missing/);
  says(look({fonts: {worker: font()}, sources: {a: 'F.worker'}}), 'error', /has no voice/);
  says(look({files: {}}), 'error', /missing.*fonts -- fetch x/);
  says(look({files: {'jost.woff2': 'b'}}), 'error', /not the file/);
  says(look({sources: {'theme.ts': "import {loadFont} from '@remotion/google-fonts/Inter'; F.voice"}}), 'error', /from the network/);
  says(look({fonts: {voice: font({why: undefined})}}), 'warn', /No reason/);
  says(look({fonts: {voice: font({why: undefined})}, common: ['Jost']}), 'error', /every second product/);
  says(look({fonts: {voice: font({why: 'Placeholder. Choose.'})}}), 'warn', /starter film/);
  says(look({fonts: {voice: font({kind: 'own'})}}), 'warn', /licence/);
  says(look({voices: {x: 'Jost', y: 'Jost'}}), 'warn', /y already speaks in Jost/);
  // a company's second film speaks in the company's typeface again
  assert.deepEqual(look({voices: {x: 'Jost', y: 'Jost'}, brand: 'jost, from the site'}), []);
  says(look({fonts: {voice: font(), detail: font({family: 'VT323'})}}), 'warn', /nothing uses it/);
  says(look({sources: {'a.tsx': "const t = 'Hà Nội'; F.voice"}, covered: (c) => /[ -~]/.test(c)}), 'warn', /None of the film's fonts has/);
});
