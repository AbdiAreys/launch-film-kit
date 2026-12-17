// A 1.5 s slate added to the end of a clip: a large white 5-character code on black and 2 to 6 short 1 kHz beeps.
// A model that reports the right code saw the clip to its end; the right beep count means it could hear.
import path from 'node:path';
import {ensureDir, ffmpegOk} from './lib.mjs';

export const SLATE_SECONDS = 1.5;
export const SLATE_ALPHABET = 'ACDEFHJKMNPRTUVWXY3479';
export const BEEP_FREQ = 1000;
export const BEEP_MS = 80;
export const BEEP_GAP_MS = 200;
export const BEEP_START = 0.15;

/** Random 5-character code (no look-alikes) and a beep count from 2 to 6. `rand` is injectable for tests. */
export function makeSlate({rand = Math.random} = {}) {
  let code = '';
  for (let i = 0; i < 5; i++) {
    const i0 = Math.min(SLATE_ALPHABET.length - 1, Math.max(0, Math.floor(rand() * SLATE_ALPHABET.length)));
    code += SLATE_ALPHABET[i0];
  }
  const beeps = 2 + Math.min(4, Math.max(0, Math.floor(rand() * 5)));
  return {code, beeps};
}

/** Plain text for the prompt. The code itself is never revealed here. */
export function slateInstruction(slate) {
  const silent = slate?.beeps == null;
  return [
    'The last 1.5 seconds of this clip are a slate added by our tool: a black card with a large white 5-character code',
    silent ? 'and no sound. It is not part of the film and must not be described.' : 'and a few short beeps. It is not part of the film and must not be described.',
    'After your answer, on a last line of its own, write exactly: SLATE <code> <number of beeps>',
    silent ? '(this clip has no sound, so write: SLATE <code> none).' : '(write SLATE <code> none if you could not hear any beeps).',
    'If you did not see a slate, write: SLATE missing.',
  ].join(' ');
}

const normCode = (s) => String(s || '').toUpperCase();

/** Parse the SLATE line at the end of a reply (also accepting markdown around it and lower case). */
export function checkSlate(reply, slate) {
  const raw = String(reply ?? '').replace(/\r\n?/g, '\n');
  const lines = raw.split('\n');
  let lineIndex = -1;
  let seen = null;
  for (let i = lines.length - 1; i >= 0; i--) {
    const s = lines[i].trim()
      .replace(/^[\s>*_`~"'[\](){}#-]+/, '')
      .replace(/[\s*_`~"'[\](){}.-]+$/, '')
      .trim();
    const missing = s.match(/^slate\b[\s:.,|-]*missing\b/i);
    if (missing) {
      lineIndex = i;
      seen = {missing: true};
      break;
    }
    const m = s.match(/^slate\b[\s:.,|-]*([a-z0-9]{5})\b(?:\s+|[\s:.,|-]+)([a-z0-9]+)\b/i);
    if (m) {
      lineIndex = i;
      const tail = m[2].toLowerCase();
      seen = {code: m[1], missing: false, beepsText: tail};
      break;
    }
  }
  if (lineIndex < 0) {
    return {ok: false, saw: false, heard: null, text: raw.trim()};
  }
  const rest = lines.filter((_, i) => i !== lineIndex).join('\n').replace(/\s+$/, '');
  const text = lineIndex === lines.length - 1 ? rest : rest.replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '');
  if (seen.missing) return {ok: false, saw: false, heard: null, text};
  const saw = Boolean(slate?.code) && normCode(seen.code) === normCode(slate.code);
  let heard = null;
  if (slate?.beeps != null) {
    const said = seen.beepsText;
    if (said === 'none' || !/^\d+$/.test(said)) heard = false;
    else heard = Number(said) === Number(slate.beeps);
  }
  return {ok: saw && heard !== false, saw, heard, text};
}

/** ffmpeg expression for N beeps, 1 kHz, 80 ms each, 200 ms apart, starting 0.15 s in. */
export function beepExpression(n) {
  if (!n || n <= 0) return '0';
  const end = BEEP_START + (n - 1) * (BEEP_GAP_MS / 1000) + BEEP_MS / 1000;
  const on = `(t-${BEEP_START})`;
  return `sin(2*3.141592653589793*${BEEP_FREQ}*t)*gte(t,${BEEP_START})*lt(t,${end.toFixed(3)})*lt(${on}-${BEEP_GAP_MS / 1000}*floor(${on}/${BEEP_GAP_MS / 1000}),${BEEP_MS / 1000})`;
}

/** 5 by 7 letters for the slate, drawn with drawbox: every ffmpeg build has it, while drawtext needs a font library
 * (Homebrew ffmpeg on macOS ships without it). */
const GLYPHS = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
};

