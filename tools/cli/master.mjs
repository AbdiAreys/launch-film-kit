// npm run master -- [film] [--scale 2] [--fps 60] [--resume]: the delivery master.
// Renders the film (the `<film>-60` composition at 60 fps, natively) in chunks that survive a crash or a sleep, checks
// every chunk (frame count, and its first frames against a single-frame render), joins them, muxes the mix, tags BT.709,
// and writes the master, a 1080p copy, a phone copy under 30 MB, a poster and a keyframe sheet into out/<film>/.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {CHROMIUM, FRAME_TIMEOUT, ROOT, capture, cli, die, fmtSeconds, loadTiming, mb, pickFilm, rel, run, stamp, which} from './lib.mjs';
import {duration, hasAudio, loudness, rawFrame, videoInfo} from './media.mjs';
import {estimateSeconds, fingerprint, phoneKbps, planChunks, resumePlan} from './master-plan.mjs';
import {meanAbsDiff} from './qc-metrics.mjs';
import {bundleFilm, pickComposition, renderVideo} from './remotion.mjs';
import {scan} from './scan.mjs';
import {ownerTakes, standing} from '../qa/gate.mjs';
import {stateLine} from '../qa/ledger.mjs';

const {values: o, positionals} = cli(
  `
npm run master -- [film] [--scale 2] [--fps 60] [--resume]

Only a film that is READY TO SHOW gets a master (npm run qa), or one its owner takes as it is: --owner "their words".
Renders the film in chunks (out/<film>/master/parts/), checks each one, joins them and writes:
  out/<film>/<film>-master.mp4       3840x2160 at 60 fps with the mix (at --scale 2 --fps 60), BT.709
  out/<film>/<film>-1080p60.mp4      the same at 1080p
  out/<film>/<film>-preview.mp4      a phone copy under 30 MB
  out/<film>/<film>-poster.jpg, <film>-keyframes.jpg
It prints an estimate first. If it stops (crash, sleep, Ctrl-C), run it again with --resume: finished chunks are kept
unless the film's sources changed since they were rendered. Without --resume it starts over.

  --scale N   layout 1920x1080 times N (2 = 4K, 1 = 1080p, 0.25 = a tiny test)
  --fps 60|30 the native 60 fps composition (default) or the 30 fps one
  --chunk N   frames per chunk (default 504 at 60 fps)
  --frames N  render only the first N frames (a test of the whole path)
  --owner "..." the owner said yes to this cut: their own words, kept in films/<film>/qa.json. Never yours
  --concurrency N  browser pages drawing at once (default: half the CPU threads, at most 8)
`,
  {scale: {type: 'string', default: '2'}, fps: {type: 'string', default: '60'}, resume: {type: 'boolean'}, owner: {type: 'string'}, chunk: {type: 'string'}, frames: {type: 'string'}, concurrency: {type: 'string'}},
);
const {film} = pickFilm(positionals);
const scale = Number(o.scale);
const fps = Number(o.fps);
if (!(scale > 0)) die('--scale must be a number above 0 (2 gives 4K).');
if (fps !== 60 && fps !== 30) die('--fps must be 60 or 30.');
if (!which('ffmpeg') || !which('ffprobe')) die('ffmpeg and ffprobe are needed. Install ffmpeg, then run npm run doctor.');
const [W, H] = [Math.round(1920 * scale), Math.round(1080 * scale)];
if (W % 2 || H % 2) die(`--scale ${scale} gives ${W}x${H}; H.264 needs even sizes. Use 2, 1, 0.5 or 0.25.`);

// a test of the path (a few frames, or a tiny size) is no master and needs no review
if (o.owner?.trim()) ownerTakes(film, o.owner.trim());
else if (!o.frames && scale >= 1) {
  const s = standing(film);
  if (!s.ready) die(`${film} gets no master yet. ${stateLine(s.state)}: ${s.reasons.join(' ')}\nRun: npm run qa -- ${film}. When the owner has seen this very cut and wants it as it is, pass their words: --owner "..."`);
}

const out = path.join(ROOT, 'out', film);
const work = path.join(out, 'master');
const parts = path.join(work, 'parts');
if (!o.resume) fs.rmSync(parts, {recursive: true, force: true});
fs.mkdirSync(parts, {recursive: true});

await loadTiming(film); // fails early with a plain message when the film has no timing
const serveUrl = await bundleFilm(film, path.join(work, 'bundle')); // a fresh bundle every run: never a stale one
const {openBrowser, renderStill} = await import('@remotion/renderer');
const browser = await openBrowser('chrome', {chromiumOptions: CHROMIUM});
const composition = await pickComposition(serveUrl, fps === 60 ? `${film}-60` : film, browser);
const total = o.frames ? Math.min(+o.frames, composition.durationInFrames) : composition.durationInFrames;
const concurrency = o.concurrency ? +o.concurrency : null;

