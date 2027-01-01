// The rhythm of a film: the plan in brief.md ("The rhythm"), one row for each part, and what the finished film does of it. Pure functions only. docs/rhythm.md says where the numbers come from.

/** What a part is for. A film may leave some out and have others twice. */
export const PARTS = ['hook', 'problem', 'reveal', 'show', 'widen', 'rest', 'peak', 'line', 'sign'];
/** What one mostly looks at in a part. */
export const MOSTLY = ['picture', 'words', 'interface', 'mark'];

/** At most this many seconds without anything fast (4 or 5). Half of the best studied films stay under 12.4, half of the weak ones are over 35. The end does not count. */
export const NO_RUSH = 12;
/** At least this many changes of speed by two steps or more in 30 seconds. Best films 3.2, weak ones 1.2. */
export const STEPS = 2.5;
/** At most this share of a film is mostly interface: best films 24%, weak ones 70%. */
export const SCREEN = 0.5;
/** A film under this length is one act: it needs no largest part of its own. */
export const ONE_ACT = 15;
/** No part longer than this, except the end. In the best films half of the parts are under 3.2 s, and a part that shows a feature is under 4. */
export const PART = 6;

/** How many of the three (speed, nothing fast, interface) stop a film. One alone says little: 7 of 18 strong films break one. Two or more: 16 of 18 weak films, and 5 strong ones, each of them carried by one story or one sentence.
 *  Four of those strong films and two of the weak ones were sent by the owner of the kit and were not among the films the numbers were taken from. */
export const TOGETHER = 2;

