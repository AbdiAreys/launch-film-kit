// What `npm run inspect` may look at, decided before ffmpeg runs: the ceilings, which frames go on the storyboard, whether a close look is
// allowed, and how a model's shot list is read. Pure, so the tests can hold the ceilings where they are.

/** The ceilings. They are the point of the tool: no flag, variable or file raises them. */
export const CAPS = Object.freeze({sheet: 20, sheets: 2, zoom: 20, zooms: 3, moments: 3, momentSeconds: 2, scene: 0.3});
/** How far a close look may reach past the moment that was flagged, in seconds. */
export const SLACK = 0.5;

/** The times on the storyboard: the strongest scene changes first, then the longest gaps, so that a film with no
 * cut in it still shows its whole arc. `scenes` is [{t, score}]. */
export const storyTimes = ({duration, scenes = [], max = CAPS.sheet * CAPS.sheets}) => {
  const most = Math.min(max, CAPS.sheet * CAPS.sheets, duration <= CAPS.sheet ? CAPS.sheet : Infinity);
  const last = Math.max(0, duration - 0.1);
  const times = [0, last];
  // two changes inside a tenth of a second are one join; a few places are kept for the stretches between
  for (const s of [...scenes].sort((a, b) => b.score - a.score || a.t - b.t)) {
    if (times.length >= Math.ceil(most * 0.7)) break;
    if (s.t < last && times.every((t) => Math.abs(t - s.t) > 0.1)) times.push(s.t);
  }
  times.sort((a, b) => a - b);
  // the rest go one by one into the stretch that is seen least, spread evenly inside it
  const gaps = times.slice(1).map((t, i) => ({from: times[i], long: t - times[i], parts: 1}));
  for (let left = most - times.length; left > 0; left--) {
    const wide = gaps.reduce((a, g) => (g.long / g.parts > a.long / a.parts + 1e-9 ? g : a), gaps[0]);
    if (!wide || wide.long / (wide.parts + 1) < 0.05) break;
    wide.parts++;
  }
  for (const g of gaps) for (let k = 1; k < g.parts; k++) times.push(g.from + (g.long * k) / g.parts);
  times.sort((a, b) => a - b);
  return times.map((t) => Number(t.toFixed(3)));
};

/** One pass over the film that keeps the first frame at or after each time, whatever its frame rate does. */
export const keepAt = (times) => times.map((t) => `gte(t,${t})*not(gte(prev_selected_t,${t}))`).join('+');

/** Scene changes out of ffmpeg's metadata=print: [{t, score}]. */
export const readScenes = (text) => [...String(text).matchAll(/pts_time:([\d.]+)[\s\S]*?scene_score=([\d.]+)/g)].map((m) => ({t: Number(m[1]), score: Number(m[2])}));

/** How many frames a close look takes, or an error that says what to ask for instead. */
export const zoomPlan = ({start, end, fps = 10, duration, sourceFps = 60}) => {
  if (![start, end, fps].every(Number.isFinite)) throw new Error('A close look needs --start and --end in seconds, and --fps as a number.');
  if (start < 0 || end <= start) throw new Error('--end must come after --start.');
  if (end > duration + 0.05) throw new Error(`The film ends at ${duration.toFixed(2)} s.`);
  if (fps <= 0) throw new Error('--fps must be more than 0.');
  const rate = Math.min(fps, sourceFps);
  const frames = Math.max(1, Math.ceil((Math.min(end, duration) - start) * rate - 1e-6));
  if (frames > CAPS.zoom) {
    throw new Error(`That is ${frames} frames, and ${CAPS.zoom} is the most in one look. At ${rate} frames a second take ${(CAPS.zoom / rate).toFixed(2)} s, or keep the stretch and pass --fps ${Math.floor((CAPS.zoom / (end - start)) * 10) / 10}.`);
  }
  return {start, end: Math.min(end, duration), fps: rate, frames};
};

/** Why a film by somebody else may not be looked at there yet, or null. `list` is the shot list, `looks` what was looked at since it was made. */
export const zoomRefusal = ({start, end, list, looks = []}) => {
  if (!list) return 'Nobody has watched this film yet. First: npm run inspect -- shots <video>, then board, then a close look at what was flagged.';
  if (looks.some((l) => l.start === start && l.end === end)) return null;
  const near = list.moments.some((m) => start >= m.start - SLACK && end <= m.end + SLACK);
  if (!near) return `Nothing was flagged there. Flagged: ${list.moments.map((m) => `${m.start}-${m.end} s (${m.what})`).join('; ')}.`;
  if (looks.length >= CAPS.zooms) return `${CAPS.zooms} close looks were taken already (${looks.map((l) => `${l.start}-${l.end} s`).join(', ')}). Work from those sheets, the shot list and the storyboard.`;
  return null;
};

/** What the model is asked for. It watches the whole film, with its sound, and its answer decides where anybody looks closer. */
export const shotsPrompt = ({duration, hasAudio}) => `Watch the whole clip from its first frame to its last${hasAudio ? ', and listen to it' : ' (it has no sound)'}. The film is ${duration.toFixed(2)} seconds long. Write a shot list that somebody who cannot watch it can work from.

Use only these three kinds of line, nothing before, between or after them, and give every time in seconds from the start with one or two decimals:

SHOT | start-end | what is on screen and how it moves | how it turns into the next one (cut, wipe, one thing becomes another, camera move)
HIT | time | the sound | what happens in the picture at that instant
MOMENT | start-end | the standout piece of motion design | why it deserves to be seen frame by frame

- One SHOT line for every shot or, where there is no cut, for every new state. They cover the film without a gap.
- ${hasAudio ? 'Four to ten HIT lines: where sound and picture land together, or miss each other.' : 'No HIT line: there is no sound.'}
- Two or three MOMENT lines, never more, each at most ${CAPS.momentSeconds} seconds long. These are the only places anybody will look at closely, so choose the ones where the timing, the easing or the change itself is the lesson.
- Describe only what is there. Write "cannot tell" where you cannot.`;

const span = (s) => {
  const m = String(s).match(/(\d+(?:\.\d+)?)\s*s?\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)/);
  return m && {start: Number(m[1]), end: Number(m[2])};
};

/** The model's lines as {shots, hits, moments}. Throws when it did not keep to the form, because the rest of the way depends on it. */
export const readShots = (text, duration) => {
  const out = {shots: [], hits: [], moments: []};
  for (const line of String(text).split(/\r?\n/)) {
    const [kind, when, what = '', more = ''] = line.replace(/^[\s>*`-]+/, '').split('|').map((s) => s.trim().replace(/\*\*/g, ''));
    if (/^HIT$/i.test(kind) && /\d/.test(when ?? '')) {
      const t = Number(when.match(/\d+(?:\.\d+)?/)[0]);
      if (t <= duration + 0.1) out.hits.push({t, sound: what, picture: more});
    }
    const to = /^(SHOT|MOMENT)$/i.test(kind) && span(when);
    if (!to || to.start >= duration || to.end <= to.start) continue;
    to.end = Number(Math.min(to.end, duration).toFixed(2));
    if (/^SHOT$/i.test(kind)) out.shots.push({...to, what, into: more});
    else out.moments.push({...to, end: Math.min(to.end, to.start + CAPS.momentSeconds), what, why: more});
  }
  out.moments = out.moments.slice(0, CAPS.moments);
  if (!out.shots.length || !out.moments.length) throw new Error('The answer holds no SHOT or no MOMENT line in the form that was asked for. Run it again with --fresh.');
  return out;
};
