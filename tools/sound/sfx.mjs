// Sound-effect takes from ElevenLabs, from a list. Spends credits, and only with --yes.
//
//   node tools/sound/sfx.mjs <film> --dry-run                   print the exact requests
//   node tools/sound/sfx.mjs <film>                             print the price and the balance, send nothing
//   node tools/sound/sfx.mjs <film> --yes                       make every sound that has no takes yet
//   Options: --only "tap-*" (some of them), --takes N (this many more, also for sounds that have takes)
//
// Reads films/<film>/sound/sfx.json:
// {
//   "model": "eleven_text_to_sound_v3", "takes": 3, "influence": 0.5, "seconds": 0.8,      the defaults
//   "sounds": {"card": {"prompt": "one object, one action, the material, close, dry", "seconds": 1, "influence": 0.6, "takes": 4, "pick": [2]}}
// }
// "pick" holds the takes the film uses, in order, once you have chosen. foley.py models every sound that has no pick.
// "at": "start" plays a take whole, with its first sound on the picture event. Left out, a take is cut to its loudest hit.
// A sound with "say" (the words) instead of "prompt" is speech you made elsewhere: put its takes in the same folder.
// Writes out/<film>/sound/takes/sfx/<sound>-N.wav. Never in git. Next: uv run tools/sound/inspect_sfx.py <film>
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {flags, spend} from './eleven.mjs';
import {die, helpFor, loadFilm, paths, rel} from './film.mjs';

const CREDITS_PER_SECOND = 40; // ElevenLabs' published price when a length is given (2026-12)

helpFor(import.meta.url);
const a = flags(process.argv.slice(2), {only: String, takes: Number, format: String, yes: Boolean, 'dry-run': Boolean});
const film = await loadFilm(a._[0]);
const p = paths(film.film);
const file = join(p.sound, 'sfx.json');
if (!existsSync(file)) die(`No ${rel(file)}. The top of tools/sound/sfx.mjs shows one.`);
const list = JSON.parse(readFileSync(file, 'utf8'));
const format = a.format ?? list.format ?? 'wav_48000';
const ext = format.split('_')[0];
if (!['wav', 'mp3'].includes(ext)) die('Use a wav or mp3 format: the other tools read those.');
const dir = join(p.takes, 'sfx');
const have = existsSync(dir) ? readdirSync(dir) : [];

const only = new RegExp(`^${(a.only ?? '*').replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')}$`);
const jobs = [];
let seconds = 0;
for (const [name, s] of Object.entries(list.sounds)) {
  if ((a.only && !only.test(name)) || s.say) continue;
  if (!/^[a-z0-9-]+$/.test(name)) die(`${name}: a sound's name is lower-case letters, digits and dashes`);
  const last = Math.max(0, ...have.map((f) => (f.replace(/-\d+\.\w+$/, '') === name ? Number(f.match(/-(\d+)\.\w+$/)?.[1] ?? 0) : 0)));
  const count = a.takes ?? (last ? 0 : s.takes ?? list.takes ?? 3);
  const duration_seconds = s.seconds ?? list.seconds ?? 1;
  const prompt_influence = s.influence ?? list.influence ?? 0.3;
  if (!s.prompt) die(`${name} has no prompt`);
  if (duration_seconds < 0.5 || duration_seconds > 30) die(`${name}: seconds must be 0.5 to 30`);
  if (prompt_influence < 0 || prompt_influence > 1) die(`${name}: influence must be 0 to 1`);
  for (let i = 1; i <= count; i++) {
    const take = `${name}-${last + i}`;
    const json = {text: s.prompt, duration_seconds, prompt_influence, ...(s.loop ? {loop: true} : {}), model_id: s.model ?? list.model ?? 'eleven_text_to_sound_v3'};
    seconds += duration_seconds;
    jobs.push({
      label: take, path: '/v1/sound-generation', query: {output_format: format}, json,
      save: (res, meta) => {
        if (!res.bytes?.length) die(`${take}: the answer held no audio`);
        mkdirSync(dir, {recursive: true});
        writeFileSync(join(dir, `${take}.${ext}`), res.bytes);
        writeFileSync(join(dir, `${take}.json`), JSON.stringify({name: take, made: new Date().toISOString(), ...meta, format, request: json}, null, 1) + '\n');
      },
    });
  }
}
await spend({what: `Effects for ${film.film}`, jobs, estimate: seconds * CREDITS_PER_SECOND, basis: `${seconds.toFixed(1)} s at ${CREDITS_PER_SECOND} a second`, yes: a.yes, dryRun: a['dry-run']});
if (a.yes && !a['dry-run'] && jobs.length) console.log(`Takes are in ${rel(dir)}. Next: uv run tools/sound/inspect_sfx.py ${film.film}`);
