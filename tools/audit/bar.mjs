// Score a finished film against the studied launch films, picture and sound. Pure functions only.

/** The most of a film that may stand still: the top of the middle half of the studied films, which runs from 4.3% to 15.5%. docs/level.md says the same.
 * The middle tech launch stands still for 13%, because that is when its lines are read. */
export const STILL_MAX = 0.155;

/** Ordered list of the metrics bar.py measures and bar.json ranks. `worse` is the side that is a problem. `limit`
 * is a number of our own, used in place of the studied films' p75. `advice` rows are said
 * but do not fail a film: a steady tune from the first frame to the last is a choice. */
export const METRICS = [
  {
    key: 'motion',
    label: 'movement',
    unit: '',
    worse: 'low',
    fix: 'More of the things should act: open, turn, land, change. Never answer this with a slow push or drift, or with moving words.',
  },
  {
    key: 'still_share',
    label: 'time standing still',
    unit: '%',
    worse: 'high',
    limit: STILL_MAX,
    fix: `At most ${STILL_MAX * 100}%. Time in which a line is read counts too. Shorten the rests in which nobody is reading. Never add messages, rows or cards to fill them, and never set the words moving.`,
  },
  {
    key: 'longest_still',
    label: 'longest still',
    unit: 's',
    worse: 'high',
    fix: 'End the longest rest sooner. The last card may hold.',
  },
  {
    key: 'fill',
    label: 'frame used',
    unit: '%',
    worse: 'low',
    fix: 'Fill more of the frame with the product, letters or subject.',
  },
  {
    key: 'empty_share',
    label: 'time nearly empty',
    unit: '%',
    worse: 'high',
    fix: 'Keep something on screen in every shot instead of empty ground.',
  },
  {
    key: 'flat_share',
    label: 'flat, empty colour',
    unit: '%',
    worse: 'none',
    fix: 'Give the thing a place to stand, or fill the frame with it: the product very large, a letter, a second ground (docs/worlds.md).',
  },
  {
    key: 'richest',
    label: 'colours in the richest frames',
    unit: '',
    worse: 'low',
    advice: true,
    fix: 'Nowhere in the film is there much to look at. Usually plain shapes are standing where the product belongs: its real control, its screen with real content, what people make with it (docs/brand.md). A gradient or grain laid over the frame raises the number and helps nobody.',
  },
  {
    key: 'ground_changes_30s',
    label: 'changes of ground in 30 s',
    unit: '/30s',
    worse: 'none',
    fix: 'Change the place when the thing changes (docs/chains.md).',
  },
  {
    key: 'colour',
    label: 'strong colour',
    unit: '%',
    worse: 'none',
    fix: 'Give the film a stronger colour idea; it is nearly grey.',
  },
  {
    key: 'lufs',
    label: 'loudness',
    unit: 'LUFS',
    worse: 'none',
    fix: 'Mix to about -14 LUFS, the level of the studied films.',
  },
  {
    key: 'loudness_range',
    label: 'loudness range',
    unit: 'LU',
    worse: 'none',
    fix: 'Let the arrangement breathe more between loud and quiet passages.',
  },
  {
    key: 'onsets_per_s',
    label: 'sounds a second',
    unit: '/s',
    worse: 'low',
    fix: 'Counts only the notes that stand out of the mix, so a soft or even part hardly counts. Put more notes in the score, or let some ring out: a pulse, plucks, hats. Do not add knocks and clicks to the picture to reach it.',
  },
  {
    key: 'low_db',
    label: 'bass',
    unit: 'dB',
    worse: 'low',
    fix: 'Bring up the bass and kick in the mix.',
  },
  {
    key: 'air_db',
    label: 'top end',
    unit: 'dB',
    worse: 'low',
    fix: 'Add top end: hats, air and sparkle above 6 kHz.',
  },
  {
    key: 'width_db',
    label: 'stereo width',
    unit: 'dB',
    worse: 'low',
    fix: 'Widen the stereo field; the mix sits close to mono.',
  },
  {
    key: 'low_swing_db',
    label: 'bass coming and going',
    unit: 'dB',
    worse: 'low',
    advice: true,
    fix: 'Let the bass come and go with the edit instead of sitting level.',
  },
  {
    key: 'level_swing_db',
    label: 'level coming and going',
    unit: 'dB',
    worse: 'low',
    advice: true,
    fix: 'Give the mix louder and quieter passages instead of one flat level.',
  },
];

const finite = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * Compare one film's measurements `m` against the studied percentiles `bar` (bar.json or its metrics map).
 * One row per metric: {key, label, value, low: p25, high: p75, verdict}. Missing values on ranked metrics fail.
 */
