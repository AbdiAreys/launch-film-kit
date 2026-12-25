// The rules behind `npm run check` that need no rendering. Each one takes plain data and returns findings
// ({level: 'error' | 'warn', msg}), so each can be tested on a small fixture. check.mjs gathers the data and prints.
import {PEOPLE} from '../photos/faces.mjs';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const f = (level, msg) => ({level, msg});

/** A film that is one continuous place, drawn behind all its shots: <Cuts world={World} .../>. */
export const oneWorld = (filmSource) => /<Cuts\b[^>]*\bworld=\{/.test(filmSource);

/** Shots in timing.ts that Film.tsx has no component for. Cuts would draw the shot's name on grey in the film. */
export const missingComponents = (timing, filmSource) =>
  Object.keys(oneWorld(filmSource) ? {} : timing.shots)
    .filter((id) => !new RegExp(`(^|[\\s{,])['"]?${esc(id)}['"]?\\s*:\\s*[A-Za-z_]`, 'm').test(filmSource))
    .map((id) => f('error', `Shot "${id}" is in timing.ts but Film.tsx has no component for it, so the film shows its name on grey. Add it to the shots in Film.tsx.`));

/** Source text without its comments, so a commented-out shot asks for nothing. */
export const stripComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1');

/** The 3D sequences, photos and side files the film's source asks for by name. */
export const referencedAssets = (sources) => {
  const out = {sequences: new Set(), photos: new Set(), side: new Set(), clips: new Set()};
  const all = (re, set, text) => {
    for (const m of text.matchAll(re)) set.add(m[1]);
  };
  for (const raw of sources) {
    const text = stripComments(raw);
    all(/<Shot3D\b[^>]*?\bname=(?:\{\s*)?['"`]([^'"`${}]+)['"`]/g, out.sequences, text);
    all(/<Photo\b[^>]*?\bname=(?:\{\s*)?['"`]([^'"`${}]+)['"`]/g, out.photos, text);
    all(/<Clip\b[^>]*?\bname=(?:\{\s*)?['"`]([^'"`${}]+)['"`]/g, out.clips, text);
    all(/\bclipFrames\(\s*['"`]([^'"`${}]+)['"`]\s*\)/g, out.clips, text);
    all(/\bphoto\(\s*['"`]([^'"`${}]+)['"`]\s*\)/g, out.photos, text);
    all(/\bside(?:<[^()]*>)?\(\s*['"`]([^'"`${}]+)['"`]\s*\)/g, out.side, text);
  }
  return out;
};

/** What the film asks for against what public/<film>/ has. `assets` is one film's entry in assets.generated.json. */
export const assetFindings = (timing, assets, refs) => {
  const out = [];
  for (const name of [...refs.sequences].sort()) {
    const seq = assets.sequences[name];
    if (!seq) {
      out.push(f('error', `3D sequence "${name}" is used but public/<film>/3d/${name}/ has no frames. Run: npm run 3d`));
      continue;
    }
    const shot = timing.shots[name];
    if (shot && seq.frames < shot.to - shot.from) {
      out.push(f('warn', `3D "${name}" has ${seq.frames} frames and its shot is ${shot.to - shot.from} long: the last frame is held for the rest. Fine if the picture is still by then.`));
    }
    const hi = assets.sequences[`${name}-4k60`];
    if (hi && hi.frames < seq.frames * 2) out.push(f('warn', `3D "${name}-4k60" has ${hi.frames} of ${seq.frames * 2} frames: the 4K60 master will use the 1080p frames for it until it is finished.`));
  }
  for (const name of [...new Set([...refs.photos].map((n) => n.replace(/\.(?:jpe?g|png|webp)$/, '')))].sort()) if (!assets.photos[name]) out.push(f('error', `Photo "${name}" is used but public/<film>/photos/ has no ${name}.jpg, .png or .webp.`));
  for (const name of [...(refs.clips ?? [])].sort()) if (!assets.clips?.[name]) out.push(f('error', `Clip "${name}" is used but public/<film>/clips/${name}/ has no pictures. Take one with: npm run footage -- get`));
  for (const name of [...refs.side].sort()) if (!(name in assets.side)) out.push(f('error', `Side file "${name}.json" is read but public/<film>/3d/ does not have it (the Blender shot writes it).`));
  return out;
};

/** Code, commands and file names on screen. Nobody a launch film is for reads code: show what the product makes. A film
 * whose viewers write code for a living may show it, and says so in brief.md with "**Code on screen:** yes". "last card" allows the one line
 * that installs the thing, once. */
export const codeFindings = (sources, briefText = '') => {
  if (/\*\*Code on screen:\*\*\s*yes/i.test(String(briefText))) return [];
  const looks = [/\b(?:npm|npx|pnpm|yarn|git|uv|pip) (?:run|install|i|clone|add|x)\b/, /=>|\bfunction\s*\(|\bimport .+ from\b|\bconst \w+ =/, /<\/?[A-Z]\w+[ />]/, /\b[\w-]+\.(?:tsx?|jsx?|mjs|py|json|sh)\b/];
  const out = [];
  let left = /\*\*Code on screen:\*\*\s*last card/i.test(String(briefText)) ? 1 : 0;
  for (const [file, source] of Object.entries(sources ?? {})) {
    const hit = jsxText(source).find((t) => looks.some((re) => re.test(t)) && !(looks[0].test(t) && left-- > 0));
    if (hit) out.push(f('warn', `${file}: "${hit.trim().slice(0, 60)}" puts code on screen. Show what the product makes instead. If the viewers write code, put "**Code on screen:** yes" in brief.md; for the one line that installs it, "last card".`));
  }
  return out;
};

/** What the starter film says (templates/film/shapes). Found without its mark, it is still the starter's. */
const STARTER_SAYS = ['yourproduct.com', 'The short way round.', "'Five stops.'", "'Every town has'", "'Any town'", 'Say it, and it is woven.', "'Say a word'", "'One line in.'", 'Painted while it turns.', "'No two'", "'One brush.'", 'Far from everyone.', 'Nobody for 14 km', 'Bring a book.'];

/** The made-up content of the starter film. Every piece carries the mark "// PLACEHOLDER" until the product's own is there, and
 * placeholder.tsx holds what stands in for it. A film with any of it left is about nobody's product: it is not finished. */
export const starterFindings = (sources) => {
  const out = [];
  for (const [file, source] of Object.entries(sources ?? {})) {
    const text = String(source);
    if (/\/\/ PLACEHOLDER FILE\b/.test(text)) {
      out.push(f('error', `${file} is made-up content that only stands in for the product. Put the product's own screens and things in product.tsx, then delete this file.`));
      continue;
    }
    const names = [];
    let count = 0;
    let above = '';
    for (const l of text.split('\n')) {
      above = l.match(/^(?:export )?(?:const|function) (\w+)/)?.[1] ?? above;
      if (!/\/\/ PLACEHOLDER\b/.test(l)) continue;
      count++;
      const name = /^\s*\/\//.test(l) && !/^\s/.test(l) ? l.match(/PLACEHOLDER:\s*([^.:]+)/)?.[1] : above;
      if (name && !names.includes(name)) names.push(name);
    }
    if (count) out.push(f('error', `${file} still has ${count} placeholder${count === 1 ? '' : 's'} (${names.slice(0, 6).join(', ')}${names.length > 6 ? ', ...' : ''}). Put the product's own there and delete each PLACEHOLDER mark.`));
    else {
      const left = STARTER_SAYS.find((s) => text.includes(s));
      if (left) out.push(f('error', `${file} still says what the starter film says (${left}). Write the film's own words.`));
    }
  }
  return out;
};

/** The mix against the film: length within a frame, -14 LUFS +-0.5, true peak at or under -1 dBTP. */
export const mixFindings = ({mixSeconds, filmSeconds, lufs, peak}, fps = 30) => {
  const out = [];
  if (mixSeconds === null) return [f('error', 'The mix file cannot be read by ffprobe. Re-export it (npm run sound).')];
  if (Math.abs(mixSeconds - filmSeconds) > 1 / fps + 1e-6) out.push(f('error', `The mix is ${mixSeconds.toFixed(3)} s and the film is ${filmSeconds.toFixed(3)} s: they must match within one frame (${(1000 / fps).toFixed(0)} ms).`));
  if (lufs === null) out.push(f('error', 'Could not measure the mix loudness.'));
  else if (Math.abs(lufs + 14) > 0.5) out.push(f('error', `The mix is ${lufs.toFixed(1)} LUFS; it should be -14 (between -14.5 and -13.5).`));
  if (peak !== null && peak > -1) out.push(f('error', `The mix peaks at ${peak.toFixed(1)} dBTP; it must stay at or under -1.`));
  return out;
};

/** cues.json against the film's events: a cue that sounds on a run of 3 or more events under 11 frames apart is a tap on
 * every word, card or count. The studied films give a group one sound, or none; only one of them measurably hits every
 * word, and there each word is its own shouted cut. Typing (class "key") and texture are exempt, and so is a cue whose
 * "why" says why the run needs it. */
export const staggerFindings = (sheet, events) => {
  const out = [];
  const glob = (p) => new RegExp(`^${p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^.]+').replace(/\?/g, '.')}$`);
  for (const c of sheet?.cues ?? []) {
    if (['key', 'texture'].includes(c.class) || c.why) continue;
    for (const p of [c.on].flat()) {
      const frames = Object.entries(events).filter(([k]) => glob(p).test(k)).map(([, v]) => v).sort((a, b) => a - b);
      let run = 1;
      for (let i = 1; i < frames.length && run < 3; i++) run = frames[i] - frames[i - 1] < 11 ? run + 1 : 1;
      if (run >= 3) out.push(f('warn', `"${p}" plays a sound on each of a run of events under 11 frames apart. If they are the words of a line or one group of things, give the group one sound or none (docs/craft-sound.md); if each really needs its own, say why in the cue's "why".`));
    }
  }
  return out;
};

/** The music bus on its own (out/<film>/sound/music-only.wav): `levels` is its momentary loudness every 100 ms from the
 * start, `lufs` its integrated loudness. Launch films have music or a real sound from the first frame and hold back the
 * bass, not the whole score. A film that opens on silence with a few effects over it reads as unfinished. A silence on
 * purpose before the first hit may last 0.7 s. */
export const openingFindings = ({levels, lufs}, step = 0.1) => {
  if (!levels?.length) return [];
  const audible = -45;
  const first = levels.findIndex((m) => m > audible);
  // the 400 ms window means a sound at time t first shows at about t + 0.1 s
  const start = first < 0 ? Infinity : Math.max(0, (first + 1) * step - 0.4);
  if (start > 0.7) {
    const when = Number.isFinite(start) ? `at ${start.toFixed(1)} s` : `after the first ${(levels.length * step).toFixed(0)} s`;
    return [f('error', `The music starts ${when}. Start it on the first frame: a pad, a pulse, the motif on its own. Hold back the bass and drums, not the whole score. A silence on purpose before the first hit may last 0.7 s (docs/craft-sound.md).`)];
  }
  const opening = levels.slice(Math.round(0.5 / step), Math.round(2.5 / step)).filter(Number.isFinite).sort((a, b) => a - b);
  if (opening.length && Number.isFinite(lufs)) {
    const typical = opening[Math.floor(opening.length / 2)];
    if (lufs - typical > 14) return [f('warn', `The first 2.5 s of music are ${(lufs - typical).toFixed(0)} LU under the rest of the score: under the effects it will sound like silence. Bring the opening within about 12 LU.`)];
  }
  return [];
};

/** out/<film>/events.json is what the sound tools built the mix from. When timing.ts has moved on, the mix is off. */
export const staleEvents = (written, events) => {
  const a = written?.events ?? {};
  const wrong = Object.keys({...a, ...events}).filter((k) => a[k] !== events[k]);
  if (!wrong.length) return [];
  return [f('error', `out/<film>/events.json is out of date: ${wrong.length} event(s) moved or were added or removed in timing.ts (${wrong.slice(0, 4).join(', ')}${wrong.length > 4 ? ', ...' : ''}). The mix was built on the old frames. Run: npm run sound`)];
};

/** What the mixer wrote (out/<film>/sound/cues-placed.json): {event, frame, hit_frame, error_frames} for every cue. Each one must
 * sit on its event's frame in timing.ts, and its hit, measured again in the finished audio, within a frame of it. */
export const cueFindings = (placed, events) => {
  const list = Array.isArray(placed) ? placed : placed?.cues ?? [];
  const out = [];
  for (const {event: id, frame, error_frames: off, sound} of list) {
    if (id === undefined || frame === undefined) continue;
    if (!(id in events)) out.push(f('error', `Cue "${id}" names an event that timing.ts does not have.`));
    else if (events[id] !== frame) out.push(f('error', `Cue "${id}" is at frame ${frame} but the picture event is at ${events[id]} (${frame - events[id] > 0 ? '+' : ''}${frame - events[id]}).`));
    else if (Math.abs(off ?? 0) > 1) out.push(f('error', `The sound on "${id}"${sound ? ` (${sound})` : ''} hits ${Math.abs(off).toFixed(1)} frames ${off > 0 ? 'late' : 'early'}.`));
  }
  return out;
};

/** Photos that show a person. `seen` is what facesIn() answered. A painted or carved one, or one whose credit says why it is
 * fine ("people": "..."), is not asked about. */
export const faceFindings = ({checked, hits}, credits = {}) => [
  ...(checked ? [] : [f('warn', 'Nobody looked for people in the photos: that needs uv (https://docs.astral.sh/uv/).')]),
  ...hits
    .filter((h) => !Object.values(credits).some((c) => (c.art || c.people) && c.file && h.file.endsWith(`/${c.file}`)))
    .map((h) => f('warn', `${h.file} shows ${h.count === 1 ? 'a person' : `${h.count} people`}. ${PEOPLE} When it is fine, write why in its credit: "people": "...".`)),
];

/** Every photo in public/<film>/photos/ needs a photographer and a link. */
export const creditFindings = (photos, credits) =>
  Object.keys(photos)
    .sort()
    .filter((n) => !credits?.[n]?.photographer || !credits?.[n]?.photo_url)
    .map((n) => f('error', `Photo "${n}" has no credit. Add it to public/<film>/photos/credits.json (npm run photos -- credits does it for photos downloaded with get).`));

/** The words banned.txt lists (one per line, # for comments). */
export const parseBanned = (text) =>
  text
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*/, '').trim().toLowerCase())
    .filter(Boolean);

/** The text a viewer can read in a .tsx file: string literals and JSX text, not identifiers, imports or comments. */
export const screenText = (source) => {
  const code = stripComments(source).replace(/^\s*import .*$/gm, '');
  const out = [];
  for (const m of code.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) out.push(m[1] ?? m[2] ?? m[3]);
  for (const m of code.matchAll(/>([^<>{}]+)</g)) out.push(m[1]);
  return out.filter((t) => /[A-Za-z]/.test(t));
};

/** Only the text between tags and in `lines`, `text` or `children`: what is certainly drawn, not every string. */
const jsxText = (source) => {
  const code = stripComments(source);
  const out = [...code.matchAll(/>([^<>{}]+)<\//g)].map((m) => m[1]);
  for (const m of code.matchAll(/\b(?:lines|text|line|words|children)=\{?(\[[^\]]*\]|'[^']*'|"[^"]*")/g)) out.push(...[...m[1].matchAll(/'([^']*)'|"([^"]*)"/g)].map((x) => x[1] ?? x[2]));
  return out;
};

export const bannedFindings = (files, words) => {
  const out = [];
  for (const [file, source] of Object.entries(files)) {
    for (const text of screenText(source)) {
      for (const w of words) {
        if (new RegExp(`(^|[^\\p{L}\\p{N}])${esc(w)}($|[^\\p{L}\\p{N}])`, 'iu').test(text)) out.push(f('error', `${file}: "${w}" is on screen ("${text.trim().slice(0, 60)}") and banned.txt bans it.`));
      }
    }
  }
  return out;
};

/** Effects from @remotion/effects that imitate a material or weather. They read as a filter unless they are finished until
 * they hold up beside a photograph of the real thing. */
const BANNED_EFFECTS = [
  'paper',
  'burlap',
  'flannel',
  'filmBurn',
  'lightLeak',
  'rainFall',
  'snowFall',
  'emboss',
  'bevelAlpha',
  'shine',
  'speckle',
  'starburst',
  'lightning',
  'tear',
  'shatter',
  'pageTurn',
  'thermalVision',
  'tvSignalOff',
  'liquidContours',
  'waves',
  'wave',
  'noiseDisplacement',
  'turbulentDisplace',
  'roughenEdges',
  'fractalNoise',
  'whiteNoise',
  'noise',
];
const effectKey = (s) => String(s).replace(/\(\)\s*$/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const BANNED_BY_KEY = new Map(BANNED_EFFECTS.map((name) => [effectKey(name), name]));

/** Imports or calls of banned @remotion/effects effects in a film's source. `sources` maps path to source text. */
export const effectFindings = (sources) => {
  const out = [];
  for (const [file, raw] of Object.entries(sources ?? {})) {
    const text = stripComments(String(raw ?? ''));
    const hits = new Set();
    const note = (name) => {
      const canonical = BANNED_BY_KEY.get(effectKey(name));
      if (canonical) hits.add(canonical);
    };
    // subpaths name the effect, in imports, dynamic imports and require alike
    for (const m of text.matchAll(/['"]@remotion\/effects\/([^'"]+)['"]/g)) note(m[1]);
    // named imports from the main entry, where the effect name is inside the braces
    for (const m of text.matchAll(/\bimport\s+(?:type\s+)?([\s\S]*?)\s+from\s+['"]@remotion\/effects(?:\/[^'"]+)?['"]/g)) {
      const clause = m[1];
      for (const b of clause.matchAll(/\{([\s\S]*?)\}/g)) {
        for (const part of b[1].split(',')) {
          const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/i)[0].trim();
          if (name) note(name);
        }
      }
      for (const m2 of clause.matchAll(/\*\s+as\s+([A-Za-z_$][\w$]*)/g)) note(m2[1]);
      const def = clause.match(/^\s*([A-Za-z_$][\w$]*)\s*(?:,|$)/);
      if (def) note(def[1]);
    }
    // direct calls, including calls whose import was elsewhere or aliased
    for (const name of BANNED_EFFECTS) {
      if (new RegExp(`(?<![\\w$])${esc(name)}\\s*\\(`).test(text)) hits.add(name);
    }
    for (const name of BANNED_EFFECTS) {
      if (hits.has(name)) out.push({level: 'warn', rule: 'imitated-material', msg: `${file}: ${name} imitates a material or weather. Imitations look dated beside the real thing. Draw it the way the brand kit draws everything else (docs/brand.md).`});
    }
  }
  return out;
};

/** What brief.md says after `**Name:**`, '' when the line is empty, null when there is no such line. */
export const briefField = (brief, name) => new RegExp(`^\\*\\*${name}:\\*\\*[ \\t]*(.*)$`, 'm').exec(brief)?.[1].trim() ?? null;

/** A film that never said what belongs to this company looks like any other. Briefs from before these lines existed are left alone. */
export const briefFindings = (brief) => {
  const empty = ['Brand colours', 'Brand typeface', 'Brand kit', 'Key picture', 'Only ours'].filter((name) => briefField(brief, name) === '');
  return empty.length ? [f('warn', `brief.md does not say: ${empty.join(', ').toLowerCase()}. That is what makes the film this company's and nobody else's (docs/brand.md).`)] : [];
};

/** Stretches in which timing.ts starts nothing new, before anything is drawn. The end card is left out: it has to stand.
 * The finished films of this kit seldom wait longer than two seconds; first takes that felt slow waited close to three. */
export const waitFindings = (TIMING, most = 70) => {
  const total = TIMING.grid.total;
  const starts = Object.values(TIMING.shots).flatMap((s) => [s.from, ...Object.values(s.events ?? {}).flat(3).filter((n) => typeof n === 'number').map((n) => s.from + n)]);
  const at = [...new Set([0, ...starts])].filter((n) => n >= 0 && n < total).sort((a, b) => a - b);
  const waits = at.slice(1).map((n, i) => ({from: at[i], to: n})).filter((w) => w.to - w.from > most).sort((a, b) => b.to - b.from - (a.to - a.from));
  if (!waits.length) return [];
  const say = waits.slice(0, 4).map((w) => `${w.from} to ${w.to} (${((w.to - w.from) / 30).toFixed(1)} s)`).join(', ');
  return [f('warn', `timing.ts starts nothing new in frames ${say}. A slow zoom does not fill that. Start the next thing earlier, shorten the shot, or, when something does begin there, give it its event (docs/craft-edit.md).`)];
};

/** The film's fonts. `fonts` is fonts.json's list or null, `files` {name: sha256 or null} for what is in public/<film>/fonts,
 * `voices` the voice of every other film, `common` the families every second film uses, `covered(ch)` whether any of the
 * film's fonts has a letter, `boards` the code of the drawn directions, which may still use a font the film dropped, `brand` the typeface brief.md says is the product's own. */
export const fontFindings = ({film, fonts, files, sources, voices = {}, common = [], covered = () => true, brand = '', boards = ''}) => {
  const out = [];
  for (const [file, source] of Object.entries(sources)) {
    if (/from ['"]@remotion\/google-fonts/.test(source)) out.push(f('error', `${file} loads a font from the network. Put it in the film instead: npm run fonts -- use ${film} voice=<font>, then filmFonts in theme.ts.`));
  }
  if (!fonts) return [...out, f('error', `films/${film}/fonts.json is missing, so the film has no fonts of its own. Choose them with: npm run fonts (skill set-film-type).`)];
  if (!fonts.voice) out.push(f('error', `films/${film}/fonts.json has no voice: the font for what the film says. Add it: npm run fonts -- use ${film} voice=<font>.`));
  const code = Object.values(sources).map(stripComments).join('\n');
  for (const [name, font] of Object.entries(fonts)) {
    for (const x of font.files) {
      const have = files[x.file];
      if (have === x.sha256) continue;
      out.push(f('error', `public/${film}/fonts/${x.file} is ${have ? 'not the file the film was made with' : 'missing'}. Run: npm run fonts -- fetch ${film}`));
    }
    if (/^placeholder/i.test(font.why ?? '')) out.push(f('warn', `${name} is still the starter film's ${font.family}. Choose one that belongs to this product: npm run fonts -- suggest <words>.`));
    else if (!font.why && common.includes(font.family)) out.push(f('error', `${font.family} is on every second product. If it is right for this one, say why: npm run fonts -- use ${film} ${name}=${font.id ?? '<font>'} --why "...".`));
    else if (!font.why) out.push(f('warn', `No reason is written for ${font.family} (${name}). Say what it has to do with the product: npm run fonts -- use ${film} ${name}=${font.id ?? '<font>'} --why "...".`));
    if (font.kind === 'own') out.push(f('warn', `${font.family} (${name}) is a font you have a licence for. Most licences do not let you pass the file on: keep it out of a public repository.`));
    if (!new RegExp(`\\.${esc(name)}\\b`).test(code + boards)) out.push(f('warn', `${font.family} (${name}) is in fonts.json and nothing uses it. Use it, or: npm run fonts -- drop ${film} ${name}.`));
  }
  const same = Object.keys(voices).filter((id) => id !== film && fonts.voice && voices[id] === fonts.voice.family);
  const theirs = fonts.voice && brand.toLowerCase().includes(fonts.voice.family.toLowerCase());
  if (same.length && !theirs) out.push(f('warn', `${same.join(' and ')} already speak${same.length > 1 ? '' : 's'} in ${fonts.voice.family}. Two films with one voice look like one brand.`));
  const missing = [...new Set(Object.values(sources).flatMap(screenText).join(''))].filter((ch) => /[\p{L}\p{N}\p{P}\p{S}]/u.test(ch) && !covered(ch));
  if (missing.length) out.push(f('warn', `None of the film's fonts has ${missing.slice(0, 8).join(' ')}, so the browser draws ${missing.length > 1 ? 'them' : 'it'} in a font nobody chose.`));
  return out;
};

/** The stretched letters (films/<film>/letters.json) against the film's own fonts. `from` is the font they were drawn from. A file
 * without it is older than this check and is left alone; so is one that says why it is a different design. */
export const letterFindings = ({film, letters, fonts}) => {
  if (!letters?.from || letters.why || Object.values(fonts ?? {}).some((x) => x.id === letters.from)) return [];
  const own = Object.values(fonts ?? {}).map((x) => x.family).join(', ') || 'no font at all';
  const voice = fonts?.voice?.id ?? '<font>';
  return [f('warn', `The stretched letters in films/${film}/letters.json are ${letters.family ?? letters.from}, and the film's fonts are ${own}: two designs side by side. Draw them again from the film's font (npm run fonts -- stretch ${film} "<words>" --font ${voice}), or say why they differ (--font ${letters.from} --why "...").`)];
};

const rank = {error: 0, warn: 1};
/** Worst first; within a level, in the order found. */
export const sortFindings = (list) => list.map((x, i) => [x, i]).sort((a, b) => rank[a[0].level] - rank[b[0].level] || a[1] - b[1]).map(([x]) => x);
