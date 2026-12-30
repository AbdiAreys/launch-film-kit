// The plan of a film's effects, checked before a single sound is made: node tools/sound/plan.mjs <film>
// Reads films/<film>/sound/sfx-plan.json, which names picture events and never frames, looks every event up in timing.ts and prints what will play, when, how loud and why.
// Writes out/<film>/sound/sfx-plan.json (the same plan with its frames and seconds), and cues.json and foley.json beside it, which is how the mixer reads it.
// Stops when a sound has no reason, is too loud for its kind, or when there are too many. The limits are planFindings in tools/cli/check-rules.mjs, the taste is the skill launch-sfx.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {RECIPES, planFindings, planHits} from '../cli/check-rules.mjs';
import {die, helpFor, loadFilm, paths, rel} from './film.mjs';

/** A move made with `flow` is fastest on its event's frame. This many frames later the thing has arrived. */
export const LANDS = 6;
const VARIANTS = 6;

/** The plan as the mixer's two files. The same recipe with the same params is one sound, in as many versions as it plays. */
export const translate = (plan, hits) => {
  const sounds = {};
  const names = new Map();
  const cues = plan.cues.map((c) => {
    const spec = c.recipe === 'layers' ? {...c.params} : {make: c.recipe, ...c.params};
    const id = JSON.stringify(spec);
    if (!names.has(id)) {
      const same = Object.keys(sounds).filter((n) => n === c.recipe || n.startsWith(`${c.recipe}-v`)).length;
      names.set(id, same ? `${c.recipe}-v${same + 1}` : c.recipe);
      sounds[names.get(id)] = {variants: 0, ...spec};
    }
    const sound = sounds[names.get(id)];
    sound.variants = Math.min(VARIANTS, sound.variants + hits.filter((h) => h.cue === c).length);
    return {on: c.on, play: names.get(id), level: c.gain, pan: c.pan ?? 0, class: 'felt', why: c.why, ...(c.when === 'lands' ? {offset_ms: (LANDS * 1000) / 30} : {}), ...(c.room === undefined ? {} : {room: c.room})};
  });
  return {
    foley: {seed: plan.seed ?? 1, sounds},
    cues: {bed: {lufs: -14, ...plan.bed}, master: {lufs: -14, ceiling: -2, ...plan.master}, ...(plan.space ? {space: plan.space} : {}), cues, silent: plan.silent ?? {}},
  };
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  helpFor(import.meta.url);
  const film = await loadFilm(process.argv[2]);
  const p = paths(film.film);
  const file = join(p.sound, 'sfx-plan.json');
  if (!existsSync(file)) die(`No ${rel(file)}. It lists every effect with its reason; the skill launch-sfx shows one.`);
  let plan;
  try { plan = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { die(`${rel(file)} is not JSON: ${e.message}`); }
  const found = planFindings(plan, film.events);
  const hits = planHits(plan, film.events);
  const at = (h) => h.frame + (h.cue.when === 'lands' ? LANDS : 0);
  console.log(`${rel(file)}: ${hits.length} sounds in ${film.seconds} s\n`);
  console.log(`${'frame'.padStart(5)}  ${'time'.padStart(7)}  ${'event'.padEnd(18)}${'recipe'.padEnd(21)}${'gain'.padStart(6)}${'pan'.padStart(6)}  why`);
  for (const h of hits) console.log(`${String(at(h)).padStart(5)}  ${(at(h) / film.fps).toFixed(3).padStart(7)}  ${h.event.padEnd(18)}${h.cue.recipe.padEnd(21)}${String(h.cue.gain).padStart(6)}${String(h.cue.pan ?? 0).padStart(6)}  ${h.cue.why ?? ''}`);
  if (found.length) console.log('');
  for (const x of found) console.log(`${x.level === 'error' ? 'STOP' : 'LOOK'}  ${x.msg}`);
  if (found.some((x) => x.level === 'error')) die('\nNothing was mixed. Change the plan first.');
  const {foley, cues} = translate(plan, hits);
  mkdirSync(p.work, {recursive: true});
  const write = (name, x) => writeFileSync(join(p.work, name), JSON.stringify(x, null, 1) + '\n');
  write('sfx-plan.json', {film: film.film, fps: film.fps, cues: hits.map((h) => ({event: h.event, frame: at(h), seconds: +(at(h) / film.fps).toFixed(4), recipe: h.cue.recipe, params: h.cue.params ?? {}, gain_db: h.cue.gain, pan: h.cue.pan ?? 0, why: h.cue.why})), silent: plan.silent ?? {}});
  write('cues.json', cues);
  write('foley.json', foley);
  console.log(`\nThe five kinds: ${Object.entries(RECIPES).map(([k, [a, b]]) => `${k} ${a} to ${b} dB`).join(', ')}.`);
}
