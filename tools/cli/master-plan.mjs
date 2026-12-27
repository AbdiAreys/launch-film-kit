// The decisions behind `npm run master`, as plain functions: how the film is cut into chunks, which finished chunks
// can be kept after a crash or sleep, what the phone copy's bitrate must be, and what the picture was made from.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** The film in chunks of `size` frames (the last one shorter). Frame ranges are inclusive. */
export const planChunks = (total, size) => {
  const out = [];
  for (let from = 0, index = 0; from < total; from += size, index++) {
    const to = Math.min(total - 1, from + size - 1);
    out.push({index, from, to, frames: to - from + 1, name: `part-${String(index).padStart(2, '0')}-${from}-${to}.mp4`});
  }
  return out;
};

/** For each chunk: keep it (finished with the same sources) or render it, and why. `markers` maps chunk name to the JSON
 * written when it finished (or is missing); `exists` says whether the video file is still there. */
export const resumePlan = (chunks, markers, exists, fingerprint) =>
  chunks.map((c) => {
    const m = markers[c.name];
    if (!m || !exists(c.name)) return {...c, action: 'render', why: m ? 'its file is gone' : 'not rendered yet'};
    if (m.frames !== c.frames) return {...c, action: 'render', why: `it holds ${m.frames} frames, ${c.frames} are needed`};
    if (m.fingerprint !== fingerprint) return {...c, action: 'render', why: 'the film changed since it was rendered'};
    return {...c, action: 'keep', why: 'finished'};
  });

/** What the picture is made from: every source file of the film and engine (by content) and every asset in public/<film>
 * (by name and size, so a re-rendered Blender frame counts without reading gigabytes). Audio is not in it, because the picture
 * is rendered muted, and neither is what was only written about the film: its pages and its reviews. */
export const fingerprint = (root, film) => {
  const h = crypto.createHash('sha1');
  const walk = (dir, content, skip) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, {withFileTypes: true}).sort((x, y) => (x.name < y.name ? -1 : 1))) {
      const p = path.join(dir, e.name);
      if (skip(e.name)) continue;
      if (e.isDirectory()) walk(p, content, skip);
      else if (content) h.update(e.name + fs.readFileSync(p));
      else h.update(`${path.relative(root, p).split(path.sep).join('/')}:${fs.statSync(p).size}`);
    }
  };
  // assets.generated.json is rewritten by every scan (a mix arriving changes it); the files it lists are hashed below
  walk(path.join(root, 'src'), true, (n) => n === 'assets.generated.json');
  walk(path.join(root, 'films', film), true, (n) => n === 'blender' || n === 'sound' || n === 'qa.json' || n.endsWith('.md'));
  walk(path.join(root, 'public', film), false, (n) => n === 'audio');
  return h.digest('hex').slice(0, 16);
};

/** Video bitrate in kbit/s that makes a file of `seconds` come out at `targetBytes`, leaving room for audio and the
 * container; never above `capKbps`, because a phone copy has no use for more. */
export const phoneKbps = (seconds, targetBytes, audioKbps = 128, capKbps = 8000) => {
  const total = (targetBytes * 8) / seconds / 1000;
  return Math.max(300, Math.min(capKbps, Math.floor((total - audioKbps) * 0.96)));
};

/** Seconds a render will take, from how long `sampleFrames` took. */
export const estimateSeconds = (totalFrames, sampleFrames, sampleSeconds) => (totalFrames * sampleSeconds) / sampleFrames;
