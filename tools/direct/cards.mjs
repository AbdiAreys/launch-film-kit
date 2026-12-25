// The idea cards: ways of moving and telling that were seen to work, each with why it works and how it is made. Dealt a few to each thing the
// film shows, at random, because the pairing nobody would have chosen is where a new picture comes from. A card an earlier film used is not dealt again.

/** The numbered things under "What the film shows" in a brief. */
export const thingsIn = (brief) => {
  const part = brief.replaceAll('\r\n', '\n').split(/^## What the film shows[ \t]*$/m)[1]?.split(/^## /m)[0] ?? '';
  return [...part.matchAll(/^\s*\d+\.[ \t]+(\S.*)$/gm)].map((m) => m[1].trim());
};

/** One line of memory/cards.log: date | film | used or no | card | note. */
export const cardLine = ({date, film, verdict, id, note = ''}) => [date, film, verdict, id, note.replace(/[|\s]+/g, ' ').trim()].join(' | ').trimEnd();

export const readLog = (text) =>
  text.split(/\r?\n/).flatMap((line) => {
    if (!line.trim() || line.startsWith('#')) return [];
    const [date, film, verdict, id, note = ''] = line.split('|').map((s) => s.trim());
    return film && id && (verdict === 'used' || verdict === 'no') ? [{date, film, verdict, id, note}] : [];
  });

const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
/** 0..1, the same row of numbers for the same seed, so a deal can be printed again. */
const numbers = (seed) => {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** What each thing gets: a way to join, a way to draw or letter it, and a way to tell or sound it. */
export const HAND = [['join'], ['drawing', 'lettering'], ['story', 'sound']];

/** Deals. Turned-down cards never come back; cards of other films only when a kind has run out, the oldest first (`again`). */
export const deal = ({cards, gaps = [], things, log = [], film, round = 1, gapCount = 2}) => {
  const next = numbers(`${film}#${round}`);
  const no = new Set(log.filter((l) => l.verdict === 'no').map((l) => l.id));
  const used = log.filter((l) => l.verdict === 'used' && l.film !== film).map((l) => l.id);
  const taken = new Set();
  const draw = (list) => {
    const open = list.filter((c) => !no.has(String(c.id)) && !taken.has(c.id));
    const fresh = open.filter((c) => !used.includes(String(c.id)));
    const card = fresh.length ? fresh[Math.floor(next() * fresh.length)] : [...open].sort((a, b) => used.lastIndexOf(String(a.id)) - used.lastIndexOf(String(b.id)))[0];
    if (!card) return [];
    taken.add(card.id);
    return [fresh.length ? card : {...card, again: true}];
  };
  const hands = things.map((thing) => ({thing, cards: HAND.flatMap((kinds) => draw(cards.filter((c) => kinds.includes(c.kind))))}));
  return {hands, gaps: Array.from({length: gapCount}, () => draw(gaps)).flat()};
};

const LABEL = {speed: 'Speed', time: 'Time', overlap: 'Overlap', sound: 'Sound'};
export const cardText = (c) =>
  [
    `**${c.id}. ${c.name}**${c.kind ? ` (${c.kind})` : ''}${c.again ? ' (an earlier film used it: make it unrecognisable)' : ''}`,
    c.stays && `- Stays: ${c.stays}. Changes: ${c.changes}.`,
    c.seen && `- ${c.seen}`,
    c.why && `- Why it works: ${c.why}.`,
    typeof c.make === 'string' ? `- Make it: ${c.make}` : c.make && `- Make it: ${Object.entries(c.make).map(([k, v]) => `${LABEL[k] ?? k}: ${v}.`).join(' ')}`,
    c.tips && `- Learned by building it: ${c.tips}.`,
    c.wrong && `- Goes wrong: ${c.wrong}.`,
  ].filter(Boolean).join('\n').replace(/([.!?])\.(?=\s|$)/g, '$1');

export const dealText = ({film, round, hands, gaps, no = []}) =>
  `# ${film}: deal ${round}

Three cards for each thing the film shows. A card says how a move works, never how it looks: the look comes from your brand kit. Cross each thing with its cards and
write a chain only this product could have. An odd pair is the point; a pair that stays forced after two tries goes back.
Times and speeds were measured on finished films. Change them to fit your beat, not to save work.
${no.length ? `\nTurned down before, so stay away from it:\n${no.map((l) => `- ${l.id}${l.note ? `: ${l.note}` : ''}`).join('\n')}\n` : ''}
${hands.map((h, i) => `## ${i + 1}. ${h.thing}\n\n${h.cards.map(cardText).join('\n\n')}`).join('\n\n')}

## Nobody tried

At least one of your ten chains uses one of these.

${gaps.map(cardText).join('\n\n')}
`;

const HEAD = /^## The joins[ \t]*$/m;
/** The rows of the join plan in a brief, or null when the brief is older than the plan. */
export const joinPlan = (brief) => {
  const text = brief.replaceAll('\r\n', '\n');
  if (!HEAD.test(text)) return null;
  return text.split(HEAD)[1].split(/^## /m)[0].split('\n')
    .filter((l) => /^\s*\|/.test(l)).slice(2)
    .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((s) => s.trim().replace(/^`|`$/g, '')))
    .filter((r) => r.some(Boolean))
    .map(([into = '', stays = '', job = '', only = '', card = '']) => ({into, stays, job, only, card}));
};

/** What the plan does not say yet, in words. `shots` in film order. */
export const joinProblems = ({plan, shots, log = [], film}) => {
  if (!plan) return [];
  const need = shots.slice(1);
  if (!plan.length) return need.length ? ['The join plan in brief.md is empty. Say for every cut what stays, what job it has before and after, and why only this product (docs/chains.md).'] : [];
  const out = [];
  const missing = need.filter((id) => !plan.some((r) => r.into === id));
  if (missing.length) out.push(`The join plan in brief.md has no line for the cut into ${missing.join(', ')}.`);
  const gone = plan.filter((r) => r.into && !shots.includes(r.into)).map((r) => r.into);
  if (gone.length) out.push(`The join plan in brief.md names ${gone.join(', ')}, which timing.ts does not have.`);
  const thin = plan.filter((r) => need.includes(r.into) && !(r.stays && r.job && r.only)).map((r) => r.into);
  if (thin.length) out.push(`The join plan in brief.md is not finished for ${thin.join(', ')}: what stays, its job before and after, and why only this product.`);
  const cards = plan.flatMap((r) => r.card.split(/[ ,]+/).filter((c) => c && !/^(none|no|-+|–)$/i.test(c)));
  const twice = [...new Set(cards.filter((c, i) => cards.indexOf(c) !== i))];
  if (twice.length) out.push(`Card ${twice.join(', ')} makes more than one join. Twice is a template, unless it is the film's one rule.`);
  for (const id of new Set(cards)) {
    const other = log.find((l) => l.verdict === 'used' && l.id === id && l.film !== film);
    if (other) out.push(`Card ${id} already made a join in ${other.film}. Two films with one move look like one film.`);
  }
  return out;
};
