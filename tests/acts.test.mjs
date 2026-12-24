import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath, pathToFileURL} from 'node:url';
import ts from 'typescript';
import {ROOT} from '../tools/cli/lib.mjs';

// The acts are drawn here without a browser: TypeScript turns the .tsx into plain modules, a few lines stand in for Remotion, and
// react-dom writes the markup of any frame.
const REMOTION = `
import React from 'react';
export {Easing, interpolate, spring} from 'real-remotion';
export const Frame = React.createContext(0);
export const useCurrentFrame = () => React.useContext(Frame);
export const useVideoConfig = () => ({width: 1920, height: 1080, fps: 30, durationInFrames: 1000});
export const Freeze = ({frame, children}) => React.createElement(Frame.Provider, {value: frame}, children);
export const AbsoluteFill = ({style, children}) => React.createElement('div', {style: {position: 'absolute', inset: 0, ...style}}, children);
export const delayRender = () => 0, continueRender = () => {}, cancelRender = (e) => { throw e; }, staticFile = (p) => p;
export const Sequence = ({children}) => children;
`;
// a browser measures type; here every letter is half as wide as it is tall
const MEASURE = `export const useWidths = (items) => items.map((m) => m.text.length * 0.5 * Number(/(\\d+)px/.exec(m.font)[1]));`;
registerHooks({
  resolve(spec, context, next) {
    if (spec === 'stub:remotion') return {url: spec, shortCircuit: true};
    if (spec === 'remotion' && context.parentURL?.includes('/src/engine/')) return {url: 'stub:remotion', shortCircuit: true};
    if (spec === 'real-remotion') return next('remotion', {...context, parentURL: import.meta.url});
    if (spec.endsWith('/measure')) return {url: 'stub:measure', shortCircuit: true};
    if (spec.startsWith('.') && context.parentURL?.startsWith('file:') && !path.extname(spec)) {
      const base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), spec);
      const file = ['.ts', '.tsx', '/index.ts'].map((e) => base + e).find((p) => fs.existsSync(p));
      if (file) return {url: pathToFileURL(file).href, shortCircuit: true};
    }
    return next(spec, context.parentURL?.startsWith('stub:') ? {...context, parentURL: import.meta.url} : context);
  },
  load(url, context, next) {
    if (url === 'stub:remotion') return {format: 'module', source: REMOTION, shortCircuit: true};
    if (url === 'stub:measure') return {format: 'module', source: MEASURE, shortCircuit: true};
    if (!/\/src\/engine\/.*\.tsx?$/.test(url)) return next(url, context);
    const source = fs.readFileSync(fileURLToPath(url), 'utf8');
    return {format: 'module', shortCircuit: true, source: ts.transpileModule(source, {compilerOptions: {module: 'esnext', target: 'es2022', jsx: 'react'}}).outputText};
  },
});
const React = (await import('react')).default;
const {renderToStaticMarkup} = await import('react-dom/server');
const {Freeze} = await import('stub:remotion');
const A = await import('../src/engine/acts/index.ts');
const h = React.createElement;
const draw = (el, frame) => renderToStaticMarkup(h(Freeze, {frame}, el)).replace(/-?\d+\.\d+(e-\d+)?/g, (n) => String(Math.round(Number(n) * 100) / 100 || 0));

const dir = path.join(ROOT, 'src', 'engine', 'acts');
const acts = ['Press', 'Pile', 'Opens', 'Dive', 'Taut', 'Swap', 'Wall', 'Close'];
const letters = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'fonts', 'starter', 'letters.json'), 'utf8'));
const PLACE = {x: 200, y: 160, w: 700, h: 700};
const Dot = () => h('i', {'data-thing': 1});
const path2 = [[100, 200], [400, 260], [900, 700]];
const style = {family: 'Any', size: 200, weight: 400, tracking: 0, color: '#111111'};

