// Core of `npm run watch`: cut a range, append the slate once, build the prompt, save packs and format the proof.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {cutClip} from './clips.mjs';
import {costOf, videoTokens} from './cost.mjs';
import {ensureDir, parseTime, readJson, slug, writeJson, writeText} from './lib.mjs';
import {fillPrompt} from './pipeline.mjs';
import {makeSlate, slateInstruction} from './slate.mjs';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const WATCH_FPS = 12;
export const WARN_OVER_SECONDS = 120;

/** Folder name for one video and question under out/watch/. */
export function watchName(video, question) {
  return slug(`${path.parse(video).name}-${question}`);
}

/** Parse --from and --to against the video duration. Returns {from, to, length} in seconds. */
export function parseWatchRange(flags, duration) {
  const fromRaw = flags.from != null ? parseTime(flags.from) : 0;
  const toRaw = flags.to != null ? parseTime(flags.to) : duration;
  if (fromRaw == null || toRaw == null) throw new Error('--from and --to must be times in seconds (for example 12.5 or 0:12.5)');
  if (!(fromRaw >= 0)) throw new Error('--from must be 0 or more');
  if (!(toRaw > fromRaw)) throw new Error('--to must be after --from');
  if (toRaw > duration + 0.05) throw new Error(`--to must be inside the video (${duration.toFixed(2)} s long)`);
  const from = Math.max(0, fromRaw);
  const to = Math.min(duration, toRaw);
  if (!(to > from)) throw new Error('--to must be after --from');
  return {from, to, length: to - from};
}

/** Default 12 fps, never above the source fps or 24. */
export function pickWatchFps(flag, sourceFps) {
  const asked = flag == null ? WATCH_FPS : Number(flag);
  if (!Number.isFinite(asked) || asked <= 0) throw new Error('--fps must be a positive number');
  return Math.max(0.01, Math.min(asked, sourceFps, 24));
}

/** Prompt text from prompts/watch.md. The caller appends slateInstruction(slate). */
export function buildWatchPrompt({question, from, to, fps, hasAudio}) {
  return fillPrompt('watch', {
    question,
    start: from.toFixed(2),
    end: to.toFixed(2),
    duration: (to - from).toFixed(2),
    fps: Number.isInteger(fps) ? String(fps) : fps.toFixed(2),
    audio: hasAudio ? 'The clip has sound: listen to it as well as watching it.' : 'The clip has no sound track.',
  });
}

/** Rough dry-run estimate for one watch question; no network or key needed. */
export function estimateWatch({length, fps, engineName, model}) {
  const tokEngine = engineName === 'astra' || /astra/i.test(String(model)) ? 'astra' : 'gemini';
  const media = videoTokens(length, fps, 'medium', tokEngine);
  const inputTokens = Math.round(media * 2 + 1200);
  const outputTokens = 1500;
  const calls = 4;
  const usd = ['gemini', 'astra'].includes(engineName) ? costOf(model, inputTokens, outputTokens) : null;
  return {calls, inputTokens, outputTokens, usd, media};
}

/** Write clip.mp4 (with slate), clip.json ({code, beeps}), prompt.md and pack.json. Reuses an existing pack on resume. */
export async function ensureWatchPack({video, question, info, from, to, fps, dir}) {
  ensureDir(dir);
  const clipFile = path.join(dir, 'clip.mp4');
  const slateFile = path.join(dir, 'clip.json');
  const promptFile = path.join(dir, 'prompt.md');
  const metaFile = path.join(dir, 'pack.json');
  const oldMeta = readJson(metaFile);
  const oldSlate = readJson(slateFile);
  const slateValid = oldSlate && typeof oldSlate.code === 'string' &&
    (info.hasAudio ? Number.isInteger(oldSlate.beeps) : oldSlate.beeps === null);
  let slate;
  if (slateValid) {
    slate = {code: oldSlate.code, beeps: info.hasAudio ? oldSlate.beeps : null};
  } else {
    const fresh = makeSlate();
    slate = {code: fresh.code, beeps: info.hasAudio ? fresh.beeps : null};
  }
  const sameRange = oldMeta && Math.abs(Number(oldMeta.from) - Number(from)) < 1e-6 && Math.abs(Number(oldMeta.to) - Number(to)) < 1e-6 &&
    path.resolve(String(oldMeta.video || '')) === path.resolve(video);
  if ((!sameRange || !slateValid) && fs.existsSync(clipFile)) fs.rmSync(clipFile, {force: true});
  if (!fs.existsSync(clipFile) || fs.statSync(clipFile).size <= 1000) {
    const clip = {index: 1, start: from + 0.5 / info.fps, end: to, length: to - from, cuts: []};
    await cutClip(video, info, clip, clipFile, {slate: {code: slate.code, beeps: slate.beeps, hasAudio: info.hasAudio}});
  }
  writeJson(slateFile, {code: slate.code, beeps: slate.beeps});
  const meta = {video: path.resolve(video), question, from, to, fps, hasAudio: info.hasAudio, clip: path.basename(clipFile)};
  writeJson(metaFile, meta);
  const prompt = `${buildWatchPrompt({question, from, to, fps, hasAudio: info.hasAudio})}\n\n${slateInstruction(slate)}`;
  writeText(promptFile, prompt + '\n');
  return {dir, clipFile, slateFile, promptFile, metaFile, slate, meta};
}

/** One line of proof. */
export function proofLine({check, slate, coverage, hasAudio, sampling = 'frame coverage not known'}) {
  const parts = [];
  parts.push(check.saw ? 'slate read' : 'slate not read');
  if (!hasAudio || slate.beeps == null) parts.push('no sound to check');
  else if (check.heard === true) parts.push(`${slate.beeps} beeps heard`);
  else if (check.heard === false) parts.push(`wrong beep count (expected ${slate.beeps})`);
  else parts.push('beeps not reported');
  if (!coverage) return `Proof: ${[...parts, sampling].join(', ')}.`;
  const pic = Math.round((coverage?.picture ?? 0) * 100);
  const fpsVal = Number(coverage?.fps ?? 0);
  const fpsText = fpsVal > 0 ? String(Number(fpsVal.toFixed(2))) : '?';
  parts.push(`frames covered ${pic}% at ${fpsText} fps`);
  if (hasAudio) parts.push(`sound ${Math.round((coverage?.sound ?? 0) * 100)}%`);
  else parts.push('sound none');
  return `Proof: ${parts.join(', ')}.`;
}

/** Proof passes only when the slate and beeps check out and the whole clip was covered. */
export function proofOk({check, coverage, hasAudio}) {
  if (!check.ok) return false;
  if (!coverage) return true;
  if ((coverage.picture ?? 0) < 0.98) return false;
  if (hasAudio && (coverage.sound ?? 0) < 0.98) return false;
  return true;
}

/** Plain reason why the proof failed. */
export function proofReason({check, coverage, hasAudio}) {
  if (!check.saw) return 'the slate code was missing or wrong';
  if (check.heard === false) return 'the beep count was wrong';
  if (coverage && (coverage.picture ?? 0) < 0.98) return `only ${Math.round(coverage.picture * 100)}% of frames were covered`;
  if (hasAudio && coverage && (coverage.sound ?? 0) < 0.98) return `only ${Math.round(coverage.sound * 100)}% of sound was covered`;
  return 'the proof did not pass';
}