// the 3D shots without a finished 4K60 render fall back to the 1080p frames
const assets = scan()[film];
const lowOnly = Object.entries(assets.sequences).filter(([n, s]) => !n.endsWith('-4k60') && !(assets.sequences[`${n}-4k60`]?.frames >= s.frames * 2)).map(([n]) => n);
if (fps === 60 && scale > 1 && lowOnly.length) console.log(`Note: no finished 4K60 render for the 3D shot${lowOnly.length > 1 ? 's' : ''} ${lowOnly.join(', ')}: the master uses the 1080p frames for ${lowOnly.length > 1 ? 'them' : 'it'}. Run: npm run 3d -- ${film} --hi`);

const chunks = planChunks(total, o.chunk ? +o.chunk : fps === 60 ? 504 : 252);
const print = fingerprint(ROOT, film);
const markers = {};
for (const c of chunks) {
  try {
    markers[c.name] = JSON.parse(fs.readFileSync(path.join(parts, `${c.name}.done`), 'utf8'));
  } catch {
    // no marker: not finished
  }
}
const plan = resumePlan(chunks, markers, (n) => fs.existsSync(path.join(parts, n)), print);
const todo = plan.filter((c) => c.action === 'render');
for (const c of plan.filter((x) => x.action === 'keep')) console.log(`${stamp()}  keep ${c.name}`);
for (const c of todo) if (markers[c.name]) console.log(`${stamp()}  redo ${c.name}: ${c.why}`);

const base = {serveUrl, composition, scale, muted: true, crf: 12, imageFormat: 'png', concurrency, browser};

// an honest estimate: time a few real frames at this size
if (todo.length) {
  // time two short renders: the first includes the browser warming up, so the difference gives the real rate
  const mid = Math.max(0, Math.floor(total / 2) - 16);
  const tmp = path.join(work, 'estimate.mp4');
  const time = async (n) => renderVideo({...base, out: tmp, range: [mid, Math.min(total - 1, mid + n - 1)], label: 'estimate '});
  const [t1, t2] = [await time(6), await time(24)];
  fs.rmSync(tmp, {force: true});
  const frames = todo.reduce((s, c) => s + c.frames, 0);
  const rate = t2 > t1 ? 18 / (t2 - t1) : 24 / t2; // frames per second
  console.log(`${stamp()}  Estimate: ${frames} frames at ${W}x${H}, about ${fmtSeconds(estimateSeconds(frames, rate, 1) + todo.length * Math.max(2, t1 - 6 / rate))} (timed on a few frames; Blender or a game on the GPU makes it slower).`);
}

const sameFrame = async (file, a, k) => {
  const still = path.join(work, `check-${a + k}.png`);
  await renderStill({serveUrl, composition, frame: a + k, output: still, imageFormat: 'png', scale, puppeteerInstance: browser, timeoutInMilliseconds: FRAME_TIMEOUT});
  const [x, y] = [rawFrame(file, 480, 270, k), rawFrame(still, 480, 270)];
  fs.rmSync(still, {force: true});
  return x && y ? meanAbsDiff(x, y) : Infinity;
};

for (const c of todo) {
  const file = path.join(parts, c.name);
  fs.rmSync(`${file}.done`, {force: true});
  console.log(`${stamp()}  render ${c.name}`);
  const secs = await renderVideo({...base, out: file, range: [c.from, c.to], label: `${c.name} `});
  const info = videoInfo(file);
  if (!info || info.frames !== c.frames) die(`${c.name} has ${info?.frames ?? 'no'} frames but should have ${c.frames}. Nothing was lost: run it again with --resume.`);
  // the first frames of a chunk are where a chunk-start problem (fonts, a half-loaded image) shows
  for (const k of [0, 1]) {
    const d = await sameFrame(file, c.from, k);
    if (d > 6) {
      fs.rmSync(file, {force: true});
      die(`The first frames of ${c.name} do not match a single-frame render of the same frame (difference ${d.toFixed(1)}). The chunk was deleted; run it again with --resume.`);
    }
  }
  fs.writeFileSync(`${file}.done`, JSON.stringify({frames: c.frames, fingerprint: print, seconds: Math.round(secs)}));
  console.log(`${stamp()}  done ${c.name} in ${fmtSeconds(secs)}, ${c.frames} frames checked`);
}
await browser.close({silent: true});

