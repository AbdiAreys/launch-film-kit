// The rules behind `npm run check` that need no rendering. Each one takes plain data and returns findings
// ({level: 'error' | 'warn', msg}), so each can be tested on a small fixture. check.mjs gathers the data and prints.

import {apart, grey, hexes} from '../photos/colour.mjs';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const f = (level, msg) => ({level, msg});

/** Shots in timing.ts that Film.tsx has no component for. Cuts would draw the shot's name on grey in the film. A film that draws every frame itself, without Cuts, has no such list. */
export const missingComponents = (timing, filmSource) =>
  (/\buseCurrentFrame\(/.test(filmSource) && !/<Cuts\b/.test(filmSource) ? [] : Object.keys(timing.shots))
    .filter((id) => !new RegExp(`(^|[\\s{,])['"]?${esc(id)}['"]?\\s*:\\s*[A-Za-z_]`, 'm').test(filmSource))
    .map((id) => f('error', `Shot "${id}" is in timing.ts but Film.tsx has no component for it, so the film shows its name on grey. Add it to the shots in Film.tsx.`));

/** Source text without its comments, so a commented-out shot asks for nothing. */
export const stripComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/.*$/gm, '$1');

/** The 3D sequences, photos and side files the film's source asks for by name. */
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

/** Code, commands and file names on screen. Nobody a launch film is for reads code: show what the product makes. A film
 * for a product that works on code may show it, and says so in brief.md with "**Code on screen:** yes". "last card" allows the one line
 * that installs the thing, once. */