/** One drawbox per run of lit cells, the code centred; `cell` is the size of one cell in pixels. */
export function slateBoxes(code, width, height) {
  const chars = String(code).split('');
  const cell = Math.max(2, Math.floor(Math.min((height * 0.5) / 7, (width * 0.86) / (chars.length * 6 - 1))));
  const x0 = Math.round((width - (chars.length * 6 - 1) * cell) / 2);
  const y0 = Math.round((height - 7 * cell) / 2);
  const boxes = [];
  chars.forEach((ch, i) => {
    const rows = GLYPHS[ch];
    if (!rows) throw new Error(`The slate has no letter for "${ch}".`);
    rows.forEach((row, y) => {
      for (let x = 0; x < 5; x++) {
        if (row[x] !== '#' || row[x - 1] === '#') continue;
        let w = 1;
        while (row[x + w] === '#') w++;
        boxes.push(`drawbox=x=${x0 + (i * 6 + x) * cell}:y=${y0 + y * cell}:w=${w * cell}:h=${cell}:color=white:t=fill`);
      }
    });
  });
  return boxes.join(',');
}

/**
 * Filter graph that appends the slate to a main video (and audio when hasAudio). The main video arrives as [0:v]
 * (or the labels given) and is re-encoded once together with the slate by concat.
 */
export function slateFilter({code, beeps, hasAudio = false, fps, width, height, mainVideoPrefix = ''}) {
  const mainV = `[0:v]${mainVideoPrefix ? mainVideoPrefix + ',' : ''}format=yuv420p,setsar=1,setpts=PTS-STARTPTS[v0]`;
  const slateV =
    `color=c=black:s=${width}x${height}:r=${fps}:d=${SLATE_SECONDS},format=yuv420p,` +
    `${slateBoxes(code, width, height)},setsar=1[v1]`;
  if (!hasAudio) {
    return {filterComplex: `${mainV};${slateV};[v0][v1]concat=n=2:v=1:a=0[v]`, hasAudio: false};
  }
  const mainA = `[0:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS[a0]`;
  const expr = beepExpression(beeps);
  const slateA =
    `aevalsrc=exprs='${expr}':s=48000:d=${SLATE_SECONDS},pan=stereo|c0=c0|c1=c0,aformat=sample_fmts=fltp:channel_layouts=stereo[a1]`;
  return {filterComplex: `${mainV};${slateV};${mainA};${slateA};[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]`, hasAudio: true};
}

function outputArgs(fps, hasAudio, out) {
  const a = ['-map', '[v]'];
  if (hasAudio) a.push('-map', '[a]', '-c:a', 'aac', '-b:a', '128k');
  else a.push('-an');
  a.push('-r', String(fps), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out);
  return a;
}

/** Append the slate to clipFile and write out, with ffmpeg (libx264 veryfast crf 23, aac when there is sound). */
export async function addSlate(clipFile, out, {code, beeps, hasAudio = false, fps, width, height}) {
  ensureDir(path.dirname(out));
  const graph = slateFilter({code, beeps: hasAudio ? beeps : null, hasAudio, fps, width, height});
  const args = ['-y', '-i', clipFile, '-filter_complex', graph.filterComplex, ...outputArgs(fps, hasAudio, out)];
  await ffmpegOk(args, 'slate');
  return out;
}

export {outputArgs};
