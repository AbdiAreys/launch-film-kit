// What the voice-over tools know about words: how long a line takes to say, and on which frame each word of a recording starts.
// No network and no files, so all of it is tested (voice.test.mjs).

/** Words a second. Launch films that are narrated well sit at 1.6 to 2.2 over the whole film, and near 2.6 inside a line. */
export const PACE = {inside: 2.6, film: [1.2, 2.3]};
/** Tags such as [warm] tell a voice how to speak; they are not spoken. */
export const spoken = (text) => text.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
export const split = (text) => spoken(text).split(' ').filter(Boolean);
const plain = (w) => w.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '');

/** Seconds a line will take, before there is a recording: its words, and a breath at each stop. */
export const guess = (text) => split(text).length / PACE.inside + 0.28 * Math.max(0, (spoken(text).match(/[.!?;:,]/g) ?? []).length - 1);

/** Character times, as ElevenLabs gives them, as words: [{text, start, end}]. */
export const fromCharacters = ({characters, character_start_times_seconds: from, character_end_times_seconds: to}) => {
  const words = [];
  let [open, tag] = [null, false];
  characters.forEach((c, i) => {
    if (c === '[') tag = true;
    if (tag || /\s/.test(c)) {
      if (c === ']') tag = false;
      open = null;
      return;
    }
    if (!open) words.push((open = {text: '', start: from[i], end: to[i]}));
    open.text += c;
    open.end = to[i];
  });
  return words;
};

/** The script's own words with the times of the words that were heard. A word nobody heard gets a place between its neighbours.
 * `off` lists where the two differ, so a misread name is found before the mix. */
export const align = (text, heard) => {
  const words = split(text);
  const [a, b] = [words.map(plain), heard.map((h) => plain(h.text))];
  const best = Array.from({length: a.length + 1}, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const out = words.map((w) => ({text: w, start: null, end: null}));
  const extra = [];
  let [i, j] = [0, 0];
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) Object.assign(out[i++], {start: heard[j].start, end: heard[j++].end});
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else extra.push(heard[j++].text);
  }
  extra.push(...heard.slice(j).map((h) => h.text));
  const missing = out.filter((w) => w.start === null).map((w) => w.text);
  const last = heard.at(-1)?.end ?? guess(text);
  for (let k = 0; k < out.length; k++) {
    if (out[k].start !== null) continue;
    let to = k;
    while (to < out.length && out[to].start === null) to++;
    const [lo, hi] = [k ? out[k - 1].end : heard[0]?.start ?? 0, out[to]?.start ?? last];
    for (let m = k; m < to; m++) Object.assign(out[m], {start: lo + ((hi - lo) * (m - k)) / (to - k), end: lo + ((hi - lo) * (m - k + 1)) / (to - k)});
    k = to;
  }
  return {words: out, off: missing.length || extra.length ? {script: missing, heard: extra} : null};
};

/** Everything wrong with a script: `lines` are {id, on, text, frame, seconds?}, in any order. */
export const scriptProblems = (lines, {fps, frames}) => {
  const out = [];
  const order = [...lines].sort((x, y) => x.frame - y.frame);
  order.forEach((l, i) => {
    const long = l.seconds ?? guess(l.text);
    const room = ((order[i + 1]?.frame ?? frames) - l.frame) / fps;
    if (long > room) out.push(`"${l.id}" ${l.seconds ? 'lasts' : 'will take about'} ${long.toFixed(1)} s and has ${room.toFixed(1)} s before ${order[i + 1] ? `"${order[i + 1].id}" starts` : 'the film ends'}. Say it in fewer words, or give it more room.`);
  });
  const said = lines.reduce((n, l) => n + split(l.text).length, 0);
  const rate = said / (frames / fps);
  if (rate > PACE.film[1]) out.push(`${said} words in ${(frames / fps).toFixed(0)} s is ${rate.toFixed(1)} a second. Above ${PACE.film[1]} nobody looks at the picture: cut it to ${Math.floor((PACE.film[1] - 0.2) * (frames / fps))} words.`);
  return out;
};
