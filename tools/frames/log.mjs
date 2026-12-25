// The record that somebody looked at every frame: films/<film>/frames.md, one row for each second of the film. Pure functions, so they can
// be tested; `npm run frames` makes the sheets, and `check` and `master` read the record.

export const PER = 30;

/** Sheets of 30 frames: [{sheet, from, to}], frame numbers of the 30 fps film, both included. */
export const sheets = (total) => Array.from({length: Math.ceil(total / PER)}, (_, i) => ({sheet: i + 1, from: i * PER, to: Math.min(total, (i + 1) * PER) - 1}));

const cell = (s = '') => s.replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
export const readLog = (text = '') => {
  const print = /^Film: (\w+)$/m.exec(text)?.[1] ?? null;
  const rows = [...text.matchAll(/^\| (\d+) \| (\d+)-(\d+) \|([^|\n]*)\|([^|\n]*)\|$/gm)].map((m) => ({sheet: +m[1], from: +m[2], to: +m[3], seen: m[4].trim(), fix: m[5].trim()}));
  return {print, rows};
};

export const writeLog = ({film, print, rows}) => `# Every frame of ${film}

Open each sheet in \`out/${film}/frames/\` and look at all of its frames, before anybody else sees the film. **Seen:** what is on it, and what moves from the first frame to the last. **To fix:**
what is wrong, or \`nothing\`. docs/08-review-loop.md has what to look for. Rows empty themselves when their frames change.

Film: ${print}

| Sheet | Frames | Seen | To fix |
| --- | --- | --- | --- |
${rows.map((r) => `| ${r.sheet} | ${r.from}-${r.to} | ${cell(r.seen)} | ${cell(r.fix)} |`).join('\n')}
`;

/** Which sheets have a frame that is not what it was. `now` and `before` are small gray copies of every frame, `size` bytes each. */
export const changed = (now, before, size, total, limit = 1.2) =>
  sheets(total).filter(({from, to}) => {
    if (!before || before.length !== now.length) return true;
    for (let f = from; f <= to; f++) {
      let sum = 0;
      for (let k = f * size; k < (f + 1) * size; k++) sum += Math.abs(now[k] - before[k]);
      if (sum / size > limit) return true;
    }
    return false;
  }).map((s) => s.sheet);

const FINE = /^(nothing|none|fine|ok|clean)\.?$/i;
/** Why the film may not be shown yet, in words. */
export const logProblems = ({log, print, total}) => {
  if (!log) return ['nobody has looked at every frame of it'];
  if (log.print !== print) return ['the film changed since every frame was looked at'];
  const out = [];
  const list = (rows) => rows.map((r) => r.sheet).join(', ');
  const need = sheets(total);
  const missing = need.filter((s) => !log.rows.some((r) => r.sheet === s.sheet && r.from === s.from && r.to === s.to));
  if (missing.length) out.push(`frames.md has no row for sheet ${list(missing)}`);
  const blank = log.rows.filter((r) => r.seen.length < 15 || !r.fix);
  if (blank.length) out.push(`${blank.length === log.rows.length ? 'no sheet has' : `sheet ${list(blank)} ${blank.length === 1 ? 'has' : 'have'} not`} been looked at`);
  const alike = log.rows.filter((r) => r.seen.length >= 15 && log.rows.filter((x) => x.seen === r.seen).length > 2);
  if (alike.length) out.push(`sheets ${list(alike)} all say the same. Say what is on each`);
  const open = log.rows.filter((r) => r.fix && !FINE.test(r.fix));
  if (open.length) out.push(`sheet ${list(open)} still ${open.length === 1 ? 'has' : 'have'} something to fix`);
  return out;
};
