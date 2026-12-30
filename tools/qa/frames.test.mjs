import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {probe} from '../study/lib.mjs';
import {SLATE_ALPHABET} from '../study/slate.mjs';
import {FRAME_SHEET, framePlan, frameSheets, frameText, makeCode} from './frames.mjs';

const alphabetCode = (code, n = 3) => new RegExp(`^[${SLATE_ALPHABET}]{${n}}$`).test(code);

test('framePlan splits frames into 5x6 sheets, with a shorter last sheet', () => {
  const plan = framePlan({frames: 95, fps: 30});
  assert.equal(plan.length, 4);
  assert.deepEqual(plan[0], {
    index: 1,
    file: 'f-001.jpg',
    first: 0,
    last: 29,
    from: 0,
    to: 0.967,
  });
  assert.deepEqual(plan[1], {
    index: 2,
    file: 'f-002.jpg',
    first: 30,
    last: 59,
    from: 1,
    to: 1.967,
  });
  assert.deepEqual(plan[2], {
    index: 3,
    file: 'f-003.jpg',
    first: 60,
    last: 89,
    from: 2,
    to: 2.967,
  });
  assert.deepEqual(plan[3], {
    index: 4,
    file: 'f-004.jpg',
    first: 90,
    last: 94,
    from: 3,
    to: 3.133,
  });
  assert.equal(plan[3].last - plan[3].first + 1, 5);
  assert.deepEqual(framePlan({frames: 0, fps: 30}), []);
  assert.deepEqual(framePlan({frames: 30, fps: 30}), [{index: 1, file: 'f-001.jpg', first: 0, last: 29, from: 0, to: 0.967}]);
  assert.equal(FRAME_SHEET.cols * FRAME_SHEET.rows, 30);
});

test('makeCode makes n letters of the slate alphabet', () => {
  const code = makeCode(3, () => 0.1);
  assert.equal(code.length, 3);
  assert.ok(alphabetCode(code));
  assert.equal(makeCode(3, () => 0), 'AAA');
  assert.equal(makeCode(3, () => 0.999999), SLATE_ALPHABET.at(-1).repeat(3));
  assert.equal(makeCode(5, () => 0.5).length, 5);
});

test('frameText names each sheet file and its frame and time range', () => {
  const plan = framePlan({frames: 95, fps: 30});
  const lines = frameText(plan, 30);
  assert.deepEqual(lines, [
    'f-001.jpg: frames 0 to 29, 0.000 s to 0.967 s',
    'f-002.jpg: frames 30 to 59, 1.000 s to 1.967 s',
    'f-003.jpg: frames 60 to 89, 2.000 s to 2.967 s',
    'f-004.jpg: frames 90 to 94, 3.000 s to 3.133 s',
  ]);
  assert.deepEqual(frameText([], 30), []);
});

test('real 5 s film: frameSheets writes every sheet at 1616 px wide with 3-letter codes', {timeout: 60000}, async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-frames-'));
  try {
    const film = path.join(tmp, 'film.mp4');
    execFileSync('ffmpeg', [
      '-v', 'error', '-y',
      '-f', 'lavfi', '-i', 'testsrc2=s=640x360:r=30:d=5',
      '-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000:duration=5',
      '-af', `volume='if(between(t,2,3),0,0.5)':eval=frame`,
      '-shortest',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k',
      film,
    ]);
    const info = await probe(film);
    const frames = Math.round(info.duration * info.fps);
    assert.equal(frames, 150);
    const dir = path.join(tmp, 'sheets');
    const plan = await frameSheets(film, dir, {frames, fps: info.fps, rand: () => 0.1});
    assert.equal(plan.length, 5);
    assert.deepEqual(fs.readdirSync(dir).sort(), ['f-001.jpg', 'f-002.jpg', 'f-003.jpg', 'f-004.jpg', 'f-005.jpg']);
    for (const entry of plan) {
      assert.ok(alphabetCode(entry.code));
      const shot = await probe(path.join(dir, entry.file));
      assert.ok(Math.abs(shot.width - 1616) <= 40, `width ${shot.width}`);
      assert.ok(shot.height > 0);
    }
    assert.deepEqual(plan.map((p) => p.code.length), [3, 3, 3, 3, 3]);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
});

test('frameSheets keeps every flat-coloured frame once and in order, and leaves empty cells black', {timeout: 60000}, async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-frames-grey-'));
  try {
    const W = 160;
    const H = 90;
    const N = 95;
    const raw = Buffer.alloc(W * H * 1.5 * N);
    for (let i = 0; i < N; i++) {
      const off = i * W * H * 1.5;
      raw.fill(16 + i * 2, off, off + W * H);
      raw.fill(128, off + W * H, off + W * H * 1.5);
    }
    const film = path.join(tmp, 'grey.mp4');
    execFileSync('ffmpeg', [
      '-v', 'error', '-y',
      '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', `${W}x${H}`, '-r', '30', '-i', 'pipe:0',
      '-c:v', 'libx264', '-preset', 'veryfast', '-qp', '0', '-pix_fmt', 'yuv420p',
      film,
    ], {input: raw});
    const dir = path.join(tmp, 'sheets');
    const plan = await frameSheets(film, dir, {frames: N, fps: 30, rand: () => 0.1});
    assert.equal(plan.length, 4);
    assert.deepEqual(plan.map((p) => p.last - p.first + 1), [30, 30, 30, 5]);

    const sheetW = 1616;
    const sheetH = 1156;
    const cell = (px, c) => {
      const col = c % 5;
      const row = Math.floor(c / 5);
      const x = col * (320 + 4) + 160;
      const y = 56 + row * (180 + 4) + 90;
      return px[y * sheetW + x];
    };
    const decode = (name) => {
      const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, name), '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], {maxBuffer: 1 << 26});
      assert.equal(r.status, 0, String(r.stderr));
      assert.equal(r.stdout.length, sheetW * sheetH);
      return r.stdout;
    };

    const first = decode('f-001.jpg');
    const firstCells = Array.from({length: 30}, (_, c) => cell(first, c));
    for (let c = 1; c < 30; c++) {
      const d = firstCells[c] - firstCells[c - 1];
      assert.ok(d >= 1 && d <= 4, `first sheet cell ${c} step ${d}`);
    }
    const stepFirst = (firstCells[29] - firstCells[0]) / 29;
    for (let c = 0; c < 30; c++) {
      assert.ok(Math.abs(firstCells[c] - (firstCells[0] + stepFirst * c)) <= 1.5, `first sheet cell ${c}`);
    }

    const last = decode('f-004.jpg');
    const lastCells = Array.from({length: 30}, (_, c) => cell(last, c));
    for (let c = 1; c < 5; c++) {
      const d = lastCells[c] - lastCells[c - 1];
      assert.ok(d >= 1 && d <= 4, `last sheet cell ${c} step ${d}`);
    }
    const stepLast = (lastCells[4] - lastCells[0]) / 4;
    for (let c = 0; c < 5; c++) {
      assert.ok(Math.abs(lastCells[c] - (lastCells[0] + stepLast * c)) <= 1.5, `last sheet cell ${c}`);
    }
    for (let c = 5; c < 30; c++) assert.ok(lastCells[c] < 8, `empty cell ${c} is ${lastCells[c]}`);

    assert.ok(Math.abs(stepFirst - stepLast) <= 0.8, `steps ${stepFirst} and ${stepLast}`);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
});
