// ffmpeg and ffprobe, asked simple questions: how long, how many frames, how loud. And pictures tiled on one sheet.
import fs from 'node:fs';
import {capture} from './lib.mjs';

export const duration = (file) => {
  const r = capture('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  const n = parseFloat(r.out);
  return r.ok && Number.isFinite(n) ? n : null;
};

/** Frames actually in the video stream (counts packets, so a short file is not trusted on its header), plus size and rate. */
export const videoInfo = (file) => {
  const r = capture('ffprobe', ['-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_packets', '-of', 'csv=p=0', file]);
  if (!r.ok) return null;
  const [width, height, rate, frames] = r.out.trim().split(',');
  const [a, b = 1] = rate.split('/').map(Number);
  return {width: +width, height: +height, fps: a / b, frames: +frames};
};

export const hasAudio = (file) => capture('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', file]).out.trim() === 'audio';

/** Reads integrated loudness (LUFS) and true peak (dBTP) out of ffmpeg's ebur128 summary. */
export const parseLoudness = (text) => {
  const tail = text.slice(text.lastIndexOf('Summary:'));
  const i = tail.match(/^\s*I:\s*(-?[\d.]+|-inf)\s*LUFS/m);
  const p = tail.match(/True peak:[\s\S]*?Peak:\s*(-?[\d.]+|-inf)\s*dBFS/);
  const num = (m) => (m && m[1] !== '-inf' ? parseFloat(m[1]) : m ? -Infinity : null);
  return {lufs: num(i), peak: num(p)};
};

export const loudness = (file) => {
  const r = capture('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  return r.ok ? parseLoudness(r.err) : null;
};

/** Momentary loudness (LUFS over 400 ms), one value per 100 ms, for the first `seconds` of the file. Null when ffmpeg fails. */
export const momentary = (file, seconds) => {
  const r = capture('ffmpeg', ['-hide_banner', '-nostats', '-t', String(seconds), '-i', file, '-map', '0:a:0', '-af', 'ebur128=metadata=1,ametadata=print:key=lavfi.r128.M', '-f', 'null', '-']);
  return r.ok ? parseMomentary(r.err) : null;
};
export const parseMomentary = (text) => [...text.matchAll(/lavfi\.r128\.M=(-?[\d.]+|-inf)/g)].map((m) => (m[1] === '-inf' ? -Infinity : parseFloat(m[1])));

/** Frame `index` (default the first) as raw 8-bit RGB at w x h (area-averaged), or null. For the picture checks. */
export const rawFrame = (file, w, h, index = 0) => {
  // select=eq(n\,k) picks frame k of a video (the comma is escaped for ffmpeg's filter parser, not for a shell)
  const pick = index ? `select=eq(n\\,${index}),` : '';
  const r = capture('ffmpeg', ['-v', 'error', '-i', file, '-vf', `${pick}scale=${w}:${h}:flags=area`, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {encoding: 'buffer'});
  return r.ok && r.out.length === w * h * 3 ? r.out : null;
};

/** Tiles pictures of one size into a contact sheet 1920 wide, `cols` across, in the order given. Returns what went wrong
 * in words, or null. The list ffmpeg reads is written next to the sheet and removed again. */
export const contactSheet = (files, sheet, cols) => {
  const list = `${sheet}.txt`;
  fs.writeFileSync(list, files.map((f) => `file '${f.replaceAll('\\', '/').replaceAll("'", "'\\''")}'\nduration 1\n`).join(''));
  const tile = `scale=${Math.floor(1920 / cols)}:-2,tile=${cols}x${Math.ceil(files.length / cols)}:padding=4`;
  const r = capture('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-vf', tile, '-frames:v', '1', '-q:v', '3', sheet]);
  fs.rmSync(list, {force: true});
  if (r.error?.code === 'ENOENT') return 'ffmpeg is not installed. Install ffmpeg, then run npm run doctor.';
  return r.ok ? null : `ffmpeg could not tile the pictures: ${r.err.trim().split(/\r?\n/).pop()}`;
};

/** Seconds of docs/media/moons-720p.mp4, the strongest frame first. */
const MOONS = [9.6, 30, 2.4, 13, 5.2, 18.2, 21.8, 6.45, 15.5, 25.2, 7.8, 0.3];
/** A sheet with as many frames of Moons under it, as large as its own: a film is compared with the example only when both are in one picture. An agent that was told to lay them side by side looked at the example once, before it began, and later wrote that its stills beat it. False when it could not be made, as in a copy of the kit without docs/media. */
export const besideMoons = (sheet, count, cols, video, out) => {
  if (!fs.existsSync(video)) return false;
  const parts = MOONS.slice(0, count).sort((a, b) => a - b).map((t, i) => [t, `${out}.${i}.jpg`]);
  const moons = `${out}.moons.jpg`;
  const ok = parts.every(([t, file]) => capture('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', '-q:v', '2', file]).ok) && !contactSheet(parts.map(([, file]) => file), moons, cols)
    && capture('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', sheet, '-i', moons, '-filter_complex', '[0]scale=1920:-2,pad=iw:ih+40:0:0:white[a];[1]scale=1920:-2[b];[a][b]vstack', '-frames:v', '1', '-q:v', '3', out]).ok;
  for (const file of [moons, ...parts.map(([, x]) => x)]) fs.rmSync(file, {force: true});
  return ok;
};
