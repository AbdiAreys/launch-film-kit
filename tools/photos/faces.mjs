// Which photos show a person's face (tools/photos/faces.py), and what that person may be used for.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT, readJson, which} from '../cli/lib.mjs';
import {sha} from '../fonts/store.mjs';

/** What a person in an online photo may and may not be used for. One wording, for the tools and the check. */
export const PEOPLE = 'A stranger in a licensed photo can be in the film as part of a moment. Never as your customer, never beside words they did not say, never in a bad light, and nobody whose name people know without their yes (docs/06-photos.md#people).';

/** Which of these photos show a face: {checked, hits: [{file, count}]}. Answers are kept in `cache` by the photo's contents. */
export const facesIn = (files, cache) => {
  const known = cache && fs.existsSync(cache) ? readJson(cache) : {};
  const all = files.map((file) => ({file, key: sha(fs.readFileSync(file))}));
  const ask = all.filter((x) => known[x.key] === undefined);
  if (ask.length) {
    if (!which('uv')) return {checked: false, hits: []};
    const r = spawnSync('uv', ['run', '--quiet', '--with', 'opencv-python-headless', '--with', 'numpy', 'python', path.join(ROOT, 'tools', 'photos', 'faces.py'), ...ask.map((x) => x.file)], {cwd: ROOT, encoding: 'utf8'});
    if (r.status !== 0) return {checked: false, hits: []};
    const got = JSON.parse(r.stdout.trim().split('\n').pop());
    for (const x of ask) known[x.key] = got[x.file];
    if (cache) {
      fs.mkdirSync(path.dirname(cache), {recursive: true});
      fs.writeFileSync(cache, JSON.stringify(known, null, 1) + '\n');
    }
  }
  return {checked: true, hits: all.filter((x) => known[x.key] > 0).map((x) => ({file: x.file, count: known[x.key]}))};
};
