// How much of a moving board stands still, measured in the pictures. A move that waits half a second to begin and rests for a second at
// the end is chosen, and then the whole film is that slow. Every first round this kit has seen did it.
import {spawnSync} from 'node:child_process';

const W = 96;
const H = 54;

/** How much of the picture changes from each frame to the next, 0 to 1: the share of small tiles whose brightness moves by more than 3%. */
export const changes = (video, ffmpeg = 'ffmpeg') => {
  const r = spawnSync(ffmpeg, ['-nostdin', '-v', 'error', '-i', video, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], {maxBuffer: 1 << 28});
  if (r.status !== 0 || !r.stdout?.length) return [];
  const n = W * H;
  const out = [];
  for (let at = n; at + n <= r.stdout.length; at += n) {
    let moved = 0;
    for (let i = 0; i < n; i++) if (Math.abs(r.stdout[at + i] - r.stdout[at - n + i]) > 7) moved++;
    out.push(moved / n);
  }
  return out;
};

/** `list` is what changes() gives, at `fps`. Says in a sentence what is slow, or gives nothing. */
export const stillness = (list, fps = 30) => {
  if (list.length < 20) return [];
  const on = 0.004;
  const first = list.findIndex((x) => x > on);
  if (first < 0) return ['nothing in it moves'];
  const last = list.length - 1 - [...list].reverse().findIndex((x) => x > on);
  const inside = list.slice(first, last + 1);
  const rest = inside.filter((x) => x <= on).length;
  const out = [];
  const say = (n) => (n / fps).toFixed(1);
  if (first > fps * 0.3) out.push(`nothing moves for the first ${say(first)} s. Start inside the move: it is already going when the film gets here`);
  if (list.length - 1 - last > fps * 0.7) out.push(`it stands still for the last ${say(list.length - 1 - last)} s. End while the next thing is starting`);
  if (rest > inside.length * 0.35) out.push(`${Math.round((100 * rest) / inside.length)}% of the frames between are the same as the one before. Let one thing begin before the last has ended`);
  return out;
};

/**
 * Where a whole film stands still: the stretches in which next to nothing changes for `seconds` or more, longest first, in film frames.
 * A pointer that crosses a finished screen counts as still, because nobody watches a pointer for long.
 */
export const rests = (list, fps = 30, {seconds = 0.6, from = 0} = {}) => {
  const out = [];
  let start = -1;
  let busy = 0;
  const end = (to) => {
    if (start >= 0 && to - start >= seconds * fps) out.push({from: from + start, to: from + to, seconds: (to - start) / fps});
    start = -1;
  };
  list.forEach((x, i) => {
    // one frame of change (a letter, a highlight) does not wake a picture up; three in a row do
    if (x > 0.004) busy++;
    else {
      busy = 0;
      if (start < 0) start = i;
    }
    if (busy === 3) end(i - 2);
  });
  end(list.length);
  return out.sort((a, b) => b.seconds - a.seconds);
};
