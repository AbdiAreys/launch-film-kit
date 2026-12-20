import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseCleanOptions} from './clean.mjs';
import {parsePieceScale} from './piece.mjs';
import {parseCrop, checkUrl} from './page.mjs';
import {buildTimeline, cursorAtFrame, easeInOut, parseScript} from './timeline.mjs';
import {probeVideo} from './video.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const NODE = process.execPath;
const CAPTURE = path.join(ROOT, 'tools', 'cli', 'capture.mjs');
const FIXTURE = pathToFileURL(path.join(ROOT, 'tools', 'capture', 'fixture.html')).href;
const FILM = 'hourfold';

const runCli = (args) => spawnSync(NODE, [CAPTURE, ...args], {cwd: ROOT, encoding: 'utf8', windowsHide: true, maxBuffer: 16 << 20});

test('script parser fills defaults and rejects bad steps', () => {
  const s = parseScript({
    url: 'https://example.test/page',
    steps: [{wait: 0.4}, {move: '#q', over: 0.5}, {click: '#q'}, {type: 'hi', cps: 10}, {key: 'Enter'}, {scroll: 600, over: 0.8}, {waitFor: '.result'}],
  });
  assert.deepEqual(s.size, [1600, 900]);
  assert.equal(s.scale, 2.4);
  assert.equal(s.fps, 60);
  assert.equal(s.steps.length, 7);
  assert.deepEqual(s.steps[3], {type: 'hi', cps: 10});
  assert.equal(parseScript({url: 'file:///tmp/a.html', steps: []}).fps, 60);
  assert.throws(() => parseScript({url: 'javascript:alert(1)', steps: []}), /http, https and file/);
  assert.throws(() => parseScript({url: 'https://x.test', steps: [{wait: 1, click: '#a'}]}), /exactly one/);
  assert.throws(() => parseScript({url: 'https://x.test', steps: [{click: '#a', over: 1}]}), /does not take over/);
  assert.throws(() => parseScript({url: 'https://x.test', steps: [{type: 'a', cps: 0}]}), /cps/);
  assert.throws(() => parseScript({url: 'https://x.test', steps: [{wat: 1}]}), /exactly one/);
  assert.throws(() => parseScript({url: 'https://x.test', steps: [{wait: 1, wat: 2}]}), /unknown key/);
  assert.equal(checkUrl('file:///a/b.html'), 'file:///a/b.html');
  assert.throws(() => checkUrl('data:text/html,hi'), /Only http, https and file/);
  assert.equal(parsePieceScale('2.4'), 2.4);
  assert.throws(() => parsePieceScale('5'), /between 2\.4 and 4/);
  assert.deepEqual(parseCrop('10,20,640,400'), {x: 10, y: 20, w: 640, h: 400});
  assert.throws(() => parseCrop('1,2,3'), /four numbers/);
  assert.deepEqual(parseCleanOptions({from: '1', to: '2.5', fps: '30', crop: '0,0,640,400'}), {
    from: 1,
    to: 2.5,
    fps: 30,
    crop: {x: 0, y: 0, w: 640, h: 400},
  });
  assert.throws(() => parseCleanOptions({from: '2', to: '1'}), /later than --from/);
});

test('timeline: cursor path eases to targets, click presses, typing and keys land on exact frames', () => {
  const script = parseScript({
    url: 'https://example.test/',
    size: [1000, 600],
    fps: 10,
    name: 'demo',
    steps: [
      {wait: 0.2},
      {move: '#q', over: 0.4},
      {click: '#q'},
      {type: 'ab', cps: 5},
      {key: 'Enter'},
      {scroll: 100, over: 0.5},
      {waitFor: '.result'},
    ],
  });
  const timeline = buildTimeline(script, {'#q': {x: 300, y: 200}});
  assert.equal(timeline.frames, 16);
  assert.equal(timeline.cursor.length, 16);
  // wait 2 frames at the centre, then 4 frames of eased movement, ending at the target on frame 6
  assert.deepEqual(timeline.cursor[2], {x: 500, y: 300, pressed: false});
  const mid = easeInOut(0.5);
  assert.equal(timeline.cursor[4].x, Math.round((500 + (300 - 500) * mid) * 100) / 100);
  assert.deepEqual(timeline.cursor[6], {x: 300, y: 200, pressed: true});
  assert.equal(timeline.cursor[7].pressed, false);
  const clicks = timeline.events.filter((e) => e.type === 'click');
  assert.deepEqual(clicks, [{frame: 6, type: 'click', x: 300, y: 200, selector: '#q'}]);
  const keys = timeline.events.filter((e) => e.type === 'key');
  assert.deepEqual(
    keys.map((e) => [e.frame, e.key]),
    [
      [6, 'a'],
      [8, 'b'],
      [10, 'Enter'],
    ],
  );
  const scrolls = timeline.actions.flat().filter((a) => a.type === 'scroll');
  assert.equal(scrolls.reduce((sum, a) => sum + a.deltaY, 0), 100);
  assert.equal(scrolls[0].x, 300);
  assert.equal(timeline.actions.flat().at(-1).type, 'waitFor');
  assert.ok(timeline.actions[6].some((a) => a.type === 'click'));
  const half = cursorAtFrame(timeline.cursor, 4.5);
  assert.equal(half.x, (timeline.cursor[4].x + timeline.cursor[5].x) / 2);
  assert.equal(half.pressed, timeline.cursor[4].pressed);
  assert.deepEqual(cursorAtFrame(timeline.cursor, -4), timeline.cursor[0]);
});