export const codeFindings = (sources, briefText = '') => {
  if (/\*\*Code on screen:\*\*\s*yes/i.test(String(briefText))) return [];
  const looks = [/\b(?:npm|npx|pnpm|yarn|git|uv|pip) (?:run|install|i|clone|add|x)\b/, /=>|\bfunction\s*\(|\bimport .+ from\b|\bconst \w+ =/, /<\/?[A-Z]\w+[ />]/, /\b[\w-]+\.(?:tsx?|jsx?|mjs|py|json|sh)\b/];
  const out = [];
  let left = /\*\*Code on screen:\*\*\s*last card/i.test(String(briefText)) ? 1 : 0;
  for (const [file, source] of Object.entries(sources ?? {})) {
    const hit = jsxText(source).find((t) => looks.some((re) => re.test(t)) && !(looks[0].test(t) && left-- > 0));
    if (hit) out.push(f('warn', `${file}: "${hit.trim().slice(0, 60)}" puts code on screen. Show what the product makes instead. If code is what the product works on, put "**Code on screen:** yes" in brief.md; for the one line that installs it, "last card".`));
  }
  return out;
};

/** A look that is a material: cloth, wood, stone. A cold film chose woven coverlets as its "old pictures" and drew its ground, its screens and its name as cloth. The line in brief.md is where
 * that is decided, before anything is drawn. Only the paragraph that begins with "**Look:**" counts. */
const MATERIAL = /\b(wov(?:en|e)|weav\w*|knit\w*|crochet\w*|embroider\w*|stitched|cloth|fabrics?|textiles?|wool\w*|yarn|quilt\w*|coverlets?|tapestr\w*|carpets?|lace|denim|velvet|linen|leather|wooden|wood ?grain|marbled?|granite|concrete|plaster|terrazzo|clay|moss|fur)\b/i;
export const themeFindings = (briefText) => {
  const look = /^\*\*Look:\*\*([\s\S]*?)(?=\n\s*\n|(?![\s\S]))/m.exec(String(briefText ?? '').replace(/\r\n/g, '\n'))?.[1] ?? '';
  const hit = MATERIAL.exec(look);
  return hit ? [f('error', `The look in brief.md is a material ("${hit[0]}"). A film is art or flat motion, and a texture belongs to one thing in it for a few seconds: docs/pictures/level.md, "Art or flat, never a texture".`)] : [];
};

/** The look brief.md names: 'world' for many layered places round one shape, where a new film starts, 'product' for the product's own screens, 'act' for one thing that acts. The others are the older films made of pictures (docs/pictures/README.md). */
export const lookOf = (briefText) => /^\*\*Look:\*\*\s*(\w+)/im.exec(String(briefText ?? ''))?.[1]?.toLowerCase() ?? '';
/** The three kinds the method is about: 'world' (make-launch-film), 'product' (docs/screen-film.md) and 'act' (docs/act-film.md). Each is one stage with a plan of what stays, is proved in twelve stills, and has few rules. */
export const staged = (briefText) => ['world', 'product', 'act'].includes(lookOf(briefText));

/** What the starter films (templates/) say and wear. A film that still shows any of it is not finished. */
export const starterFindings = (sources) => {
  const out = [];
  for (const [file, source] of Object.entries(sources ?? {})) {
    const text = String(source);
    const left = ['Live by sunrise', 'What it is, in five words', 'flash-aurora', 'const CROWD = Array.from({length: 35}, (_, i): Required<Box> => ({x: -75'].filter((s) => text.includes(s));
    if (left.length) out.push(f('error', `${file} still shows the starter film (${left[0]}). Put the film's own thing there.`));
    if ([['#1B6F7A', '#F6E3C0', '#F2A81D'], ['#2431E8', '#FF4A2B', '#0F4A38']].some((worn) => worn.every((c) => text.includes(c)))) out.push(f('error', `${file} still has the starter film's colours. Yours come from the product, or from your own pictures: npm run photos -- inks (docs/pictures/taste.md).`));
  }
  return out;
};

const tableRows = (briefText, title) => {
  const part = new RegExp(`^##[^\\n]*\\b${title}\\b[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'im').exec(String(briefText ?? '').replace(/\r\n/g, '\n'))?.[1] ?? '';
  return part.split('\n').filter((l) => /^\s*\|/.test(l)).slice(2).map((l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim()));
};
const says = (cell) => String(cell ?? '').split(/\s+/).filter(Boolean).length;

/** Old pictures in a film about a product: there for half a second, on a word that means something else too (docs/pictures/flashes.md). Their owner said of whole films made of them that they are
 * "impractical if the entire film is around it". `credits` is what public/<film>/photos/credits.json says; a picture is old when the work is from before 1930. */
export const flashFindings = ({brief = '', flashes = [], sources = {}, credits = {}}) => {
  const out = [];
  const spoken = Object.entries(sources).filter(([file]) => !/timing\.ts$/.test(file)).map(([, s]) => stripComments(String(s))).join('\n').toLowerCase();
  const rows = tableRows(brief, 'mean something else');
  const shown = new Set();
  for (const {word = '', photo} of flashes) {
    [photo].flat().forEach((n) => shown.add(n));
    if (!spoken.includes(word.toLowerCase())) out.push(f('error', `The flash on "${word}" is on a word that is nowhere in the film. The word is on screen, and the picture is what else it means (docs/pictures/flashes.md).`));
    const row = rows.find((r) => r[0]?.toLowerCase().replace(/["*]/g, '').includes(word.toLowerCase()));
    if (!row || says(row[1]) < 3 || says(row[2]) < 3) out.push(f('error', `brief.md does not say what else "${word}" means. Under "## Words that mean something else too": the word, its second meaning, and the picture of it with who made it and when. A picture that only illustrates the word is a stock photo (docs/pictures/flashes.md).`));
    for (const n of [photo].flat()) if (!credits[n]) out.push(f('error', `The flash on "${word}" shows "${n}", and nothing in the film's credits.json has that name.`));
  }
  if (lookOf(brief) === 'plates') return out;
  const used = Object.entries(credits).filter(([n, c]) => Number(c?.year) < 1930 && !shown.has(n) && new RegExp(`['"\`]${n}['"\`]`).test(spoken)).map(([n]) => n);
  if (used.length) out.push(f('error', `${used.length === 1 ? `The old picture "${used[0]}" is` : `${used.length} old pictures (${used.slice(0, 3).join(', ')}) are`} part of the film and not a flash. This film is about a product: an old picture is there for half a second, on a word that means it, and is written into \`flashes\` in timing.ts (docs/pictures/flashes.md).`));
  return out;
};

/** The part of brief.md that says what the product does, and what in the picture does each line. */
const explainPart = (briefText) => /^##[^\n]*\bwhat it does\b[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/im.exec(String(briefText ?? '').replace(/\r\n/g, '\n'))?.[1] ?? '';
/** Every line of words in the film with what does it on screen: [{line, done}]. `done` is '' when the brief leaves it empty or says "Not done". */
export const explainRows = (briefText) =>
  explainPart(briefText).split('\n').filter((l) => /^\s*\|/.test(l)).slice(2)
    .map((l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim()))
    .filter(([line]) => line)
    .map(([line, done = '']) => ({line, done: /^not done\b/i.test(done) ? '' : done}));

/** A picture that does nothing: "the logo appears", "a screenshot is shown". Anything after it that says what happens next saves it. */
const ONLY_THERE = /^(?:(?:the|a|an|its|our)\s+)?(?:[\w'-]+\s+){0,4}(?:appears?|fades? in|slides? in|pops? up|(?:is|are) (?:shown|there|visible|on screen|displayed))(?:\s+on screen)?[.!]?$/i;

/** What the product does, said before anything is drawn, and shown: a film whose words explain it over pictures of something else is a mood with captions (docs/pictures/explain.md). */
export const explainFindings = (briefText) => {
  const part = explainPart(briefText);
  const rows = explainRows(briefText);
  if (lookOf(briefText) === 'product' && rows.length < 5) return [f('error', `brief.md does not tell the film. Under "## What it does, in six lines": what goes wrong today, the name, what you do with the product, what it does by itself, what you have at the end, each with the one picture that proves it without words. It has ${rows.length} of them.`)];
  if (lookOf(briefText) === 'act' && rows.length < 3) return [f('error', `brief.md does not tell the film. Under "## What it does": the act, what the product does, and the name, each with the one picture that proves it without words. It has ${rows.length} of them (docs/act-film.md).`)];
  const plain = [...part.matchAll(/^\d\.\s+\*\*[^*]+\*\*[ \t]*(.*)$/gm)].filter((m) => m[1].trim().split(/\s+/).filter(Boolean).length >= 2).length;
  if (!staged(briefText) && (plain < 4 || rows.length < 3)) return [f('error', 'brief.md does not say what the product does. Under "## What it does, and who asks": who, what they ask for, what the product does with it that can be seen, what they have afterwards, and at least three lines of the film with what does each of them on screen (docs/pictures/explain.md).')];
  const label = rows.filter((r) => ONLY_THERE.test(r.done));
  if (label.length) return [f('error', `${label.length} of ${rows.length} lines have a picture that is only there (${label.slice(0, 3).map((r) => `"${r.line}": ${r.done}`).join('; ')}). Write what it does to something: it opens, fills, sorts, sends, turns into. What only appears is a label (docs/pictures/explain.md).`)];
  const said = rows.filter((r) => !r.done);
  if (!said.length) return [];
  return [f(said.length * 3 > rows.length ? 'error' : 'warn', `${said.length} of ${rows.length} lines are said and nothing on screen does them (${said.slice(0, 3).map((r) => `"${r.line}"`).join(', ')}${said.length > 3 ? ', ...' : ''}). Change the picture so that it does what the line says, or cut the line (docs/pictures/explain.md).`)];
};

/** How many pictures of its one thing an act film plans, and how long one of them may stay, in seconds. The two that were called "fire" have four, and none for longer than 3.7 (5 in the later, longer
 * Rooster). One that showed a starfish from above for most of its 16 seconds was "too stagnant", and only its arms, its words and its ground had changed (docs/act-film.md, step 2). */
export const VIEWS = 4;
export const ONE_PICTURE = 5;
const viewFindings = (text) => {
  const rows = tableRows(text, 'seen of it').filter((r) => r.some(Boolean));
  const full = rows.filter((r) => says(r[1]) && says(r[2]));
  if (full.length < VIEWS) return [f('error', `brief.md plans ${full.length} of at least ${VIEWS} pictures of the thing. Under "## What is seen of it": the seconds, the picture, from where and how large, what it does there. A film with one picture is stagnant, however much its ground and words change (docs/act-film.md, step 2).`)];
  const out = [];
  const plain = (r) => `${r[1]} ${r[2]}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const twice = full.filter((r, i) => full.findIndex((o) => plain(o) === plain(r)) !== i);
  if (twice.length) out.push(f('error', `brief.md plans the same picture twice: "${twice[0][1]}". Show another side of the thing, its skin from near, the whole of it, or others of its kind (docs/act-film.md, step 2).`));
  const long = full.filter((r) => { const [a, b] = [...r[0].matchAll(/\d+(?:\.\d+)?/g)].map(Number); return b - a > ONE_PICTURE; });
  if (long.length) out.push(f('error', `"${long[0][1]}" stays from ${long[0][0]}. No picture of the thing stays longer than ${ONE_PICTURE} seconds: bring the next one (docs/act-film.md, step 2).`));
  return out;
};

/** How many places a world film goes through, how many layers each has, and how long it may stay in one, in seconds. films/moons has ten and films/press seven. After the method began with act films, agent
 * after agent made the same film, a cut-out on a flat ground with one large word, and their owner said: "i want unique depth, not the same design every single time with different animals". */
export const WORLDS = 6;
export const LAYERS = 3;
export const ONE_WORLD = 5;
/** How many different things the shape has to be, over all worlds. In films/moons it is a moon, a play button, the heart of a flower, a hub. A cold film laid one lens on the middle of every picture, moved everything
 * else out of its way, and had one layout in seven worlds. */
export const SHAPES = 4;
const first = (cell) => String(cell ?? '').split(/[,;:]/)[0].toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const worldFindings = (text) => {
  const rows = tableRows(text, 'the worlds').filter((r) => r.some(Boolean));
  const full = rows.filter((r) => says(r[1]) && says(r[2]) && says(r[3]));
  if (full.length < WORLDS) return [f('error', `brief.md plans ${full.length} of at least ${WORLDS} worlds. Under "## The worlds": the seconds, what is seen, how it is built, what is in front / with the shape / behind it, what the product does there (make-launch-film, step 2).`)];
  const out = [];
  const twice = full.filter((r, i) => full.findIndex((o) => first(o[2]) === first(r[2])) !== i);
  if (twice.length) out.push(f('error', `Two worlds are built the same way: "${twice[0][2]}". Another picture in the same layout is the same world, so build it another way (make-launch-film, step 2).`));
  const flat = full.filter((r) => r[3].split('/').filter(says).length < LAYERS);
  if (flat.length > 1) out.push(f('error', `${flat.length} worlds have fewer than ${LAYERS} layers (${flat.slice(0, 3).map((r) => `"${r[1]}"`).join(', ')}). What is in front / with the shape / behind it, with a "/" between them. One world may stand alone (make-launch-film, step 3).`));
  const long = full.filter((r) => { const [a, b] = [...r[0].matchAll(/\d+(?:\.\d+)?/g)].map(Number); return b - a > ONE_WORLD; });
  if (long.length) out.push(f('error', `"${long[0][1]}" stays from ${long[0][0]}. No world stays longer than ${ONE_WORLD} seconds: the product does the next thing, and that brings the next one (make-launch-film, step 2).`));
  const is = full.map((r) => first(r[5]));
  const things = new Set(is.filter(Boolean)).size;
  if (is.some((x) => !x)) out.push(f('error', `${is.filter((x) => !x).length} worlds do not say what the shape is there. The last column under "## The worlds" names the part of that picture which it is: its sun, its hub, the letter O (make-launch-film, step 2).`));
  else if (things < SHAPES) out.push(f('error', `The shape is ${things === 1 ? 'one and the same thing' : `only ${things} different things`} in ${full.length} worlds ("${full[0][5]}"). Then it is a badge that lies on the pictures, and everything else has to keep out of its way. It is a part of each picture, and at least ${SHAPES} different ones (make-launch-film, step 2).`));
  return out;
};

/** How many ideas are drawn before one is built. A cold film took the first thought, forty seconds old, wrote seven worlds in one piece before it had seen a picture, and mended that for two hours. */
export const IDEAS = 3;
/** Who may choose between them, and who may say that the first scene holds: anybody but the one who made it. */
const SOMEBODY = /\b(?:the person|a new agent)\b/i;
/** What has to be settled before the whole of a world film is drawn: three ideas as pictures, one of them chosen, one scene of it finished. Nothing for the other kinds. */
export const ideaFindings = (briefText) => {
  const text = String(briefText ?? '');
  if (lookOf(text) !== 'world') return [];
  const rows = tableRows(text, 'Three ideas').filter((r) => says(r[0]) > 3 && says(r[1]) && says(r[2]));
  if (rows.length < IDEAS) return [f('error', `brief.md has ${rows.length} of ${IDEAS} ideas. Under "## Three ideas": the idea in one sentence, the shape and where the product has it, what its picture shows. Each is drawn in ideas.tsx, npm run stills -- <film> --ideas lays them over Moons, and one is chosen (make-launch-film, step 1).`)];
  const line = (name) => new RegExp(`^\\*\\*${name}:\\*\\*[ \\t]*(.*)$`, 'im').exec(text)?.[1] ?? '';
  const out = [];
  if (new Set(rows.map((r) => first(r[1]))).size < IDEAS) out.push(f('error', `The ideas in brief.md have the same shape ("${rows[0][1]}"). That is one idea in ${rows.length} dresses: find another shape in the product for each (make-launch-film, step 1).`));
  const waits = [['Picked', 'which idea, who chose it, and why the others lost', 1], ['The first scene', 'which world was finished before the others, who laid it beside Moons, and what they said', 5]].filter(([name]) => says(line(name)) < 5 || !SOMEBODY.test(line(name)));
  for (const [name, what, step] of waits) out.push(f('error', `brief.md has nothing after "**${name}:**" that somebody else said. There goes ${what}: "the person", in their own words, or "a new agent" when nobody is there. Never you (make-launch-film, step ${step}).`));
  return out;
};

/** The most hard cuts a film about a product plans. The three it was learned from have three, none and none. */
const PLANNED_CUTS = 3;
/** One case that the whole film follows, and for every large change what stays on screen while it happens. Films whose brief had neither came out with a good idea and stiff movement: each scene
 * was swapped for the next (docs/three-films.md). What the case is, and what stays, is the film's own business. */
export const stageFindings = (briefText, timing) => {
  const out = [];
  const text = String(briefText ?? '');
  const [act, world] = [lookOf(text) === 'act', lookOf(text) === 'world'];
  const line = (name) => new RegExp(`^\\*\\*${name}:\\*\\*[ \\t]*(.*)$`, 'im').exec(text)?.[1] ?? '';
  if (act) {
    if (says(line('The act')) < 4) out.push(f('error', 'brief.md names no act. After "**The act:**" goes what the product does, as one verb, and the real thing that does it with its own body (docs/act-film.md, step 1).'));
    const things = line('Eight things').split(/[,;]/).filter((x) => x.trim()).length;
    if (things < 8) out.push(f('error', `brief.md has ${things} of eight things. After "**Eight things:**" go eight that could act it out, from eight corners of life, with commas between them. The first three are everybody's (docs/act-film.md, step 1).`));
    out.push(...viewFindings(text));
  } else if (world) {
    if (says(line('The shape')) < 4) out.push(f('error', 'brief.md names no shape. After "**The shape:**" goes the one outline that stays while everything round it changes, and where in the product it comes from (make-launch-film, step 1).'));
    if (says(line('Only for them')) < 6) out.push(f('error', 'brief.md does not say what makes this film theirs. After "**Only for them:**" goes what in it would be false with a rival\'s name on it (make-launch-film, step 1).'));
    out.push(...worldFindings(text));
  } else if (says(line('The one case')) < 4) out.push(f('error', 'brief.md names no case. After "**The one case:**" goes the one thing with a name and a number that the whole film follows, from the trouble to the end (docs/screen-film.md, step 1).'));
  const rows = tableRows(text, 'becomes the next').filter((r) => r.some(Boolean));
  const least = act ? 4 : 5;
  if (rows.length < least) return [...out, f('error', `brief.md does not say how one picture becomes the next: ${rows.length} of at least ${least} changes. Under "## How one picture becomes the next": the event, what is there, what of it stays, what it becomes (${world ? 'make-launch-film, step 4' : 'docs/screen-film.md, step 6'}).`)];
  const known = new Set(Object.values(timing?.shots ?? {}).flatMap((s) => Object.keys(s.events ?? {})));
  const strange = !timing ? [] : rows.map((r) => r[0].replace(/`/g, '').replace(/^\w+\./, '')).filter((n) => !known.has(n));
  if (strange.length) out.push(f('error', `${strange.length === 1 ? 'A change happens' : `${strange.length} changes happen`} on an event that is not in timing.ts: ${strange.slice(0, 4).join(', ')}. The first column is the name of the event.`));
  const swaps = rows.filter((r) => !r[2] || /^(?:nothing|none|no\b|-)/i.test(r[2]));
  const cuts = act || world ? 1 : PLANNED_CUTS;
  if (swaps.length > cuts) out.push(f('error', `In ${swaps.length} of ${rows.length} changes nothing stays: that is a film of slides. ${cuts === 1 ? 'One hard cut' : 'Three hard cuts'} at most. In the others one thing is there before, during and after, and the eye follows it (${world ? 'make-launch-film, step 4' : 'docs/screen-film.md, step 6'}).`));
  const ways = world ? rows.map((r) => first(r[4])) : [];
  if (ways.some((w) => !w)) out.push(f('error', 'A change in brief.md has no way. The last column says how it happens, in the words of docs/scope.md or your own (make-launch-film, step 4).'));
  const worn = ways.find((w, i) => w && ways.indexOf(w) === i && ways.filter((o) => o === w).length > 2);
  if (worn) out.push(f('error', `${ways.filter((o) => o === worn).length} changes happen in one way ("${worn}"). No way more than twice in a film (make-launch-film, step 4).`));
  return out;
};

/** What was looked at and found before anything was designed (docs/pictures/taste.md). The first cold films had none of it: their colours, layout and theme came out of the agent's head, and it showed. */
export const foundFindings = (briefText) => {
  const part = /^##[^\n]*\bwhat was found\b[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/im.exec(String(briefText ?? '').replace(/\r\n/g, '\n'))?.[1];
  if (part === undefined) return [f('error', 'brief.md has no "## What was found, before anything was designed". Copy it from templates/picture/brief.md and fill it in while you look (docs/pictures/taste.md).')];
  const lines = [...part.matchAll(/^\d\.\s+\*\*([^*]+?):?\*\*:?[ \t]*((?:(?!^\d\.\s).*\n?)*)/gm)];
  const empty = lines.filter((m) => m[2].trim().split(/\s+/).filter(Boolean).length < 3).map((m) => m[1].split(',')[0]);
  if (lines.length >= 5 && !empty.length) return [];
  return [f('error', `brief.md does not say what was found before the film was designed${empty.length ? ` (still empty: ${empty.map((e) => `"${e}"`).join(', ')})` : ''}. A look that nobody can point at was made up: do the steps of docs/pictures/taste.md, and write a line for each.`)];
};

/** As far from an ink in the film's own pictures as a colour may be, and still be that ink in another light. */
const SAME_INK = 16;
/** What a colour is in a palette: paper (white, cream, a pale grey), dark (black and nearly), warm (red to amber, strong) or any other colour. */
const inkKind = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [hi, lo] = [Math.max(r, g, b), Math.min(r, g, b)];
  if (hi < 60) return 'dark';
  if (hi - lo < 14) return hi > 150 ? 'paper' : 'dark';
  const hue = (60 * (hi === r ? (g - b) / (hi - lo) : hi === g ? 2 + (b - r) / (hi - lo) : 4 + (r - g) / (hi - lo)) + 360) % 360;
  if (hue > 50 && hue < 350) return lo > 215 ? 'paper' : 'other';
  if (lo > 170) return 'paper';
  return (hi - lo) / hi > 0.5 ? 'warm' : 'other';
};
/** The colours of theme.ts, held against the ones that were read out of the film's pictures (films/<film>/inks.json), the owner's own, and the colours of the films that came with the kit.
 * Measured on two films: of the one that was liked, 3 of 14 colours were in none of its pictures. Of the one that was called sloppy, 17 of 20, and its orange was the orange of films/press. */
export const inkFindings = ({theme, inks, brief = '', others = {}}) => {
  const own = hexes(/^\*\*Brand colours:\*\*(.*)$/im.exec(brief)?.[1]);
  const plain = hexes(String(theme ?? '').replace(/^\s*\/\/.*$/gm, ''));
  const mine = hexes(String(theme ?? '').replace(/^\s*\/\/.*$/gm, '')).filter((c) => !grey(c) && !own.some((b) => apart(b, c) <= SAME_INK));
  const found = Object.values(inks ?? {}).flat();
  const out = [];
  const [paper, dark, warm, rest] = ['paper', 'dark', 'warm', 'other'].map((k) => plain.filter((c) => inkKind(c) === k));
  if (paper.length && dark.length && warm.length && !rest.length && !warm.some((c) => own.some((b) => apart(b, c) <= SAME_INK))) out.push(f('error', `Every colour in theme.ts is cream, black or one warm accent (${warm.join(', ')}). That is what every second launch page looks like now, and no brand asked for it here. Take the one that acts from the brand, or a ground that is a real colour from a picture (docs/pictures/taste.md, "First, leave the average").`));
  for (const [film, text] of Object.entries(others)) {
    const taken = mine.filter((c) => !found.some((i) => apart(i, c) < 2.5) && hexes(text).some((b) => !grey(b) && apart(b, c) < 2.5));
    if (taken.length) out.push(f('error', `${taken.join(' and ')} in theme.ts ${taken.length === 1 ? 'is a colour' : 'are colours'} of films/${film}. An example shows how a film is made and is never where its colours come from: npm run photos -- inks.`));
  }
  if (!inks) return mine.length ? [...out, f('error', 'Nobody has read the colours out of this film\'s pictures: npm run photos -- inks <film>, open the sheet, and take two or three from it (docs/pictures/taste.md, step 3).')] : out;
  const made = mine.map((c) => ({c, near: Math.min(...found.map((i) => apart(i, c)))})).filter((x) => x.near > SAME_INK).sort((a, b) => b.near - a.near);
  if (made.length > Math.max(1, Math.floor(mine.length / 3))) out.push(f('error', `${made.length} of the ${mine.length} colours in theme.ts are in none of this film's pictures: ${made.map((x) => x.c).join(', ')}. A colour that was made up is what makes a film look like a template. Take them from out/<film>/inks.jpg, or, when the owner gave them, write them after "**Brand colours:**" in brief.md.`));
  return out;
};

/** What moves and what rests, planned before a shot is drawn (docs/pictures/level.md, "Burst, then rest"). A cold film with good pictures kept one layout for ten of its thirteen seconds, because
 * nobody had asked what moves. The ones made after that never stood still, because the plan asked for five things in every row and had no room for a rest. */
export const movesFindings = (briefText, seconds = 0) => {
  const text = String(briefText ?? '').replace(/\r\n/g, '\n');
  if (/^\*\*Energy:\*\*\s*calm/im.test(text)) return [];
  const part = /^##[^\n]*\bwhat moves\b[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/im.exec(text)?.[1] ?? '';
  const rows = part.split('\n').filter((l) => /^\s*\|/.test(l)).slice(2)
    .map((l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim())).filter((r) => r[1]);
  const need = Math.max(3, Math.ceil(seconds / 3));
  if (rows.length < need) return [f('error', `brief.md does not say what moves and what rests: ${rows.length} rows, and this film needs ${need} or more. Under "## What moves, and what rests", a row for every two or three seconds, and how the frame is laid out (docs/pictures/level.md, "Burst, then rest").`)];
  const out = [];
  const resting = (r) => /\b(rests?|hush)\b/i.test(r[1]);
  const rests = rows.filter(resting).length;
  if (rests * 5 < rows.length) out.push(f('error', `"What moves, and what rests" in brief.md has ${rests || 'no'} ${rests === 1 ? 'rest' : 'rests'} in ${rows.length} rows. One row in four is a rest: write "rest", and the one thing that goes on in it.`));
  const thin = rows.filter((r) => !resting(r) && r[1].split(/[,;]|<br\s*\/?>/).filter((x) => x.trim()).length < 3);
  if (thin.length) out.push(f('error', `${thin.length} of ${rows.length} rows of "What moves, and what rests" in brief.md are neither a burst nor a rest (${thin.slice(0, 3).map((r) => r[0] || '?').join(', ')}). In a burst three things or more move, each its own way. Take what is there apart, or make it a rest.`));
  const same = rows.filter((r, i) => i && !resting(r) && (r[2] ?? '').toLowerCase() === (rows[i - 1][2] ?? '').toLowerCase());
  const full = rows.map((r) => Number.parseFloat(r[4]));
  const lost = rows.filter((r, i) => !r[3] || !(full[i] >= 0 && full[i] <= 10));
  if (lost.length) out.push(f('error', `${lost.length} of ${rows.length} rows of "What moves, and what rests" in brief.md do not say what leads, or how full it is from 0 to 10 (${lost.slice(0, 3).map((r) => r[0] || '?').join(', ')}). When everything leads, nobody knows where to look.`));
  else {
    const top = Math.max(...full);
    const late = full.lastIndexOf(top) >= Math.floor((rows.length * 2) / 3) || rows.length < 4;
    if (top - Math.min(...full) < 5) out.push(f('error', `"What moves, and what rests" in brief.md is as full at one end as at the other (${full.join(', ')}). It swings by five or more: a nearly empty second makes the full one after it (docs/pictures/kinetic.md, "Between empty and too much").`));
    if (!late) out.push(f('error', `"What moves, and what rests" in brief.md is fullest before its last third (${full.join(', ')}). A film goes out on its largest moment (docs/pictures/level.md, "Go out on the climax").`));
    const flat = rows.filter((_, i) => i > 1 && full[i] === full[i - 1] && full[i] === full[i - 2]);
    if (flat.length) out.push(f('error', `"What moves, and what rests" in brief.md is equally full for three rows in a row (up to ${flat[0][0] || '?'}). That is a pattern, however fast it is.`));
  }
  if (same.length) out.push(f('error', `"What moves, and what rests" in brief.md keeps its layout from one row to the next (${same.slice(0, 3).map((r) => r[0] || '?').join(', ')}). After a rest comes another picture.`));
  return out;
};

/** The film's idea, written down as a chain before anything is drawn, with every join saying what crosses it. A film without one is a row of slides. */
export const chainFindings = (briefText, timing) => {
  const out = [];
  const part = /^##[^\n]*\bchain\b[^\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/im.exec(String(briefText ?? ''))?.[1] ?? '';
  const said = part.replace(/<!--[\s\S]*?-->/g, ' ').replace(/^Before any shot is drawn\.[\s\S]*?somebody feels something\.\s*/m, ' ').replace(/\(fill in\)/gi, ' ').trim();
  if (said.split(/\s+/).filter(Boolean).length < 20) out.push(f('error', 'brief.md has no chain. Write what turns into what, from the first frame to the mark, under "## The chain" before you draw a shot (docs/pictures/chains.md).'));
  // the ready-made joins: one of them everywhere is a template
  const names = Object.keys(timing?.shots ?? {});
  const ways = new Map();
  for (const id of names) {
    const how = timing.shots[id].join?.how;
    if (how && how !== 'carry') ways.set(how, [...(ways.get(how) ?? []), id]);
  }
  for (const [how, ids] of ways) if (ids.length > 2) out.push(f('warn', `The join "${how}" is used ${ids.length} times (into ${ids.join(', ')}). Twice is the most for one way of changing: let the thing itself turn into the next one (docs/pictures/chains.md).`));
  return out;
};

/** A screenshot or a recording of the product on screen. The product's screens are drawn again in code, so that they can move and belong to the film. */
export const captureFindings = (sources, briefText = '') => {
  if (/\*\*Capture on screen:\*\*\s*\S{3,}/i.test(String(briefText))) return [];
  const out = [];
  for (const [file, source] of Object.entries(sources ?? {})) {
    const hit = /<Capture\w*\b|captures\/[\w./-]*/.exec(stripComments(String(source)));
    if (hit) out.push(f('warn', `${file} shows a capture of the product (${hit[0].slice(0, 40)}). Draw that part again in code, so that it can move and belong to the film (docs/ui.md). When the film needs the picture itself, say why in brief.md: "**Capture on screen:** why".`));
  }
  return out;
};

/** The mix against the film: length within a frame, -14 LUFS +-0.5, true peak at or under -1 dBTP. */
export const mixFindings = ({mixSeconds, filmSeconds, lufs, peak, ceiling = -1}, fps = 30) => {
  const out = [];
  if (mixSeconds === null) return [f('error', 'The mix file cannot be read by ffprobe. Re-export it (npm run sound).')];
  if (Math.abs(mixSeconds - filmSeconds) > 1 / fps + 1e-6) out.push(f('error', `The mix is ${mixSeconds.toFixed(3)} s and the film is ${filmSeconds.toFixed(3)} s: they must match within one frame (${(1000 / fps).toFixed(0)} ms).`));
  if (lufs === null) out.push(f('error', 'Could not measure the mix loudness.'));
  else if (Math.abs(lufs + 14) > 0.5) out.push(f('error', `The mix is ${lufs.toFixed(1)} LUFS; it should be -14 (between -14.5 and -13.5).`));
  if (peak !== null && peak > ceiling + 0.05) out.push(f('error', `The mix peaks at ${peak.toFixed(1)} dBTP; it must stay at or under ${ceiling}.`));
  return out;
};

/** A mix that no component plays: the film would be mute, and `bar` would blame the mix. */
export const muteFindings = (sources) =>
  Object.values(sources).some((s) => /<(?:Mix|Html5Audio|Audio)\b/.test(stripComments(s))) ? [] : [f('error', 'The film has a mix and nothing plays it, so it is mute. Put <Mix /> from assets() into Film.tsx.')];

/** cues.json against the film's events: a cue that sounds on a run of 3 or more events under 11 frames apart is a tap on
 * every word, card or count. The studied films give a group one sound, or none; only one of them measurably hits every
 * word, and there each word is its own shouted cut. Typing (class "key") and texture are exempt, and so is a cue whose
 * "why" says why the run needs it. Nothing is exempt inside a declared burst: pictures changed in place are carried by the
 * music. We excused a plop on each of them with a "why", and the film's owner called the effects "really bad". */
export const staggerFindings = (sheet, events, declared = []) => {
  const out = [];
  for (const c of sheet?.cues ?? []) {
    for (const p of [c.on].flat()) {
      const hits = Object.entries(events).filter(([k]) => pattern(p).test(k)).map(([, v]) => v);
      const burst = declared.find(({from, to}) => hits.filter((v) => v >= from && v <= to).length >= 3);
      if (burst) out.push(f('error', `"${p}" plays a sound on the pictures of the burst at frames ${burst.from} to ${burst.to}. A picture that changes has no sound of its own: cut it on the music and move the cue to "silent" (docs/craft-sound.md, "What gets a sound").`));
    }
    if (['key', 'texture'].includes(c.class) || c.why) continue;
    for (const p of [c.on].flat()) {
      const frames = Object.entries(events).filter(([k]) => pattern(p).test(k)).map(([, v]) => v).sort((a, b) => a - b);
      let run = 1;
      for (let i = 1; i < frames.length && run < 3; i++) run = frames[i] - frames[i - 1] < 11 ? run + 1 : 1;
      if (run >= 3) out.push(f('warn', `"${p}" plays a sound on each of a run of events under 11 frames apart. If they are the words of a line or one group of things, give the group one sound or none (docs/craft-sound.md); if each really needs its own, say why in the cue's "why".`));
    }
  }
  return out;
};

const pattern = (p) => new RegExp(`^${p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^.]+').replace(/\?/g, '.')}$`);
/** The five sounds for a screen, with the quietest and the loudest each may be, in dB against a mix at -14 LUFS. The skill launch-sfx says what each is for. */
export const RECIPES = {ceramic_tick: [-16, -13], soft_bubble_pop: [-14, -11], velvet_air_swell: [-18, -14], sub_weight_drop: [-11, -8], warm_chord_shimmer: [-17, -14]};
const MAKERS = ['stone', 'struck', 'felt', 'key', 'paper', 'roller', 'wind', 'slap', 'scrape', 'tone', 'click', 'sample', 'layers'];
/** Every place where a plan plays a sound, in the order of the film. */
export const planHits = (plan, events) => (plan?.cues ?? []).flatMap((cue) => [cue.on].flat().flatMap((p) => Object.entries(events).filter(([k]) => pattern(String(p)).test(k)).map(([event, frame]) => ({cue, event, frame})))).sort((a, b) => a.frame - b.frame);

/** films/<film>/sound/sfx-plan.json: effects that are felt and hardly heard. Each has a reason, a place and a level from its own range, and there are few of them. */
export const planFindings = (plan, events) => {
  const out = [];
  const stop = (msg) => out.push(f('error', msg));
  for (const c of plan?.cues ?? []) {
    const name = `"${[c.on].flat().join(', ')}"`;
    for (const p of [c.on].flat()) if (!Object.keys(events).some((k) => pattern(String(p)).test(k))) stop(`sfx-plan.json: no picture event matches "${p}".`);
    if (!(c.recipe in RECIPES) && !MAKERS.includes(c.recipe)) { stop(`sfx-plan.json: ${name} plays "${c.recipe}", which nobody makes. There are: ${[...Object.keys(RECIPES), ...MAKERS].join(', ')}.`); continue; }
    if (String(c.why ?? '').trim().length < 12) stop(`sfx-plan.json: ${name} does not say why it sounds. Write in "why" what somebody sees at that moment that would make a sound, or move it to "silent".`);
    const [low, high] = RECIPES[c.recipe] ?? [-20, -8];
    if (typeof c.gain !== 'number' || c.gain < low || c.gain > high) stop(`sfx-plan.json: ${name} is at ${c.gain} dB. A ${c.recipe} is between ${low} and ${high}: louder is heard instead of felt, quieter is not there.`);
    if (Math.abs(c.pan ?? 0) > 0.5) out.push(f('warn', `sfx-plan.json: ${name} is panned to ${c.pan}. Past 0.5 it leaves the picture for somebody with headphones.`));
  }
  const hits = planHits(plan, events);
  const of = (...kinds) => hits.filter((h) => kinds.includes(h.cue.recipe));
  if (of('sub_weight_drop').length > 2) stop(`sfx-plan.json: ${of('sub_weight_drop').length} sub drops. A film has weight under one or two moments, the name and the end, or under none.`);
  if (of('warm_chord_shimmer').length > 2) stop(`sfx-plan.json: ${of('warm_chord_shimmer').length} chords. One when it works at last, and perhaps one at the end.`);
  const air = of('velvet_air_swell', 'wind');
  air.slice(1).forEach((h, i) => { if (h.frame - air[i].frame < 90) stop(`sfx-plan.json: air under "${air[i].event}" and again under "${h.event}", ${h.frame - air[i].frame} frames later. Air belongs to one large move, never to one after another: leave three seconds between them.`); });
  // typing is one thing: keys closer than 11 frames to each other count once
  const typed = (h) => ['ceramic_tick', 'key'].includes(h.cue.recipe);
  const single = hits.filter((h, i) => !(i && typed(h) && typed(hits[i - 1]) && h.frame - hits[i - 1].frame < 11));
  const crowd = single.find((h, i) => i >= 8 && h.frame - single[i - 8].frame < 300);
  if (crowd) stop(`sfx-plan.json: more than 8 sounds in the ten seconds before "${crowd.event}". Take out the ones the film can do without: play it without each and see whether anybody would miss it.`);
  for (const c of (plan?.cues ?? []).filter((x) => !['ceramic_tick', 'key'].includes(x.recipe))) {
    const own = hits.filter((h) => h.cue === c);
    if (own.some((h, i) => i >= 2 && h.frame - own[i - 1].frame < 11 && own[i - 1].frame - own[i - 2].frame < 11)) stop(`sfx-plan.json: "${[c.on].flat().join(', ')}" sounds on each of a group. A group gets one sound, on the first or the last (docs/craft-sound.md, "What gets a sound").`);
  }
  return out;
};

/** A brief that says "**Music:** dark techno" (what a new one says) and a score played on the instruments of a toy film. An owner called two such scores too jolly
 * (docs/craft-sound.md, "Which music"). A brief that says something else, or nothing, is left alone. */
const JOLLY = /^(marimba|pizz-strings|plucked|chimes|vibes|mallet)$/;
export const musicFindings = (score, briefText = '') => {
  if (!/\*\*Music:\*\*\s*dark techno/i.test(String(briefText))) return [];
  const found = [...new Set(Object.values(score?.tracks ?? {}).map((t) => t.instrument).filter((i) => JOLLY.test(i)))];
  return found.length ? [f('warn', `The brief asks for dark techno and the score plays ${found.join(', ')}: that is cheerful music. Take them out, or write what the owner asked for after "**Music:**" in brief.md (docs/craft-sound.md, "Which music").`)] : [];
};

/** Something that shakes. A sine of the frame number that swings faster than once in eight frames is a tremble: the cheapest way to say danger, or to keep a still
 * thing busy (docs/pictures/level.md, "Finesse"). Two kinds are left alone: a ring that dies away (Math.exp or pluck on the same line), and one with its cause
 * written beside it or on the line above: `// shakes: the drum under it`. */
const SHAKE = /Math\.(?:sin|cos)\(\s*\(*\s*(?:f|frame)\b(?:\s*[-+]\s*[\w.]+\s*\))?\s*([*/])\s*(\d*\.?\d+)(?!\s*\*\s*Math\.PI|[\w.])/g;
export const shakeFindings = (sources) => {
  const out = [];
  for (const [file, raw] of Object.entries(sources ?? {})) {
    const lines = String(raw ?? '').split(/\r?\n/);
    const said = (line) => /(?:\/\/|\*).*\bshakes:\s*\S{3,}/.test(line ?? '');
    const hits = [];
    lines.forEach((line, i) => {
      const code = stripComments(line);
      if (said(line) || said(lines[i - 1]) || /Math\.exp\(|\bpluck\(/.test(code)) return;
      const fast = [...code.matchAll(SHAKE)].some(([, op, n]) => (op === '*' ? Number(n) : 1 / Number(n)) > (2 * Math.PI) / 8);
      if (fast) hits.push(i + 1);
    });
    if (hits.length) out.push(f('error', `${file}:${hits.join(', ')} shakes something. Draw what does it and let the thing follow (lean, slide, tip, settle), or hold it still (docs/pictures/level.md#finesse). If the viewer sees what shakes it, say so on the line above: "// shakes: the drum under it".`));
  }
  return out;
};

/** Page furniture: a counter, a timecode, REC, a figure number. It says nothing, and it is the first thing that gives a generated film away (docs/pictures/taste.md). A screen of the product may
 * really have one: say so beside it or on the line above, `// real: the run list numbers its steps`. */
const FURNITURE = [[/(?<![\d/])0\d ?\/ ?\d{2}(?![\d/])/, 'a counter'], [/\b\d{2}:\d{2}:\d{2}(?::\d{2})?\b/, 'a timecode'], [/^\W*(?:REC|LIVE|SCROLL|PLAY|STANDBY)\W*$/, 'a camera label'], [/^\W*(?:FIG|Fig|PLATE|SECTION|CHAPTER|NO|No)\.? ?\d+\W*$/, 'a figure number']];
export const furnitureFindings = (sources) => {
  const out = [];
  for (const [file, raw] of Object.entries(sources ?? {})) {
    if (!/\.tsx$/.test(file)) continue;
    const lines = String(raw ?? '').split(/\r?\n/);
    const real = (line) => /(?:\/\/|\*).*\breal:\s*\S{3,}/.test(line ?? '');
    lines.forEach((line, i) => {
      if (real(line) || real(lines[i - 1])) return;
      for (const text of screenText(line)) {
        const hit = FURNITURE.find(([re]) => re.test(text));
        if (hit) out.push(f('error', `${file}:${i + 1} puts ${hit[1]} on screen ("${text.trim().slice(0, 40)}"). Nobody would miss it, and it is the loudest mark of a generated film: take it out (docs/pictures/taste.md, "First, leave the average").`));
      }
    });
  }
  return out;
};

/** Whether a .webp or .png has see-through parts, from its first bytes. */
export const seeThrough = (b) => {
  const at = (i, s) => b.length > i + s.length && String.fromCharCode(...b.subarray(i, i + s.length)) === s;
  if (at(8, 'WEBPVP8X')) return (b[20] & 0x10) !== 0;
  if (at(8, 'WEBPVP8L')) return (b[24] & 0x10) !== 0;
  if (at(1, 'PNG')) return b[25] === 4 || b[25] === 6;
  return false;
};

/** A cut-out laid over a photograph of somewhere else: a sticker (docs/06-photos.md). `cutouts` holds the names of the film's see-through photos, `credits` where each
 * photo came from: a cut-out of the very photograph it lies on is a layer of it and is fine. So is one whose shot uses <Stand>, or says how it stands:
 * `// stands: its shadow and light are in Bench.tsx`. */
export const pastedFindings = (sources, photos = {}, cutouts = new Set(), credits = {}) => {
  const from = (n) => credits?.[n]?.photo_url;
  const names = (text) => [...referencedAssets([text]).photos, ...[...text.matchAll(/photos\/([\w-]+)\.(?:webp|png|jpe?g)/g)].map((m) => m[1])].filter((n) => photos[n]);
  const says = (raw) => /(?:\/\/|\*).*\bstands:\s*\S{3,}/.test(raw);
  const texts = Object.entries(sources ?? {}).filter(([, raw]) => !says(String(raw))).map(([file, raw]) => [file, stripComments(String(raw)).replace(/<Stand\b[^>]*?\bphoto=\{photo\([^)]*\)\}/g, ' ')]);
  // a component that draws a cut-out brings it into every file that uses the component, through other components too
  const parts = texts.flatMap(([, text]) => text.split(/^(?=(?:export )?(?:const|function) [A-Z])/m)).map((x) => ({name: /^(?:export )?(?:const|function) ([A-Z]\w*)/.exec(x)?.[1], x})).filter((p) => p.name);
  const brings = new Map(parts.map((p) => [p.name, new Set(names(p.x).filter((n) => cutouts.has(n)))]));
  const used = (text) => [...text.matchAll(/<([A-Z]\w*)/g)].flatMap((m) => [...(brings.get(m[1]) ?? [])]);
  for (let more = true; more;) {
    more = false;
    for (const p of parts) for (const n of used(p.x)) if (!brings.get(p.name).has(n)) more = Boolean(brings.get(p.name).add(n));
  }
  const out = [];
  for (const [file, text] of texts) {
    const drawn = new Set([...names(text), ...used(text)]);
    const whole = [...drawn].filter((n) => !cutouts.has(n));
    for (const n of [...drawn].filter((x) => cutouts.has(x))) {
      const under = whole.find((w) => !from(n) || from(w) !== from(n));
      if (under && !whole.some((w) => from(n) && from(w) === from(n))) out.push(f('error', `${file} draws the cut-out "${n}" as it is, in a shot that shows the photograph "${under}": on top of it, it is a sticker. Find a photograph that has the thing in it, or use <Stand> from src/engine/Stand.tsx (docs/06-photos.md#a-thing-in-a-photograph-of-somewhere-else). If the two never meet, or the film seats it itself, say how: "// stands: never over the seat".`));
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

/** Photos that show a face. `seen` is what facesIn() answered. */
export const faceFindings = ({checked, hits}) => [
  ...(checked ? [] : [f('warn', 'Nobody looked for faces in the photos: that needs uv (https://docs.astral.sh/uv/). The kit does not use faces from online photos.')]),
  ...hits.map((h) => f('error', `${h.file} shows ${h.count === 1 ? 'a face' : `${h.count} faces`}. The kit does not use faces from online photos: choose one without (docs/06-photos.md).`)),
];

/** Every photo in public/<film>/photos/ needs a photographer and a link. One that was made for the film (`license: 'own'`) says so, and has no link. */
export const creditFindings = (photos, credits) =>
  Object.keys(photos)
    .sort()
    .filter((n) => !credits?.[n]?.photographer || !(credits[n].photo_url || credits[n].license === 'own'))
    .map((n) => f('error', `Photo "${n}" has no credit. Add it to public/<film>/photos/credits.json (npm run photos -- credits does it for photos downloaded with get).`));

/** The words banned.txt lists (one per line, # for comments). */
export const parseBanned = (text) =>
  text
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*/, '').trim().toLowerCase())
    .filter(Boolean);

/** The text a viewer can read in a .tsx file: string literals and JSX text, not identifiers, imports or comments. */
/** Strings that are code: a shader, a colour, a CSS function. Nobody reads them on screen. */
const CODE = /^\s*(?:#version\b|#[0-9a-f]{3,8}\s*$|(?:inset|path|url|rgba?|hsla?|color-mix|drop-shadow|blur|brightness|(?:translate|scale|rotate|skew)[XYZ]?|matrix|perspective|polygon|circle|ellipse|cubic-bezier|(?:linear|radial|conic)-gradient)\()/i;
export const screenText = (source) => {
  const code = stripComments(source).replace(/^\s*import .*$/gm, '');
  const out = [];
  for (const m of code.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) out.push(m[1] ?? m[2] ?? m[3].replace(/\$\{[^}]*\}/g, ' '));
  for (const m of code.matchAll(/>([^<>{}]+)</g)) if (!/^=|&&|\|\||[;=]|\([^)]*$/.test(m[1])) out.push(m[1]); // `f >= a && f < b` is no text
  return out.filter((t) => /[A-Za-z]|\d ?[/:] ?\d/.test(t) && !CODE.test(t));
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
    // `wave` of the engine is a crowd that moves one after the other, and no water
    const ours = [...text.matchAll(/\bimport\s*\{([^}]*)\}\s*from\s*['"][^'"]*\/engine\/[^'"]+['"]/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+as\s+/).pop()));
    for (const name of BANNED_EFFECTS) {
      if (!ours.includes(name) && new RegExp(`(?<![\\w$])${esc(name)}\\s*\\(`).test(text)) hits.add(name);
    }
    for (const name of BANNED_EFFECTS) {
      if (hits.has(name)) out.push({level: 'warn', rule: 'imitated-material', msg: `${file}: ${name} imitates a material or weather. Put a frame of it beside a photograph of the real thing; if it loses, use the photograph, or a scanned surface in Blender (docs/worlds.md).`});
    }
  }
  return out;
};

const PICTURE = /ShaderNodeTex(?:Image|Environment)|images\.load\(|\btexture\(/;
/** Rendered shots made of nothing. `scripts` maps a film's blender/*.py to its source. A shot script calls args(); it has to load a picture itself (a
 * scan, a photograph, the product's screen, a sky to mirror) or call a function of the film's own helpers that does. */
export const plainRenderFindings = (scripts) => {
  const blocks = Object.values(scripts).flatMap((s) => s.split(/^(?=def )/m).filter((x) => x.startsWith('def ')).map((x) => ({name: x.match(/^def (\w+)/)[1], body: x.slice(x.indexOf('\n')).split(/\n(?=\S)/)[0]})));
  const calls = (code, names) => names.some((n) => new RegExp(`(?<!def )\\b${n}\\(`).test(code));
  let loaders = [];
  for (let more = blocks; more.length;) { // a helper that calls a helper that loads the scan counts too
    more = blocks.filter((x) => !loaders.includes(x.name) && (PICTURE.test(x.body) || calls(x.body, loaders)));
    loaders = [...loaders, ...more.map((x) => x.name)];
  }
  return Object.entries(scripts).flatMap(([file, s]) => {
    const code = s.replace(/^\s*"""[\s\S]*?"""/, '').replace(/(^|\s)#.*$/gm, '');
    if (!/\bargs\(/.test(code) || PICTURE.test(code) || calls(code, loaders)) return [];
    return [f('error', `${file} renders a plain-coloured thing: no scan, photograph or screen is on it. Give it a real texture that somebody can name, or draw it flat (docs/worlds.md#the-rule-for-rendered-3d).`)];
  });
};

/** The voice a new film starts with. It is the only one that two films may share: the owner of the kit wants it in all of them. */
export const HOUSE = 'Host Grotesk';
/** The film's fonts. `fonts` is fonts.json's list or null, `files` {name: sha256 or null} for what is in public/<film>/fonts,
 * `voices` the voice of every other film, `common` the families every second film uses, `covered(ch)` whether any of the
 * film's fonts has a letter. */
export const fontFindings = ({film, fonts, files, sources, voices = {}, common = [], covered = () => true}) => {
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
    if (font.kind === 'own' && !/^(OFL|Apache|MIT|CC0)/i.test(font.license ?? '')) out.push(f('warn', `${font.family} (${name}) is a font you have a licence for. Most licences do not let you pass the file on: keep it out of a public repository.`));
    if (!font.drawn && !new RegExp(`\\.${esc(name)}\\b`).test(code)) out.push(f('warn', `${font.family} (${name}) is in fonts.json and nothing uses it. Use it, or: npm run fonts -- drop ${film} ${name}.`));
  }
  const same = Object.keys(voices).filter((id) => id !== film && fonts.voice && fonts.voice.family !== HOUSE && voices[id] === fonts.voice.family);
  if (fonts.voice?.kind === 'serif') out.push(f('warn', `The film speaks in a serif, ${fonts.voice.family}. That is only for a brand that has one, or a person who asked for it: npm run fonts -- use ${film} voice=host-grotesk.`));
  if (same.length) out.push(f('warn', `${same.join(' and ')} already speak${same.length > 1 ? '' : 's'} in ${fonts.voice.family}. Two films with one voice look like one brand.`));
  // a film whose letters are all shapes has no font file, and the browser draws none of its words
  const missing = Object.values(fonts).every((x) => x.drawn && !x.files.length) ? [] : [...new Set(Object.values(sources).flatMap(screenText).join(''))].filter((ch) => /[\p{L}\p{N}\p{P}\p{S}]/u.test(ch) && !covered(ch));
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
