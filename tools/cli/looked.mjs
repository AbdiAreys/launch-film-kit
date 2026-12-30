// What was really opened while a film was made. The commands that show somebody something write a line here, so nobody has to say it and nobody can only say it.
// `npm run qa -- <film> --early` asks for it: a look that comes out of an agent's head is the average of everything it has read, and it showed in every film that was turned down.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './lib.mjs';

const fileIn = (root) => path.join(root, 'out', 'looked.jsonl');

/** Keep that somebody looked: `what` is pictures, pieces or fonts, and `names` what was on the sheet. `new` begins a film. */
export const looked = (what, names, root = ROOT) => {
  const file = fileIn(root);
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.appendFileSync(file, `${JSON.stringify({at: new Date().toISOString(), what, names: [names].flat()})}\n`);
};

/** Everything that was looked at since the film was begun, or ever, for a film that was not begun here: {pictures: [...], pieces: [...], fonts: [...]}. */
export const lookedFor = (film, root = ROOT) => {
  const file = fileIn(root);
  const lines = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n') : []).filter(Boolean).map((l) => JSON.parse(l));
  const from = lines.findLastIndex((l) => l.what === 'new' && l.names.includes(film));
  const out = {pictures: [], pieces: [], fonts: []};
  for (const l of lines.slice(from + 1)) if (out[l.what]) out[l.what] = [...new Set([...out[l.what], ...l.names])];
  return out;
};

/** Three kinds of pictures, four moves and one sheet of letters is what somebody has seen before they can choose. */
export const LEAST = {pictures: 3, pieces: 4, fonts: 1};

export const lookedFindings = (seen) => {
  const n = {pictures: seen.pictures.length, pieces: seen.pieces.length, fonts: seen.fonts.length};
  const out = [];
  const add = (msg) => out.push({level: 'error', msg});
  if (n.pictures < LEAST.pictures) add(`You have opened ${n.pictures || 'no'} sheet${n.pictures === 1 ? '' : 's'} of pictures${n.pictures ? ` (${seen.pictures.join(', ')})` : ''}, and ${LEAST.pictures} different kinds is the least: npm run photos -- art <name> "<the instrument that once did this job>", then sheet <name>, and open it. search does the same for photographs (docs/pictures/taste.md, step 1).`);
  if (n.pieces < LEAST.pieces) add(`You have watched ${n.pieces || 'no'} finished move${n.pieces === 1 ? '' : 's'}, and ${LEAST.pieces} is the least before you design your own: npm run pieces -- --job join, then see <Name> <Name> <Name> <Name>, and open the pictures it makes (docs/parts.md, "Pieces").`);
  if (n.fonts < LEAST.fonts) add('No letters have been compared in this film\'s own words: npm run fonts -- suggest <words>, then sheet <film> "voice=..." "voice=..." "voice=...", and open it.');
  return out;
};
