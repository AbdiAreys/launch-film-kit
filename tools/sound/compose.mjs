// Music takes from ElevenLabs, from a plan written in bars. Spends credits, and only with --yes.
//
//   node tools/sound/compose.mjs <film> --dry-run               print the exact request
//   node tools/sound/compose.mjs <film> --takes 3               print the price and the balance, send nothing
//   node tools/sound/compose.mjs <film> --takes 3 --yes         make three takes
//   Options: --seed N (the first take's seed; the next ones count up), --model music_v1, --format mp3_48000_192
//
// Reads films/<film>/sound/music-plan.json:
// {
//   "model": "music_v2_5",
//   "styles": ["100 BPM, 4/4"],     said in every section            "avoid": ["piano", "bells"],      never, in any section
//   "sections": [
//     {"name": "Intro", "bars": "1-2", "text": "what happens", "styles": ["warm pad"], "avoid": ["drums"], "adherence": "high"},
//     {"name": "Break", "bars": "3-4", "text": "only the drone and the voice", "voice": ["still running"]}      words for a voice.
//                                                        A section without "voice" is asked for as an instrumental
//   ],
//   "pick": 2                       the take the film uses, once you have chosen (conform.py reads it)
// }
// Lengths come from the film's own grid (timing.ts), so "bars" is the only number to keep right. A section is 3 to 120 s.
// Writes out/<film>/sound/takes/music/take-N.mp3 with take-N.json beside it (request, song id, cost). Never in git.
// Next: uv run tools/sound/analyze.py <take> --bpm <bpm>, then conform.py.
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {flags, spend} from './eleven.mjs';
import {die, helpFor, loadFilm, paths, rel} from './film.mjs';

// ElevenLabs prices music by length. Measured on a real film in late 2026; check your own plan's price.
const CREDITS_PER_MINUTE = Number(process.env.ELEVENLABS_MUSIC_CREDITS_PER_MINUTE ?? 900);

helpFor(import.meta.url);
const a = flags(process.argv.slice(2), {takes: Number, seed: Number, model: String, format: String, yes: Boolean, 'dry-run': Boolean});
const film = await loadFilm(a._[0]);
const p = paths(film.film);
const file = join(p.sound, 'music-plan.json');
if (!existsSync(file)) die(`No ${rel(file)}. The top of tools/sound/compose.mjs shows one.`);
const plan = JSON.parse(readFileSync(file, 'utf8'));
const model = a.model ?? plan.model ?? 'music_v2_5';
const format = a.format ?? plan.format ?? 'mp3_48000_192';

const LINE = 200;                                 // characters in one line, which is all the API takes

/** The film's sections as milliseconds, with every rule of the API checked before any money is at stake. */
const sections = () => {
  const bad = [];
  let next = 1;
  const barMs = (bar) => Math.round(((bar - 1) * film.bar_frames * 1000) / film.fps);
  const out = plan.sections.map((s) => {
    const [from, to = from] = String(s.bars).split('-').map(Number);
    if (from !== next) bad.push(`"${s.name}" starts at bar ${from}, but the one before it ends at bar ${next - 1}`);
    next = to + 1;
    const ms = barMs(to + 1) - barMs(from);
    if (ms < 3000 || ms > 120000) bad.push(`"${s.name}" is ${ms / 1000} s: a section must be 3 to 120 s`);
    const styles = [...(plan.styles ?? []), ...(s.styles ?? [])];
    const avoid = [...(plan.avoid ?? []), ...(s.avoid ?? [])];
    if (s.voice != null && !(Array.isArray(s.voice) && s.voice.length && s.voice.every((l) => typeof l === 'string' && l.trim() && l.length <= LINE))) bad.push(`"${s.name}": "voice" is a list of lines, each 1 to ${LINE} characters`);
    if (!styles.length || styles.length > 50 || avoid.length > 50) bad.push(`"${s.name}" needs 1 to 50 styles and at most 50 to avoid`);
    return {...s, ms, styles, avoid};
  });
  if (next - 1 !== film.bars) bad.push(`the sections end at bar ${next - 1} and the film has ${film.bars} bars`);
  if (out.length > 30) bad.push('at most 30 sections');
  if (bad.length) die(`${rel(file)}:\n  ${bad.join('\n  ')}`);
  return out;
};

/** A direction as lines of at most 200 characters, which is all the API takes, cut between words and each in its own braces. */
const directions = (text) => {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (longer.length <= LINE - 2) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines.map((l) => `{${l}}`).join('\n');
};

const body = (seed) => {
  const s = sections();
  const composition_plan = model === 'music_v1'
    ? {
        positive_global_styles: plan.styles ?? [],
        negative_global_styles: plan.avoid ?? [],
        sections: s.map((x) => ({section_name: x.name, positive_local_styles: [x.text, ...(x.styles.slice((plan.styles ?? []).length))], negative_local_styles: x.avoid.slice((plan.avoid ?? []).length), duration_ms: x.ms, lines: x.voice ?? []})),
      }
    : {chunks: s.map((x) => ({text: [`[${x.name}]`, directions(`${x.voice ? '' : 'instrumental, '}${film.bpm} bpm, ${x.text}`), ...(x.voice ?? [])].join('\n'), duration_ms: x.ms, positive_styles: x.styles, negative_styles: x.avoid, ...(x.adherence ? {context_adherence: x.adherence} : {})}))};
  return {model_id: model, composition_plan, ...(model === 'music_v1' ? {respect_sections_durations: true} : {}), ...(seed == null ? {} : {seed})};
};

const dir = join(p.takes, 'music');
const taken = existsSync(dir) ? readdirSync(dir).map((f) => Number(f.match(/^take-(\d+)\./)?.[1] ?? 0)) : [];
const first = Math.max(0, ...taken) + 1;
const count = a.takes ?? 1;
if (!(Number.isInteger(count) && count >= 1 && count <= 10)) die('--takes is a whole number from 1 to 10');
const ext = format.startsWith('pcm') ? 'pcm' : format.startsWith('opus') ? 'opus' : 'mp3';
if (ext === 'pcm') die('Use an mp3 or opus format: a raw PCM file does not say its own sample rate.');

const jobs = Array.from({length: count}, (_, i) => {
  const name = `take-${first + i}`;
  const json = body(a.seed == null ? null : a.seed + i);
  return {
    label: name, path: '/v1/music', query: {output_format: format}, json,
    save: (res, meta) => {
      if (!res.bytes?.length) die(`${name}: the answer held no audio`);
      mkdirSync(dir, {recursive: true});
      writeFileSync(join(dir, `${name}.${ext}`), res.bytes);
      writeFileSync(join(dir, `${name}.json`), JSON.stringify({name, made: new Date().toISOString(), ...meta, format, request: json}, null, 1) + '\n');
    },
  };
});
await spend({
  what: `Music for ${film.film}, ${film.seconds} s a take`, jobs, estimate: (count * film.seconds * CREDITS_PER_MINUTE) / 60,
  basis: `an estimate at ${CREDITS_PER_MINUTE} a minute, set ELEVENLABS_MUSIC_CREDITS_PER_MINUTE to your plan's price`, yes: a.yes, dryRun: a['dry-run'],
});
if (a.yes && !a['dry-run']) console.log(`Takes are in ${rel(dir)}. Measure each one: uv run tools/sound/analyze.py ${rel(dir)}/take-${first}.${ext} --bpm ${film.bpm}`);
