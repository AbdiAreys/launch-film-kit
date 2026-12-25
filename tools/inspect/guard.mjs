// A hook for Claude Code (.claude/settings.json): stops a shell command in which ffmpeg turns a video into pictures, and says what to run instead.
// It reads the command line only. A script that calls ffmpeg itself is not seen here, and the kit's own tools are meant to pass.
import {fileURLToPath} from 'node:url';

const VIDEO = /\.(mp4|mov|webm|mkv|m4v|avi|gif)$/i;
const PICTURE = /\.(jpe?g|png|webp|bmp|tiff?|ppm)$/i;
const LEAD = /^(then|do|else|time|nohup|command|exec|env|sudo|&|!|\{|\w+=.*)$/;

/** The command as lists of words, one for each program that is started. Quotes are respected, so a `;` inside a filter does not split it. */
export const programs = (command) => {
  const all = [[]];
  let word = null;
  let quote = '';
  const end = () => {
    if (word !== null) all.at(-1).push(word);
    word = null;
  };
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (quote) {
      if (c === quote) quote = '';
      else word += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      word ??= '';
    } else if ((c === '\\' || c === '`') && /\r?\n/.test(command.slice(i + 1, i + 3))) i += command[i + 1] === '\r' ? 2 : 1;
    else if (/[;|\n()]/.test(c) || (c === '&' && command[i - 1] !== '>')) {
      end();
      all.push([]);
    } else if (/\s/.test(c)) end();
    else word = (word ?? '') + c;
  }
  end();
  return all.filter((w) => w.length);
};

/** The ffmpeg call in one program's words, without what stands before it, or null. */
const ffmpegCall = (words) => {
  let i = 0;
  while (i < words.length && LEAD.test(words[i])) i++;
  if (words[i] === 'timeout') i += 2;
  if (words[i] === 'xargs') i = words.findIndex((w) => /(^|[\\/])ffmpeg(\.exe)?$/i.test(w));
  return i >= 0 && /(^|[\\/])ffmpeg(\.exe)?$/i.test(words[i] ?? '') ? words.slice(i + 1) : null;
};

/** Why this command is stopped, or null. */
export const refusal = (command) => {
  const loop = /\b(for|while|until|foreach|ForEach-Object|xargs)\b/i.test(command);
  for (const words of programs(String(command))) {
    const args = ffmpegCall(words);
    if (!args) continue;
    const from = args.filter((_, i) => args[i - 1] === '-i');
    if (from.length && from.every((f) => PICTURE.test(f) && !/%\d*d/.test(f))) continue; // a picture made from pictures
    const out = args.filter((a, i) => PICTURE.test(a) && args[i - 1] !== '-i');
    const piped = args.some((a, i) => args[i - 1] === '-f' && /^image2/.test(a));
    if (!out.length && !piped) continue;
    const count = args.find((_, i) => /^-(frames:v|vframes)$/.test(args[i - 1]));
    const many = piped || out.some((f) => /%\d*d/.test(f)) || args.some((a) => /\b(tile|select|fps|thumbnail)=/.test(a));
    if (many || loop || count !== '1') return 'ffmpeg would turn a video into many pictures.';
  }
  return null;
};

export const INSTEAD = `Look at a video with the capped tool instead:
  npm run inspect -- shots <video>                        Gemini Helium watches it all and flags 2 or 3 moments
  npm run inspect -- board <video>                        the whole arc on 1 or 2 sheets
  npm run inspect -- zoom <video> --start 3.2 --end 4.6   one flagged moment, 20 frames at most
Your own render, once it is finished: npm run frames -- <film>.`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let text = '';
  for await (const part of process.stdin) text += part;
  let why = null;
  try {
    why = refusal(JSON.parse(text).tool_input?.command ?? '');
  } catch {
    // something that is not a command is none of this hook's business
  }
  if (why) {
    console.error(`${why}\n${INSTEAD}`);
    process.exit(2);
  }
}