const SCENES = {
  Press: h(A.Press, {downs: [4], go: 30, Control: Dot, box: PLACE, corner: 0.05, to: A.boxAt(300, 300, 40), grounds: ['#101010', '#e0e0e0'], bands: ['#ff0000']}),
  Pile: h(A.Pile, {font: letters, rows: ['pluck', 'pull', 'tall', 'wide', 'wave'].map((does, i) => ({text: 'Say it', does, ground: '#101010', ink: '#e0e0e0', weight: [110, 600], at: i * 15})), take: {row: 4, letter: 0, at: 80, to: PLACE}}),
  Opens: h(A.Opens, {letter: {font: letters, ch: 'o', box: PLACE, weight: 200}, ink: '#e0e0e0', ground: '#101010', to: A.rect(PLACE), grow: 0, real: 30, edge: {shape: 'roll', from: 'top'}}, h(Dot)),
  Dive: h(A.Dive, {World: Dot, path: path2, going: [[4, 0], [40, 1]], wide: {s: 0.5, x: 500, y: 400}, close: 2, into: 0, back: 60, home: A.FRAME, view: {s: 0.6, x: 500, y: 400}, Rest: Dot, ground: '#101010'}),
  Taut: h(A.Taut, {from: path2, y: 120, ink: ['#ff0000', '#ff0000'], width: [20, 10], tight: 0, plucked: 30, hang: 60, Leaving: Dot, ground: '#101010', thing: h(Dot), box: PLACE}),
  Swap: h(A.Swap, {things: [h(Dot), h(Dot), h(Dot)], at: [4, 30, 45], box: PLACE, grounds: ['#101010', '#404040', '#e0e0e0'], edge: '#ff0000', ways: ['land', 'turn', 'push']}),
  Wall: h(A.Wall, {ground: '#101010', rows: [2, 1], first: 0, last: 2, open: 0, close: 60, swells: [[30, 1]], tiles: [0, 1, 2].map((at) => ({Shot: Dot, at}))}),
  Close: h(A.Close, {thing: h(Dot), from: PLACE, colour: '#404040', mark: {outline: A.rect({x: 0, y: 0, w: 1, h: 1}), Inside: Dot}, ground: '#101010', Trace: Dot, name: 'Name', line: 'A line.', address: 'a.example', styles: {name: style, line: style, address: style}, turn: 0, named: 30, lined: 45, addressed: 60, again: 75}),
};

test('acts: every one is exported and says what it takes over from and what it hands over', () => {
  for (const act of acts) {
    assert.equal(typeof A[act], 'function', act);
    const source = fs.readFileSync(path.join(dir, `${act}.tsx`), 'utf8');
    assert.match(source, new RegExp(`// ${act.toUpperCase()}\\.`), act);
    assert.match(source, /\/\/ Takes over from: /, act);
    assert.match(source, /\/\/ Hands over: /, act);
  }
});

test('acts: none has a colour, a font or a clock of its own', () => {
  for (const file of fs.readdirSync(dir)) {
    const code = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    assert.doesNotMatch(code, /['"`]#[0-9a-f]{3,8}\b|\brgba?\(\s*\d|fontFamily:\s*['"]/i, `${file} has a look`);
    assert.doesNotMatch(code, /Math\.random|Date\.|performance\.|setTimeout|setInterval|transition:/, `${file} is not a function of the frame`);
  }
});

test('acts: any frame can be drawn, whole or between two, before and after everything, with real numbers, and always the same', () => {
  for (const act of acts)
    for (const f of [0, 1, 7, 14.25, 29, 30, 31.5, 45, 62, 75, 81, 90, 119, 600]) {
      const one = draw(SCENES[act], f);
      assert.ok(one.length > 40, `${act} at ${f} draws something`);
      assert.doesNotMatch(one, /NaN|Infinity|undefined/, `${act} at ${f}`);
      assert.equal(draw(SCENES[act], f), one, `${act} at ${f} twice`);
    }
});

test('acts: they rest once they have acted, so the next one can take over', () => {
  for (const act of ['Press', 'Opens', 'Dive', 'Taut', 'Swap', 'Close']) assert.equal(draw(SCENES[act], 400), draw(SCENES[act], 700), act);
});

test('acts: a point of a world is where onScreen says, in the frame and in a window', () => {
  const v = {s: 0.5, x: 1000, y: 600};
  assert.deepEqual(A.onScreen([1000, 600], v), [960, 540]);
  assert.deepEqual(A.onScreen([1200, 600], v, {x: 640, y: 0, w: 1280, h: 860}), [1380, 430]);
  const [from, to] = [{s: 0.5, x: 0, y: 0}, {s: 2, x: 100, y: 50}];
  assert.deepEqual(A.viewed(from, to, 0), from);
  assert.deepEqual(A.viewed(from, to, 1), to);
});

test('acts: boxes and lines keep their ends', () => {
  const [a, b] = [{x: 0, y: 0, w: 100, h: 50}, {x: 300, y: 200, w: 40, h: 40}];
  assert.deepEqual(A.between(a, b, 0), a);
  assert.deepEqual(A.between(a, b, 1), b);
  assert.deepEqual(A.upTo(path2, 1).at(-1), path2.at(-1));
  assert.deepEqual(A.pointAt(path2, 0), path2[0]);
});