export const score = (m = {}, bar = {}) => {
  const metrics = bar?.metrics ?? bar ?? {};
  return METRICS.map(({key, label, worse, advice, limit}) => {
    const raw = m?.[key];
    const value = finite(raw) ? raw : null;
    const b = metrics[key] ?? {};
    const low = finite(b.p25) ? b.p25 : null;
    const high = finite(b.p75) ? b.p75 : null;
    let verdict = 'info';
    if (worse !== 'none') {
      if (value == null) {
        verdict = 'far below';
      } else if (worse === 'low') {
        if (finite(b.p10) && value < b.p10) verdict = 'far below';
        else if (low != null && value < low) verdict = 'below';
        else verdict = 'ok';
      } else if (worse === 'high') {
        if (finite(b.p90) && value > b.p90) verdict = 'far below';
        else if ((limit ?? high) != null && value > (limit ?? high)) verdict = 'below';
        else verdict = 'ok';
      }
    }
    if (advice && verdict.includes('below')) verdict = 'advice';
    return {key, label, value, low, high, verdict};
  });
};

/** What a lively film reaches, whatever it looks like. The studied films are the floor for a calm one; these are the example film's own
 * numbers with room to spare, checked against fast films other people made. brief.md says "**Energy:** calm" to leave them out. */
export const LIVELY = [
  {key: 'hook', label: 'movement in the first 1.5 s', unit: '', min: 10, fix: 'Start in the middle of something happening, large, on frame 1. No fade in, no empty ground, no slow title.'},
  {key: 'motion', label: 'movement', unit: '', min: 14, fix: 'More of the things should act. Swap the ground, let one thing push the next, turn it over. Never a slow push or drift, and never the words.'},
  {key: 'longest_wait', label: 'longest wait for something new', unit: 's', max: 4, fix: 'Somewhere the picture is nearly the same a second later, for this long. Let the thing do something there, or leave sooner. The last card counts too: three seconds is enough to read it.'},
  {key: 'still_share', label: 'time standing still', unit: '%', max: STILL_MAX, fix: 'Find the still stretches with npm run smooth. Shorten the holds in which nobody is reading. Never add things to fill them.'},
  {key: 'ground_changes_30s', label: 'changes of ground in 30 s', unit: '/30s', min: 7, fix: 'Give each thing a place and a colour of its own, and change the place when the thing changes.'},
  {key: 'colour', label: 'strong colour', unit: '%', min: 0.3, fix: 'Strong grounds, each with one ink that belongs to it, taken from the things themselves. Grey and off-white are places too, not all of them.'},
  {key: 'light_range', label: 'dark to light over the film', unit: '', min: 0.35, fix: 'Put a dark place next to a light one. Every world at one brightness reads as one long shot.'},
];

/** What changes when brief.md says "**Look:** tech" (docs/tech.md), from twelve launches of software and AI: the median one has 3% strong colour. */
export const TECH = {
  hook: {min: 4},
  motion: {min: 5},
  ground_changes_30s: {min: 2, fix: 'Dark and light: change the ground when the state changes.'},
  colour: {min: null, max: 0.25, fix: 'Too much colour for a tech film. Near-black or near-white grounds, and one signal colour that is on only when it means something (docs/tech.md).'},
  light_range: {min: 0.25},
};
/** `**Look:** collage` (docs/collage.md): dark, with pictures that flash. A starting point from the first films of that kind, not from a large set. */
export const COLLAGE = {
  hook: {min: 4},
  motion: {min: 7, fix: 'Give the film one run of pictures that gets faster and stops (docs/collage.md#the-run), and let the thing in the middle turn or open between runs.'},
  ground_changes_30s: {min: 2, fix: 'The night has a morning: let the ground change when the product has done its work.'},
  colour: {min: null, max: 0.35, fix: 'Too many colours at once. Give all the pictures one treatment: two tones, one grain, one brightness.'},
  light_range: {min: 0.2},
};
const wearing = (own) => LIVELY.map((row) => ({...row, ...own[row.key]}));
export const LOOKS = {colour: LIVELY, tech: wearing(TECH), collage: wearing(COLLAGE)};

/** The rows of a look for one film: {key, label, value, need, verdict: 'ok' | 'short'}. */
export const lively = (m = {}, look = 'colour') =>
  LOOKS[look].map(({key, label, min, max}) => {
    const value = finite(m?.[key]) ? m[key] : null;
    const ok = value != null && (min == null || value >= min) && (max == null || value <= max);
    return {key, label, value, need: min ?? max, side: min == null ? 'at most' : 'at least', verdict: ok ? 'ok' : 'short'};
  });

/** Count verdicts and decide whether the film meets the bar: no "far below" and at most 2 "below". */
export const summary = (rows = []) => {
  const counts = {ok: 0, below: 0, farBelow: 0, info: 0};
  for (const r of rows) {
    if (r.verdict === 'ok') counts.ok++;
    else if (r.verdict === 'below') counts.below++;
    else if (r.verdict === 'far below') counts.farBelow++;
    else if (r.verdict === 'info') counts.info++;
  }
  return {
    counts,
    total: rows.length,
    failing: counts.below + counts.farBelow,
    meets: counts.farBelow === 0 && counts.below <= 2,
  };
};
