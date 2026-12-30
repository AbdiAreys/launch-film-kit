// One photograph from an image model, for `npm run photos -- shoot`. The kit has no model of its own: it asks the agent on this computer that has one. Nothing is paid here, it goes on the plan that
// agent is signed in with. A model that can make pictures itself (Codex, ChatGPT, Gemini) uses its own tool and saves to photos/raw/ instead.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PICTURE = /\.(jpe?g|png|webp)$/i;
const newest = (dir, since, wanted = () => true) => {
  const all = [];
  const walk = (d, deep) => {
    for (const e of fs.existsSync(d) ? fs.readdirSync(d, {withFileTypes: true}) : []) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) deep && walk(p, deep - 1);
      else if (PICTURE.test(e.name) && wanted(e.name) && fs.statSync(p).mtimeMs >= since) all.push(p);
    }
  };
  walk(dir, 3);
  return all.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
};

/** What is told to the image model. Kept apart so that it can be read and tested. */
export const brief = ({prompt, ar, like, id}) => [
  'Use ONLY your image generation tool. Do not read, list, check, copy or move any file, and run no command. Tell an image subagent the same. Make exactly one image, once, no retries.',
  `Shape of the picture: ${ar}. Name of the image: ${id}.`,
  ...(like.length ? [`Reference images, hand their paths to the tool: ${like.join(' ; ')}`] : []),
  'Pass the prompt between BEGIN and END exactly as it is written.',
  'BEGIN', prompt, 'END',
  'Then answer with the name of the image and nothing else.',
].join('\n');

/** The tools that can take a photograph, and how. `at` is their program, `run` gives the file it made. */
export const studios = {
  antigravity: {
    program: 'agy',
    run: ({at, text, like, dir, since, id}) => {
      const r = spawnSync(at, ['-p', text, '--model', 'gemini-4-carbon-low', '--mode', 'accept-edits', '--output-format', 'json', '--print-timeout', '280s', ...like.flatMap((f) => ['--add-dir', path.dirname(f)])], {cwd: dir, encoding: 'utf8', timeout: 300e3, windowsHide: true});
      return {file: newest(path.join(os.homedir(), '.gemini', 'antigravity-cli', 'brain'), since, (n) => n.startsWith(id)), said: `${r.stdout ?? ''}${r.stderr ?? ''}`};
    },
  },
  codex: {
    program: 'codex',
    run: ({at, text, like, dir, since}) => {
      const r = spawnSync(at, ['exec', '--sandbox', 'workspace-write', '--skip-git-repo-check', '-c', 'model_reasoning_effort=low', text, ...like.flatMap((f) => ['-i', f])], {cwd: dir, encoding: 'utf8', timeout: 300e3, windowsHide: true, shell: process.platform === 'win32'});
      return {file: newest(dir, since) ?? newest(path.join(os.homedir(), '.codex', 'generated_images'), since), said: `${r.stdout ?? ''}${r.stderr ?? ''}`};
    },
  },
};
