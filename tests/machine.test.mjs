import assert from 'node:assert/strict';
import test from 'node:test';
import {canRender3d, isSmall} from '../tools/cli/machine.mjs';

const blender = {exe: 'blender', version: {major: 4, minor: 5, text: '4.5'}};
const big = {gpu: 'RTX 5070', vram: 8, mac: false, ram: 32, cores: 16, blender};

test('machine: rendered 3D is offered only where it can be made', () => {
  assert.equal(canRender3d(big).ok, true);
  assert.equal(canRender3d({...big, gpu: null, mac: true}).ok, true);
  assert.equal(canRender3d({...big, gpu: null}).ok, false);
  assert.equal(canRender3d({...big, vram: 4}).ok, false);
  assert.equal(canRender3d({...big, gpu: null, mac: true, ram: 8}).ok, false);
  assert.match(canRender3d({...big, blender: null}).why, /not installed/);
  assert.match(canRender3d({...big, blender: {version: {major: 3, minor: 6, text: '3.6'}}}).why, /too old/);
});

test('machine: a small computer is told to render light', () => {
  assert.equal(isSmall(big), false);
  assert.equal(isSmall({...big, cores: 4}), true);
  assert.equal(isSmall({...big, ram: 8}), true);
});
