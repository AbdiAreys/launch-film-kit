// The rules behind `npm run check` that need no rendering. Each one takes plain data and returns findings
// ({level: 'error' | 'warn', msg}), so each can be tested on a small fixture. check.mjs gathers the data and prints.

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const f = (level, msg) => ({level, msg});

/** Shots in timing.ts that Film.tsx has no component for. Cuts would draw the shot's name on grey in the film. */
export const missingComponents = (timing, filmSource) =>
  Object.keys(timing.shots)
    .filter((id) => !new RegExp(`(^|[\\s{,])['"]?${esc(id)}['"]?\\s*:\\s*[A-Za-z_]`, 'm').test(filmSource))
    .map((id) => f('error', `Shot "${id}" is in timing.ts but Film.tsx has no component for it, so the film shows its name on grey. Add it to the shots in Film.tsx.`));

/** The 3D sequences, photos and side files the film's source asks for by name. */
export const stripComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1');

export const referencedAssets = (sources) => {
  const out = {sequences: new Set(), photos: new Set(), side: new Set()};
  const all = (re, set, text) => {
    for (const m of text.matchAll(re)) set.add(m[1]);
  };
  for (const raw of sources) {
    const text = stripComments(raw);
    all(/<Shot3D\b[^>]*?\bname=(?:\{\s*)?['"`]([^'"`${}]+)['"`]/g, out.sequences, text);
    all(/<Photo\b[^>]*?\bname=(?:\{\s*)?['"`]([^'"`${}]+)['"`]/g, out.photos, text);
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
  for (const name of [...refs.photos].sort()) if (!assets.photos[name]) out.push(f('error', `Photo "${name}" is used but public/<film>/photos/ has no ${name}.jpg, .png or .webp.`));
  for (const name of [...refs.side].sort()) if (!(name in assets.side)) out.push(f('error', `Side file "${name}.json" is read but public/<film>/3d/ does not have it (the Blender shot writes it).`));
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

const rank = {error: 0, warn: 1};
/** Worst first; within a level, in the order found. */
export const sortFindings = (list) => list.map((x, i) => [x, i]).sort((a, b) => rank[a[0].level] - rank[b[0].level] || a[1] - b[1]).map(([x]) => x);
