// Splitting a film into clips of about N seconds at cut boundaries, and cutting them with ffmpeg.
import fs from 'node:fs';
import path from 'node:path';
import {ensureDir, ffmpegOk} from './lib.mjs';
import {outputArgs, slateFilter} from './slate.mjs';

/**
 * Plan clips of about `target` seconds whose edges sit on measured cuts where one is close enough.
 * Every clip is within 0.6x and 1.5x the target (the last may be shorter if the film is). Edges are snapped to the frame grid.
 * Returns [{index, start, end, length, cuts}] where `cuts` are the measured cuts strictly inside the clip, in clip seconds.
 */
export function planClips(duration, cuts, target = 8, fps = 24) {
  const snap = (t) => Math.round(t * fps) / fps;
  const edges = [0];
  let start = 0;
  while (duration - start > target * 1.5) {
    const ideal = start + target;
    const near = cuts.filter((t) => Math.abs(t - ideal) <= target * 0.35);
    let end = ideal;
    if (near.length) end = near.reduce((a, b) => (Math.abs(b - ideal) < Math.abs(a - ideal) ? b : a));
    edges.push(snap(end));
    start = end;
  }
  edges.push(duration);
  // a sliver at the end joins the clip before it
  if (edges.length > 2 && edges[edges.length - 1] - edges[edges.length - 2] < Math.min(1.5, target * 0.2)) edges.splice(edges.length - 2, 1);
  const eps = 0.5 / fps;
  return edges.slice(1).map((end, i) => {
    const s = edges[i];
    return {
      index: i + 1,
      start: s,
      end,
      length: end - s,
      cuts: cuts.filter((t) => t > s + eps && t < end - eps).map((t) => t - s),
    };
  });
}

export function clipName(c) {
  return `clip-${String(c.index).padStart(2, '0')}`;
}

/** Size of a cut clip after the optional scale down to maxHeight (same even width rule as scale=-2). */
export function clipSize(info, maxHeight = 720) {
  if (info.height <= maxHeight) return {width: info.width, height: info.height};
  const width = Math.max(2, Math.round((info.width * maxHeight) / info.height / 2) * 2);
  return {width, height: maxHeight};
}

/**
 * Cut one clip: re-encoded small (at most 720 p high), original frame rate, audio kept. The clip's t=0 is film time clip.start.
 * If slate is given ({code, beeps}), the 1.5 s slate is rendered in the same ffmpeg pass so the clip is encoded once.
 */
export async function cutClip(file, info, clip, out, {maxHeight = 720, slate = null} = {}) {
  if (fs.existsSync(out) && fs.statSync(out).size > 1000) return out;
  ensureDir(path.dirname(out));
  const fps = info.fps;
  if (!slate) {
    const scale = info.height > maxHeight ? ['-vf', `scale=-2:${maxHeight}`] : [];
    const args = [
      '-y', '-ss', Math.max(0, clip.start - 0.5 / fps).toFixed(5), '-i', file, '-t', clip.length.toFixed(5),
      ...scale, '-r', String(fps), '-c:v', 'libx264', '-crf', '27', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
      ...(info.hasAudio ? ['-c:a', 'aac', '-b:a', '96k', '-ac', '2'] : ['-an']), '-movflags', '+faststart', out,
    ];
    await ffmpegOk(args, `clip ${clip.index}`);
    return out;
  }
  const size = clipSize(info, maxHeight);
  const hasAudio = slate.hasAudio ?? info.hasAudio;
  const code = slate.code;
  const beeps = hasAudio ? slate.beeps : null;
  const mainVideoPrefix = `${info.height > maxHeight ? `scale=-2:${maxHeight},` : ''}fps=${fps}`;
  const graph = slateFilter({
    code, beeps, hasAudio, fps: slate.fps ?? fps, width: slate.width ?? size.width, height: slate.height ?? size.height, mainVideoPrefix,
  });
  const args = [
    '-y', '-ss', Math.max(0, clip.start - 0.5 / fps).toFixed(5), '-t', clip.length.toFixed(5), '-i', file,
    '-filter_complex', graph.filterComplex, ...outputArgs(slate.fps ?? fps, hasAudio, out),
  ];
  await ffmpegOk(args, `clip ${clip.index} with slate`);
  return out;
}

/** The whole film's audio as one file for the sound pass. */
export async function extractAudio(file, out) {
  if (fs.existsSync(out) && fs.statSync(out).size > 1000) return out;
  ensureDir(path.dirname(out));
  await ffmpegOk(['-y', '-i', file, '-vn', '-ac', '2', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', out], 'audio extract');
  return out;
}
