// Frame sequence to H.264 and ffprobe helpers, shared by play and clean. Same encoding settings for both:
// H.264, crf 12, yuv420p, a keyframe every 10 frames, even dimensions.
import {spawnSync} from 'node:child_process';
import {which} from '../cli/lib.mjs';

const program = (name) => {
  const exe = which(name) || name;
  return exe;
};

export const probeVideo = (file) => {
  const r = spawnSync(
    program('ffprobe'),
    ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_frames,duration,pix_fmt:format=duration', '-of', 'json', file],
    {encoding: 'utf8', windowsHide: true, maxBuffer: 8 << 20},
  );
  if (r.error) throw new Error(`ffprobe could not be started: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffprobe could not read ${file}: ${String(r.stderr || '').trim().split('\n')[0]}`);
  let data;
  try {
    data = JSON.parse(r.stdout);
  } catch {
    throw new Error(`ffprobe gave an unreadable answer for ${file}.`);
  }
  const s = data.streams?.[0];
  if (!s) throw new Error(`No video stream in ${file}.`);
  const [num, den] = String(s.r_frame_rate || '0/1').split('/').map(Number);
  const fps = num && den ? num / den : Number(s.r_frame_rate) || 0;
  const rawDuration = Number(s.duration ?? data.format?.duration ?? 0);
  const frames = Number.isFinite(Number(s.nb_frames)) && Number(s.nb_frames) > 0 ? Number(s.nb_frames) : Math.round(fps * rawDuration);
  const duration = rawDuration || frames / fps;
  return {
    width: Number(s.width),
    height: Number(s.height),
    fps: Math.round(fps * 1000) / 1000,
    frames,
    duration: Math.round(duration * 1000) / 1000,
    codec: s.codec_name,
    pixelFormat: s.pix_fmt,
  };
};

/** Encodes a folder of 00000.png, 00001.png ... at fps. Throws one plain sentence when ffmpeg fails. */
export const encodeFrames = (framesDir, fps, outFile) => {
  const r = spawnSync(
    program('ffmpeg'),
    [
      '-y',
      '-v',
      'error',
      '-framerate',
      String(fps),
      '-start_number',
      '0',
      '-i',
      `${framesDir.replaceAll('\\', '/')}/%05d.png`,
      '-vf',
      'scale=trunc(iw/2)*2:trunc(ih/2)*2',
      '-c:v',
      'libx264',
      '-crf',
      '12',
      '-pix_fmt',
      'yuv420p',
      '-g',
      '10',
      '-keyint_min',
      '10',
      '-sc_threshold',
      '0',
      '-preset',
      'medium',
      '-movflags',
      '+faststart',
      outFile,
    ],
    {encoding: 'utf8', windowsHide: true, maxBuffer: 16 << 20},
  );
  if (r.error) throw new Error(`ffmpeg could not be started: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffmpeg could not encode the clip: ${String(r.stderr || '').trim().split('\n')[0]}`);
};
