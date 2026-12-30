// The jobs of a review round, each a folder that a reviewer who knows nothing can be handed:
//   look    every frame of one stretch of the film, in order. Some of the copies have faults planted in them
//   listen  all of its sound, slowed down and drawn, two seconds to a sheet
//   grade   two films with neutral names against docs/standard.md, asked twice with the names swapped
//   design  twelve still moments of two films, for nothing but what they look like, asked twice with the names swapped
//   check   every claim beside the frames it is about, mixed with claims we know are false or true
// A folder is out/qa/<random>/ and holds only what the reviewer may know. The answers we hold back go to the caller, who
// keeps them somewhere else: a film's name, its round and the key never lie beside its task.
import {randomBytes} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ensureDir, ffmpegOk, probe, writeText} from '../study/lib.mjs';
import {loudness} from '../cli/media.mjs';
import {GRAY_H, GRAY_W, decodeAudio, decodeGray, detectCuts, swaps} from '../audit/video.mjs';
import {audioRms, motionSeries} from '../audit/energy.mjs';
import {frameSheets, makeCode} from './frames.mjs';
import {slateBoxes} from '../study/slate.mjs';
import {choosePlants, plant} from './plant.mjs';
import {LINES, TELLS} from './replies.mjs';
import {findHits, hitsText, secondsTable, slowSound, soundSheets} from './sound.mjs';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PROMPTS = path.join(REPO, 'tools', 'qa', 'prompts');
/** What every reviewer gets, whatever the film was rendered at: nobody prefers a film for its size, its frame rate or its volume. */
export const SEEN = {width: 1280, height: 720, fps: 30, lufs: -16};
/** One reviewer looks at 24 sheets of 30 frames at most. More than that and the last ones are only glanced at. */
const MOST_SHEETS = 24;
/** Frames a second on the sheets for grading: enough to follow a movement, few enough to hold two films in mind. */
const GRADE_FPS = 10;
/** Codes a reviewer may misread before we say it did not open the sheets. */
const OPENED = 0.8;

export const fill = (name, vars) => fs.readFileSync(path.join(PROMPTS, `${name}.md`), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ''));
export const newCase = () => ensureDir(path.join(REPO, 'out', 'qa', randomBytes(4).toString('hex')));

/** The film at one size, one frame rate and one loudness, with nothing in the file that says where it came from. */
export async function level(file, out) {
  const info = await probe(file);
  const loud = info.hasAudio ? loudness(file) : null;
  const gain = Number.isFinite(loud?.lufs) ? SEEN.lufs - loud.lufs : 0;
  const v = `fps=${SEEN.fps},scale=${SEEN.width}:${SEEN.height}:force_original_aspect_ratio=decrease,pad=${SEEN.width}:${SEEN.height}:-1:-1,setsar=1`;
  const sound = info.hasAudio ? ['-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89:level=false`, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000'] : ['-an'];
  ensureDir(path.dirname(out));
  await ffmpegOk(['-y', '-i', file, '-map_metadata', '-1', '-vf', v, ...sound, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], 'level');
  return {file: out, ...(await probe(out)), ...SEEN};
}

/** Movement for each frame, cuts and loudness: where a planted fault can go, and what a sound can belong to. */
const measure = (film) => {
  const gray = decodeGray(film.file, GRAY_W, GRAY_H) ?? [];
  const pcm = film.hasAudio ? decodeAudio(film.file, 16000) : null;
  return {frames: gray.length, motion: motionSeries(gray), cuts: detectCuts(film.file, film.duration), rms: pcm ? audioRms(pcm, 16000, 50) : [], rmsStep: 0.05, pcm};
};

/** The film cut into stretches of whole sheets, each for one reviewer. The last one is never too short to plant a fault in. */
export const stretches = (frames, fps = SEEN.fps, perSheet = 30) => {
  const sheets = Math.ceil(frames / perSheet);
  const n = Math.max(1, Math.ceil(sheets / MOST_SHEETS));
  const each = Math.ceil(sheets / n);
  return Array.from({length: n}, (_, i) => {
    const first = i * each;
    const last = Math.min(sheets, first + each);
    return {sheets: [first, last], from: (first * perSheet) / fps, to: Math.min(frames, last * perSheet) / fps};
  });
};

