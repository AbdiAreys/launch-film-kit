// The list of captures a film can use: public/<film>/captures/captures.json. Capture.tsx reads this file at render
// time to find each clip's size and to show a labelled stand-in when the clip is not there.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from '../cli/lib.mjs';

export const capturesDir = (film, root = ROOT) => path.join(root, 'public', film, 'captures');
export const capturesFile = (film, root = ROOT) => path.join(capturesDir(film, root), 'captures.json');

export const readCaptures = (film, root = ROOT) => {
  const file = capturesFile(film, root);
  if (!fs.existsSync(file)) return {film, note: 'Written by npm run capture. Do not edit.', captures: {}};
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    return {film, note: data.note ?? 'Written by npm run capture. Do not edit.', captures: data.captures ?? {}};
  } catch {
    return {film, note: 'Written by npm run capture. Do not edit.', captures: {}};
  }
};

/** Adds or replaces one capture's entry and returns the written record. */
export const writeCaptureEntry = (film, name, entry, root = ROOT) => {
  const dir = capturesDir(film, root);
  fs.mkdirSync(dir, {recursive: true});
  const data = readCaptures(film, root);
  data.film = film;
  data.captures[name] = entry;
  fs.writeFileSync(capturesFile(film, root), JSON.stringify(data, null, 2) + '\n');
  return entry;
};