test('play, piece, clean and look against the local fixture', async (t) => {
  const dir = path.join(ROOT, 'public', FILM, 'captures');
  const manifest = path.join(dir, 'captures.json');
  const originalManifest = fs.existsSync(manifest) ? fs.readFileSync(manifest) : null;
  const names = ['fixture-play', 'fixture-card', 'fixture-clean'];
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-capture-test-'));
  t.after(() => {
    for (const n of names) {
      for (const ext of ['.mp4', '.json', '.png']) fs.rmSync(path.join(dir, n + ext), {force: true});
    }
    if (originalManifest) {
      const data = JSON.parse(originalManifest.toString('utf8'));
      for (const n of names) delete data.captures?.[n];
      if (data.captures && Object.keys(data.captures).length) fs.writeFileSync(manifest, JSON.stringify(data, null, 2) + '\n');
      else fs.rmSync(manifest, {force: true});
    } else fs.rmSync(manifest, {force: true});
    if (fs.existsSync(dir) && !fs.readdirSync(dir).length) fs.rmdirSync(dir);
    fs.rmSync(temp, {recursive: true, force: true});
  });

  const scriptFile = path.join(temp, 'script.json');
  const script = {
    url: FIXTURE,
    size: [640, 400],
    scale: 1.5,
    fps: 24,
    name: 'fixture-play',
    steps: [
      {wait: 0.25},
      {move: '#q', over: 0.25},
      {click: '#q'},
      {type: 'hi', cps: 10},
      {key: 'Enter'},
      {wait: 0.5},
      {scroll: 60, over: 0.25},
      {waitFor: '.result'},
    ],
  };
  fs.writeFileSync(scriptFile, JSON.stringify(script));

  // ---- play
  const play = runCli(['play', scriptFile, '--film', FILM]);
  assert.equal(play.status, 0, play.stderr);
  assert.match(play.stdout, /use invented names/i);
  const mp4 = path.join(dir, 'fixture-play.mp4');
  const jsonFile = path.join(dir, 'fixture-play.json');
  assert.ok(fs.existsSync(mp4));
  const json = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
  assert.equal(json.frames, 36);
  assert.equal(json.cursor.length, 36);
  assert.equal(json.events.filter((e) => e.type === 'click').length, 1);
  assert.deepEqual(
    json.events.filter((e) => e.type === 'key').map((e) => [e.frame, e.key]),
    [
      [12, 'h'],
      [14, 'i'],
      [17, 'Enter'],
    ],
  );
  assert.equal(json.cursor[12].pressed, true);
  assert.equal(json.cursor[13].pressed, false);
  assert.notDeepEqual(json.cursor[6], json.cursor[12]);
  const info = probeVideo(mp4);
  assert.equal(info.codec, 'h264');
  assert.equal(info.width, 960);
  assert.equal(info.height, 600);
  assert.equal(info.fps, 24);
  assert.equal(info.frames, 36);
  assert.equal(info.pixelFormat, 'yuv420p');
  const framesProbe = spawnSync(
    'ffprobe',
    ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=key_frame', '-of', 'json', mp4],
    {encoding: 'utf8', windowsHide: true},
  );
  const keyFrames = JSON.parse(framesProbe.stdout).frames.map((f, i) => (f.key_frame ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(keyFrames, [0, 10, 20, 30]);
  const outDir = path.join(ROOT, 'out', FILM, 'capture');
  fs.mkdirSync(outDir, {recursive: true});
  const before = path.join(outDir, 'fixture-before.png');
  const scrollBefore = path.join(outDir, 'fixture-scroll-before.png');
  const after = path.join(outDir, 'fixture-after.png');
  for (const [file, n] of [
    [before, 2],
    [scrollBefore, 29],
    [after, 35],
  ]) {
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', mp4, '-vf', `select=eq(n\\,${n})`, '-frames:v', '1', file], {encoding: 'utf8', windowsHide: true});
    assert.equal(r.status, 0, r.stderr);
  }
  assert.ok(fs.existsSync(before) && fs.existsSync(scrollBefore) && fs.existsSync(after));
  assert.notDeepEqual(fs.readFileSync(before), fs.readFileSync(after));
  assert.notDeepEqual(fs.readFileSync(scrollBefore), fs.readFileSync(after), 'the scroll step should visibly move the page');
  const manifestAfterPlay = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  assert.equal(manifestAfterPlay.captures['fixture-play'].width, 960);
  assert.equal(manifestAfterPlay.captures['fixture-play'].frames, 36);

  // ---- piece: transparent ground, 2.4x
  const piece = runCli(['piece', FIXTURE, '--film', FILM, '--select', '.card', '--name', 'fixture-card', '--scale', '2.4']);
  assert.equal(piece.status, 0, piece.stderr);
  const png = path.join(dir, 'fixture-card.png');
  assert.ok(fs.existsSync(png));
  const manifestAfterPiece = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  const cardEntry = manifestAfterPiece.captures['fixture-card'];
  assert.equal(cardEntry.kind, 'piece');
  assert.ok(cardEntry.width > 1000);
  assert.ok(cardEntry.height > 400);
  const rawPng = spawnSync('ffmpeg', ['-v', 'error', '-i', png, '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1'], {maxBuffer: 1 << 28, windowsHide: true}).stdout;
  const px = (x, y) => [...rawPng.subarray((y * cardEntry.width + x) * 4, (y * cardEntry.width + x) * 4 + 4)];
  assert.equal(px(0, 0)[3], 0, 'the top corner should be transparent');
  assert.equal(px(Math.floor(cardEntry.width / 2), Math.floor(cardEntry.height / 2))[3], 255);

  // ---- clean: crop, trim and constant frame rate
  const clean = runCli(['clean', mp4, '--film', FILM, '--name', 'fixture-clean', '--crop', '0,0,480,300', '--from', '0.25', '--to', '1', '--fps', '30']);
  assert.equal(clean.status, 0, clean.stderr);
  const cleaned = path.join(dir, 'fixture-clean.mp4');
  const cleanInfo = probeVideo(cleaned);
  assert.equal(cleanInfo.codec, 'h264');
  assert.equal(cleanInfo.width, 480);
  assert.equal(cleanInfo.height, 300);
  assert.equal(cleanInfo.fps, 30);
  assert.equal(cleanInfo.pixelFormat, 'yuv420p');
  assert.ok(cleanInfo.frames >= 22 && cleanInfo.frames <= 24, `expected about 22 frames, got ${cleanInfo.frames}`);

  // ---- look
  const look = runCli(['look', FIXTURE, '--film', FILM]);
  assert.equal(look.status, 0, look.stderr);
  assert.match(look.stdout, /not what the film must use/);
  const pagePng = path.join(outDir, 'page.png');
  const fullPng = path.join(outDir, 'full.png');
  assert.ok(fs.existsSync(pagePng) && fs.existsSync(fullPng));
  const pngSize = (file) => {
    const b = fs.readFileSync(file);
    return {width: b.readUInt32BE(16), height: b.readUInt32BE(20)};
  };
  assert.deepEqual(pngSize(pagePng), {width: 3840, height: 2160});
  const fullSize = pngSize(fullPng);
  assert.equal(fullSize.width, 3840);
  assert.ok(fullSize.height > 2160);
  assert.ok(fs.existsSync(path.join(outDir, 'logo.svg')));
  assert.match(fs.readFileSync(path.join(outDir, 'logo.svg'), 'utf8'), /<svg/);
  const brand = JSON.parse(fs.readFileSync(path.join(outDir, 'brand.json'), 'utf8'));
  assert.equal(brand.title, 'Fixture notes');
  assert.equal(brand.h1, 'Fixture notes');
  assert.ok(brand.headlines.length >= 3 && brand.headlines.length <= 12);
  assert.ok(brand.headlines.includes('Keep the small list close'));
  assert.ok(brand.colours.length >= 3 && brand.colours.length <= 8);
  assert.ok(brand.colours.some((c) => c.used.includes('ground')));
  assert.equal(brand.roles.ground, '#f7f4ee');
  assert.ok(['#1f2933', '#52606d'].includes(brand.roles.text));
  assert.equal(brand.roles.buttons, '#d9480f');
  assert.equal(brand.roles.links, '#0b7285');
  assert.ok(brand.colours.some((c) => c.hex === '#1f2933' && c.used.includes('text')));
  assert.ok(brand.colours.some((c) => c.hex === '#d9480f' || c.used.includes('buttons')));
  const families = brand.fonts.map((f) => f.family).join(' ');
  assert.match(families, /Georgia/);
  assert.match(families, /Arial/);
  assert.ok(brand.fonts.every((f) => f.weights.length && f.sizes.length));
  assert.ok(brand.borderRadii.some((r) => r.value === '16px'));
  assert.ok(brand.borderRadii.some((r) => r.value === '8px'));
  assert.equal(brand.logo, 'logo.svg');
  assert.match(brand.note, /not what the film must use/);
});
