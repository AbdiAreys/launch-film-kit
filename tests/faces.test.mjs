import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {ROOT, which} from '../tools/cli/lib.mjs';
import {faceFindings} from '../tools/cli/check-rules.mjs';
import {facesIn} from '../tools/photos/faces.mjs';
import {creditsPage} from '../tools/photos/credits.mjs';
import {pick, usable} from '../tools/photos/open.mjs';

test('open pictures: only licences that ask for no more than a credit', () => {
  for (const l of ['CC0', 'cc0', 'pdm', 'Public domain', 'by', 'CC BY 4.0', 'CC BY 2.0']) assert.ok(usable(l), l);
  for (const l of ['CC BY-SA 4.0', 'by-nc', 'by-nd', 'GFDL', '', undefined, 'All rights reserved']) assert.ok(!usable(l), String(l));
});

test('open pictures: a museum work must be public domain, and somebody else\'s picture on a NASA page is left out', () => {
  const work = {objectID: 7, title: 'The Horse Fair', objectDate: '1852', artistDisplayName: 'Rosa Bonheur', objectURL: 'https://m/7', primaryImage: 'https://m/7.jpg', isPublicDomain: true};
  assert.equal(pick.art({...work, isPublicDomain: false}), null);
  assert.deepEqual([pick.art(work).art, pick.art(work).license, pick.art(work).user.name], [true, 'CC0', 'Rosa Bonheur']);
  const moon = {data: [{nasa_id: 'A 1', title: 'Moon', center: 'JPL', description: 'Full.'}], links: [{href: 'https://n/A~thumb.jpg'}, {href: 'https://n/A~orig.jpg'}]};
  assert.equal(pick.space(moon).urls.raw, 'https://n/A~orig.jpg');
  assert.equal(pick.space({...moon, data: [{...moon.data[0], description: 'Copyright 2001 Somebody'}]}), null);
});

test('credits: the licence of a picture from elsewhere is on the page', () => {
  assert.match(creditsPage({film: 'x', photos: {horse: {photographer: 'Rosa Bonheur', photo_url: 'https://m/7', source: 'The Met', license: 'CC0'}}, fonts: {}}), /horse: Rosa Bonheur, \[photo\]\(https:\/\/m\/7\), The Met, CC0/);
});

test('people: a photo with a person is asked about, unless it is art or its credit says why it is fine', () => {
  assert.deepEqual(faceFindings({checked: true, hits: []}), []);
  const [hit] = faceFindings({checked: true, hits: [{file: 'public/x/photos/room.jpg', count: 5}]});
  assert.equal(hit.level, 'warn');
  assert.match(hit.msg, /room\.jpg shows 5 people/);
  for (const c of [{art: true}, {people: 'unnamed, from behind, stock licence'}]) assert.deepEqual(faceFindings({checked: true, hits: [{file: 'public/x/photos/room.jpg', count: 1}]}, {room: {file: 'room.jpg', ...c}}), []);
  assert.equal(faceFindings({checked: false, hits: []})[0].level, 'warn');
});

test('people: the photos this kit ships show none', {skip: !which('uv') && 'needs uv'}, () => {
  const photos = ['hourfold', 'press'].flatMap((film) => {
    const dir = path.join(ROOT, 'public', film, 'photos');
    return fs.readdirSync(dir).filter((n) => /\.(jpe?g|png|webp)$/.test(n)).map((n) => path.join(dir, n));
  });
  assert.ok(photos.length > 20);
  assert.deepEqual(facesIn(photos), {checked: true, hits: []});
});

test('icons: only sets that ask for no more than a credit, no company marks, and the outline is read out', async () => {
  const {parts, results} = await import('../tools/icons.mjs');
  const set = (name, spdx, category = 'UI 24px') => ({name, category, author: {name: 'A Person', url: 'https://example.com'}, license: {spdx}});
  const found = results({icons: ['a:bell', 'b:bell', 'c:bell'], collections: {a: set('Good', 'MIT'), b: set('Shared', 'CC-BY-SA-4.0'), c: set('Brand Logos', 'CC0-1.0', 'Logos')}});
  assert.deepEqual(found.map((r) => r.icon), ['a:bell']);
  assert.deepEqual(parts('<svg viewBox="0 0 24 24"><g stroke-width="1.5"><path fill="none" d="M0 0h4"/><path id="x" d="M1 1h2"/></g></svg>'), {box: [0, 0, 24, 24], paths: ['M0 0h4', 'M1 1h2'], stroke: 1.5});
  assert.equal(pick.material(['felt', {name: 'Felt', authors: {'A Person': 'All'}, max_resolution: [8192, 8192]}]).license, 'CC0');
});
