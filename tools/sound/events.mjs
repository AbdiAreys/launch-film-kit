// Every picture event as a film frame, for the score and the mix: node tools/sound/events.mjs <film>
// Reads films/<film>/timing.ts and writes out/<film>/events.json. Fails when the timing has a gap, an overlap, a cut off
// the beat or an event outside its shot, because a mix built on that would be wrong everywhere.
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {helpFor, loadFilm, paths, rel} from './film.mjs';

helpFor(import.meta.url);
const film = await loadFilm(process.argv[2]);
const out = join(paths(film.film).out, 'events.json');
mkdirSync(paths(film.film).out, {recursive: true});
writeFileSync(out, JSON.stringify(film, null, 1) + '\n');
console.log(`${rel(out)}: ${Object.keys(film.events).length} events in ${Object.keys(film.shots).length} shots, ${film.bars} bars at ${film.bpm} BPM, ${film.frames} frames, ${film.seconds} s`);
