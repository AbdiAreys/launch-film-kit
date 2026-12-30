import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {probe} from '../study/lib.mjs';
import {SLATE_ALPHABET} from '../study/slate.mjs';
import {findHits, hitsText, secondsTable, slowSound, soundPlan, soundSheets} from './sound.mjs';

const RATE = 48000;
const alphabetCode = (code, n = 3) => new RegExp(`^[${SLATE_ALPHABET}]{${n}}$`).test(code);

const silence = (seconds) => new Float32Array(Math.round(seconds * RATE));

function addTone(samples, t, duration, freq, amp = 0.8) {
  const start = Math.round(t * RATE);
  const count = Math.round(duration * RATE);
  for (let i = 0; i < count && start + i < samples.length; i++) {
    samples[start + i] += amp * Math.sin(2 * Math.PI * freq * (i / RATE));
  }
}

test('soundPlan splits duration into 2 s sheets and drops a trailing rest under 0.1 s', () => {
  assert.deepEqual(soundPlan({duration: 5}), [
    {index: 1, file: 's-01.jpg', from: 0, to: 2},
    {index: 2, file: 's-02.jpg', from: 2, to: 4},
    {index: 3, file: 's-03.jpg', from: 4, to: 5},
  ]);
  assert.deepEqual(soundPlan({duration: 4.05}), [
    {index: 1, file: 's-01.jpg', from: 0, to: 2},
    {index: 2, file: 's-02.jpg', from: 2, to: 4},
  ]);
  assert.equal(soundPlan({duration: 4.1}).length, 3);
  assert.deepEqual(soundPlan({duration: 4.1})[2], {index: 3, file: 's-03.jpg', from: 4, to: 4.1});
  assert.deepEqual(soundPlan({duration: 4}), [
    {index: 1, file: 's-01.jpg', from: 0, to: 2},
    {index: 2, file: 's-02.jpg', from: 2, to: 4},
  ]);
  assert.deepEqual(soundPlan({duration: 0}), []);
});

test('findHits finds a click in silence within 10 ms and reports its rise, level and band', () => {
  const s = silence(1);
  addTone(s, 0.25, 0.003, 1000, 0.8);
  const hits = findHits(s, RATE);
  assert.equal(hits.length, 1);
  assert.ok(Math.abs(hits[0].t - 0.25) <= 0.010, `t ${hits[0].t}`);
  assert.ok(hits[0].rise >= 7, `rise ${hits[0].rise}`);
  assert.ok(hits[0].level > -45, `level ${hits[0].level}`);
  assert.ok(['low', 'mid', 'high'].includes(hits[0].band));
  assert.equal(hits[0].picture, null);
});

test('findHits merges two clicks 50 ms apart into one hit', () => {
  const s = silence(1);
  addTone(s, 0.25, 0.003, 1000, 0.8);
  addTone(s, 0.30, 0.003, 1000, 0.8);
  const hits = findHits(s, RATE);
  assert.equal(hits.length, 1);
  assert.ok(Math.abs(hits[0].t - 0.25) <= 0.010, `t ${hits[0].t}`);
});

test('findHits reports a click 3 frames after a picture change as frames: 3', () => {
  const s = silence(2);
  addTone(s, 1.1, 0.003, 1000, 0.8);
  const motion = new Array(90).fill(0);
  motion[30] = 50;
  const hits = findHits(s, RATE, {motion, fps: 30});
  assert.equal(hits.length, 1);
  assert.equal(hits[0].t, 1.1);
  assert.deepEqual(hits[0].picture, {t: 1, frames: 3});
  const lines = hitsText(hits);
  assert.equal(lines[0], '  1.100 s  +69.8 dB  -10.2 dBFS  mid   picture 1.000 s, sound 3 frames late');
});

