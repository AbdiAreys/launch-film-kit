import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {ROOT, which} from '../tools/cli/lib.mjs';
import {faceFindings} from '../tools/cli/check-rules.mjs';
import {facesIn, personWord} from '../tools/photos/faces.mjs';

test('faces: a search for a person is recognised, a search for a thing is not', () => {
  for (const q of ['nurse portrait natural light', 'happy woman laptop', 'team of people', 'Two founders', 'babies']) assert.ok(personWord(q), q);
  for (const q of ['server rack blue light', 'desk at night', 'mandarin orange', 'clock dial', 'interface', 'surface of water', 'old clock face closeup', 'the face of a cliff', 'rock face in snow', 'architectural model', 'model railway bridge']) assert.equal(personWord(q), null, q);
  for (const q of ['woman beside a clock face', 'fashion model', 'face in a watch shop']) assert.ok(personWord(q), q);
});

test('faces: a photo with a face is an error, and not having looked is said out loud', () => {
  assert.deepEqual(faceFindings({checked: true, hits: []}), []);
  const [hit] = faceFindings({checked: true, hits: [{file: 'public/x/photos/room.jpg', count: 5}]});
  assert.equal(hit.level, 'error');
  assert.match(hit.msg, /room\.jpg shows 5 faces/);
  assert.equal(faceFindings({checked: false, hits: []})[0].level, 'warn');
});

test('faces: the photos this kit ships have none', {skip: !which('uv') && 'needs uv'}, () => {
  const photos = ['hourfold', 'press'].flatMap((film) => {
    const dir = path.join(ROOT, 'public', film, 'photos');
    return fs.readdirSync(dir).filter((n) => /\.(jpe?g|png|webp)$/.test(n)).map((n) => path.join(dir, n));
  });
  assert.ok(photos.length > 20);
  assert.deepEqual(facesIn(photos), {checked: true, hits: []});
});
