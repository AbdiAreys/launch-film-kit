// No faces from online photos: the words that ask for one, and the photos that show one (tools/photos/faces.py).
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT, readJson, which} from '../cli/lib.mjs';
import {sha} from '../fonts/store.mjs';

const WORDS = /\b(faces?|portraits?|selfies?|headshots?|wom[ae]n|m[ae]n|girls?|boys?|guys?|lad(?:y|ies)|child(?:ren)?|kids?|bab(?:y|ies)|toddlers?|teen(?:ager)?s?|persons?|people|humans?|crowds?|famil(?:y|ies)|couples?|friends|founders?|employees?|colleagues?|coworkers?|models?|nurses?|doctors?|students?|teachers?|chefs?|baristas?)\b/i;
/** Things that are called a face or a model and are nobody: a clock face, the face of a cliff, a model ship. The same list is in unsplash.py. */
const THINGS = /\b(?:clock|watch|dial|compass|cliff|rock|mountain|glacier|coin|cube|dice)\s+faces?\b|\bfaces?\s+of\s+(?:an?\s+|the\s+)?(?:clock|watch|dial|compass|cliff|rock|mountain|glacier|coin|cube|dice)\b|\b(?:scale|ship|train|paper|architect\w*)\s+models?\b|\bmodel\s+(?:ships?|trains?|railways?|cars?|planes?|houses?|buildings?|cit(?:y|ies))\b/gi;
/** The word in a search that asks for a person, or null. */
export const personWord = (query) => query.replace(THINGS, ' ').match(WORDS)?.[0] ?? null;

/** A face in a work older than photography was drawn, and is nobody's likeness taken without asking. The same number is in unsplash.py. */
export const DRAWN_BEFORE = 1840;
export const drawn = (credit) => Number.isInteger(credit?.year) && credit.year < DRAWN_BEFORE;

export const NO_FACES = 'The kit does not use faces from online photos: the licence covers the picture, not the person. Search for the thing, the place, the screen or the desk.';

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
