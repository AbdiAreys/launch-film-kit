// A voice-over, line by line, each on its own picture event. Optional, and only when the owner said yes to one.
//
//   npm run voice -- <film>                         how long the script takes to say, line by line, and the price. Sends nothing
//   npm run voice -- voices news                    voices of your ElevenLabs account that fit a word: news, narrator, trailer, warm ...
//   npm run voice -- <film> --with elevenlabs --yes speak it with ElevenLabs. Spends credits, and only with --yes
//   npm run voice -- <film> --with local            speak it on this computer with an open model (Kokoro, Apache-2.0). Free, no key
//   npm run voice -- <film> --with files            use recordings: films/<film>/sound/voice/<line>.wav or .mp3, from any tool or a microphone
//   Options: --only <line>, --dry-run
//
// Reads films/<film>/sound/voice.json:
// {
//   "voice": "a voice id from `voices`, or a Kokoro voice such as am_michael, af_heart, bm_george",
//   "model": "eleven_multilingual_v2", "settings": {"stability": 0.5, "speed": 1}, "speed": 1,       all optional
//   "licence": "where the voice comes from and why the film may use it",
//   "lines": [{"id": "problem", "on": "open.say", "text": "Every week starts the same way."}]          "on" is an event in timing.ts
// }                                     "say": "the same line spelled the way it sounds", when a name is read wrong. "text" stays what is shown
// Writes out/<film>/sound/takes/voice/<line>.wav with its words, and films/<film>/sound/voice-words.json: for every line, the frame each
// word starts on, counted from the line's own event. `Said` in src/engine/collage.tsx shows words on those frames. Then: npm run sound.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {call, flags, spend} from './eleven.mjs';
import {REPO, die, helpFor, loadFilm, paths, rel} from './film.mjs';
import {align, fromCharacters, guess, scriptProblems, split, spoken} from './voice-words.mjs';

helpFor(import.meta.url);
const a = flags(process.argv.slice(2), {with: String, only: String, yes: Boolean, 'dry-run': Boolean});
if (!a._.length) die('Say which film, or: npm run voice -- voices news');

if (a._[0] === 'voices') {
  const {json} = await call('/v2/voices', {query: {search: a._.slice(1).join(' ') || null, page_size: 30, include_total_count: false}});
  if (!json.voices.length) die('No voice of this account fits that word. Try another, or add one from the voice library on the ElevenLabs site.');
  for (const v of json.voices) console.log(`${v.voice_id}  ${v.name}\n   ${Object.values(v.labels ?? {}).join(', ')}${v.description ? `\n   ${v.description.slice(0, 160)}` : ''}${v.preview_url ? `\n   listen: ${v.preview_url}` : ''}`);
  process.exit(0);
}

const film = await loadFilm(a._[0]);
const p = paths(film.film);
const file = join(p.sound, 'voice.json');
if (!existsSync(file)) die(`No ${rel(file)}. The top of tools/sound/voice.mjs shows one.`);
const sheet = JSON.parse(readFileSync(file, 'utf8'));
const dir = join(p.takes, 'voice');
const lines = sheet.lines.map((l) => {
  if (!/^[a-z0-9-]+$/.test(l.id ?? '')) die(`${rel(file)}: every line needs an "id" of lower-case letters, digits and dashes`);
  if (!split(l.text ?? '').length) die(`${rel(file)}: "${l.id}" says nothing`);
  if (!(l.on in film.events)) die(`${rel(file)}: "${l.id}" is on "${l.on}", which is not an event in timing.ts`);
  return {...l, frame: film.events[l.on]};
});
if (new Set(lines.map((l) => l.id)).size !== lines.length) die(`${rel(file)}: two lines have the same id`);
/** What the voice is given, which is not always how it is spelled on screen. */
const said = (l) => l.say ?? l.text;
const chosen = lines.filter((l) => !a.only || l.id === a.only);
if (!chosen.length) die(`There is no line "${a.only}". There are: ${lines.map((l) => l.id).join(', ')}`);

const run = (label, args) => {
  const r = spawnSync('uv', ['run', '--quiet', ...args], {cwd: REPO, stdio: 'inherit', windowsHide: true});
  if (r.error?.code === 'ENOENT') die('uv is not installed: https://docs.astral.sh/uv/');
  if (r.error || r.status) die(`${label} failed.`);
};
const wav = (from, id) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...(from.path ? ['-i', from.path] : ['-i', 'pipe:0']), '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s24le', join(dir, `${id}.wav`)], {input: from.bytes, windowsHide: true});
  if (r.error || r.status) die(`ffmpeg could not read the recording of "${id}": ${r.error?.message ?? r.stderr}`);
};
const keep = (l, words, from) => writeFileSync(join(dir, `${l.id}.json`), JSON.stringify({text: l.text, say: said(l), from, words}, null, 1) + '\n');
const take = (l) => {
  const f = join(dir, `${l.id}.json`);
  if (!existsSync(f) || !existsSync(join(dir, `${l.id}.wav`))) return null;
  const t = JSON.parse(readFileSync(f, 'utf8'));
  return t.text === l.text && t.say === said(l) ? t : null;
};
/** Listen to recordings that came without word times. */
const listen = (todo, from) => {
  const jobs = join(dir, 'listen.json');
  writeFileSync(jobs, JSON.stringify(todo.map((l) => ({id: l.id, file: join(dir, `${l.id}.wav`), text: spoken(said(l))}))));
  run('Listening', ['tools/sound/hear.py', jobs]);
  const heard = JSON.parse(readFileSync(jobs, 'utf8'));
  for (const l of todo) {
    const got = align(l.text, heard[l.id]);
    keep(l, got.words, from);
    if (got.off) console.log(`LISTEN  "${l.id}": the script has "${got.off.script.join(' ')}", the recording sounded like "${got.off.heard.join(' ')}"`);
  }
};