const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
/** The rows of "The rhythm" in brief.md: [{from, to, part, sees, mostly, pace}]. A row that is not finished has NaN or '' in it. */
export const rhythm = (brief) => {
  const body = /^## The rhythm\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(String(brief ?? '').replace(/\r\n/g, '\n'))?.[1] ?? '';
  return body.split('\n').filter((l) => /^\s*\|/.test(l)).slice(2).map(cells).filter((c) => c.some(Boolean)).map(([when = '', part = '', sees = '', mostly = '', pace = '']) => {
    const [from, to] = (when.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
    return {from: from ?? NaN, to: to ?? NaN, part: part.toLowerCase(), sees, mostly: mostly.toLowerCase().split(/[ ,]/)[0], pace: Number.parseInt(pace, 10)};
  });
};

/** The numbers the plan is judged by. */
export const figures = (rows) => {
  const long = rows.at(-1).to - rows[0].from;
  const steps = rows.slice(1).filter((r, i) => Math.abs(r.pace - rows[i].pace) >= 2).length;
  let slow = {from: 0, to: 0};
  let start = null;
  // the end may be calm: what is counted stops where the last part begins
  for (const r of rows.slice(0, -1)) {
    if (r.pace >= 4) start = null;
    else {
      start ??= r.from;
      if (r.to - start > slow.to - slow.from) slow = {from: start, to: r.to};
    }
  }
  const share = (test) => rows.filter(test).reduce((a, r) => a + r.to - r.from, 0) / long;
  const peak = rows.filter((r) => r.part === 'peak').at(-1);
  return {seconds: long, steps, steps30: (steps * 30) / long, slow, screen: share((r) => r.mostly === 'interface'), fast: share((r) => r.pace >= 4), calm: share((r) => r.pace <= 2), peak: peak ? (peak.from - rows[0].from) / long : null, line: rows.map((r) => r.pace).join(' ')};
};

const s = (n) => `${Number(n.toFixed(1))} s`;
/** What is wrong with the plan, before anything is drawn. `seconds` is the length of the film in timing.ts. */
export const rhythmFindings = (brief, seconds = 0, look = '') => {
  const rows = rhythm(brief);
  const at = '"The rhythm" in brief.md';
  const bad = (level, msg) => ({level, msg});
  if (!rows.length) return [bad('error', `${at} is empty. Write a row for each part of the film, with its pace from 1 to 5, before anything is drawn: docs/rhythm.md, "The plan".`)];
  const broken = rows.findIndex((r) => !(r.to > r.from) || !PARTS.includes(r.part) || !MOSTLY.includes(r.mostly) || !(r.pace >= 1 && r.pace <= 5));
  if (broken >= 0) return [bad('error', `${at}, row ${broken + 1}: it needs "0 to 2", a part (${PARTS.join(', ')}), what is seen, what one mostly looks at (${MOSTLY.join(', ')}) and a pace from 1 to 5.`)];
  const out = [];
  const gap = rows.findIndex((r, i) => i && Math.abs(r.from - rows[i - 1].to) > 0.11);
  if (gap > 0) out.push(bad('error', `${at}: row ${gap + 1} begins at ${s(rows[gap].from)} and the one before it ends at ${s(rows[gap - 1].to)}.`));
  if (seconds && Math.abs(rows.at(-1).to - seconds) > 0.3) out.push(bad('error', `${at} ends at ${s(rows.at(-1).to)} and the film at ${s(seconds)}. Write down what the film does now.`));
  const g = figures(rows);
  const of = `Paces now: ${g.line}.`;
  const three = [];
  if (g.steps30 < STEPS) three.push(`${at} goes at one speed: ${g.steps} change${g.steps === 1 ? '' : 's'} of pace by two steps or more in ${s(g.seconds)}, and a strong film has ${STEPS} or more in 30. ${of} Put a burst right beside a rest (docs/rhythm.md, "The plan").`);
  if (g.slow.to - g.slow.from > NO_RUSH) three.push(`${at}: nothing is fast from ${s(g.slow.from)} to ${s(g.slow.to)}. ${NO_RUSH} seconds is the most. ${of} Let the product set something large off in there, or leave parts out.`);
  if (g.screen > SCREEN + (look === 'product' ? 0.05 : 0)) three.push(`${at}: ${Math.round(g.screen * 100)}% of the film is mostly interface. Half is the most. Show what the press does in the world, and go back to the screen for the next press.`);
  // a person may ask for a calm film. Then their words stand in the brief, and one story has to carry it
  const calm = /^\*\*Calm:\*\*[ \t]*[^\s<]/m.test(String(brief));
  for (const msg of three) out.push(bad(three.length >= TOGETHER && !calm ? 'error' : 'warn', msg));
  for (const r of rows.slice(0, -1)) if (r.to - r.from > PART + 0.1) out.push(bad('warn', `${at}: "${r.sees.slice(0, 40)}" takes ${s(r.to - r.from)}. Two ideas are in it, or too little. Split it or shorten it: ${PART} seconds is the most.`));
  if (g.seconds < ONE_ACT) return out;
  if (g.peak === null) out.push(bad('warn', `${at} has no peak. Say which part is the largest of the film. Four of 18 strong films have none, and each of them is a single story or a riddle.`));
  else {
    if (g.peak < 0.5) out.push(bad('warn', `${at}: the last peak begins after ${Math.round(g.peak * 100)}% of the film, so everything after it is smaller. Put the largest thing into the second half.`));
    if (!rows.some((r) => r.part === 'peak' && r.pace >= 4)) out.push(bad('warn', `${at}: the peak has a pace under 4. What is largest also moves most.`));
  }
  return out;
};

/** What the finished film does of its plan. `changes` has one number for each thirtieth of a second: how much the picture changed. The parts are put in the order of how much they move, and
 *  the paces of the plan are dealt out in that order, so a film is only ever compared with itself: a film in strong colours moves more than one on white. Where two parts of one film were two paces apart, the faster one
 *  moved more in 86 of 100 cases (74 films, 1,468 pairs). `off` is how far the film is from the plan, in paces. */
export const against = (rows, changes) => {
  const change = rows.map((r) => {
    const from = Math.round(r.from * 30);
    const part = changes.slice(from, Math.max(from + 1, Math.round(r.to * 30)));
    return part.reduce((a, b) => a + b, 0) / Math.max(1, part.length);
  });
  const paces = rows.map((r) => r.pace).sort((a, b) => a - b);
  const does = [];
  [...rows.keys()].sort((a, b) => change[a] - change[b]).forEach((row, i) => { does[row] = paces[i]; });
  return rows.map((r, i) => ({...r, change: change[i], does: does[i], off: does[i] - r.pace}));
};
