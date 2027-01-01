// Old pictures: whose licence lets them in, how old a picture counts as, and which faces are allowed.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {ROOT, which} from '../tools/cli/lib.mjs';
import {creditsPage} from '../tools/photos/credits.mjs';
import {DRAWN_BEFORE, drawn} from '../tools/photos/faces.mjs';
import {FRAME, layOf} from '../tools/photos/place.mjs';

test('plates: a drawn face passes only with a year from before photography', () => {
  assert.ok(drawn({year: 1540}));
  for (const credit of [{year: 1840}, {year: 2012}, {year: '1540'}, {year: null}, {}, undefined]) assert.ok(!drawn(credit), JSON.stringify(credit));
  const twin = /^DRAWN_BEFORE = (\d+)/m.exec(fs.readFileSync(path.join(ROOT, 'tools/photos/unsplash.py'), 'utf8'))[1];
  assert.equal(Number(twin), DRAWN_BEFORE, 'faces.mjs and unsplash.py have the same year');
});

test('plates: the credits page names the collection, the licence and the year', () => {
  const page = creditsPage({film: 'x', fonts: {}, photos: {dial: {photographer: 'Peter Apian', photo_url: 'https://example.org/1', source: 'Wikimedia Commons', license: 'CC0', year: 1540}}});
  assert.match(page, /- dial: Peter Apian, \[photo\]\(https:\/\/example\.org\/1\), Wikimedia Commons, CC0, 1540/);
});

test('plates: only free pictures that are large enough are kept, and a new scan is not taken for an old work', {skip: !which('uv') && 'needs uv'}, () => {
  const code = `
import json, sys
sys.path.insert(0, 'tools/photos')
from plates import from_cleveland, from_commons, year
page = lambda licence='Public domain', w=2000, mime='image/jpeg', date='1540': {'pageid': 7, 'title': 'File:Dial.jpg', 'imageinfo': [{'width': w, 'height': 900, 'mime': mime,
  'url': 'u', 'thumburl': 't', 'descriptionurl': 'd', 'extmetadata': {'LicenseShortName': {'value': licence}, 'Artist': {'value': '<a href="x">Peter&nbsp;Apian</a>'}, 'DateTimeOriginal': {'value': date}}}]}
size = {'width': '3400', 'height': '2000', 'url': 'p'}
work = lambda licence='CC0', images={'print': size, 'web': size}: {'id': 9, 'share_license_status': licence, 'images': images, 'creation_date_latest': 1699, 'title': 'Lock', 'type': 'Print', 'url': 'd', 'creators': []}
old = from_commons(page())
print(json.dumps({'old': [old['id'], old['year'], old['user']['name'], old['source']], 'free': [bool(from_commons(page(licence=x))) for x in ('CC0', 'CC BY-SA 4.0', 'Copyrighted free use', '')],
  'size': [bool(from_commons(page(w=1200))), bool(from_commons(page(mime='image/tiff'))), bool(from_commons(page(mime='image/tiff', w=5000)))],
  'year': [year('<time>1540</time>'), year('1540, photographed 2012-03-04'), year('16th century'), year(None)],
  'museum': [from_cleveland(work())['year'], from_cleveland(work('Copyrighted')), from_cleveland(work(images={'web': size}))]}))`;
  const r = spawnSync('uv', ['run', '--quiet', '--with', 'pillow', '--with', 'opencv-python-headless', '--with', 'numpy', 'python', '-c', code], {cwd: ROOT, encoding: 'utf8', env: {...process.env, LF_RAW_DIR: path.join(ROOT, 'out', 'test-raw')}});
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), {
    old: ['c0000000007', 1540, 'Peter Apian', 'Wikimedia Commons'], free: [true, false, false, false], size: [false, false, true], year: [1540, 2012, null, null], museum: [1699, null, null],
  });
});

test('plates: a strong picture stands before a page of small grey lines', {skip: !which('uv') && 'needs uv'}, () => {
  const code = `
import os, sys
sys.path.insert(0, 'tools/photos')
from PIL import Image, ImageDraw
from plates import RAW, strength
os.makedirs(os.path.join(RAW, 'thumbs'), exist_ok=True)
lines = Image.new('RGB', (400, 300), (236, 230, 214)); d = ImageDraw.Draw(lines)
[d.line((0, y, 400, y), fill=(120, 116, 108)) for y in range(4, 300, 9)]
bold = Image.new('RGB', (400, 300), (24, 40, 66)); ImageDraw.Draw(bold).ellipse((90, 40, 310, 260), fill=(214, 92, 40))
for name, im in (('lines', lines), ('bold', bold)): im.save(os.path.join(RAW, 'thumbs', name + '.jpg'))
a, b = strength({'id': 'bold'}), strength({'id': 'lines'})
print(a > b + 1)`;
  const raw = fs.mkdtempSync(path.join(os.tmpdir(), 'plates-'));
  test.after(() => fs.rmSync(raw, {recursive: true, force: true}));
  const r = spawnSync('uv', ['run', '--quiet', '--with', 'pillow', '--with', 'opencv-python-headless', '--with', 'numpy', 'python', '-c', code], {cwd: ROOT, encoding: 'utf8', env: {...process.env, LF_RAW_DIR: raw}});
  assert.equal(r.stdout.trim(), 'True', r.stderr);
});

