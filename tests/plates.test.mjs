// Old pictures: whose licence lets them in, how old a picture counts as, and which faces are allowed.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {ROOT, which} from '../tools/cli/lib.mjs';
import {creditsPage} from '../tools/photos/credits.mjs';
import {DRAWN_BEFORE, drawn} from '../tools/photos/faces.mjs';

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
