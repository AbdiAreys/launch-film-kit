// The contact sheet, the pick record, the memory log line and pick resolution on made-up devices.
import assert from 'node:assert/strict';
import test from 'node:test';
import {contactHtml, esc, logLine, pickRecord, resolvePick} from './sheet.mjs';

const devices = [
  {id: 'D1', device: 'The colon is also a pair of eyes <script>'},
  {id: 'D2', device: 'Encrypting is also conjugating a verb'},
  {id: 'D3', device: 'The footer is also a signed postcard'},
];
const strikes = new Map([
  ['D1', 'first three ideas'],
  ['D2', 'matches the obvious film: "A padlock spins"'],
]);

test('contact html: 4-across grid, relative images, escaped text, struck dimmed, next step at the top', () => {
  const html = contactHtml({
    film: 'demo',
    devices,
    strikes,
    files: {D1: 'D1.jpg', D2: 'stills/D2&3.jpg', D3: 'D3.jpg'},
  });
  assert.match(html, /grid-template-columns: repeat\(4,/);
  assert.match(html, /<figure class="struck"><img src="D1\.jpg" alt="D1">/);
  assert.match(html, /<figure class="struck"><img src="stills\/D2&amp;3\.jpg"/);
  assert.match(html, /<figure><img src="D3\.jpg"/);
  assert.ok(html.includes('struck: first three ideas'));
  assert.ok(html.includes('struck: matches the obvious film: &quot;A padlock spins&quot;'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('figure.struck { opacity: 0.45; }'));
  assert.ok(html.includes('npm run pick -- demo D3'));
  assert.ok(html.indexOf('npm run pick') < html.indexOf('<div class="grid">'));
  assert.match(html, /border-radius: 0/);
  assert.match(html, /font-family: system-ui/);
  assert.match(html, /background: #fff/);
});

test('contact html: accepts a Map of files and shows a placeholder when a still is missing', () => {
  const html = contactHtml({film: 'demo', devices, strikes: new Map(), files: new Map([['D2', 'D2.jpg']])});
  assert.ok(html.includes('<img src="D2.jpg"'));
  assert.ok(html.includes('no still rendered'));
  assert.ok(html.includes('npm run pick -- demo D1,D2,D3'));
  assert.equal((html.match(/class="struck"/g) ?? []).length, 0);
});

test('esc: escapes every HTML metacharacter', () => {
  assert.equal(esc(`<a href="x">&'`), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
});

test('pick record: one JSON line in the spec shape, no trailing newline', () => {
  const line = pickRecord({
    film: 'demo',
    picked: ['D3'],
    rejected: ['D1', 'D2'],
    devices: {D1: 'one', D2: 'two', D3: 'The footer is also a signed postcard'},
    at: '2026-12-20T10:00:00.000Z',
  });
  assert.equal(line.includes('\n'), false);
  assert.deepEqual(JSON.parse(line), {
    at: '2026-12-20T10:00:00.000Z',
    film: 'demo',
    picked: ['D3'],
    rejected: ['D1', 'D2'],
    devices: {D3: 'The footer is also a signed postcard'},
  });
  const fromArray = JSON.parse(pickRecord({film: 'demo', picked: ['D1', 'D2'], rejected: [], devices, at: '2026-01-01T00:00:00.000Z'}));
  assert.deepEqual(fromArray.devices, {D1: devices[0].device, D2: devices[1].device});
});

test('log line: date | film | sentence', () => {
  assert.equal(logLine({film: 'demo', device: 'The colon is also a pair of eyes', date: '2026-12-20'}), '2026-12-20 | demo | The colon is also a pair of eyes');
});

test('resolve pick: default rejected is every alive device not picked', () => {
  const r = resolvePick(devices, strikes, ['D3']);
  assert.deepEqual(r, {picked: ['D3'], rejected: [], errors: []});
  const more = [...devices, {id: 'D4', device: 'fresh'}];
  const r2 = resolvePick(more, strikes, ['D3']);
  assert.deepEqual(r2.picked, ['D3']);
  assert.deepEqual(r2.rejected, ['D4']);
  assert.deepEqual(r2.errors, []);
});

test('resolve pick: explicit rejected is kept and duplicates are removed', () => {
  const r = resolvePick(devices, strikes, ['D3', 'D3'], ['D3', 'D3']);
  assert.deepEqual(r.picked, ['D3']);
  assert.deepEqual(r.rejected, ['D3']);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /both picked and rejected/);
});

test('resolve pick: unknown ids are errors', () => {
  const r = resolvePick(devices, strikes, ['D9'], ['D8']);
  assert.equal(r.errors.length, 2);
  assert.ok(r.errors.some((e) => e.includes('D9')));
  assert.ok(r.errors.some((e) => e.includes('D8')));
});

test('resolve pick: picking a struck device is an error naming the reason', () => {
  const r = resolvePick(devices, strikes, ['D1']);
  assert.equal(r.picked.length, 1);
  assert.equal(r.errors.length, 1);
  assert.ok(r.errors[0].includes('D1'));
  assert.ok(r.errors[0].includes('first three ideas'));
  const r2 = resolvePick(devices, strikes, ['D2']);
  assert.ok(r2.errors[0].includes('matches the obvious film'));
});