const media = (dir) => fs.readdirSync(dir).filter((f) => /\.(jpg|png|mp4|mp3)$/.test(f)).sort().map((f) => path.join(dir, f));
const sheetLines = (list, unit) => list.map((s) => `- \`${s.file}\`: ${unit(s)}`).join('\n');
const span = (a, b) => `${a.toFixed(2)} s to ${b.toFixed(2)} s`;

/**
 * The folders for everybody who goes through the film itself. One copy with planted faults serves them all: a reviewer is
 * only held to the faults in its own stretch. `film` comes from level(); `keep` is a folder no reviewer sees.
 */
export async function lookJobs(film, keep, {rand = Math.random} = {}) {
  const m = measure(film);
  const parts = stretches(m.frames);
  const planted = path.join(ensureDir(keep), 'planted.mp4');
  const seen = parts.map((p) => {
    const at = Math.round(p.from * SEEN.fps);
    const local = choosePlants({
      duration: p.to - p.from, fps: SEEN.fps, motion: m.motion.slice(at, Math.round(p.to * SEEN.fps)), cuts: m.cuts.filter((c) => c > p.from && c < p.to).map((c) => c - p.from),
      types: ['block', rand() < 0.5 ? 'hold' : 'flash'], rand,
    });
    return local.map((x) => ({...x, from: x.from + p.from, to: x.to + p.from, ...(x.source === undefined ? {} : {source: x.source + p.from})}));
  });
  const heard = film.hasAudio ? choosePlants({duration: film.duration, fps: SEEN.fps, rms: m.rms, rmsStep: m.rmsStep, types: ['dropout', 'buzz'], rand}) : [];
  await plant(film.file, planted, [...seen.flat(), ...heard], {...SEEN, duration: film.duration, hasAudio: film.hasAudio});

  const all = ensureDir(path.join(keep, 'sheets'));
  const sheets = await frameSheets(planted, all, {frames: m.frames, fps: SEEN.fps, rand});
  const jobs = {};
  for (const [i, p] of parts.entries()) {
    const dir = newCase();
    const own = sheets.slice(...p.sheets);
    for (const s of own) fs.copyFileSync(path.join(all, s.file), path.join(dir, s.file));
    fs.copyFileSync(planted, path.join(dir, 'film.mp4'));
    const how = `Every frame is on a sheet: 30 to a sheet, five across, read left to right and then down, ${SEEN.fps} a second. Two pictures side by side are ${(1000 / SEEN.fps).toFixed(0)} thousandths of a second apart. `
      + `Open every sheet, one at a time, at full size. The code of a sheet is drawn at its top.\n\n${sheetLines(own, (s) => `frames ${s.first} to ${s.last}, ${span(s.from, s.to)}`)}\n\n\`film.mp4\` is the whole film, if you can play it or need a frame at full size.`;
    writeText(path.join(dir, 'task.md'), fill('look', {
      from: p.from.toFixed(1), to: p.to.toFixed(1), how, first: own[0].file, closer: 'ffmpeg -y -ss SECONDS -i film.mp4 -frames:v 1 closer.png',
    }));
    jobs[`look-${i + 1}`] = {role: 'look', dir, key: {plants: seen[i], codes: codesOf(own), planted, from: p.from, to: p.to}};
  }
  if (film.hasAudio) {
    const dir = newCase();
    const own = await soundSheets(planted, dir, {duration: film.duration, rand});
    await slowSound(planted, path.join(dir, 'half-speed.mp3'));
    await ffmpegOk(['-y', '-i', planted, '-vn', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '192k', path.join(dir, 'sound.mp3')], 'sound');
    const pcm = decodeAudio(planted, 44100);
    const motion = motionSeries(decodeGray(planted, GRAY_W, GRAY_H) ?? []);
    writeText(path.join(dir, 'hits.txt'), `${hitsText(findHits(pcm, 44100, {motion, fps: SEEN.fps})).join('\n')}\n`);
    writeText(path.join(dir, 'seconds.txt'), `${secondsTable(pcm, 44100).join('\n')}\n`);
    const how = 'If you can hear: play `half-speed.mp3` first (half as fast, the same pitch, so 10 s in it is 5 s in the film), all of it, then `sound.mp3` at full speed. Then use the sheets to put a time to what you heard.\n\n'
      + 'If you cannot hear, you can still do this properly. Each sheet is two seconds of sound, stretched wide. From top to bottom: the film every quarter of a second, the loudness, and the spectrum, with low sounds at '
      + 'the bottom and high ones at the top. Straight upright lines are hits. Level lines that go on are notes. Black is silence. Open every sheet, one at a time, at full size. The code of a sheet is drawn at its top.\n\n'
      + `${sheetLines(own, (s) => span(s.from, s.to))}\n\n\`hits.txt\` lists every hit, how far it jumps out, and how many frames it is from the nearest sudden change of the picture. \`seconds.txt\` has the loudness of every second and how it `
      + 'is shared between low, middle and high.';
    writeText(path.join(dir, 'task.md'), fill('listen', {how}));
    jobs.listen = {role: 'listen', dir, key: {plants: heard, codes: codesOf(own), planted}};
  }
  for (const j of Object.values(jobs)) j.media = media(j.dir);
  return jobs;
}
const codesOf = (sheets) => Object.fromEntries(sheets.map((s) => [s.file, s.code]));