if (a.with === 'elevenlabs') {
  if (!sheet.voice) die(`Choose a voice first: npm run voice -- voices news. Then write its id as "voice" in ${rel(file)}`);
  const order = [...lines].sort((x, y) => x.frame - y.frame);
  const jobs = chosen.filter((l) => a.only || !take(l)).map((l) => {
    const i = order.indexOf(order.find((o) => o.id === l.id));
    return {
      label: l.id, path: `/v1/text-to-speech/${encodeURIComponent(sheet.voice)}/with-timestamps`,
      json: {text: said(l), model_id: sheet.model ?? 'eleven_multilingual_v2', ...(sheet.settings ? {voice_settings: sheet.settings} : {}), ...(i > 0 ? {previous_text: said(order[i - 1])} : {}), ...(order[i + 1] ? {next_text: said(order[i + 1])} : {})},
      save: ({json}) => {
        if (!json?.audio_base64 || !json.alignment) die(`${l.id}: the answer held no audio, or no word times`);
        mkdirSync(dir, {recursive: true});
        wav({bytes: Buffer.from(json.audio_base64, 'base64')}, l.id);
        keep(l, l.say ? align(l.text, fromCharacters(json.alignment)).words : fromCharacters(json.alignment), `ElevenLabs, voice ${sheet.voice}`);
      },
    };
  });
  const characters = jobs.reduce((n, j) => n + j.json.text.length, 0);
  await spend({what: `Voice-over for ${film.film}`, jobs, estimate: characters, basis: `${characters} characters at about 1 credit each`, yes: a.yes, dryRun: a['dry-run']});
  if (a['dry-run']) process.exit(0);
} else if (a.with === 'local') {
  mkdirSync(dir, {recursive: true});
  const todo = chosen.filter((l) => a.only || !take(l));
  const jobs = join(dir, 'say.json');
  writeFileSync(jobs, JSON.stringify({voice: sheet.voice ?? 'am_michael', speed: sheet.speed ?? 1, lines: todo.map((l) => ({id: l.id, text: spoken(said(l)), out: join(dir, `${l.id}.raw.wav`)}))}));
  if (todo.length) {
    run('Speaking', ['tools/sound/say.py', jobs]);
    for (const l of todo) wav({path: join(dir, `${l.id}.raw.wav`)}, l.id);
    listen(todo, `Kokoro-82M (Apache-2.0), voice ${sheet.voice ?? 'am_michael'}`);
  }
} else if (a.with === 'files') {
  mkdirSync(dir, {recursive: true});
  const from = (l) => ['wav', 'mp3', 'm4a', 'flac'].map((e) => join(p.sound, 'voice', `${l.id}.${e}`)).find((f) => existsSync(f));
  const none = chosen.filter((l) => !from(l));
  if (none.length) die(`No recording for ${none.map((l) => l.id).join(', ')}. Put one file for each line in ${rel(join(p.sound, 'voice'))}, named like the line.`);
  for (const l of chosen) wav({path: from(l)}, l.id);
  listen(chosen, sheet.licence ?? 'a recording');
} else if (a.with) die(`--with ${a.with}: use elevenlabs, local or files`);

// what there is now
const now = lines.map((l) => ({...l, take: take(l)})).map((l) => ({...l, seconds: l.take?.words.at(-1)?.end}));
for (const l of [...now].sort((x, y) => x.frame - y.frame)) console.log(`${String(l.frame).padStart(5)}  ${l.id.padEnd(14)} ${String(split(l.text).length).padStart(3)} words  ${(l.seconds ?? guess(l.text)).toFixed(1)} s${l.take ? '' : ' (a guess, not recorded)'}  ${spoken(l.text)}`);
const done = now.filter((l) => l.take);
if (done.length) {
  const out = join(p.sound, 'voice-words.json');
  writeFileSync(out, JSON.stringify(Object.fromEntries(done.map((l) => [l.id, l.take.words.map((w) => ({text: w.text, at: Math.round(w.start * film.fps)}))])), null, 1) + '\n');
  console.log(`${rel(out)}: the frame of every word of ${done.length} line(s).`);
}
if (!sheet.licence) console.log(`Write "licence" in ${rel(file)}: whose voice this is, and why the film may use it.`);
const problems = scriptProblems(now, film);
if (problems.length) die(problems.join('\n'));
console.log(done.length === now.length ? `Next: npm run sound -- ${film.film}` : `${now.length - done.length} line(s) are not recorded. ${now.reduce((n, l) => n + said(l).length, 0)} characters in all: about that many ElevenLabs credits, or free with --with local.`);
