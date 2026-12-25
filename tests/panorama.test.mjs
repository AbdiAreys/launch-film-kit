import assert from 'node:assert/strict';
import test from 'node:test';
import {pick} from '../tools/photos/open.mjs';
import {high, lookRound, panorama, viewArgs} from '../tools/photos/panorama.mjs';

test('place: a photograph all the way round is offered with who made it and its licence', () => {
  const p = pick.place(['old_hall', {name: 'Old Hall', authors: {'A Person': 'All'}, categories: ['indoor'], tags: ['wood'], max_resolution: [16384, 8192]}]);
  assert.equal(p.user.name, 'A Person');
  assert.match(JSON.stringify(p), /polyhaven\.com\/a\/old_hall/);
  assert.match(JSON.stringify(p), /CC0/);
});

test('view: the height of a view follows from its width, so nothing is stretched', () => {
  assert.ok(Math.abs(high(90, 100, 100) - 90) < 1e-9);
  assert.ok(Math.abs(high(70) - 43.0) < 0.2);
  assert.match(viewArgs('a.jpg', {yaw: 40, pitch: -5, wide: 70}).join(' '), /h_fov=70:v_fov=4\d\.\d+:yaw=40:pitch=-5:w=2560:h=1440/);
  assert.equal(lookRound('a.jpg').join(' ').match(/v360/g).length, 12);
});

test('panorama: a name that is not one never reaches the network or the disk', async () => {
  await assert.rejects(panorama({raw: '.', id: '../x'}), /Name a place/);
});