test('hitsText formats late, early, together and no-picture lines', () => {
  const lines = hitsText([
    {t: 12.43, rise: 11.2, level: -14, band: 'low', picture: {t: 12.4, frames: 1}},
    {t: 1.5, rise: 8, level: -20.05, band: 'high', picture: {t: 1.5, frames: 0}},
    {t: 0.2, rise: 9.3, level: -12.3, band: 'mid', picture: {t: 0.266, frames: -2}},
    {t: 2, rise: 7.1, level: -30, band: 'low', picture: null},
  ]);
  assert.equal(lines[0], '  12.430 s  +11.2 dB  -14.0 dBFS  low   picture 12.400 s, sound 1 frame late');
  assert.equal(lines[1], '  1.500 s  +8.0 dB  -20.1 dBFS  high  picture 1.500 s, together');
  assert.equal(lines[2], '  0.200 s  +9.3 dB  -12.3 dBFS  mid   picture 0.266 s, sound 2 frames early');
  assert.equal(lines[3], '  2.000 s  +7.1 dB  -30.0 dBFS  low   no picture change near it');
});

test('findHits calls a 60 Hz burst low and a 6 kHz burst high', () => {
  const low = silence(1);
  addTone(low, 0.3, 0.4, 60, 0.6);
  const lowHits = findHits(low, RATE);
  assert.equal(lowHits.length, 1);
  assert.equal(lowHits[0].band, 'low');
  assert.ok(Math.abs(lowHits[0].t - 0.3) <= 0.010);

  const high = silence(1);
  addTone(high, 0.3, 0.4, 6000, 0.6);
  const highHits = findHits(high, RATE);
  assert.equal(highHits.length, 1);
  assert.equal(highHits[0].band, 'high');
  assert.ok(Math.abs(highHits[0].t - 0.3) <= 0.010);
});