/** The part of docs/standard.md a reviewer grades from: its ten lines and how to grade them. */
export const standard = () => {
  const s = fs.readFileSync(path.join(REPO, 'docs', 'standard.md'), 'utf8').replace(/\r/g, '');
  return s.slice(s.indexOf('| | Great'), s.indexOf('## When it is good enough to show')).replace(/^## /gm, '### ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();
};

/** `mine` and `other` come from level(). Swapped, the same two films carry each other's letter. */
export async function gradeJob(mine, other, {swap = false, rand = Math.random} = {}) {
  const dir = newCase();
  const pair = swap ? [other, mine] : [mine, other];
  const codes = {};
  const how = [`Each film is on sheets, ${GRADE_FPS} pictures a second, 30 to a sheet, five across, read left to right and then down: follow one thing from picture to picture and you see it move. Open every sheet, one at a time, `
    + 'at full size. The code of a sheet is drawn at its top. If you can play video, watch the films as well, with sound.'];
  for (const [i, film] of pair.entries()) {
    const letter = 'AB'[i];
    const clip = path.join(dir, `${letter}.mp4`);
    const slow = path.join(dir, `.${letter}.mp4`);
    const tmp = ensureDir(path.join(dir, `.${letter}`));
    fs.copyFileSync(film.file, clip);
    await ffmpegOk(['-y', '-i', film.file, '-an', '-vf', `fps=${GRADE_FPS}`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', slow], 'every third frame');
    const frames = (decodeGray(slow, 16, 9) ?? []).length;
    const sheets = (await frameSheets(slow, tmp, {frames, fps: GRADE_FPS, rand})).map((s) => ({...s, now: s.file, file: `${letter}-${s.file.replace(/^f-0?/, '')}`}));
    for (const s of sheets) fs.renameSync(path.join(tmp, s.now), path.join(dir, s.file));
    fs.rmSync(tmp, {recursive: true, force: true});
    fs.rmSync(slow, {force: true});
    codes[letter] = sheets.map((s) => s.code);
    const cuts = swaps(decodeGray(film.file) ?? []).map((n) => n / SEEN.fps);
    const lines = [`### Film ${letter}`, '', `\`${letter}.mp4\`, ${film.duration.toFixed(1)} s.`, '', sheetLines(sheets, (s) => span(s.from, s.to)), '',
      `Measured: ${cuts.length ? `${cuts.length} times the picture is swapped for another one from one frame to the next, at ${cuts.map((c) => c.toFixed(1)).join(', ')} s` : 'the picture is never swapped for another one from one frame to the next'}.`];
    if (film.hasAudio) {
      const pcm = decodeAudio(film.file, 44100);
      const motion = motionSeries(decodeGray(film.file, GRAY_W, GRAY_H) ?? []);
      const hits = findHits(pcm, 44100, {motion, fps: SEEN.fps});
      const on = hits.filter((h) => h.picture && Math.abs(h.picture.frames) <= 1).length;
      await ffmpegOk(['-y', '-i', film.file, '-filter_complex', '[0:a]aresample=32000,showspectrumpic=s=1600x500:legend=0:scale=log:fscale=log:drange=90[v]', '-map', '[v]', '-frames:v', '1', '-update', '1', path.join(dir, `${letter}-sound.png`)], 'sound');
      writeText(path.join(dir, `${letter}-sound.txt`), `${hits.length} hits, ${on} of them within a frame of a sudden change of the picture.\n\n${secondsTable(pcm, 44100).join('\n')}\n`);
      lines.push('', `Its sound for a reader who cannot hear: \`${letter}-sound.png\` is the whole of it from left to right, low sounds at the bottom, and \`${letter}-sound.txt\` has every second. Where does it grow, where does it stop, what happens in the picture then?`);
    } else lines.push('', 'It has no sound.');
    how.push(lines.join('\n'));
  }
  const proof = 'Fill in `codes` with the code of every sheet you opened, in order. Then this JSON and nothing after it. Times are seconds of the film.';
  writeText(path.join(dir, 'task.md'), fill('grade', {how: how.join('\n\n'), standard: standard(), lines: LINES.map((l) => `\`${l}\``).join(', '), proof}));
  return {role: 'grade', dir, media: media(dir), key: {A: swap ? 'other' : 'this', B: swap ? 'this' : 'other', codes}};
}

/** Moments of a film that are laid beside each other to judge its design: enough to see a layout come back. */
const MOMENTS = 12;

/** Only what two films look like. Graded with movement and a story, a film of coloured bars with words on them was `good` for its look three times, and its owner called it sloppy. */
export async function designJob(mine, other, {swap = false, rand = Math.random} = {}) {
  const dir = newCase();
  const codes = {};
  const [w, h, head] = [640, 360, 56];
  for (const [i, film] of (swap ? [other, mine] : [mine, other]).entries()) {
    const letter = 'AB'[i];
    codes[letter] = makeCode(3, rand);
    const vf = `fps=${(MOMENTS / film.duration).toFixed(6)},scale=${w}:${h},pad=${w + 6}:${h + 6}:3:3:0x404040,tile=3x${MOMENTS / 3},pad=iw:ih+${head}:0:${head}:black`;
    const plain = path.join(dir, `.${letter}.png`);
    await ffmpegOk(['-y', '-i', film.file, '-map_metadata', '-1', '-an', '-vf', vf, '-frames:v', '1', '-update', '1', plain], 'moments');
    await ffmpegOk(['-y', '-i', plain, '-vf', slateBoxes(codes[letter], (w + 6) * 3, head), '-frames:v', '1', '-update', '1', '-q:v', '2', path.join(dir, `${letter}.jpg`)], 'moments');
    fs.rmSync(plain, {force: true});
  }
  writeText(path.join(dir, 'task.md'), fill('design', {how: '`A.jpg` and `B.jpg`: twelve frames each, at even distances from the first second to the last, three across. Open both at full size.', tells: Object.entries(TELLS).map(([k, v]) => `  - \`${k}\`: ${v}`).join('\n')}));
  return {role: 'design', dir, media: media(dir), key: {A: swap ? 'other' : 'this', B: swap ? 'this' : 'other', codes}};
}

/** Ready-made claims that are true of a planted copy and false of a clean one. */
const CONTROLS = {
  block: 'A flat grey rectangle lies over part of the picture for about a second.',
  flash: 'For an instant a picture from another part of the film is there, and then it is gone.',
  dropout: 'The sound drops out completely for about half a second.',
};
/** What happens within a few frames is shown frame by frame, everything else over three seconds. */
const QUICK = new Set(['flash', 'jump', 'frozen']);

const strip = (file, t, gap, out) => {
  const from = Math.max(0, t - gap * 15);
  return ffmpegOk(['-y', '-ss', from.toFixed(3), '-i', file, '-map_metadata', '-1', '-an', '-vf', `fps=${(1 / gap).toFixed(4)},scale=384:-2,tile=5x6:padding=4`, '-frames:v', '1', '-update', '1', '-q:v', '2', out], 'strip');
};

/** `claims`: [{ref, t, area, kind, what}]. `planted` is the copy with faults in it, and `block` one of them: a claim that is surely true. Two more are surely false. */
export async function checkJob(film, claims, {planted, block}, {rand = Math.random} = {}) {
  const dir = newCase();
  const spots = Array.from({length: 60}, () => 2 + rand() * Math.max(1, film.duration - 5)).filter((t) => claims.every((c) => Math.abs(c.t - t) > 2));
  const sound = film.hasAudio && claims.some((c) => c.area === 'sound');
  const all = [
    ...claims.map((c) => ({...c, file: film.file, truth: null})),
    {t: (block.from + block.to) / 2, area: 'picture', kind: 'covered', what: CONTROLS.block, file: planted, truth: 'yes'},
    {t: spots[0] ?? film.duration / 3, area: 'picture', kind: 'covered', what: CONTROLS.block, file: film.file, truth: 'no'},
    sound
      ? {t: spots[1] ?? film.duration / 2, area: 'sound', kind: 'sound-missing', what: CONTROLS.dropout, file: film.file, truth: 'no'}
      : {t: spots[1] ?? film.duration / 2, area: 'picture', kind: 'flash', what: CONTROLS.flash, file: film.file, truth: 'no'},
  ];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  const lines = [];
  for (const [i, c] of all.entries()) {
    c.id = `c${i + 1}`;
    if (c.area === 'sound') {
      const from = Math.max(0, Math.min(c.t - 1, film.duration - 2));
      const tmp = ensureDir(path.join(dir, `.${c.id}`));
      const piece = path.join(tmp, 'piece.mp4');
      await ffmpegOk(['-y', '-ss', from.toFixed(3), '-t', '2', '-i', c.file, '-map_metadata', '-1', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', piece], 'piece');
      const [sheet] = await soundSheets(piece, tmp, {duration: 2, rand});
      fs.renameSync(path.join(tmp, sheet.file), path.join(dir, `${c.id}-sound.jpg`));
      await ffmpegOk(['-y', '-i', piece, '-vn', '-c:a', 'libmp3lame', '-b:a', '192k', path.join(dir, `${c.id}.mp3`)], 'piece');
      const hits = hitsText(findHits(decodeAudio(piece, 44100), 44100, {motion: motionSeries(decodeGray(piece, GRAY_W, GRAY_H) ?? []), fps: SEEN.fps}));
      fs.rmSync(tmp, {recursive: true, force: true});
      lines.push(`- **${c.id}** \`${c.id}-sound.jpg\`: ${c.what}${c.kind === 'sound-late' && hits.length ? `\n  Hits in it, in seconds from its left edge:\n${hits.map((h) => `  ${h}`).join('\n')}` : ''}`);
    } else {
      const gap = QUICK.has(c.kind) ? 1 / SEEN.fps : 0.1;
      await strip(c.file, c.t, gap, path.join(dir, `${c.id}.jpg`));
      await ffmpegOk(['-y', '-ss', Math.max(0, Math.min(c.t, film.duration - 0.1)).toFixed(3), '-i', c.file, '-frames:v', '1', '-update', '1', '-q:v', '2', path.join(dir, `${c.id}-full.jpg`)], 'frame');
      lines.push(`- **${c.id}** \`${c.id}.jpg\`, ${gap < 0.1 ? 'every frame, 30 a second' : 'a picture every tenth of a second'}, and \`${c.id}-full.jpg\`, the middle at full size: ${c.what}`);
    }
  }
  writeText(path.join(dir, 'task.md'), fill('check', {ears: sound ? ' `c1.mp3` is the sound itself, for those who can hear.' : '', claims: lines.join('\n')}));
  return {role: 'check', dir, media: media(dir), key: {claims: all.map(({id, ref, truth}) => ({id, ref: ref ?? null, truth}))}};
}

/** Did the reviewer open the sheets? `codes` are ours, `said` what it read off them: {file: code}, or a list. */
export function opened(codes, said) {
  const right = Array.isArray(codes) ? codes.filter((c) => said.includes(c)).length : Object.entries(codes).filter(([f, c]) => said[f] === c).length;
  const of = Object.keys(codes).length;
  return {right, of, ok: of > 0 && right / of >= OPENED};
}

/** What the answers to a check are worth: every claim we knew the answer to has to come back right. A `no` or `yes` to a planted claim it got wrong
 * means it was agreeing, or guessing. `unsure` on a sound control only says that it cannot hear. */
export function honest(key, answers) {
  const wrong = key.claims.filter((c) => c.truth && answers[c.id]?.seen !== c.truth && !(answers[c.id]?.seen === 'unsure'));
  const sure = key.claims.filter((c) => c.truth && answers[c.id]?.seen === c.truth).length;
  return {ok: wrong.length === 0 && sure >= 2, wrong: wrong.length};
}