test('place: the shape of every picture lands on the same spot at the same size', () => {
  const at = [1180, 540, 430];
  for (const [size, shape] of [[{w: 4000, h: 3000}, [0.47, 0.5, 0.15]], [{w: 6000, h: 2800}, [0.6, 0.45, 0.09]]]) {
    const {box: [l, t, r, b], problem} = layOf(size, shape, at);
    assert.equal(problem, undefined);
    const k = FRAME.w / (r - l);
    assert.ok(Math.abs(k - FRAME.h / (b - t)) < 1e-6, 'the picture is not stretched');
    const found = [(shape[0] * size.w - l) * k, (shape[1] * size.h - t) * k, shape[2] * size.w * k];
    found.forEach((v, i) => assert.ok(Math.abs(v - at[i]) < 0.01, `${found}`));
  }
});

test('place: a picture that ends too early is refused, with the radius that would fill the frame', () => {
  const size = {w: 2000, h: 2200};
  const shape = [0.5, 0.4, 0.25];
  const {problem, need} = layOf(size, shape, [960, 540, 200]);
  assert.match(problem, /missing: left \d+ px, top \d+ px, right \d+ px/);
  assert.ok(layOf(size, shape, [960, 540, need]).box, 'and that radius does');
  assert.ok(layOf(size, shape, [960, 540, need - 3]).problem, 'and a smaller one does not');
});

test('photos: a part of a picture keeps the credit of the whole, and a part that is no part is refused', {skip: !which('uv') && 'needs uv'}, () => {
  const raw = fs.mkdtempSync(path.join(os.tmpdir(), 'crop-'));
  const photos = (...a) => spawnSync(process.execPath, ['tools/cli/photos.mjs', ...a], {cwd: ROOT, encoding: 'utf8', env: {...process.env, LF_RAW_DIR: raw}});
  try {
    const made = spawnSync('uv', ['run', '--quiet', '--with', 'pillow', 'python', '-c', "import sys; from PIL import Image; Image.new('RGB', (400, 200), (90, 20, 20)).save(sys.argv[1])", path.join(raw, 'hands_c0123456789.jpg')], {encoding: 'utf8'});
    assert.equal(made.status, 0, made.stderr);
    fs.writeFileSync(path.join(raw, 'hands_c0123456789.jpg.json'), JSON.stringify({photographer: 'Somebody', year: 1700}));
    const good = photos('crop', 'hands', '0.25,0,0.75,0.5', 'left-hand');
    assert.equal(good.status, 0, good.stderr);
    assert.match(good.stdout, /200x100/);
    assert.equal(JSON.parse(fs.readFileSync(path.join(raw, 'left-hand_c0123456789.jpg.json'), 'utf8')).photographer, 'Somebody');
    for (const [part, name] of [['0.7,0,0.2,1', 'x'], ['0,0,1', 'x'], ['0,0,1200,900', 'x'], ['0,0,1,1', '']]) assert.equal(photos('crop', 'hands', part, name).status, 1, part);
  } finally {
    fs.rmSync(raw, {recursive: true, force: true});
  }
});

test('plates: what nobody wants to look at is left out, and what only sounds like it stays', {skip: !which('uv') && 'needs uv'}, () => {
  const out = ['Muscles of the neck, tongue and jaws. Colour mezzotint', 'Surgical instruments for the ear', 'Anatomical fugitive sheet', 'The wound of a soldier', 'Adolf Hitler at the parliament', 'A slave market'];
  const stay = ['Ear trumpet, tortoiseshell', 'The Tower of Babel', 'Study of a hand pointing', 'Skulls', 'Executive desk', 'Mussels, still life', 'Slavic costume', 'Court lady singing'];
  const code = `import json, sys\nsys.path.insert(0, 'tools/photos')\nfrom plates import UNWANTED\nprint(json.dumps([bool(UNWANTED.search(t)) for t in json.loads(sys.argv[1])]))`;
  const r = spawnSync('uv', ['run', '--quiet', '--with', 'pillow', '--with', 'numpy', '--with', 'opencv-python-headless', 'python', '-c', code, JSON.stringify([...out, ...stay])], {cwd: ROOT, encoding: 'utf8'});
  assert.equal(r.status, 0, r.stderr);
  const gone = JSON.parse(r.stdout);
  for (const [i, t] of [...out, ...stay].entries()) assert.equal(gone[i], out.includes(t) || t === 'Skulls', t);
});

test('plates: a busy collection is not an empty answer', {skip: !which('uv') && 'needs uv'}, () => {
  const raw = fs.mkdtempSync(path.join(os.tmpdir(), 'plates-'));
  const code = `
import sys
sys.path.insert(0, 'tools/photos')
import plates
def busy(q): raise RuntimeError('Search is currently too busy')
plates.commons = busy
for n in ('met', 'chicago', 'cleveland', 'wellcome'): setattr(plates, n, lambda q: [])
plates.search('sisyphus', 'sisyphus')
`;
  const r = spawnSync('uv', ['run', '--quiet', '--with', 'pillow', '--with', 'opencv-python-headless', '--with', 'numpy', 'python', '-c', code], {cwd: ROOT, encoding: 'utf8', env: {...process.env, LF_RAW_DIR: raw}});
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /This is not a no: 1 of 5 collections did not answer/);
  assert.deepEqual(fs.readdirSync(raw), []);
  fs.rmSync(raw, {recursive: true, force: true});
});
