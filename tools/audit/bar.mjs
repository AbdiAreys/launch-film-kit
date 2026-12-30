// Score a finished film against the studied launch films, picture and sound. Pure functions only.

/** The most of a film that may stand still: the middle of the studied films, which run from 4.3% to 15.5%. docs/level.md says the same. */
export const STILL_MAX = 0.1;

/** Ordered list of the metrics bar.py measures and bar.json ranks. `worse` is the side that is a problem. `limit`
 * is a number of our own, used in place of the studied films' p75. `advice` rows are said
 * but do not fail a film: a steady tune from the first frame to the last is a choice. */
export const METRICS = [
  {
    key: 'motion',
    label: 'movement',
    unit: '',
    worse: 'low',
    fix: 'More of the subjects should act: open, turn, land, change. Never answer this with a slow push or drift.',
  },
  {
    key: 'still_share',
    label: 'time standing still',
    unit: '%',
    worse: 'high',
    limit: STILL_MAX,
    fix: `At most ${STILL_MAX * 100}%. Shorten the rests that show nothing new, or let what is there move with a purpose. Never add messages, rows or cards to fill them.`,
  },
  {
    key: 'longest_still',
    label: 'longest still',
    unit: 's',
    worse: 'high',
    fix: 'Let something small happen in the longest rest, or end it sooner. The last card may hold.',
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
    fix: 'Give the thing a place to stand, or fill the frame with it: a photograph, a lit surface, the product (docs/worlds.md).',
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
    fix: 'Put more notes in the score: a pulse, plucks, hats. Do not add knocks and clicks to the picture to reach it.',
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

/** A film about a product stands on a quiet ground that is mostly empty, and it rests. What is a fault in the other films is how these are made. */
const CALM_GROUND = {still_share: {limit: 0.3}, fill: {worse: 'none'}, empty_share: {worse: 'none'}};

const finite = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * Compare one film's measurements `m` against the studied percentiles `bar` (bar.json or its metrics map).
 * One row per metric: {key, label, value, low: p25, high: p75, verdict}. Missing values on ranked metrics fail.
 */
export const score = (m = {}, bar = {}, look = 'colour') => {
  const metrics = bar?.metrics ?? bar ?? {};
  return METRICS.map((metric) => ({...metric, ...(look === 'product' ? CALM_GROUND[metric.key] : {})})).map(({key, label, worse, advice, limit}) => {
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
  {key: 'motion', label: 'movement', unit: '', min: 18, fix: 'More of the things should act. Swap the ground, let one thing push the next, turn it over. Never a slow push or drift.'},
  {key: 'at_once', label: 'of the picture moves at once', unit: '%', min: 0.5, fix: 'Most of the frame waits while one thing moves. Five things at once, two of them large, each on its own clock (docs/level.md, "Overload the eye"). Take apart what is there: never add captions, bars or a drifting ground.'},
  {key: 'ways', label: 'directions at once', unit: '', min: 4.5, fix: 'Everything goes the same way, or one large picture does all the moving. Send the parts against each other: across, round, down, towards us (docs/level.md, "Overload the eye").'},
  {key: 'longest_wait', label: 'longest wait for something new', unit: 's', max: 4, fix: 'Somewhere the picture is nearly the same a second later, for this long. Let the thing do something there, or leave sooner.'},
  {key: 'still_share', label: 'time standing still', unit: '%', max: STILL_MAX, fix: 'Find the still stretches with npm run smooth. Make what is there move with a purpose, or shorten the hold. Never add things to fill it.'},
  {key: 'ground_changes_30s', label: 'changes of ground in 30 s', unit: '/30s', min: 7, fix: 'Give each thing a place and a colour of its own, and change the place when the thing changes.'},
  {key: 'colour', label: 'strong colour', unit: '%', min: 0.3, fix: 'Strong grounds, each with one ink that belongs to it, taken from the things themselves. Grey and off-white are places too, not all of them.'},
  {key: 'light_range', label: 'dark to light over the film', unit: '', min: 0.35, fix: 'Put a dark place next to a light one. Every world at one brightness reads as one long shot.'},
];

/** The rows that say whether a film moves enough. A proof is held to them before anybody grades it: the owner's word on a cold film with good pictures was that it
 * "lacks visual complexity, not enough movement", and nothing had stopped it, because only finished films were measured. */
export const MOVES = ['hook', 'motion', 'at_once', 'ways', 'longest_wait', 'still_share'];

/** What changes when brief.md says "**Look:** kinetic" (docs/kinetic.md), what a new film says. Its movement is the movement above, to the number. Its grounds may be black, or two. */
export const KINETIC = {
  ground_changes_30s: {min: 5, fix: 'Let the thing that was pressed become the ground, each time the product has done something (docs/kinetic.md).'},
  colour: {min: 0.1, fix: 'Nearly grey. Give one ground of the film to the colour that acts (docs/kinetic.md).'},
  light_range: {min: 0.3},
};
/** What changes when brief.md says "**Look:** plates" (docs/plates.md), from films/moons with the same room to spare as above. */
export const PLATES = {
  ground_changes_30s: {min: 5, fix: 'Another plate, or the same one taken apart, each time the product does something (docs/plates.md).'},
  colour: {min: 0.1, fix: 'Nearly grey. Stronger plates, and print the shape that matters in the ink of the product (docs/plates.md).'},
  light_range: {min: 0.3},
};
/** What changes when brief.md says "**Look:** tech" (docs/tech.md), from twelve launches of software and AI: the median one has 3% strong colour. */
export const TECH = {
  hook: {min: 8},
  motion: {min: 12},
  at_once: {min: 0.35},
  ways: {min: 3},
  ground_changes_30s: {min: 2, fix: 'Dark, light, and once the signal colour: change the ground when the state changes.'},
  colour: {min: null, max: 0.25, fix: 'Too much colour for a tech film. Near-black or near-white grounds, and one signal colour that is on only when it means something (docs/tech.md).'},
  light_range: {min: 0.25},
};
/** "**Look:** product", where a new film starts: the product's own screens on a quiet ground (make-launch-film). It is held to how such films breathe, and to nothing else. Measured on five that
 * well-known software companies paid for: nearly nothing changes in 47% to 69% of their frames, and they rest three to five times in ten seconds. Four cuts in which everything moved all the
 * time had 2% and no rest at all, and their owner said "so overtuned". Films/press, which is the other kind, has 4%. Two studied films in which everything flows still have 25%, so that is the least.
 * How it gets from one picture to the next is measured on 71 studied films: the middle one cuts hard 1.4 times in ten seconds, and 56 of them 3.5 times at most. Two cuts with 4.5 and 7.5 were "too stiff" for their owner, and one with 3.0 was not. */
export const PRODUCT = [
  {key: 'calm_share', label: 'frames in which nearly nothing changes', unit: '%', min: 0.25, fix: 'It is nervous. The words stand, a change is over in 6 to 14 frames, and then nothing new comes until it has been read.'},
  {key: 'rests_10s', label: 'rests in ten seconds', unit: '', min: 2.5, fix: 'It never stops. After every change comes a rest of half a second or more in which only the product goes on.'},
  {key: 'cuts_10s', label: 'hard cuts in ten seconds', unit: '', max: 3.5, fix: 'It is stiff: one scene is swapped for the next. Build one stage on which things stay, and let the thing that matters travel, grow or close up until it is the next one (`flow` in src/engine/flow.ts). Keep a hard cut for a moment that is a shock. Never hide one behind a blur, a wipe or a fade.'},
  {key: 'still_share', label: 'time in which nothing at all moves', unit: '%', max: 0.3, fix: 'It is dead between its changes. In a rest the product keeps working, small: a graph runs on, people in a crowd scroll, a number counts. Never a drift, a wobble or a slow zoom.'},
  {key: 'motion', label: 'movement', unit: '', min: 2, fix: 'Hardly anything happens. More of what the product does has to be seen while it is done.'},
  {key: 'at_once', label: 'part of the picture that moves at once', unit: '%', min: 0.12, fix: 'Too plain: calm words with nothing round them. Give the frame the one picture that everything is made of, and let it work to all four edges.'},
];
const look = (changes) => LIVELY.map((row) => ({...row, ...changes[row.key]}));
export const LOOKS = {product: PRODUCT, kinetic: look(KINETIC), plates: look(PLATES), tech: look(TECH), colour: LIVELY};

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