test('secondsTable writes a header and per-second level bars with band energy shares', () => {
  const s = silence(2);
  addTone(s, 0, 1, 60, 0.5);
  addTone(s, 1, 1, 6000, 0.05);
  const lines = secondsTable(s, RATE);
  assert.equal(lines.length, 3);
  const row = /^ {2}(\d+) s {3}(-?\d+\.\d) dBFS {3}low (\d+)% {2}mid (\d+)% {2}high (\d+)% {3}([#.]{20})$/;
  const parsed = lines.slice(1).map((line) => {
    const m = line.match(row);
    assert.ok(m, `line did not match: ${line}`);
    return {sec: Number(m[1]), db: Number(m[2]), low: Number(m[3]), mid: Number(m[4]), high: Number(m[5]), bar: m[6]};
  });
  assert.deepEqual(parsed.map((r) => r.sec), [0, 1]);
  for (const r of parsed) {
    assert.equal(r.low + r.mid + r.high, 100);
    assert.equal(r.bar.length, 20);
    const filled = r.bar.indexOf('.') < 0 ? 20 : r.bar.indexOf('.');
    const expected = Math.round(Math.max(0, Math.min(1, (r.db + 60) / 60)) * 20);
    assert.ok(Math.abs(filled - expected) <= 1, `bar ${r.bar} for ${r.db} dBFS`);
  }
  assert.ok(parsed[0].low > 80, `first second low share ${parsed[0].low}`);
  assert.ok(parsed[1].high > 80, `second second high share ${parsed[1].high}`);
  assert.ok(parsed[0].bar.indexOf('#') >= 0 && parsed[1].bar.indexOf('#') >= 0);
  assert.ok(parsed[0].bar.lastIndexOf('#') > parsed[1].bar.lastIndexOf('#'));
  assert.equal(secondsTable(new Float32Array(0), RATE).length, 1);
});

test('real 5 s film: soundSheets writes 1600 px sheets with codes, fills the last piece, and slowSound slows the audio', {timeout: 60000}, async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-sound-'));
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
    assert.equal(info.hasAudio, true);

    const dir = path.join(tmp, 'sheets');
    const plan = await soundSheets(film, dir, {duration: 5, rand: () => 0.1});
    assert.deepEqual(plan.map((p) => p.file), ['s-01.jpg', 's-02.jpg', 's-03.jpg']);
    assert.deepEqual(fs.readdirSync(dir).sort(), ['s-01.jpg', 's-02.jpg', 's-03.jpg']);
    const heights = [];
    for (const entry of plan) {
      assert.ok(alphabetCode(entry.code));
      const shot = await probe(path.join(dir, entry.file));
      assert.equal(shot.width, 1600);
      assert.ok(shot.height > 0);
      heights.push(shot.height);
    }
    assert.equal(new Set(heights).size, 1);

    // The film has sound in 0-2 s, a gap in 2-3 s and sound in 3-5 s: the waveform rows of the three sheets show that.
    const decode = (name) => {
      const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, name), '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], {maxBuffer: 1 << 26});
      assert.equal(r.status, 0, String(r.stderr));
      return r.stdout;
    };
    const bright = (bytes, y0, y1, x0, x1) => {
      let sum = 0;
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) if (bytes[y * 1600 + x] > 100) sum++;
      return sum;
    };
    const waveTop = 56 + 112;
    const waveBottom = waveTop + 200;
    const s1 = decode('s-01.jpg');
    const s2 = decode('s-02.jpg');
    const s3 = decode('s-03.jpg');
    assert.ok(bright(s1, waveTop, waveBottom, 0, 800) > 50);
    assert.ok(bright(s1, waveTop, waveBottom, 800, 1600) > 50);
    assert.ok(bright(s2, waveTop, waveBottom, 800, 1600) > 50, 's-02 second second has sound');
    assert.ok(bright(s2, waveTop, waveBottom, 0, 800) < bright(s2, waveTop, waveBottom, 800, 1600) / 4, 's-02 first second is the gap');
    assert.ok(bright(s3, waveTop, waveBottom, 0, 800) > 50, 's-03 first second has sound');
    assert.ok(bright(s3, waveTop, waveBottom, 800, 1600) < bright(s3, waveTop, waveBottom, 0, 800) / 4, 's-03 ends with padded silence');
    assert.ok(bright(s3, 56, 56 + 112, 0, 800) > 50, 's-03 first four pictures are present');
    assert.equal(bright(s3, 56, 56 + 112, 800, 1600), 0, 's-03 pictures after the end are black');

    const mp3 = path.join(tmp, 'slow.mp3');
    const ret = await slowSound(film, mp3, {speed: 0.5});
    assert.equal(ret, mp3);
    const meta = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', mp3], {encoding: 'utf8'}));
    assert.match(meta.format.format_name, /mp3/);
    assert.ok(Number(meta.format.duration) > 9.5 && Number(meta.format.duration) < 10.5, `duration ${meta.format.duration}`);
    const audio = meta.streams.find((st) => st.codec_type === 'audio');
    assert.equal(audio.codec_name, 'mp3');
    assert.ok(Number(meta.format.bit_rate) >= 150000 && Number(meta.format.bit_rate) <= 170000, `bit_rate ${meta.format.bit_rate}`);
    assert.equal(Object.keys(meta.format.tags || {}).length, 0);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
});

test('low sounds are at the bottom of the spectrum and high ones at the top', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-spectrum-'));
  try {
    const rows = {};
    for (const hz of [70, 7000]) {
      const film = path.join(tmp, `${hz}.mp4`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=black:s=320x180:r=30:d=2', '-f', 'lavfi', '-i', `sine=f=${hz}:r=48000:d=2`, '-shortest', film]);
      const [sheet] = await soundSheets(film, tmp, {duration: 2});
      const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(tmp, sheet.file), '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], {maxBuffer: 1 << 26});
      const top = 56 + 112 + 200;
      let best = -1;
      for (let y = top; y < top + 440; y++) {
        const v = r.stdout[y * 1600 + 800];
        if (v > best) [best, rows[hz]] = [v, (y - top) / 440];
      }
    }
    assert.ok(rows[70] > 0.7, `70 Hz is ${rows[70]} of the way down`);
    assert.ok(rows[7000] < 0.3, `7 kHz is ${rows[7000]} of the way down`);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
});