// join, no re-encode
const picture = path.join(work, 'picture.mp4');
const list = path.join(work, 'concat.txt');
fs.writeFileSync(list, chunks.map((c) => `file '${path.join(parts, c.name).replaceAll('\\', '/')}'`).join('\n') + '\n');
if (run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', picture]) !== 0) die('Joining the chunks failed.');
const joined = videoInfo(picture);
if (!joined || joined.frames !== total) die(`The joined picture has ${joined?.frames} frames, expected ${total}. Delete out/${film}/master/parts and run again.`);
console.log(`${stamp()}  joined ${total} frames, ${joined.width}x${joined.height}`);

// encode
const mix = assets.mix ? path.join(ROOT, 'public', assets.mix) : null;
if (!mix) console.log('Note: there is no mix yet, so these files are silent. Add the mix and run again with --resume: only the encoding is redone.');
const tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
const setparams = 'setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709'; // without it the encoder writes "unknown"
const gop = String(Math.round(2 * fps));
const audioIn = mix ? ['-i', mix, '-map', '0:v', '-map', '1:a'] : ['-map', '0:v'];
const enc = (outFile, vf, video, audio) => {
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-i', picture, ...audioIn, '-vf', `${vf}${setparams}`, ...video, '-pix_fmt', 'yuv420p', '-g', gop, '-keyint_min', gop, ...tags, ...(mix ? audio : ['-an']), '-shortest', '-movflags', '+faststart', outFile];
  if (run('ffmpeg', args) !== 0) die(`Encoding ${path.basename(outFile)} failed.`);
};
const files = {
  master: path.join(out, `${film}-master.mp4`),
  hd: path.join(out, `${film}-1080p${fps}.mp4`),
  phone: path.join(out, `${film}-preview.mp4`),
  poster: path.join(out, `${film}-poster.jpg`),
  sheet: path.join(out, `${film}-keyframes.jpg`),
};
const secs = total / fps;
const aac = (k) => ['-c:a', 'aac', '-b:a', `${k}k`, '-ar', '48000'];
console.log(`${stamp()}  encoding the master`);
enc(files.master, '', ['-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-maxrate', '80M', '-bufsize', '160M', '-profile:v', 'high', ...(H > 1080 ? ['-level', '5.2'] : [])], aac(320));
console.log(`${stamp()}  encoding the 1080p copy`);
enc(files.hd, 'scale=1920:1080:flags=lanczos,', ['-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-maxrate', '32M', '-bufsize', '64M', '-profile:v', 'high'], aac(256));

// phone copy: two passes to a bitrate worked out from the length, retried smaller if it still lands over 29 MB
console.log(`${stamp()}  encoding the phone copy`);
const [pw, ph] = secs > 120 ? [1280, 720] : [1920, 1080];
let kbps = phoneKbps(secs, 27e6);
const log = path.join(work, 'phone-pass');
for (let tries = 0; tries < 3; tries++) {
  const v = `scale=${pw}:${ph}:flags=lanczos,${setparams}`;
  const vopts = ['-c:v', 'libx264', '-preset', 'slow', '-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 1.6)}k`, '-bufsize', `${kbps * 2}k`, '-pix_fmt', 'yuv420p', '-g', gop];
  if (run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', picture, '-vf', v, ...vopts, '-pass', '1', '-passlogfile', log, '-an', '-f', 'null', os.devNull]) !== 0) die('The first pass of the phone copy failed.');
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-i', picture, ...audioIn, '-vf', v, ...vopts, '-pass', '2', '-passlogfile', log, ...tags, ...(mix ? aac(128) : ['-an']), '-shortest', '-movflags', '+faststart', files.phone];
  if (run('ffmpeg', args) !== 0) die('The second pass of the phone copy failed.');
  if (fs.statSync(files.phone).size < 29e6) break;
  kbps = Math.floor(kbps * 0.8);
}
for (const f of fs.readdirSync(work).filter((n) => n.startsWith('phone-pass'))) fs.rmSync(path.join(work, f), {force: true});

// poster (the end card, 1.7 s before the end) and a sheet of 24 frames spread over the film
capture('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(Math.max(0, secs - 1.7)), '-i', files.master, '-frames:v', '1', '-q:v', '2', files.poster]);
const N = 24;
const pick = Array.from({length: N}, (_, i) => `eq(n\\,${Math.floor(((total - 1) * (2 * i + 1)) / (2 * N))})`).join('+');
capture('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', files.master, '-vf', `select='${pick}',scale=480:-2,tile=6x4`, '-frames:v', '1', '-q:v', '3', files.sheet]);

// what was made
console.log(`\n${'file'.padEnd(26)}${'duration'.padEnd(10)}${'fps'.padEnd(6)}${'size'.padEnd(11)}${'LUFS'.padEnd(8)}true peak`);
for (const f of [files.master, files.hd, files.phone]) {
  const v = videoInfo(f);
  const l = hasAudio(f) ? loudness(f) : null;
  console.log(`${path.basename(f).padEnd(26)}${(duration(f) ?? 0).toFixed(2).padEnd(10)}${String(+v.fps.toFixed(2)).padEnd(6)}${mb(fs.statSync(f).size).padEnd(11)}${(l ? l.lufs.toFixed(1) : 'silent').padEnd(8)}${l ? l.peak.toFixed(1) + ' dBTP' : '-'}`);
}
console.log(`\nAlso: ${rel(files.poster)}, ${rel(files.sheet)}`);
